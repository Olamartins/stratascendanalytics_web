import { useEffect, useState } from 'react';
import { adminGet } from './api';
import { Price, Spinner } from '../../components/ui';

interface Props {
  title: string;
  path: string;
  columns: { key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode }[];
}

/** Read-only admin table (customers, audit logs). */
export default function SimpleList({ title, path, columns }: Props) {
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet<{ items: Record<string, unknown>[] }>(path)
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed'));
  }, [path]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">{title}</h1>
      {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-mat border border-line bg-surface-raised shadow-mat-1">
        {!rows ? <Spinner /> : (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken text-xs uppercase tracking-wider text-ink-faint">
                {columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={String(row.id ?? i)} className="border-b border-line last:border-0 hover:bg-surface-sunken/60">
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 align-top">{c.render ? c.render(row) : String(row[c.key] ?? '')}</td>
                  ))}
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-10 text-left text-ink-faint sm:text-center">No records.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function CustomersAdmin() {
  return (
    <SimpleList
      title="Customers"
      path="/api/admin/customers"
      columns={[
        { key: 'email', label: 'Email' },
        { key: 'name', label: 'Name' },
        { key: 'orders', label: 'Orders' },
        { key: 'paid', label: 'Paid', render: (r) => <Price cents={Number(r.paid_cents ?? 0)} /> },
        { key: 'last', label: 'Last order', render: (r) => new Date(String(r.last_order_at)).toLocaleString() },
      ]}
    />
  );
}

export function AuditAdmin() {
  return (
    <SimpleList
      title="Audit Logs"
      path="/api/admin/audit-logs?limit=200"
      columns={[
        { key: 'action', label: 'Action', render: (r) => <span className="font-mono text-xs font-semibold">{String(r.action)}</span> },
        { key: 'resource', label: 'Resource', render: (r) => `${r.resource_type ?? ''} #${r.resource_id ?? ''}` },
        { key: 'user', label: 'By', render: (r) => String(r.user_email ?? 'system') },
        { key: 'meta', label: 'Meta', render: (r) => <span className="font-mono text-xs text-ink-faint">{r.meta ? JSON.stringify(r.meta).slice(0, 80) : ''}</span> },
        { key: 'created_at', label: 'When', render: (r) => new Date(String(r.created_at)).toLocaleString() },
      ]}
    />
  );
}
