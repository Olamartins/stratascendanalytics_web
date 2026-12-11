import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Facebook,
  Globe,
  Mail,
  MapPin,
  Monitor,
  Moon,
  MousePointerClick,
  PanelBottom,
  Phone,
  RotateCcw,
  Save,
  Share2,
  Sun,
  Twitter,
  Youtube,
} from 'lucide-react';
import { adminGet, adminPut } from './api';
import { Spinner } from '../../components/ui';
import {
  DEFAULT_SETTINGS,
  mergeSettings,
  type DefaultTheme,
  type SettingsSection,
  type SiteSettings,
} from '../../context/siteSettings';

interface SettingRow {
  key: string;
  value: unknown;
  updated_at: string;
}

type Errors = Partial<Record<string, string>>;

const SECTIONS = Object.keys(DEFAULT_SETTINGS) as SettingsSection[];

const CURRENCIES = [
  { value: 'NGN', label: 'NGN — Nigerian naira (₦)' },
  { value: 'GHS', label: 'GHS — Ghanaian cedi (₵)' },
  { value: 'KES', label: 'KES — Kenyan shilling (KSh)' },
  { value: 'ZAR', label: 'ZAR — South African rand (R)' },
  { value: 'USD', label: 'USD — US dollar ($)' },
];

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL_RE = /^https?:\/\/[^\s]+\.[^\s]+$/i;

function validate(s: SiteSettings): Errors {
  const e: Errors = {};
  if (!s.site.name.trim()) e['site.name'] = 'Site name is required.';
  if (s.site.contactEmail && !EMAIL_RE.test(s.site.contactEmail)) e['site.contactEmail'] = 'Enter a valid email address.';
  if (s.site.phone && !/^\+?[\d\s()-]{7,20}$/.test(s.site.phone)) e['site.phone'] = 'Use digits, spaces and an optional leading +.';
  for (const k of ['facebook', 'twitter', 'youtube'] as const) {
    const v = s.site.socials[k];
    if (v && !URL_RE.test(v)) e[`site.socials.${k}`] = 'Enter a full link starting with https://';
  }
  if (!s.header.ctaLabel.trim()) e['header.ctaLabel'] = 'Button text is required.';
  const href = s.header.ctaHref.trim();
  if (!href) e['header.ctaHref'] = 'Link is required.';
  else if (!href.startsWith('/') && !URL_RE.test(href)) e['header.ctaHref'] = 'Use a site path like /contact or a full https:// link.';
  if (s.paystack.publicKey && !/^pk_(test|live)_[A-Za-z0-9]+$/.test(s.paystack.publicKey)) {
    e['paystack.publicKey'] = 'Paystack public keys start with pk_test_ or pk_live_.';
  }
  return e;
}

const inputCls =
  'focus-ring w-full rounded-mat border bg-surface px-3 py-2 text-sm placeholder:text-ink-faint transition-colors';

function Field({
  id,
  label,
  hint,
  error,
  icon,
  full,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  icon?: React.ReactNode;
  full?: boolean;
  children: (props: { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => React.ReactNode;
}) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
        {icon}
        {label}
      </label>
      {children({
        id,
        className: `${inputCls} ${error ? 'border-red-400' : 'border-line'}`,
        'aria-invalid': !!error,
        'aria-describedby': describedBy,
      })}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-xs font-medium text-red-500">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-faint">{hint}</p>
      ) : null}
    </div>
  );
}

