import { Router } from 'express';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';
import { validate } from '../middleware/validate';
import { jobCreateSchema, jobSchema } from './schemas';

/**
 * Job vacancies.
 *   GET    /api/jobs            open vacancies: published and not past their closing date (public)
 *   GET    /api/jobs/admin      all (admin, editor)
 *   POST   /api/jobs/admin      create
 *   PUT    /api/jobs/admin/:id  update
 *   DELETE /api/jobs/admin/:id  delete
 */
const router = Router();

const PUBLIC_COLS =
  'id, title, team, location, work_mode, employment_type, salary, summary, responsibilities, requirements, apply_email, apply_url, closing_date';
const ADMIN_COLS = `${PUBLIC_COLS}, sort_order, published, created_at, updated_at`;

// DATE columns come back as JS Dates at midnight local time; send plain YYYY-MM-DD so no timezone can shift the day.
const ymd = (d: unknown) => {
  if (d == null) return null;
  if (d instanceof Date) {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  return String(d).slice(0, 10);
};
const shape = (r: Record<string, unknown>) => ({ ...r, closing_date: ymd(r.closing_date) });

router.use('/admin', requireAuth, requireRole('admin', 'editor'));

router.get('/admin', async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>(`SELECT ${ADMIN_COLS} FROM jobs ORDER BY sort_order ASC, id DESC`);
    res.json({ items: rows.map(shape) });
  } catch (err) {
    next(err);
  }
});

router.post('/admin', validate(jobCreateSchema), async (req, res, next) => {
  try {
    const d = req.body as Record<string, unknown>;
    const cols = Object.keys(d).filter((k) => d[k] !== undefined);
    const result = await query<{ insertId: number }>(
      `INSERT INTO jobs (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      cols.map((c) => d[c] as never),
    );
    await logAudit(req, 'create', 'job', result.insertId, { title: d.title });
    const rows = await query<Record<string, unknown>[]>(`SELECT ${ADMIN_COLS} FROM jobs WHERE id = ?`, [result.insertId]);
    res.status(201).json(shape(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.put('/admin/:id', validate(jobSchema.partial()), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const d = req.body as Record<string, unknown>;
    const cols = Object.keys(d).filter((k) => d[k] !== undefined);
    if (!cols.length) throw new HttpError(400, 'Nothing to update');
    const result = await query<{ affectedRows: number }>(
      `UPDATE jobs SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...cols.map((c) => d[c] as never), id],
    );
    if (!result.affectedRows) throw new HttpError(404, 'Vacancy not found');
    await logAudit(req, 'update', 'job', id, { title: d.title });
    const rows = await query<Record<string, unknown>[]>(`SELECT ${ADMIN_COLS} FROM jobs WHERE id = ?`, [id]);
    res.json(shape(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await query('DELETE FROM jobs WHERE id = ?', [id]);
    await logAudit(req, 'delete', 'job', id, {});
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>(
      `SELECT ${PUBLIC_COLS} FROM jobs
        WHERE published = 1 AND (closing_date IS NULL OR closing_date >= CURDATE())
        ORDER BY sort_order ASC, id DESC LIMIT 100`,
    );
    res.json({ items: rows.map(shape) });
  } catch (err) {
    next(err);
  }
});

export default router;
