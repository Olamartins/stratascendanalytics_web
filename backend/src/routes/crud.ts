import { Router, type Request } from 'express';
import type { z } from 'zod';
import { query } from '../db/pool';
import { requireAuth, requireRole } from '../middleware/auth';
import { logAudit } from '../middleware/audit';
import { HttpError } from '../middleware/error';
import { validate } from '../middleware/validate';
import { slugify } from '../utils/slugify';

interface CrudConfig {
  table: 'pages' | 'products' | 'resources' | 'trainings';
  resourceType: string;
  /** columns returned by public list/detail endpoints */
  publicColumns: string;
  /** zod schema for admin writes */
  schema: z.ZodTypeAny;
  /** columns stored as JSON (stringify on write) */
  jsonFields?: string[];
  /** extra columns allowed on insert/update (beyond the zod schema) */
  onWrite?: (body: Record<string, unknown>, req: Request) => Record<string, unknown>;
}

/**
 * Builds a router with:
 *   GET    /                     public list (published only, ?q=&<filter>=)
 *   GET    /:slug                public detail (published only)
 *   GET    /admin                admin list (all rows)
 *   POST   /admin                create
 *   PUT    /admin/:id            update
 *   DELETE /admin/:id            delete
 */
export function makeCrudRouter(cfg: CrudConfig) {
  const router = Router();
  const { table, jsonFields = [] } = cfg;
  const filterColumn = table === 'resources' ? 'kind' : table === 'pages' ? 'type' : table === 'products' ? 'type' : null;

  const parseRow = (row: Record<string, unknown>) => row; // mysql2 already parses JSON columns

  // ---- admin ----
  router.use('/admin', requireAuth, requireRole('admin', 'editor'));

  router.get('/admin', async (_req, res, next) => {
    try {
      const rows = await query<Record<string, unknown>[]>(`SELECT * FROM ${table} ORDER BY updated_at DESC LIMIT 500`);
      res.json({ items: rows.map(parseRow) });
    } catch (err) {
      next(err);
    }
  });

  const writeHandler = (isNew: boolean) => async (req: Request, res: any, next: any) => {
    try {
      const body = req.body as Record<string, unknown>;
      const extra = cfg.onWrite?.(body, req) ?? {};
      const data: Record<string, unknown> = { ...body, ...extra };
      const blankSlug = !data.slug || !String(data.slug).trim();
      if (isNew && blankSlug) data.slug = slugify(String(data.title ?? 'untitled'));
      else if (blankSlug) delete data.slug; // editing: a cleared slug keeps the current one
      if (data.slug) data.slug = slugify(String(data.slug));
      for (const f of jsonFields) {
        if (data[f] !== undefined && typeof data[f] !== 'string') data[f] = JSON.stringify(data[f]);
      }
      if (isNew && table === 'pages') data.created_by = req.user?.id ?? null;

      const cols = Object.keys(data).filter((k) => data[k] !== undefined);
      if (!cols.length) throw new HttpError(400, 'Nothing to write');

      if (isNew) {
        const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`;
        const result = await query<{ insertId: number }>(sql, cols.map((c) => data[c] as never));
        await logAudit(req, `create_${cfg.resourceType}`, cfg.resourceType, result.insertId, { title: data.title });
        const rows = await query<Record<string, unknown>[]>(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]);
        res.status(201).json(parseRow(rows[0]));
      } else {
        const id = Number(req.params.id);
        const sets = cols.map((c) => `${c} = ?`).join(', ');
        await query(`UPDATE ${table} SET ${sets} WHERE id = ?`, [...cols.map((c) => data[c] as never), id]);
        await logAudit(req, `update_${cfg.resourceType}`, cfg.resourceType, id, { title: data.title });
        const rows = await query<Record<string, unknown>[]>(`SELECT * FROM ${table} WHERE id = ?`, [id]);
        if (!rows.length) throw new HttpError(404, 'Not found');
        res.json(parseRow(rows[0]));
      }
    } catch (err) {
      next(err);
    }
  };

  router.post('/admin', validate(cfg.schema), writeHandler(true));
  const putSchema =
    typeof (cfg.schema as { partial?: unknown }).partial === 'function'
      ? (cfg.schema as unknown as z.ZodObject<z.ZodRawShape>).partial()
      : cfg.schema;
  router.put('/admin/:id', validate(putSchema), writeHandler(false));
  router.delete('/admin/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      await query(`DELETE FROM ${table} WHERE id = ?`, [id]);
      await logAudit(req, `delete_${cfg.resourceType}`, cfg.resourceType, id, {});
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  // ---- public ----
  // Registered AFTER the admin routes: GET /:slug would otherwise swallow GET /admin
  // (it treated "admin" as a slug and returned 404 for every admin list).
  router.get('/', async (req, res, next) => {
    try {
      const q = typeof req.query.q === 'string' ? `%${req.query.q}%` : null;
      const filter = filterColumn && typeof req.query[filterColumn] === 'string' ? String(req.query[filterColumn]) : null;
      const where: string[] = ['published = 1'];
      const params: unknown[] = [];
      if (q) {
        where.push('(title LIKE ? OR description_html LIKE ? OR excerpt LIKE ?)');
        params.push(q, q, q);
      }
      if (filter) {
        where.push(`${filterColumn} = ?`);
        params.push(filter);
      }
      const rows = await query<Record<string, unknown>[]>(
        `SELECT ${cfg.publicColumns} FROM ${table} WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT 200`,
        params,
      );
      res.json({ items: rows.map(parseRow) });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:slug', async (req, res, next) => {
    try {
      const rows = await query<Record<string, unknown>[]>(
        `SELECT ${cfg.publicColumns} FROM ${table} WHERE slug = ? AND published = 1 LIMIT 1`,
        [req.params.slug],
      );
      if (!rows.length) throw new HttpError(404, 'Not found');
      res.json(parseRow(rows[0]));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
