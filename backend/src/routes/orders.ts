import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';
import { validate } from '../middleware/validate';
import { checkoutSchema } from './schemas';
import { computeCart, type CartItem, type PricedRow } from '../utils/money';
import { paystack, verifyWebhookSignature } from '../utils/paystack';
import { signDownloadToken, verifyDownloadToken } from '../utils/token';
import { sendEnrollmentConfirmation, sendOrderReceipt } from '../services/mail';

const router = Router();

const TABLE_BY_KIND = { product: 'products', resource: 'resources', training: 'trainings' } as const;

async function lookupRow(kind: CartItem['kind'], id: number): Promise<PricedRow | null> {
  const rows = await query<PricedRow[]>(
    `SELECT id, title, slug, price_cents, currency, published, files${kind === 'product' ? ', pricing_model' : ''} FROM ${TABLE_BY_KIND[kind]} WHERE id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ?? null;
}

/**
 * The order ref is a bearer secret: it is in the Paystack callback URL, and the return page
 * gets download links with it alone — so it carries 64 random bits, not a guessable suffix.
 */
function newRef(): string {
  return `SA-${Date.now()}-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
}

/** "ada.lovelace@gmail.com" -> "ad***@gmail.com" — enough for the buyer to recognise it. */
export function maskEmail(email: string): string {
  const [local, domain] = String(email).split('@');
  if (!domain) return '***';
  return `${local.slice(0, Math.min(2, local.length))}***@${domain}`;
}

async function markPaid(reference: string): Promise<void> {
  const orders = await query<Record<string, any>[]>(
    'SELECT * FROM orders WHERE paystack_ref = ? OR ref = ? LIMIT 1',
    [reference, reference],
  );
  const order = orders[0];
  if (!order) throw new HttpError(404, `Order not found for reference ${reference}`);
  if (order.status === 'paid') return; // idempotent

  await query('UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?', ['paid', order.id]);
  await query(
    'INSERT INTO transactions (order_id, paystack_ref, reference, amount_cents, currency, status, paid_at) VALUES (?, ?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE status = VALUES(status), paid_at = NOW()',
    [order.id, reference, reference, order.amount_cents, order.currency, 'success'],
  );

  const items = (order.items as { kind: string; id: number; title: string }[]) ?? [];
  for (const item of items) {
    if (item.kind === 'training') {
      await query('UPDATE trainings SET enrolled_count = enrolled_count + 1 WHERE id = ?', [item.id]);
      await sendEnrollmentConfirmation(order.user_email, item.title, order.ref).catch((e) => console.error('mail', e));
    }
  }
  await sendOrderReceipt({
    ref: order.ref,
    user_email: order.user_email,
    items: (order.items as any[]) ?? [],
    amount_cents: order.amount_cents,
    currency: order.currency,
  }).catch((e) => console.error('mail', e));
}

interface OrderRow {
  id: number;
  ref: string;
  user_email: string;
  status: string;
  amount_cents: number;
  currency: string;
  items: { kind: string; id: number; title: string; files?: { name: string; path: string }[] }[];
}

/** Signed per-file download links for a paid order. */
function downloadLinks(order: OrderRow) {
  return (order.items ?? [])
    .filter((i) => Array.isArray(i.files) && i.files.length)
    .flatMap((i) =>
      (i.files as { name: string; path: string }[]).map((f, idx) => {
        const fileId = `${i.kind}-${i.id}-${idx}`;
        return {
          item: i.title,
          name: f.name,
          fileId,
          url: `/api/downloads/${order.ref}/${fileId}?token=${signDownloadToken(order.ref, fileId, env.JWT_SECRET)}`,
        };
      }),
    );
}

// ---------- public checkout ----------

router.post('/checkout/initiate', validate(checkoutSchema), async (req, res, next) => {
  try {
    const { email, name, items } = req.body as { email: string; name?: string; items: CartItem[] };
    // Prices are looked up server-side from the DB — never trust client-sent prices.
    const preloaded = new Map<string, PricedRow>();
    for (const it of items) {
      const row = await lookupRow(it.kind, it.id);
      if (row) preloaded.set(`${it.kind}:${it.id}`, row);
    }
    const cart = computeCart(items, (kind, id) => preloaded.get(`${kind}:${id}`));

    const ref = newRef();
    await query(
      'INSERT INTO orders (ref, user_email, user_name, items, amount_cents, currency, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [ref, email.toLowerCase(), name ?? null, JSON.stringify(cart.lines), cart.total_cents, cart.currency, 'pending'],
    );

    const init = await paystack.initialize({
      email,
      amount: cart.total_cents,
      reference: ref,
      callback_url: `${env.FRONTEND_URL}/checkout/return?reference=${ref}`,
      metadata: { order_ref: ref, name: name ?? '' },
    });
    await query('UPDATE orders SET paystack_ref = ? WHERE ref = ?', [ref, ref]);
    res.json({ orderRef: ref, authorizationUrl: init.data.authorization_url, accessCode: init.data.access_code });
  } catch (err) {
    next(err);
  }
});

/**
 * Client-side confirmation after the Paystack redirect. Public, so it never returns the
 * buyer's email or file paths: only a masked email, item titles and (when paid) download links.
 */
router.get('/checkout/verify/:reference', async (req, res, next) => {
  try {
    const verification = await paystack.verify(req.params.reference);
    if (verification.data.status === 'success') await markPaid(req.params.reference);
    const orders = await query<OrderRow[]>('SELECT * FROM orders WHERE ref = ? OR paystack_ref = ? LIMIT 1', [
      req.params.reference,
      req.params.reference,
    ]);
    const order = orders[0];
    res.json({
      paystack: verification.data.status,
      order: order
        ? {
            ref: order.ref,
            status: order.status,
            amount_cents: order.amount_cents,
            currency: order.currency,
            email_hint: maskEmail(order.user_email),
            items: (order.items ?? []).map((i) => ({ kind: i.kind, id: i.id, title: i.title })),
          }
        : null,
      downloads: order?.status === 'paid' ? downloadLinks(order) : [],
    });
  } catch (err) {
    next(err);
  }
});

/** Paystack webhook — raw-body signature verification. */
router.post('/paystack/webhook', async (req, res, next) => {
  try {
    const raw = (req as any).rawBody as Buffer | undefined;
    const signature = req.headers['x-paystack-signature'] as string | undefined;
    if (!raw || !verifyWebhookSignature(raw, signature, env.PAYSTACK_SECRET_KEY)) {
      throw new HttpError(401, 'Invalid webhook signature');
    }
    const event = JSON.parse(raw.toString('utf8'));
    if (event?.event === 'charge.success' && event?.data?.reference) {
      await markPaid(event.data.reference);
      await logAudit(req, 'webhook_charge_success', 'order', null, { reference: event.data.reference });
    }
    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

// ---------- downloads (paid orders only, HMAC token per file) ----------


router.get('/orders/:ref/downloads', async (req, res, next) => {
  try {
    const { email } = req.query as { email?: string };
    const rows = await query<OrderRow[]>('SELECT * FROM orders WHERE ref = ? LIMIT 1', [req.params.ref]);
    const order = rows[0];
    if (!order) throw new HttpError(404, 'Order not found');
    if (order.status !== 'paid') throw new HttpError(403, 'Order is not paid');
    if (!email || email.toLowerCase() !== order.user_email) throw new HttpError(403, 'Email does not match this order');
    res.json({ ref: order.ref, downloads: downloadLinks(order) });
  } catch (err) {
    next(err);
  }
});

router.get('/downloads/:ref/:fileId', async (req, res, next) => {
  try {
    const { ref, fileId } = req.params;
    const token = String(req.query.token ?? '');
    if (!verifyDownloadToken(ref, fileId, token, env.JWT_SECRET)) throw new HttpError(403, 'Invalid download token');
    const rows = await query<OrderRow[]>('SELECT * FROM orders WHERE ref = ? AND status = ? LIMIT 1', [ref, 'paid']);
    const order = rows[0];
    if (!order) throw new HttpError(404, 'Order not found or not paid');
    const [kind, idStr, idxStr] = fileId.split('-');
    const item = (order.items ?? []).find((i) => i.kind === kind && String(i.id) === idStr);
    const file = item?.files?.[Number(idxStr)];
    if (!file?.path) throw new HttpError(404, 'File not found in this order');
    const abs = path.join(path.resolve(env.UPLOAD_DIR), path.basename(file.path));
    if (!fs.existsSync(abs)) throw new HttpError(404, 'File missing on server');
    res.setHeader('Content-Disposition', `attachment; filename="${file.name.replace(/"/g, '')}"`);
    res.sendFile(abs);
  } catch (err) {
    next(err);
  }
});

// ---------- admin ----------

router.get('/admin/orders', requireAuth, requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : null;
    const q = typeof req.query.q === 'string' ? `%${req.query.q}%` : null;
    const where: string[] = [];
    const params: unknown[] = [];
    if (status) { where.push('status = ?'); params.push(status); }
    if (q) { where.push('(ref LIKE ? OR user_email LIKE ?)'); params.push(q, q); }
    const rows = await query<Record<string, unknown>[]>(
      `SELECT * FROM orders ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 500`,
      params,
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/customers', requireAuth, requireRole('admin', 'editor'), async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>(
      `SELECT user_email AS email, MAX(user_name) AS name, COUNT(*) AS orders, SUM(CASE WHEN status='paid' THEN amount_cents ELSE 0 END) AS paid_cents, MAX(created_at) AS last_order_at FROM orders GROUP BY user_email ORDER BY last_order_at DESC LIMIT 500`,
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/orders/:id/refund', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await query<Record<string, unknown>[]>('SELECT * FROM orders WHERE id = ? LIMIT 1', [id]);
    const order = rows[0];
    if (!order) throw new HttpError(404, 'Order not found');
    if (order.status !== 'paid') throw new HttpError(400, `Only paid orders can be refunded (current: ${order.status})`);
    if (order.paystack_ref) {
      await paystack.refund({ reference: String(order.paystack_ref) });
    }
    await query('UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?', ['refunded', id]);
    await logAudit(req, 'refund_order', 'order', id, { ref: order.ref });
    res.json({ ok: true, status: 'refunded' });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/orders/:id/mark-paid', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await query<{ ref: string }[]>('SELECT ref FROM orders WHERE id = ? LIMIT 1', [id]);
    if (!rows.length) throw new HttpError(404, 'Order not found');
    await markPaid(rows[0].ref);
    await logAudit(req, 'mark_paid_order', 'order', id, { ref: rows[0].ref });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
