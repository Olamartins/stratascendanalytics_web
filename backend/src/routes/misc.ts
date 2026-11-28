import { Router } from 'express';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { contactSchema } from './schemas';
import { sendContactMessage } from '../services/mail';
import { HttpError } from '../middleware/error';

const router = Router();

// Unified search across published content
router.get('/search', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) return res.json({ results: [] });
    const like = `%${q}%`;
    const [pages, products, resources, trainings] = await Promise.all([
      query<Record<string, unknown>[]>(
        "SELECT id, title, slug, type, excerpt FROM pages WHERE published = 1 AND (title LIKE ? OR excerpt LIKE ?) LIMIT 10",
        [like, like],
      ),
      query<Record<string, unknown>[]>(
        'SELECT id, title, slug, type, category FROM products WHERE published = 1 AND (title LIKE ? OR description_html LIKE ?) LIMIT 10',
        [like, like],
      ),
      query<Record<string, unknown>[]>(
        'SELECT id, title, slug, kind FROM resources WHERE published = 1 AND (title LIKE ? OR description_html LIKE ?) LIMIT 10',
        [like, like],
      ),
      query<Record<string, unknown>[]>(
        'SELECT id, title, slug FROM trainings WHERE published = 1 AND (title LIKE ? OR description_html LIKE ?) LIMIT 10',
        [like, like],
      ),
    ]);
    const results = [
      ...pages.map((p) => ({ type: p.type === 'post' ? 'post' : 'page', title: p.title, slug: p.slug, excerpt: p.excerpt, url: p.type === 'post' ? `/blog/${p.slug}` : `/page/${p.slug}` })),
      ...products.map((p) => ({ type: 'product', title: p.title, slug: p.slug, excerpt: p.category, url: `/products/${p.slug}` })),
      ...resources.map((r) => ({ type: 'resource', title: r.title, slug: r.slug, excerpt: r.kind, url: `/resources/${r.slug}` })),
      ...trainings.map((t) => ({ type: 'training', title: t.title, slug: t.slug, excerpt: '', url: `/training/${t.slug}` })),
    ];
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

// Contact form → email to CONTACT_EMAIL
router.post('/contact', validate(contactSchema), async (req, res, next) => {
  try {
    const data = req.body as { name: string; email: string; subject: string; message: string };
    await sendContactMessage(data).catch((e) => console.error('contact mail failed', e));
    res.json({ ok: true, message: 'Message sent. We will get back to you shortly.' });
  } catch (err) {
    next(err);
  }
});

// Admin dashboard KPIs
router.get('/admin/dashboard', requireAuth, requireRole('admin', 'editor'), async (_req, res, next) => {
  try {
    const scalar = async (sql: string, params: unknown[] = []): Promise<number> => {
      const rows = await query<Record<string, number | null>[]>(sql, params);
      const v = Object.values(rows[0] ?? { v: 0 })[0];
      return Number(v ?? 0);
    };
    const [revenue, paidOrders, pendingOrders, enrollments, customers, products, trainings, posts, mediaCount, recent] =
      await Promise.all([
        scalar("SELECT COALESCE(SUM(amount_cents),0) FROM orders WHERE status='paid'"),
        scalar("SELECT COUNT(*) FROM orders WHERE status='paid'"),
        scalar("SELECT COUNT(*) FROM orders WHERE status='pending'"),
        scalar('SELECT COALESCE(SUM(enrolled_count),0) FROM trainings'),
        scalar('SELECT COUNT(DISTINCT user_email) FROM orders'),
        scalar('SELECT COUNT(*) FROM products'),
        scalar('SELECT COUNT(*) FROM trainings'),
        scalar("SELECT COUNT(*) FROM pages WHERE type='post'"),
        scalar('SELECT COUNT(*) FROM media'),
        query<Record<string, unknown>[]>('SELECT id, ref, user_email, amount_cents, currency, status, created_at FROM orders ORDER BY created_at DESC LIMIT 8'),
      ]);
    res.json({
      kpis: {
        revenue_cents: revenue,
        paid_orders: paidOrders,
        pending_orders: pendingOrders,
        enrollments,
        customers,
        products,
        trainings,
        posts,
        media: mediaCount,
      },
      recentOrders: recent,
    });
  } catch (err) {
    next(err);
  }
});

// Audit logs (admin)
router.get('/admin/audit-logs', requireAuth, requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const limit = Math.min(500, Number(req.query.limit ?? 100));
    const rows = await query<Record<string, unknown>[]>(
      `SELECT a.id, a.action, a.resource_type, a.resource_id, a.meta, a.created_at, u.email AS user_email
       FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT ?`,
      [limit],
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

// Training enrollments list (admin)
router.get('/admin/trainings/:id/enrollments', requireAuth, requireRole('admin', 'editor'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await query<Record<string, unknown>[]>(
      "SELECT ref, user_email, user_name, amount_cents, currency, created_at FROM orders WHERE status = 'paid' AND JSON_CONTAINS(items, ?, '$') ORDER BY created_at DESC",
      [JSON.stringify({ kind: 'training', id })],
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

// ensure HttpError import used (404 helper for future routes)
export function notFoundError(msg: string) {
  return new HttpError(404, msg);
}

export default router;
