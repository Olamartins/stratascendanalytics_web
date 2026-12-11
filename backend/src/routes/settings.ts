import { Router } from 'express';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { validate } from '../middleware/validate';
import { settingsSchema } from './schemas';

const router = Router();

const PUBLIC_KEYS = ['site', 'header', 'footer', 'paystack'];

/** Public: non-secret settings (paystack key reduced to publicKey + currency). */
router.get('/', async (_req, res, next) => {
  try {
    const rows = await query<{ key: string; value: unknown }[]>('SELECT `key`, value FROM settings');
    const out: Record<string, unknown> = {};
    for (const r of rows) {
      if (!PUBLIC_KEYS.includes(r.key)) continue;
      if (r.key === 'paystack' && r.value && typeof r.value === 'object') {
        const v = r.value as Record<string, unknown>;
        out.paystack = { publicKey: v.publicKey, currency: v.currency };
      } else {
        out[r.key] = r.value;
      }
    }
    res.json(out);
  } catch (err) {
    next(err);
  }
});

router.get('/admin', requireAuth, requireRole('admin', 'editor'), async (_req, res, next) => {
  try {
    const rows = await query<{ key: string; value: unknown; updated_at: Date }[]>(
      'SELECT `key`, value, updated_at FROM settings ORDER BY `key`',
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.put('/admin', requireAuth, requireRole('admin'), validate(settingsSchema), async (req, res, next) => {
  try {
    const { key, value } = req.body as { key: string; value: unknown };
    await query(
      'INSERT INTO settings (`key`, value, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value), updated_by = VALUES(updated_by)',
      [key, JSON.stringify(value), req.user?.id ?? null],
    );
    await logAudit(req, 'update_settings', 'settings', null, { key });
    res.json({ ok: true, key, value });
  } catch (err) {
    next(err);
  }
});

export default router;
