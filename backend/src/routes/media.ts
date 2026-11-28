import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { env } from '../config/env';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';

const UPLOAD_DIR = path.resolve(env.UPLOAD_DIR);
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIME = new Set([
  'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml',
  'application/pdf',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/octet-stream', // .pbit/.pbix/.zip land here — extension-checked below
  'application/zip', 'application/x-zip-compressed',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.pdf', '.xlsx', '.xls', '.csv', '.pptx', '.pbit', '.pbix', '.zip', '.docx', '.doc']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext || ''}`.replace(safe, '') + (ext || '') || `${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
      return cb(new HttpError(400, `File type not allowed: ${ext || file.mimetype}`));
    }
    cb(null, true);
  },
});

const router = Router();

router.post('/admin/upload', requireAuth, requireRole('admin', 'editor'), (req, res, next) => {
  upload.single('file')(req, res, async (err) => {
    if (err) return next(err instanceof HttpError ? err : new HttpError(400, err.message));
    try {
      if (!req.file) throw new HttpError(400, 'No file uploaded');
      const rel = `/uploads/${req.file.filename}`;
      const result = await query<{ insertId: number }>(
        'INSERT INTO media (filename, path, mime, size, uploaded_by) VALUES (?, ?, ?, ?, ?)',
        [req.file.originalname, rel, req.file.mimetype, req.file.size, req.user?.id ?? null],
      );
      await logAudit(req, 'upload_media', 'media', result.insertId, { filename: req.file.filename });
      const rows = await query<Record<string, unknown>[]>('SELECT * FROM media WHERE id = ?', [result.insertId]);
      res.status(201).json(rows[0]);
    } catch (e) {
      next(e);
    }
  });
});

router.get('/admin', requireAuth, requireRole('admin', 'editor'), async (_req, res, next) => {
  try {
    const rows = await query<Record<string, unknown>[]>('SELECT * FROM media ORDER BY created_at DESC LIMIT 500');
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const rows = await query<{ path: string }[]>('SELECT path FROM media WHERE id = ?', [Number(req.params.id)]);
    if (rows.length) {
      await query('DELETE FROM media WHERE id = ?', [Number(req.params.id)]);
      const abs = path.join(UPLOAD_DIR, path.basename(rows[0].path));
      fs.promises.unlink(abs).catch(() => {});
      await logAudit(req, 'delete_media', 'media', Number(req.params.id), {});
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/** Public: serve an uploaded file by id (path is basename-guarded). */
router.get('/:id', async (req, res, next) => {
  try {
    const rows = await query<{ path: string; mime: string; filename: string }[]>('SELECT path, mime, filename FROM media WHERE id = ?', [Number(req.params.id)]);
    if (!rows.length) throw new HttpError(404, 'Media not found');
    const abs = path.join(UPLOAD_DIR, path.basename(rows[0].path));
    res.setHeader('Content-Type', rows[0].mime);
    res.setHeader('Content-Disposition', `inline; filename="${rows[0].filename.replace(/"/g, '')}"`);
    res.sendFile(abs);
  } catch (err) {
    next(err);
  }
});

export default router;
