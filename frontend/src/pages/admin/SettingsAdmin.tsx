import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminGet, adminPut } from './api';
import { Spinner } from '../../components/ui';

interface SettingRow {
  key: string;
  value: unknown;
  updated_at: string;
}

const DESCRIPTIONS: Record<string, string> = {
  site: 'Site name, tagline, default theme, contact email/phone/address, socials (JSON).',
  header: 'Header CTA label + link (JSON).',
  footer: 'Footer content (JSON).',
  paystack: 'Paystack PUBLIC key + default currency — the secret key lives only in server .env.',
};

export default function SettingsAdmin() {
  const [rows, setRows] = useState<SettingRow[] | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: SettingRow[] }>('/api/settings/admin').then((r) => {
      setRows(r.items);
      const d: Record<string, string> = {};
      for (const row of r.items) d[row.key] = JSON.stringify(row.value, null, 2);
      setDrafts(d);
    });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (key: string) => {
    setError('');
    setNotice('');
    try {
      const value = JSON.parse(drafts[key]);
      await adminPut('/api/settings/admin', { key, value });
      setNotice(`Saved "${key}"`);
      setTimeout(() => setNotice(''), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON or save failed');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Site Settings</h1>
      <p className="mt-1 text-sm text-ink-muted">Theme defaults, header/footer content, Paystack public key and contact email. Values are JSON.</p>
      {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}
      <div className="mt-6 space-y-5">
        {!rows ? <Spinner /> : rows.map((row) => (
          <section key={row.key} className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold">{row.key}</h2>
                <p className="mt-0.5 text-xs text-ink-faint">{DESCRIPTIONS[row.key] ?? 'JSON value.'} Last updated {new Date(row.updated_at).toLocaleString()}</p>
              </div>
              <button type="button" onClick={() => save(row.key)} className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-contrast shadow-mat-1">
                <Save size={13} aria-hidden /> Save
              </button>
            </div>
            <textarea
              value={drafts[row.key] ?? ''}
              onChange={(e) => setDrafts((d) => ({ ...d, [row.key]: e.target.value }))}
              rows={8}
              spellCheck={false}
              aria-label={`Value for ${row.key}`}
              className="focus-ring mt-3 w-full rounded-mat border border-line bg-surface px-3 py-2 font-mono text-xs"
            />
          </section>
        ))}
      </div>
    </div>
  );
}