function Card({
  icon,
  title,
  description,
  updated,
  dirty,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  updated?: string;
  dirty?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-mat-lg border border-line bg-surface-raised p-5 shadow-mat-1 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-bold">{title}</h2>
            {dirty && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">Edited</span>}
          </div>
          <p className="mt-0.5 text-sm text-ink-muted">{description}</p>
          {updated && <p className="mt-0.5 text-xs text-ink-faint">Last saved {new Date(updated).toLocaleString()}</p>}
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

const THEMES: { value: DefaultTheme; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun size={15} aria-hidden /> },
  { value: 'dark', label: 'Dark', icon: <Moon size={15} aria-hidden /> },
  { value: 'system', label: "Visitor's device", icon: <Monitor size={15} aria-hidden /> },
];

export default function SettingsAdmin() {
  const [raw, setRaw] = useState<Record<string, unknown>>({});
  const [updated, setUpdated] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<SiteSettings | null>(null);
  const [draft, setDraft] = useState<SiteSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: SettingRow[] }>('/api/settings/admin')
      .then((r) => {
        const rawMap: Record<string, unknown> = {};
        const upd: Record<string, string> = {};
        for (const row of r.items) {
          rawMap[row.key] = row.value;
          upd[row.key] = row.updated_at;
        }
        const merged = mergeSettings(rawMap);
        setRaw(rawMap);
        setUpdated(upd);
        setSaved(merged);
        setDraft(structuredClone(merged));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load settings'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const dirtySections = useMemo(
    () => (saved && draft ? SECTIONS.filter((s) => JSON.stringify(saved[s]) !== JSON.stringify(draft[s])) : []),
    [saved, draft],
  );
  const isDirty = dirtySections.length > 0;
  // Only sections being saved are checked, so an old value elsewhere never blocks an unrelated edit.
  const errors = useMemo(() => {
    if (!draft) return {};
    const all = validate(draft);
    return Object.fromEntries(Object.entries(all).filter(([path]) => dirtySections.includes(path.split('.')[0] as SettingsSection)));
  }, [draft, dirtySections]) as Errors;
  const errorCount = Object.keys(errors).length;
  // Show a field's error once the user has edited it (or after a save attempt).
  const [touchedPaths, setTouched] = useState<Set<string>>(new Set());
  const err = (path: string) => (showErrors || touchedPaths.has(path) ? errors[path] : undefined);

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  if (!draft || !saved) {
    return (
      <div>
        <h1 className="font-display text-2xl font-bold">Site Settings</h1>
        {error ? <p className="mt-4 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p> : <Spinner />}
      </div>
    );
  }

  /** Update one value: path like "site.contactEmail" or "site.socials.facebook". */
  const set = (path: string, value: string) => {
    setTouched((t) => new Set(t).add(path));
    setNotice('');
    setDraft((cur) => {
      if (!cur) return cur;
      const next = structuredClone(cur) as unknown as Record<string, Record<string, unknown>>;
      const [section, key, sub] = path.split('.');
      if (sub) next[section][key] = { ...(next[section][key] as Record<string, unknown>), [sub]: value };
      else next[section][key] = value;
      return next as unknown as SiteSettings;
    });
  };

  const discard = () => {
    setDraft(structuredClone(saved));
    setTouched(new Set());
    setShowErrors(false);
    setError('');
  };

  const saveAll = async () => {
    setShowErrors(true);
    setError('');
    setNotice('');
    if (errorCount) {
      setError(`Fix ${errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`} before saving.`);
      return;
    }
    setBusy(true);
    try {
      for (const section of dirtySections) {
        // Keep any extra keys stored in this section that the form does not show.
        const base = raw[section] && typeof raw[section] === 'object' ? (raw[section] as Record<string, unknown>) : {};
        await adminPut('/api/settings/admin', { key: section, value: { ...base, ...draft[section] } });
      }
      setNotice(`Saved ${dirtySections.length} section${dirtySections.length === 1 ? '' : 's'}. Changes are live on the public site.`);
      setShowErrors(false);
      setTouched(new Set());
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const s = draft;
  const keyMode = s.paystack.publicKey.startsWith('pk_live_') ? 'live' : s.paystack.publicKey.startsWith('pk_test_') ? 'test' : null;

  return (
    <div className="pb-10">
      {/* Sticky action bar */}
      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold">Site Settings</h1>
            <p className="text-sm text-ink-muted">Contact details, header and footer, theme and payments for the public site.</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {isDirty && <span className="hidden text-xs font-medium text-amber-700 dark:text-amber-300 sm:inline" role="status">Unsaved changes</span>}
            <button
              type="button"
              onClick={discard}
              disabled={!isDirty || busy}
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-surface-sunken px-4 py-2 text-sm font-semibold hover:text-ink disabled:opacity-50"
            >
              <RotateCcw size={14} aria-hidden /> Discard
            </button>
            <button
              type="button"
              onClick={saveAll}
              disabled={!isDirty || busy}
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
            >
              <Save size={14} aria-hidden /> {busy ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>
        {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
        {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card icon={<Globe size={19} />} title="General" description="Your brand name, tagline and the theme first-time visitors see." updated={updated.site} dirty={dirtySections.includes('site')}>
          <Field id="s-name" label="Site name" error={err('site.name')} hint="Used in the footer when no copyright holder is set.">
            {(p) => <input {...p} value={s.site.name} onChange={(e) => set('site.name', e.target.value)} />}
          </Field>
          <Field id="s-tagline" label="Tagline" hint="Shown under the logo in the footer.">
            {(p) => <input {...p} value={s.site.tagline} onChange={(e) => set('site.tagline', e.target.value)} />}
          </Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 text-sm font-medium">Default theme</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup">
              {THEMES.map((t) => {
                const active = s.site.defaultTheme === t.value;
                return (
                  <label
                    key={t.value}
                    className={`focus-within:ring-2 focus-within:ring-primary inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      active ? 'border-primary bg-primary/10 text-primary' : 'border-line bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    <input type="radio" name="defaultTheme" value={t.value} checked={active} onChange={() => set('site.defaultTheme', t.value)} className="sr-only" />
                    {t.icon} {t.label}
                  </label>
                );
              })}
            </div>
            <p className="mt-1 text-xs text-ink-faint">Visitors can still switch with the sun/moon button; their choice is remembered.</p>
          </fieldset>
        </Card>

        <Card icon={<Mail size={19} />} title="Contact details" description="Shown on the Contact page and in the footer." updated={updated.site} dirty={dirtySections.includes('site')}>
          <Field id="s-email" label="Contact email" icon={<Mail size={13} className="text-ink-faint" aria-hidden />} error={err('site.contactEmail')}>
            {(p) => <input {...p} type="email" value={s.site.contactEmail} onChange={(e) => set('site.contactEmail', e.target.value)} placeholder="hello@yourcompany.com" />}
          </Field>
          <Field id="s-phone" label="Phone" icon={<Phone size={13} className="text-ink-faint" aria-hidden />} error={err('site.phone')} hint="Include the country code, e.g. +234 901 450 6008.">
            {(p) => <input {...p} type="tel" value={s.site.phone} onChange={(e) => set('site.phone', e.target.value)} />}
          </Field>
          <Field id="s-address" label="Address" icon={<MapPin size={13} className="text-ink-faint" aria-hidden />} full>
            {(p) => <textarea {...p} rows={2} value={s.site.address} onChange={(e) => set('site.address', e.target.value)} />}
          </Field>
        </Card>

        <Card icon={<Share2 size={19} />} title="Social links" description="Leave a link empty to hide that icon on the site." updated={updated.site} dirty={dirtySections.includes('site')}>
          <Field id="s-fb" label="Facebook" icon={<Facebook size={13} className="text-ink-faint" aria-hidden />} error={err('site.socials.facebook')}>
            {(p) => <input {...p} type="url" value={s.site.socials.facebook} onChange={(e) => set('site.socials.facebook', e.target.value)} placeholder="https://facebook.com/yourpage" />}
          </Field>
          <Field id="s-tw" label="X (Twitter)" icon={<Twitter size={13} className="text-ink-faint" aria-hidden />} error={err('site.socials.twitter')}>
            {(p) => <input {...p} type="url" value={s.site.socials.twitter} onChange={(e) => set('site.socials.twitter', e.target.value)} placeholder="https://x.com/yourhandle" />}
          </Field>
          <Field id="s-yt" label="YouTube" icon={<Youtube size={13} className="text-ink-faint" aria-hidden />} error={err('site.socials.youtube')} full>
            {(p) => <input {...p} type="url" value={s.site.socials.youtube} onChange={(e) => set('site.socials.youtube', e.target.value)} placeholder="https://youtube.com/@yourchannel" />}
          </Field>
        </Card>

        <Card icon={<MousePointerClick size={19} />} title="Header button" description="The highlighted button at the top right of every page." updated={updated.header} dirty={dirtySections.includes('header')}>
          <Field id="h-label" label="Button text" error={err('header.ctaLabel')}>
            {(p) => <input {...p} value={s.header.ctaLabel} onChange={(e) => set('header.ctaLabel', e.target.value)} maxLength={30} />}
          </Field>
          <Field id="h-href" label="Button link" error={err('header.ctaHref')} hint="A page on this site (/contact) or a full link (https://…).">
            {(p) => <input {...p} value={s.header.ctaHref} onChange={(e) => set('header.ctaHref', e.target.value)} />}
          </Field>
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-ink-faint">Preview</p>
            <span className="inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-contrast shadow-mat-1">{s.header.ctaLabel || 'Button'}</span>
          </div>
        </Card>

        <Card icon={<PanelBottom size={19} />} title="Footer" description="The line at the very bottom of every page." updated={updated.footer} dirty={dirtySections.includes('footer')}>
          <Field id="f-copy" label="Copyright holder" hint={`Shown as: © ${new Date().getFullYear()} ${s.footer.copyright || s.site.name}. All rights reserved.`} full>
            {(p) => <input {...p} value={s.footer.copyright} onChange={(e) => set('footer.copyright', e.target.value)} />}
          </Field>
        </Card>

        <Card icon={<CreditCard size={19} />} title="Payments (Paystack)" description="Your public key and default currency. The secret key stays in the server's .env file and is never stored here." updated={updated.paystack} dirty={dirtySections.includes('paystack')}>
          <Field id="p-key" label="Public key" error={err('paystack.publicKey')} hint="From Paystack Dashboard → Settings → API Keys & Webhooks." full>
            {(p) => (
              <div className="flex items-center gap-2">
                <input {...p} value={s.paystack.publicKey} onChange={(e) => set('paystack.publicKey', e.target.value.trim())} placeholder="pk_test_…" spellCheck={false} className={`${p.className} font-mono`} />
                {keyMode && (
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${keyMode === 'live' ? 'bg-accent/10 text-accent' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'}`}>
                    {keyMode === 'live' ? 'LIVE' : 'TEST'}
                  </span>
                )}
              </div>
            )}
          </Field>
          <Field id="p-cur" label="Default currency" hint="Prices are stored per item; this is the store's main currency.">
            {(p) => (
              <select {...p} value={s.paystack.currency} onChange={(e) => set('paystack.currency', e.target.value)}>
                {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            )}
          </Field>
        </Card>
      </div>
    </div>
  );
}
