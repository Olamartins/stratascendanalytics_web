import { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, GripVertical, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { adminDelete, adminGet, adminPost, adminPut } from './api';
import RichText from './RichText';
import { Spinner } from '../../components/ui';
import type { Platform, PricingModel, Product, ProductType } from '../../lib/types';
import {
  PLATFORMS,
  PRICING_MODELS,
  PRODUCT_TYPES,
  TYPE_ORDER,
  domainOf,
  isSoftware,
  priceLabel,
  pricingModelsFor,
  primaryAction,
} from '../../lib/products';

type Row = Product & { updated_at?: string; stock?: number | null };

/** The editor's working copy: prices in major units and lists as arrays of strings. */
interface Draft {
  id?: number;
  type: ProductType;
  title: string;
  tagline: string;
  slug: string;
  category: string;
  app_url: string;
  demo_url: string;
  platforms: Platform[];
  version: string;
  pricing_model: PricingModel;
  billing_period: 'month' | 'year';
  price: string;
  currency: string;
  cta_label: string;
  features: string[];
  tags: string;
  images: string[];
  files: { name: string; path: string }[];
  description_html: string;
  published: boolean;
}

const CURRENCIES = ['NGN', 'USD', 'GHS', 'KES', 'ZAR', 'GBP', 'EUR'];

function blankDraft(type: ProductType): Draft {
  return {
    type,
    title: '',
    tagline: '',
    slug: '',
    category: '',
    app_url: '',
    demo_url: '',
    platforms: type === 'desktop_app' ? ['windows'] : isSoftware(type) ? ['web'] : [],
    version: '',
    pricing_model: pricingModelsFor(type)[0],
    billing_period: 'month',
    price: '',
    currency: 'NGN',
    cta_label: '',
    features: [],
    tags: '',
    images: [],
    files: [],
    description_html: '',
    published: false,
  };
}

function toDraft(r: Row): Draft {
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  return {
    id: r.id,
    type: r.type,
    title: r.title ?? '',
    tagline: r.tagline ?? '',
    slug: r.slug ?? '',
    category: r.category ?? '',
    app_url: r.app_url ?? '',
    demo_url: r.demo_url ?? '',
    platforms: arr<Platform>(r.platforms),
    version: r.version ?? '',
    pricing_model: r.pricing_model ?? 'one_time',
    billing_period: r.billing_period ?? 'month',
    price: r.price_cents ? String(r.price_cents / 100) : '',
    currency: r.currency || 'NGN',
    cta_label: r.cta_label ?? '',
    features: arr<string>(r.features),
    tags: arr<string>(r.tags).join(', '),
    images: arr<string>(r.images),
    files: arr<{ name: string; path: string }>(r.files),
    description_html: r.description_html ?? '',
    published: !!r.published,
  };
}

function toBody(d: Draft) {
  const software = isSoftware(d.type);
  return {
    type: d.type,
    title: d.title.trim(),
    tagline: d.tagline.trim() || null,
    slug: d.slug.trim() || null,
    category: d.category.trim() || null,
    app_url: d.app_url.trim() || null,
    demo_url: software ? d.demo_url.trim() || null : null,
    platforms: software ? d.platforms : null,
    version: software ? d.version.trim() || null : null,
    pricing_model: d.pricing_model,
    billing_period: d.pricing_model === 'subscription' ? d.billing_period : null,
    price_cents: d.pricing_model === 'free' ? 0 : Math.round((parseFloat(d.price) || 0) * 100),
    currency: d.currency,
    cta_label: d.cta_label.trim() || null,
    features: d.features.map((f) => f.trim()).filter(Boolean),
    tags: d.tags,
    images: d.images.map((i) => i.trim()).filter(Boolean),
    files: d.pricing_model === 'one_time' ? d.files.filter((f) => f.path.trim()) : [],
    description_html: d.description_html,
    published: d.published,
  };
}

const DOMAIN_RE = /^(https?:\/\/)?[^\s/]+\.[^\s]+$/i;

function validate(d: Draft): Record<string, string> {
  const e: Record<string, string> = {};
  if (!d.title.trim()) e.title = 'Give the product a name.';
  if (d.app_url.trim() && !DOMAIN_RE.test(d.app_url.trim())) e.app_url = 'Enter a web address like ledgerly.app or https://app.ledgerly.io';
  if (d.demo_url.trim() && !DOMAIN_RE.test(d.demo_url.trim())) e.demo_url = 'Enter a web address like demo.ledgerly.app';
  if ((d.pricing_model === 'subscription' || d.pricing_model === 'free') && !d.app_url.trim()) {
    e.app_url = 'Add the app’s website: the button sends visitors there to sign up or download.';
  }
  if (d.pricing_model === 'one_time' && !(parseFloat(d.price) > 0)) e.price = 'Enter a price above zero for a one-time purchase.';
  if (d.price && !(parseFloat(d.price) >= 0)) e.price = 'Enter a number, e.g. 15000.';
  if (isSoftware(d.type) && d.platforms.length === 0) e.platforms = 'Pick at least one platform.';
  return e;
}

const inputCls = 'focus-ring w-full rounded-mat border bg-surface px-3 py-2 text-sm placeholder:text-ink-faint';

function Field({ label, error, hint, children, full }: { label: string; error?: string; hint?: React.ReactNode; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-red-500">{error}</span> : hint ? <span className="mt-1 block text-xs text-ink-faint">{hint}</span> : null}
    </label>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-5 first:border-t-0 first:pt-0">
      <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-faint">{title}</h3>
      {description && <p className="mt-0.5 text-xs text-ink-faint">{description}</p>}
      <div className="mt-3 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

/** Editable list of single-line strings (features, image paths). */
function ListEditor({ items, onChange, placeholder, addLabel }: { items: string[]; onChange: (v: string[]) => void; placeholder: string; addLabel: string }) {
  return (
    <div className="space-y-2">
      {items.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={14} className="shrink-0 text-ink-faint" aria-hidden />
          <input
            value={v}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            placeholder={placeholder}
            aria-label={`${placeholder} ${i + 1}`}
            className={`${inputCls} border-line`}
          />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Remove" className="focus-ring shrink-0 rounded-full p-1.5 text-ink-faint hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950">
            <X size={15} />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ''])} className="focus-ring inline-flex items-center gap-1 rounded-full bg-surface-sunken px-3 py-1.5 text-xs font-semibold hover:text-primary">
        <Plus size={13} aria-hidden /> {addLabel}
      </button>
    </div>
  );
}

export default function ProductsAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [filter, setFilter] = useState<ProductType | ''>('');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: Row[] }>('/api/products/admin')
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load products'));
  }, []);
  useEffect(load, [load]);

  const counts = useMemo(() => {
    const c: Partial<Record<ProductType, number>> = {};
    for (const r of rows ?? []) c[r.type] = (c[r.type] ?? 0) + 1;
    return c;
  }, [rows]);

  const visible = (rows ?? []).filter((r) => {
    if (filter && r.type !== filter) return false;
    if (!q) return true;
    const hay = `${r.title} ${r.tagline ?? ''} ${r.category ?? ''} ${r.app_url ?? ''}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  const errors = draft ? validate(draft) : {};
  const err = (k: string) => (showErrors ? errors[k] : undefined);

  const patch = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const setType = (type: ProductType) =>
    setDraft((d) => {
      if (!d) return d;
      const allowed = pricingModelsFor(type);
      const platforms = isSoftware(type) && d.platforms.length === 0 ? (type === 'desktop_app' ? ['windows' as Platform] : ['web' as Platform]) : d.platforms;
      return { ...d, type, platforms, pricing_model: allowed.includes(d.pricing_model) ? d.pricing_model : allowed[0] };
    });

  const open = (d: Draft) => {
    setDraft(d);
    setShowErrors(false);
    setError('');
  };

  const save = async () => {
    if (!draft) return;
    setShowErrors(true);
    if (Object.keys(errors).length) {
      setError('Fix the highlighted fields first.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const body = toBody(draft);
      if (draft.id) await adminPut(`/api/products/admin/${draft.id}`, body);
      else await adminPost('/api/products/admin', body);
      setNotice(draft.id ? `Saved “${body.title}”` : `Created “${body.title}”`);
      setDraft(null);
      load();
      setTimeout(() => setNotice(''), 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r: Row) => {
    if (!window.confirm(`Delete “${r.title}”? This cannot be undone.`)) return;
    try {
      await adminDelete(`/api/products/admin/${r.id}`);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  const d = draft;
  const software = d ? isSoftware(d.type) : false;
  const previewAction = d ? primaryAction({ ...(toBody(d) as unknown as Product), id: 0 }) : null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Products</h1>
          <p className="text-sm text-ink-muted">Software (SaaS, web and desktop apps), services and digital downloads.</p>
        </div>
        <div className="relative order-last w-full sm:order-none sm:ml-auto sm:w-auto">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or domain…" aria-label="Search products" className="focus-ring w-full rounded-full border border-line bg-surface-raised py-2 pl-9 pr-3 text-sm sm:w-56" />
        </div>
        <button type="button" onClick={() => open(blankDraft('saas'))} className="focus-ring ml-auto inline-flex sm:ml-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-contrast shadow-mat-1">
          <Plus size={15} aria-hidden /> New product
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {(['', ...TYPE_ORDER] as const).map((t) => {
          const active = filter === t;
          const n = t ? counts[t] ?? 0 : rows?.length ?? 0;
          return (
            <button key={t || 'all'} type="button" aria-pressed={active} onClick={() => setFilter(t)}
              className={`focus-ring inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${active ? 'bg-primary text-primary-contrast shadow-mat-1' : 'bg-surface-raised text-ink-muted shadow-mat-1 hover:text-ink'}`}>
              {t ? PRODUCT_TYPES[t].plural : 'All'}
              <span className={`rounded-full px-1.5 text-[11px] ${active ? 'bg-white/20' : 'bg-surface-sunken'}`}>{n}</span>
            </button>
          );
        })}
      </div>

      {notice && <p className="mt-4 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && !draft && <p className="mt-4 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}

      {/* Phones: card list */}
      <div className="mt-5 space-y-3 md:hidden">
        {rows &&
          visible.map((r) => {
            const info = PRODUCT_TYPES[r.type] ?? PRODUCT_TYPES.template;
            const Icon = info.icon;
            return (
              <div key={r.id} className="rounded-mat border border-line bg-surface-raised p-4 shadow-mat-1">
                <div className="flex items-start gap-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${info.cover}`}><Icon size={18} aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => open(toDraft(r))} className="focus-ring block rounded text-left font-semibold leading-snug hover:text-primary">{r.title}</button>
                    <p className="mt-0.5 truncate text-xs text-ink-faint">{info.label}{r.app_url ? ` · ${domainOf(r.app_url)}` : r.category ? ` · ${r.category}` : ''}</p>
                  </div>
                  <button type="button" onClick={() => open(toDraft(r))} aria-label={`Edit ${r.title}`} className="focus-ring shrink-0 rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-primary"><Pencil size={15} /></button>
                  <button type="button" onClick={() => remove(r)} aria-label={`Delete ${r.title}`} className="focus-ring shrink-0 rounded-full p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"><Trash2 size={15} /></button>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-sm">
                  <span><span className="font-medium">{priceLabel(r)}</span> <span className="text-xs text-ink-faint">· {PRICING_MODELS[r.pricing_model ?? 'one_time'].label}</span></span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.published ? 'bg-accent/10 text-accent' : 'bg-surface-sunken text-ink-muted'}`}>{r.published ? 'Published' : 'Draft'}</span>
                </div>
              </div>
            );
          })}
        {rows && visible.length === 0 && <p className="rounded-mat border border-line bg-surface-raised p-8 text-center text-sm text-ink-muted">{rows.length ? 'No products match.' : 'No products yet.'}</p>}
      </div>

      <div className="mt-5 hidden overflow-x-auto rounded-mat border border-line bg-surface-raised shadow-mat-1 md:block">
        {!rows ? (
          <Spinner />
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-muted">{rows.length ? 'No products match.' : 'No products yet. Click “New product” to add your first one.'}</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink-faint">
              <tr>
                <th className="px-4 py-3 font-semibold">Product</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Pricing</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => {
                const info = PRODUCT_TYPES[r.type] ?? PRODUCT_TYPES.template;
                const Icon = info.icon;
                return (
                  <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-sunken/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${info.cover}`}><Icon size={17} aria-hidden /></span>
                        <div className="min-w-0">
                          <button type="button" onClick={() => open(toDraft(r))} className="focus-ring block truncate rounded text-left font-semibold hover:text-primary">{r.title}</button>
                          {r.app_url ? (
                            <a href={r.app_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-ink-faint hover:text-primary">{domainOf(r.app_url)} <ExternalLink size={11} aria-hidden /></a>
                          ) : (
                            <span className="block truncate text-xs text-ink-faint">{r.tagline || r.category || '—'}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{info.label}</td>
                    <td className="px-4 py-3">
                      <span className="font-medium">{priceLabel(r)}</span>
                      <span className="block text-xs text-ink-faint">{PRICING_MODELS[r.pricing_model ?? 'one_time'].label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${r.published ? 'bg-accent/10 text-accent' : 'bg-surface-sunken text-ink-muted'}`}>{r.published ? 'Published' : 'Draft'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => open(toDraft(r))} aria-label={`Edit ${r.title}`} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-surface-sunken hover:text-primary"><Pencil size={15} /></button>
                        <button type="button" onClick={() => remove(r)} aria-label={`Delete ${r.title}`} className="focus-ring rounded-full p-2 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {d && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-label={d.id ? 'Edit product' : 'New product'} onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}>
          <div className="flex h-full w-full max-w-3xl flex-col bg-surface-raised shadow-mat-3">
            <div className="flex items-center gap-3 border-b border-line px-6 py-4">
              <h2 className="font-display text-lg font-bold">{d.id ? `Edit “${d.title || 'product'}”` : 'New product'}</h2>
              <button type="button" onClick={() => setDraft(null)} aria-label="Close" className="focus-ring ml-auto rounded-full p-2 hover:bg-surface-sunken"><X size={18} /></button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <section>
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-faint">What kind of product?</h3>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Product type">
                  {TYPE_ORDER.map((t) => {
                    const info = PRODUCT_TYPES[t];
                    const Icon = info.icon;
                    const active = d.type === t;
                    return (
                      <button key={t} type="button" role="radio" aria-checked={active} onClick={() => setType(t)}
                        className={`focus-ring flex items-center gap-2.5 rounded-mat border px-3 py-2.5 text-left text-sm font-medium transition-colors ${active ? 'border-primary bg-primary/10 text-primary' : 'border-line bg-surface text-ink-muted hover:text-ink'}`}>
                        <Icon size={17} aria-hidden /> {info.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <Section title="Basics">
                <Field label="Name" error={err('title')}>
                  <input value={d.title} onChange={(e) => patch({ title: e.target.value })} placeholder={software ? 'e.g. Ledgerly' : 'e.g. Sales Analytics Template'} className={`${inputCls} ${err('title') ? 'border-red-400' : 'border-line'}`} />
                </Field>
                <Field label="Tagline" hint="One short line shown on the product card.">
                  <input value={d.tagline} onChange={(e) => patch({ tagline: e.target.value })} maxLength={200} placeholder="e.g. Bookkeeping for small businesses" className={`${inputCls} border-line`} />
                </Field>
                <Field label="Category" hint="Optional grouping, e.g. Finance, HR, Retail.">
                  <input value={d.category} onChange={(e) => patch({ category: e.target.value })} className={`${inputCls} border-line`} />
                </Field>
                <Field label="Page address" hint={`Shown at /products/${d.slug || 'auto-from-name'}`}>
                  <input value={d.slug} onChange={(e) => patch({ slug: e.target.value })} placeholder="auto from name" className={`${inputCls} border-line`} />
                </Field>
              </Section>

              {software && (
                <Section title="App details" description="Where the app lives and what it runs on.">
                  <Field label={d.type === 'desktop_app' ? 'Website or download page' : 'App domain / website'} error={err('app_url')} hint="e.g. ledgerly.app — https:// is added for you.">
                    <div className="flex gap-2">
                      <input value={d.app_url} onChange={(e) => patch({ app_url: e.target.value })} placeholder="yourapp.com" spellCheck={false} className={`${inputCls} ${err('app_url') ? 'border-red-400' : 'border-line'}`} />
                      {d.app_url && DOMAIN_RE.test(d.app_url) && (
                        <a href={/^https?:/i.test(d.app_url) ? d.app_url : `https://${d.app_url}`} target="_blank" rel="noopener noreferrer" aria-label="Open website" className="focus-ring flex shrink-0 items-center rounded-mat border border-line px-2.5 text-ink-muted hover:text-primary"><ExternalLink size={15} /></a>
                      )}
                    </div>
                  </Field>
                  <Field label="Live demo link" error={err('demo_url')} hint="Optional. Shown as a “Live demo” button.">
                    <input value={d.demo_url} onChange={(e) => patch({ demo_url: e.target.value })} placeholder="demo.yourapp.com" spellCheck={false} className={`${inputCls} ${err('demo_url') ? 'border-red-400' : 'border-line'}`} />
                  </Field>
                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium">Platforms</span>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(PLATFORMS) as Platform[]).map((pl) => {
                        const on = d.platforms.includes(pl);
                        return (
                          <button key={pl} type="button" aria-pressed={on} onClick={() => patch({ platforms: on ? d.platforms.filter((x) => x !== pl) : [...d.platforms, pl] })}
                            className={`focus-ring rounded-full border px-3 py-1.5 text-sm font-medium ${on ? 'border-primary bg-primary/10 text-primary' : 'border-line bg-surface text-ink-muted hover:text-ink'}`}>
                            {PLATFORMS[pl]}
                          </button>
                        );
                      })}
                    </div>
                    {err('platforms') && <span className="mt-1 block text-xs font-medium text-red-500">{err('platforms')}</span>}
                  </div>
                  <Field label="Current version" hint="Optional, e.g. 2.4.1">
                    <input value={d.version} onChange={(e) => patch({ version: e.target.value })} className={`${inputCls} border-line`} />
                  </Field>
                </Section>
              )}

              <Section title="Pricing & button">
                <div className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium">How is it sold?</span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {pricingModelsFor(d.type).map((m) => (
                      <label key={m} className={`flex cursor-pointer gap-2.5 rounded-mat border px-3 py-2.5 ${d.pricing_model === m ? 'border-primary bg-primary/5' : 'border-line bg-surface'}`}>
                        <input type="radio" name="pricing_model" checked={d.pricing_model === m} onChange={() => patch({ pricing_model: m })} className="mt-0.5" />
                        <span>
                          <span className="block text-sm font-semibold">{PRICING_MODELS[m].label}</span>
                          <span className="block text-xs text-ink-faint">{PRICING_MODELS[m].hint}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                {d.pricing_model !== 'free' && (
                  <Field label={d.pricing_model === 'quote' ? 'Starting price (optional)' : d.pricing_model === 'subscription' ? 'Price per period (optional)' : 'Price'} error={err('price')} hint={d.pricing_model === 'quote' ? 'Shown as “From …”. Leave empty for “Custom pricing”.' : d.pricing_model === 'subscription' ? 'Shown on the card. Leave empty for “See plans”.' : 'In full currency units, e.g. 15000 for ₦15,000.'}>
                    <div className="flex gap-2">
                      <select value={d.currency} onChange={(e) => patch({ currency: e.target.value })} aria-label="Currency" className="focus-ring w-24 shrink-0 rounded-mat border border-line bg-surface px-2 py-2 text-sm">
                        {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                      <input type="number" min={0} step="any" inputMode="decimal" value={d.price} onChange={(e) => patch({ price: e.target.value })} placeholder="0" className={`${inputCls} ${err('price') ? 'border-red-400' : 'border-line'}`} />
                    </div>
                  </Field>
                )}
                {d.pricing_model === 'subscription' && (
                  <Field label="Billed">
                    <select value={d.billing_period} onChange={(e) => patch({ billing_period: e.target.value as 'month' | 'year' })} className={`${inputCls} border-line`}>
                      <option value="month">Monthly</option>
                      <option value="year">Yearly</option>
                    </select>
                  </Field>
                )}
                <Field label="Button text" hint={`Leave empty to use “${previewAction?.label}”.`}>
                  <input value={d.cta_label} onChange={(e) => patch({ cta_label: e.target.value })} maxLength={60} placeholder={previewAction?.label} className={`${inputCls} border-line`} />
                </Field>
                <div className="sm:col-span-2 rounded-mat bg-surface-sunken px-4 py-3 text-sm">
                  <span className="text-xs font-medium uppercase tracking-wider text-ink-faint">On the product page</span>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="font-display text-lg font-extrabold text-primary">{priceLabel(toBody(d) as unknown as Product)}</span>
                    <span className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-contrast">{d.cta_label.trim() || previewAction?.label}</span>
                    <span className="text-xs text-ink-faint">
                      {previewAction?.kind === 'cart' ? '→ adds to cart' : previewAction?.kind === 'external' ? `→ opens ${domainOf(previewAction.href) || 'the website'}` : '→ opens the contact form'}
                    </span>
                  </div>
                </div>
              </Section>

              <Section title="Key features" description="Short bullet points shown with a tick on the product page.">
                <div className="sm:col-span-2">
                  <ListEditor items={d.features} onChange={(features) => patch({ features })} placeholder="Feature" addLabel="Add feature" />
                </div>
              </Section>

              <Section title="Description">
                <div className="sm:col-span-2">
                  <RichText label="Description" value={d.description_html} onChange={(v) => patch({ description_html: v })} />
                </div>
              </Section>

              <Section title="Media & files" description="Upload files in Media first, then paste their paths here (e.g. /uploads/abc.png).">
                <div className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium">Screenshots / images</span>
                  <ListEditor items={d.images} onChange={(images) => patch({ images })} placeholder="/uploads/screenshot.png" addLabel="Add image" />
                </div>
                {d.pricing_model === 'one_time' && (
                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium">{d.type === 'desktop_app' ? 'Installer / download files' : 'Downloadable files'}</span>
                    <p className="mb-2 text-xs text-ink-faint">Buyers get these links after payment.</p>
                    <div className="space-y-2">
                      {d.files.map((f, i) => (
                        <div key={i} className="flex gap-2">
                          <input value={f.name} onChange={(e) => patch({ files: d.files.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} placeholder="Name shown to buyer" aria-label={`File ${i + 1} name`} className={`${inputCls} border-line`} />
                          <input value={f.path} onChange={(e) => patch({ files: d.files.map((x, j) => (j === i ? { ...x, path: e.target.value } : x)) })} placeholder="/uploads/setup.exe" aria-label={`File ${i + 1} path`} className={`${inputCls} border-line font-mono`} />
                          <button type="button" onClick={() => patch({ files: d.files.filter((_, j) => j !== i) })} aria-label="Remove file" className="focus-ring shrink-0 rounded-full p-1.5 text-ink-faint hover:text-red-600"><X size={15} /></button>
                        </div>
                      ))}
                      <button type="button" onClick={() => patch({ files: [...d.files, { name: '', path: '' }] })} className="focus-ring inline-flex items-center gap-1 rounded-full bg-surface-sunken px-3 py-1.5 text-xs font-semibold hover:text-primary">
                        <Plus size={13} aria-hidden /> Add file
                      </button>
                    </div>
                  </div>
                )}
                <Field label="Tags" hint="Comma separated; used by search." full>
                  <input value={d.tags} onChange={(e) => patch({ tags: e.target.value })} placeholder="accounting, invoicing" className={`${inputCls} border-line`} />
                </Field>
              </Section>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-line px-6 py-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={d.published} onChange={(e) => patch({ published: e.target.checked })} className="h-4 w-4" />
                Published (visible on the site)
              </label>
              {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={() => setDraft(null)} className="focus-ring rounded-full bg-surface-sunken px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="button" onClick={save} disabled={busy} className="focus-ring rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-contrast shadow-mat-1 disabled:opacity-60">{busy ? 'Saving…' : 'Save product'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
