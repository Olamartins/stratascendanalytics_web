import { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, MessageSquareQuote, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import Stars from '../../components/Stars';
import { adminDelete, adminGet, adminPost, adminPut } from './api';
import { Spinner } from '../../components/ui';
import type { Testimonial } from '../../lib/types';

type Row = Testimonial & { sort_order: number; published: number | boolean; updated_at?: string };

interface Draft {
  id?: number;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number | null;
  sort_order: number;
  published: boolean;
}

const blank = (order: number): Draft => ({ name: '', role: '', company: '', quote: '', rating: 5, sort_order: order, published: true });

const inputCls = 'focus-ring w-full rounded-mat border bg-surface px-3 py-2 text-sm placeholder:text-ink-faint';

/** Click a star for a whole rating; click the same star again for a half (e.g. 4 -> 3.5). */
function StarPicker({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n || value === n - 0.5}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(value === n ? n - 0.5 : n)}
            className="focus-ring rounded p-0.5"
          >
            <span className="relative block h-7 w-7">
              <Star size={28} className="absolute inset-0 text-amber-200 dark:text-amber-900" fill="currentColor" strokeWidth={0} />
              {value != null && value >= n - 0.5 && (
                <span className="absolute inset-0 overflow-hidden text-amber-400" style={{ width: value >= n ? '100%' : '50%' }}>
                  <Star size={28} fill="currentColor" strokeWidth={0} />
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
      <span className="text-sm text-ink-muted">{value ? `${value} / 5` : 'No rating'}</span>
      {value != null && (
        <button type="button" onClick={() => onChange(null)} className="focus-ring rounded-full px-2 py-1 text-xs font-semibold text-ink-faint hover:text-ink">
          Clear
        </button>
      )}
    </div>
  );
}

export default function TestimonialsAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: Row[] }>('/api/testimonials/admin')
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load testimonials'));
  }, []);
  useEffect(load, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const errors: Record<string, string> = {};
  if (draft && !draft.name.trim()) errors.name = 'Enter the client’s name.';
  if (draft && !draft.quote.trim()) errors.quote = 'Enter what the client said.';
  const err = (k: string) => (showErrors ? errors[k] : undefined);

  const open = (d: Draft) => {
    setDraft(d);
    setShowErrors(false);
    setError('');
  };
  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const save = async () => {
    if (!draft) return;
    setShowErrors(true);
    if (Object.keys(errors).length) return;
    setBusy(true);
    setError('');
    const body = {
      name: draft.name,
      role: draft.role,
      company: draft.company,
      quote: draft.quote,
      rating: draft.rating,
      sort_order: draft.sort_order,
      published: draft.published,
    };
    try {
      if (draft.id) await adminPut(`/api/testimonials/admin/${draft.id}`, body);
      else await adminPost('/api/testimonials/admin', body);
      flash(draft.id ? 'Feedback updated' : 'Feedback added');
      setDraft(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (r: Row) => {
    try {
      await adminPut(`/api/testimonials/admin/${r.id}`, { published: !r.published });
      flash(r.published ? `Hidden “${r.name}” from the site` : `“${r.name}” is now on the site`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Delete feedback from “${r.name}”? This cannot be undone.`)) return;
    try {
      await adminDelete(`/api/testimonials/admin/${r.id}`);
      flash('Feedback deleted');
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const shown = rows?.filter((r) => r.published).length ?? 0;
  const nextOrder = rows?.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 1;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">Testimonials</h1>
          <p className="text-sm text-ink-muted">Client feedback shown on the Home and About pages. With none published, that section is hidden.</p>
        </div>
        <button type="button" onClick={() => open(blank(nextOrder))} className="focus-ring ml-auto inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-contrast shadow-mat-1">
          <Plus size={15} aria-hidden /> Add feedback
        </button>
      </div>

      {rows && (
        <p className="mt-4 text-sm text-ink-muted" role="status">
          {shown === 0 ? (
            <span className="font-medium text-amber-700 dark:text-amber-300">No feedback is published, so “What our clients say” is hidden on the site.</span>
          ) : (
            <>Showing <strong>{shown}</strong> of {rows.length} on the site.</>
          )}
        </p>
      )}
      {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && !draft && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}

      <div className="mt-5">
        {!rows ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <div className="rounded-mat-lg border border-dashed border-line bg-surface-raised px-6 py-14 text-center">
            <MessageSquareQuote size={32} className="mx-auto text-ink-faint" aria-hidden />
            <p className="mt-3 font-semibold">No client feedback yet</p>
            <p className="mt-1 text-sm text-ink-muted">Add your first testimonial and it will appear on the site.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((r) => (
              <figure key={r.id} className={`flex flex-col rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1 ${r.published ? '' : 'opacity-60'}`}>
                <div className="flex items-center justify-between gap-2">
                  <Stars value={r.rating} />
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.published ? 'bg-accent/10 text-accent' : 'bg-surface-sunken text-ink-muted'}`}>{r.published ? 'On site' : 'Hidden'}</span>
                </div>
                <blockquote className="mt-3 line-clamp-5 flex-1 text-sm leading-relaxed text-ink-muted">“{r.quote}”</blockquote>
                <figcaption className="mt-4">
                  <p className="font-display text-sm font-bold">{r.name}</p>
                  <p className="text-xs text-ink-faint">{[r.role, r.company].filter(Boolean).join(', ') || '—'}</p>
                </figcaption>
                <div className="mt-4 flex items-center gap-1 border-t border-line pt-3">
                  <span className="mr-auto text-xs text-ink-faint">Order {r.sort_order}</span>
                  <button type="button" onClick={() => togglePublished(r)} aria-label={r.published ? `Hide ${r.name}` : `Show ${r.name}`} title={r.published ? 'Hide from site' : 'Show on site'} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-ink">
                    {r.published ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => open({ id: r.id, name: r.name, role: r.role ?? '', company: r.company ?? '', quote: r.quote, rating: r.rating, sort_order: r.sort_order, published: !!r.published })}
                    aria-label={`Edit ${r.name}`}
                    className="focus-ring rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>
                  <button type="button" onClick={() => remove(r)} aria-label={`Delete ${r.name}`} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950">
                    <Trash2 size={15} />
                  </button>
                </div>
              </figure>
            ))}
          </div>
        )}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={draft.id ? 'Edit feedback' : 'Add feedback'} onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}>
          <div className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-mat-lg bg-surface-raised shadow-mat-4 sm:rounded-mat-lg">
            <div className="flex items-center border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-bold">{draft.id ? 'Edit feedback' : 'Add feedback'}</h2>
              <button type="button" onClick={() => setDraft(null)} aria-label="Close" className="focus-ring ml-auto rounded-full p-2 hover:bg-surface-sunken"><X size={18} /></button>
            </div>
            <div className="grid flex-1 gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">What the client said</span>
                <textarea rows={4} maxLength={2000} value={draft.quote} onChange={(e) => patch({ quote: e.target.value })} placeholder="Their dashboards gave us the confidence to…" className={`${inputCls} ${err('quote') ? 'border-red-400' : 'border-line'}`} autoFocus />
                {err('quote') ? <span className="mt-1 block text-xs font-medium text-red-500">{err('quote')}</span> : <span className="mt-1 block text-xs text-ink-faint">Don’t add quotation marks; the site adds them.</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Client name</span>
                <input value={draft.name} maxLength={120} onChange={(e) => patch({ name: e.target.value })} placeholder="e.g. Cynthia M." className={`${inputCls} ${err('name') ? 'border-red-400' : 'border-line'}`} />
                {err('name') && <span className="mt-1 block text-xs font-medium text-red-500">{err('name')}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Job title</span>
                <input value={draft.role} maxLength={120} onChange={(e) => patch({ role: e.target.value })} placeholder="e.g. Operations Lead" className={`${inputCls} border-line`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Company <span className="font-normal text-ink-faint">(optional)</span></span>
                <input value={draft.company} maxLength={120} onChange={(e) => patch({ company: e.target.value })} className={`${inputCls} border-line`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Display order</span>
                <input type="number" min={0} value={draft.sort_order} onChange={(e) => patch({ sort_order: Math.max(0, Number(e.target.value) || 0) })} className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">Lower numbers show first.</span>
              </label>
              <div className="sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Rating</span>
                <StarPicker value={draft.rating} onChange={(rating) => patch({ rating })} />
                <span className="mt-1 block text-xs text-ink-faint">Click a star twice for a half star.</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={draft.published} onChange={(e) => patch({ published: e.target.checked })} className="h-4 w-4" />
                Show on site
              </label>
              {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={() => setDraft(null)} className="focus-ring rounded-full bg-surface-sunken px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="button" onClick={save} disabled={busy} className="focus-ring rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-contrast shadow-mat-1 disabled:opacity-60">{busy ? 'Saving…' : 'Save'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
