import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';
import { validate } from '../middleware/validate';
import { userSchema } from './schemas';

const router = Router();

router.use('/', requireAuth, requireRole('admin'));

router.get('/', async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>('SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC');
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(userSchema), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body as { name: string; email: string; password?: string; role: string };
    if (!password) throw new HttpError(400, 'Password is required for new users (min 8 chars)');
    const hash = await bcrypt.hash(password, 10);
    const result = await query<{ insertId: number }>(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email.toLowerCase(), hash, role],
    );
    await logAudit(req, 'create_user', 'user', result.insertId, { email, role });
    res.status(201).json({ id: result.insertId, name, email, role });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', validate(userSchema.partial()), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = req.body as Record<string, unknown>;
    if (data.email) data.email = String(data.email).toLowerCase();
    if (data.password) {
      data.password_hash = await bcrypt.hash(String(data.password), 10);
      delete data.password;
    }
    const cols = Object.keys(data).filter((k) => data[k] !== undefined);
    if (!cols.length) throw new HttpError(400, 'Nothing to update');
    await query(`UPDATE users SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, [...cols.map((c) => data[c] as never), id]);
    await logAudit(req, 'update_user', 'user', id, { email: data.email });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.user?.id) throw new HttpError(400, 'You cannot delete your own account');
    await query('DELETE FROM users WHERE id = ?', [id]);
    await logAudit(req, 'delete_user', 'user', id, {});
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
