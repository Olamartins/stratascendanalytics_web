import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { adminDelete, adminGet, adminPost, adminPut } from './api';
import RichText from './RichText';
import { Spinner } from '../../components/ui';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'rich' | 'checkbox' | 'select' | 'json';
  options?: { value: string; label: string }[];
  placeholder?: string;
  full?: boolean;
}

export interface Column<T> {
  key: string;
  label: string;
  render?: (row: T) => React.ReactNode;
}

interface Props<T extends { id: number }> {
  title: string;
  adminBase: string; // e.g. /api/products  (admin endpoints live under same path + /admin)
  columns: Column<T>[];
  fields: Field[];
  defaults?: Record<string, unknown>;
  transform?: (row: Record<string, unknown>) => Record<string, unknown>;
}

/** Generic admin CRUD: searchable table + modal editor + delete confirm. */
export default function CrudManager<T extends { id: number }>(props: Props<T>) {
  const { title, adminBase, columns, fields, defaults = {} } = props;
  const [rows, setRows] = useState<T[] | null>(null);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: T[] }>(`${adminBase}/admin`)
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed'));
  }, [adminBase]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setEditing({ ...defaults });
    setIsNew(true);
    setError('');
  };
  const openEdit = (row: T) => {
    const raw = props.transform ? props.transform(row as unknown as Record<string, unknown>) : (row as unknown as Record<string, unknown>);
    // stringify JSON-ish fields for editing
    const form: Record<string, unknown> = { ...raw };
    for (const f of fields) {
      if (f.type === 'json' && form[f.name] !== undefined && typeof form[f.name] !== 'string') {
        form[f.name] = JSON.stringify(form[f.name], null, 2);
      }
      if (f.type === 'checkbox') form[f.name] = !!form[f.name];
    }
    setEditing(form);
    setIsNew(false);
    setError('');
  };

  const set = (name: string, value: unknown) => setEditing((cur) => (cur ? { ...cur, [name]: value } : cur));

  const save = async () => {
    if (!editing) return;
    setBusy(true);
    setError('');
    try {
      const body: Record<string, unknown> = { ...editing };
      for (const f of fields) {
        if (f.type === 'number') body[f.name] = body[f.name] === '' || body[f.name] == null ? null : Number(body[f.name]);
        if (f.type === 'checkbox') body[f.name] = !!body[f.name];
        if (f.type === 'json' && typeof body[f.name] === 'string') {
          const s = (body[f.name] as string).trim();
          body[f.name] = s ? JSON.parse(s) : null;
        }
      }
      if (isNew) {
        await adminPost(`${adminBase}/admin`, body);
        setNotice('Created');
      } else {
        await adminPut(`${adminBase}/admin/${(editing as { id: number }).id}`, body);
        setNotice('Saved');
      }
      setEditing(null);
      load();
      setTimeout(() => setNotice(''), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row: T) => {
    if (!window.confirm(`Delete "${(row as unknown as { title?: string }).title ?? row.id}"? This cannot be undone.`)) return;
    try {
      await adminDelete(`${adminBase}/admin/${row.id}`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const filtered = (rows ?? []).filter((r) => {
    if (!q) return true;
    const s = JSON.stringify(r).toLowerCase();
    return s.includes(q.toLowerCase());
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        <div className="relative ml-auto">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
            aria-label={`Search ${title}`}
            className="focus-ring w-56 rounded-full border border-line bg-surface-raised py-2 pl-9 pr-4 text-sm placeholder:text-ink-faint"
          />
        </div>
        <button type="button" onClick={openNew} className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5">
          <Plus size={15} aria-hidden /> New
        </button>
      </div>

      {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}

      <div className="mt-5 overflow-x-auto rounded-mat border border-line bg-surface-raised shadow-mat-1">
        {!rows ? (
          <Spinner />
        ) : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken text-xs uppercase tracking-wider text-ink-faint">
                {columns.map((c) => (
                  <th key={c.key} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0 hover:bg-surface-sunken/60">
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 align-top">
                      {c.render ? c.render(row) : String((row as unknown as Record<string, unknown>)[c.key] ?? '')}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => openEdit(row)} aria-label="Edit" className="focus-ring flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-surface-sunken hover:text-primary">
                        <Pencil size={14} />
                      </button>
                      <button type="button" onClick={() => remove(row)} aria-label="Delete" className="focus-ring flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="px-4 py-10 text-center text-ink-faint">No records found.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={`${isNew ? 'Create' : 'Edit'} ${title}`}>
          <div className="w-full max-w-2xl rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">{isNew ? `New ${title.replace(/s$/, '')}` : `Edit ${title.replace(/s$/, '')}`}</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="focus-ring flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface-sunken"><X size={16} /></button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {fields.map((f) => (
                <div key={f.name} className={f.full ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`f-${f.name}`} className="mb-1.5 block text-sm font-medium">{f.label}</label>
                  {f.type === 'rich' ? (
                    <RichText label={f.label} value={String(editing[f.name] ?? '')} onChange={(v) => set(f.name, v)} />
                  ) : f.type === 'textarea' || f.type === 'json' ? (
                    <textarea id={`f-${f.name}`} rows={f.type === 'json' ? 5 : 3} value={String(editing[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)}
                      placeholder={f.placeholder} className="focus-ring w-full rounded-mat border border-line bg-surface px-3 py-2 text-sm font-mono placeholder:text-ink-faint" />
                  ) : f.type === 'select' ? (
                    <select id={`f-${f.name}`} value={String(editing[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)}
                      className="focus-ring w-full rounded-mat border border-line bg-surface px-3 py-2 text-sm">
                      {(f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 rounded-mat border border-line bg-surface px-3 py-2.5 text-sm">
                      <input id={`f-${f.name}`} type="checkbox" checked={!!editing[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="focus-ring h-4 w-4" />
                      Published / active
                    </label>
                  ) : (
                    <input id={`f-${f.name}`} type={f.type === 'number' ? 'number' : 'text'} value={String(editing[f.name] ?? '')} onChange={(e) => set(f.name, e.target.value)}
                      placeholder={f.placeholder} className="focus-ring w-full rounded-mat border border-line bg-surface px-3 py-2 text-sm placeholder:text-ink-faint" />
                  )}
                </div>
              ))}
            </div>
            {error && <p className="mt-4 text-sm font-medium text-red-500" role="alert">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="focus-ring rounded-full bg-surface-sunken px-5 py-2.5 text-sm font-semibold hover:text-ink">Cancel</button>
              <button type="button" onClick={save} disabled={busy} className="focus-ring rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-contrast shadow-mat-1 disabled:opacity-60">
                {busy ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
