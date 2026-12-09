import { Router } from 'express';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';
import { validate } from '../middleware/validate';
import { testimonialSchema } from './schemas';

/**
 * Client testimonials.
 *   GET    /api/testimonials            published only, in display order (public)
 *   GET    /api/testimonials/admin      all (admin, editor)
 *   POST   /api/testimonials/admin      create
 *   PUT    /api/testimonials/admin/:id  update
 *   DELETE /api/testimonials/admin/:id  delete
 */
const router = Router();
const COLS = 'id, name, role, company, quote, rating, sort_order, published, created_at, updated_at';

// mysql2 returns DECIMAL as a string; send the rating as a number.
const shape = (r: Record<string, unknown>) => ({ ...r, rating: r.rating == null ? null : Number(r.rating) });

router.use('/admin', requireAuth, requireRole('admin', 'editor'));

router.get('/admin', async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>(`SELECT ${COLS} FROM testimonials ORDER BY sort_order ASC, id ASC`);
    res.json({ items: rows.map(shape) });
  } catch (err) {
    next(err);
  }
});

router.post('/admin', validate(testimonialSchema), async (req, res, next) => {
  try {
    const d = req.body as Record<string, unknown>;
    const cols = Object.keys(d).filter((k) => d[k] !== undefined);
    const result = await query<{ insertId: number }>(
      `INSERT INTO testimonials (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => d[c] as never),
    );
    await logAudit(req, 'create', 'testimonial', result.insertId, { name: d.name });
    const rows = await query<Record<string, unknown>[]>(`SELECT ${COLS} FROM testimonials WHERE id = ?`, [result.insertId]);
    res.status(201).json(shape(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put('/admin/:id', validate(testimonialSchema.partial()), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const d = req.body as Record<string, unknown>;
    const cols = Object.keys(d).filter((k) => d[k] !== undefined);
    if (!cols.length) throw new HttpError(400, 'Nothing to update');
    const result = await query<{ affectedRows: number }>(
      `UPDATE testimonials SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...cols.map((c) => d[c] as never), id],
    );
    if (!result.affectedRows) throw new HttpError(404, 'Testimonial not found');
    await logAudit(req, 'update', 'testimonial', id, { name: d.name });
    const rows = await query<Record<string, unknown>[]>(`SELECT ${COLS} FROM testimonials WHERE id = ?`, [id]);
    res.json(shape(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await query('DELETE FROM testimonials WHERE id = ?', [id]);
    await logAudit(req, 'delete', 'testimonial', id, {});
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>(
      'SELECT id, name, role, company, quote, rating FROM testimonials WHERE published = 1 ORDER BY sort_order ASC, id ASC LIMIT 50',
    );
    res.json({ items: rows.map(shape) });
  } catch (err) {
    next(err);
  }
});

export default router;
