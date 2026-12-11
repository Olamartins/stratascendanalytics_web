import { useCallback, useEffect, useState } from 'react';
import { Briefcase, CalendarClock, ExternalLink, Eye, EyeOff, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { adminDelete, adminGet, adminPost, adminPut } from './api';
import { Spinner } from '../../components/ui';
import { useSiteSettings } from '../../context/siteSettings';
import { EMPLOYMENT_TYPES, WORK_MODES, closingLabel, daysLeft, employmentLabel, whereLabel } from '../../lib/jobs';
import type { EmploymentType, Job, WorkMode } from '../../lib/types';

type Row = Job & { sort_order: number; published: number | boolean };

interface Draft {
  id?: number;
  title: string;
  team: string;
  location: string;
  work_mode: WorkMode;
  employment_type: EmploymentType;
  salary: string;
  summary: string;
  responsibilities: string;
  requirements: string;
  apply_email: string;
  apply_url: string;
  closing_date: string;
  sort_order: number;
  published: boolean;
}

const inputCls = 'focus-ring w-full rounded-mat border bg-surface px-3 py-2 text-sm placeholder:text-ink-faint';

const toDraft = (r: Row): Draft => ({
  id: r.id,
  title: r.title,
  team: r.team ?? '',
  location: r.location ?? '',
  work_mode: r.work_mode,
  employment_type: r.employment_type,
  salary: r.salary ?? '',
  summary: r.summary ?? '',
  responsibilities: r.responsibilities ?? '',
  requirements: r.requirements ?? '',
  apply_email: r.apply_email ?? '',
  apply_url: r.apply_url ?? '',
  closing_date: r.closing_date ?? '',
  sort_order: r.sort_order,
  published: !!r.published,
});

/** Where a vacancy stands on the public site. */
function status(r: Row): { label: string; cls: string } {
  if (!r.published) return { label: 'Hidden', cls: 'bg-surface-sunken text-ink-muted' };
  if (r.closing_date && daysLeft(r.closing_date) < 0) return { label: 'Closed', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' };
  return { label: 'Open', cls: 'bg-accent/10 text-accent' };
}
const isLive = (r: Row) => status(r).label === 'Open';

export default function JobsAdmin() {
  const settings = useSiteSettings();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: Row[] }>('/api/jobs/admin')
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load vacancies'));
  }, []);
  useEffect(load, [load]);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  const errors: Record<string, string> = {};
  if (draft) {
    if (!draft.title.trim()) errors.title = 'Enter the job title.';
    if (!draft.apply_email.trim() && !draft.apply_url.trim()) errors.apply_email = 'Add an email or a link where people can apply.';
    else if (draft.apply_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.apply_email.trim())) errors.apply_email = 'Enter a valid email address.';
  }
  const err = (k: string) => (showErrors ? errors[k] : undefined);

  const blank = (): Draft => ({
    title: '',
    team: '',
    location: '',
    work_mode: 'remote',
    employment_type: 'full_time',
    salary: '',
    summary: '',
    responsibilities: '',
    requirements: '',
    apply_email: settings.site.contactEmail,
    apply_url: '',
    closing_date: '',
    sort_order: 0,
    published: true,
  });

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
    const { id, ...body } = draft;
    try {
      if (id) await adminPut(`/api/jobs/admin/${id}`, body);
      else await adminPost('/api/jobs/admin', body);
      flash(id ? 'Vacancy updated' : 'Vacancy added');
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
      await adminPut(`/api/jobs/admin/${r.id}`, { published: !r.published });
      flash(r.published ? `Hidden “${r.title}” from the site` : `“${r.title}” is now on the site`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    }
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Delete the “${r.title}” vacancy? This cannot be undone.`)) return;
    try {
      await adminDelete(`/api/jobs/admin/${r.id}`);
      flash('Vacancy deleted');
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const live = rows?.filter(isLive).length ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold">Vacancies</h1>
          <p className="text-sm text-ink-muted">Open roles shown on the Home page and the Careers page (/careers).</p>
        </div>
        <button type="button" onClick={() => open(blank())} className="focus-ring ml-auto inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-contrast shadow-mat-1">
          <Plus size={15} aria-hidden /> Add vacancy
        </button>
      </div>

      {rows && (
        <p className="mt-4 text-sm text-ink-muted" role="status">
          {live === 0 ? (
            <span className="font-medium text-amber-700 dark:text-amber-300">No open vacancies, so the site tells visitors there are none right now.</span>
          ) : (
            <>
              <strong>{live}</strong> open {live === 1 ? 'vacancy is' : 'vacancies are'} on the site.
            </>
          )}
          {' '}
          <a href="/careers" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            View careers page <ExternalLink size={12} aria-hidden />
          </a>
        </p>
      )}
      {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && !draft && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}

      <div className="mt-5">
        {!rows ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <div className="rounded-mat-lg border border-dashed border-line bg-surface-raised px-6 py-14 text-center">
            <Briefcase size={32} className="mx-auto text-ink-faint" aria-hidden />
            <p className="mt-3 font-semibold">No vacancies yet</p>
            <p className="mt-1 text-sm text-ink-muted">Add a role and it will appear on the Home page and the Careers page.</p>
          </div>
        ) : (
          <ul className="grid gap-3">
            {rows.map((r) => {
              const s = status(r);
              return (
                <li key={r.id} className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-mat border border-line bg-surface-raised p-4 shadow-mat-1 ${isLive(r) ? '' : 'opacity-70'}`}>
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display font-bold">{r.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${s.cls}`}>{s.label}</span>
                    </div>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                      {r.team && <span>{r.team}</span>}
                      <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden /> {whereLabel(r)}</span>
                      <span>{employmentLabel(r.employment_type)}</span>
                      <span className="inline-flex items-center gap-1"><CalendarClock size={12} aria-hidden /> {closingLabel(r.closing_date)}</span>
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-1">
                    <span className="mr-2 text-xs text-ink-faint">Order {r.sort_order}</span>
                    <button type="button" onClick={() => togglePublished(r)} aria-label={r.published ? `Hide ${r.title}` : `Show ${r.title}`} title={r.published ? 'Hide from site' : 'Show on site'} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-ink">
                      {r.published ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button type="button" onClick={() => open(toDraft(r))} aria-label={`Edit ${r.title}`} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-primary">
                      <Pencil size={15} />
                    </button>
                    <button type="button" onClick={() => remove(r)} aria-label={`Delete ${r.title}`} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={draft.id ? 'Edit vacancy' : 'Add vacancy'} onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}>
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-t-mat-lg bg-surface-raised shadow-mat-4 sm:rounded-mat-lg">
            <div className="flex items-center border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-bold">{draft.id ? 'Edit vacancy' : 'Add vacancy'}</h2>
              <button type="button" onClick={() => setDraft(null)} aria-label="Close" className="focus-ring ml-auto rounded-full p-2 hover:bg-surface-sunken"><X size={18} /></button>
            </div>
            <div className="grid flex-1 gap-4 overflow-y-auto px-5 py-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Job title</span>
                <input value={draft.title} maxLength={160} onChange={(e) => patch({ title: e.target.value })} placeholder="e.g. Data Analyst" className={`${inputCls} ${err('title') ? 'border-red-400' : 'border-line'}`} autoFocus />
                {err('title') && <span className="mt-1 block text-xs font-medium text-red-500">{err('title')}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Team <span className="font-normal text-ink-faint">(optional)</span></span>
                <input value={draft.team} maxLength={120} onChange={(e) => patch({ team: e.target.value })} placeholder="e.g. Analytics, Training, VizNerd" className={`${inputCls} border-line`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Job type</span>
                <select value={draft.employment_type} onChange={(e) => patch({ employment_type: e.target.value as EmploymentType })} className={`${inputCls} border-line`}>
                  {EMPLOYMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Work arrangement</span>
                <select value={draft.work_mode} onChange={(e) => patch({ work_mode: e.target.value as WorkMode })} className={`${inputCls} border-line`}>
                  {WORK_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Location <span className="font-normal text-ink-faint">(optional)</span></span>
                <input value={draft.location} maxLength={120} onChange={(e) => patch({ location: e.target.value })} placeholder={draft.work_mode === 'remote' ? 'e.g. Nigeria (leave blank if anywhere)' : 'e.g. Port Harcourt'} className={`${inputCls} border-line`} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Short summary</span>
                <textarea rows={2} maxLength={500} value={draft.summary} onChange={(e) => patch({ summary: e.target.value })} placeholder="One or two sentences shown on the job card." className={`${inputCls} border-line`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">What you’ll do</span>
                <textarea rows={5} maxLength={5000} value={draft.responsibilities} onChange={(e) => patch({ responsibilities: e.target.value })} placeholder={'Build Power BI dashboards\nClean and model client data'} className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">One per line; each becomes a bullet point.</span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">What we’re looking for</span>
                <textarea rows={5} maxLength={5000} value={draft.requirements} onChange={(e) => patch({ requirements: e.target.value })} placeholder={'2+ years with Excel and Power BI\nClear written communication'} className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">One per line; each becomes a bullet point.</span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Pay <span className="font-normal text-ink-faint">(optional)</span></span>
                <input value={draft.salary} maxLength={120} onChange={(e) => patch({ salary: e.target.value })} placeholder="e.g. ₦250,000 – ₦350,000 / month" className={`${inputCls} border-line`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Closing date <span className="font-normal text-ink-faint">(optional)</span></span>
                <input type="date" value={draft.closing_date} onChange={(e) => patch({ closing_date: e.target.value })} className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">The role leaves the site after this day. Blank = open until you hide it.</span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Apply by email</span>
                <input type="email" value={draft.apply_email} maxLength={190} onChange={(e) => patch({ apply_email: e.target.value })} placeholder="careers@…" className={`${inputCls} ${err('apply_email') ? 'border-red-400' : 'border-line'}`} />
                {err('apply_email') ? <span className="mt-1 block text-xs font-medium text-red-500">{err('apply_email')}</span> : <span className="mt-1 block text-xs text-ink-faint">Opens an email with the job title as the subject.</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Or apply via link <span className="font-normal text-ink-faint">(optional)</span></span>
                <input value={draft.apply_url} maxLength={500} onChange={(e) => patch({ apply_url: e.target.value })} placeholder="e.g. forms.gle/…" className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">An application form; used instead of the email when set.</span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium">Display order</span>
                <input type="number" min={0} value={draft.sort_order} onChange={(e) => patch({ sort_order: Math.max(0, Number(e.target.value) || 0) })} className={`${inputCls} border-line`} />
                <span className="mt-1 block text-xs text-ink-faint">Lower numbers show first.</span>
              </label>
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
