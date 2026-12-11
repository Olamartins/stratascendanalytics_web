import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, BadgeCheck } from 'lucide-react';
import { adminGet, adminPost } from './api';
import { Price, Spinner } from '../../components/ui';

interface OrderRow {
  id: number;
  ref: string;
  user_email: string;
  user_name: string | null;
  items: { kind: string; title: string; qty: number; total_cents: number }[];
  amount_cents: number;
  currency: string;
  status: string;
  paystack_ref: string | null;
  created_at: string;
}

const STATUSES = ['', 'pending', 'paid', 'failed', 'refunded'];
const STATUS_STYLE: Record<string, string> = {
  paid: 'bg-accent/10 text-accent',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  failed: 'bg-red-50 text-red-600 dark:bg-red-950',
  refunded: 'bg-surface-sunken text-ink-muted',
};

export default function OrdersAdmin() {
  const [rows, setRows] = useState<OrderRow[] | null>(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    adminGet<{ items: OrderRow[] }>(`/api/admin/orders${status ? `?status=${status}` : ''}`)
      .then((r) => setRows(r.items))
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed'));
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: number, action: 'refund' | 'mark-paid') => {
    setError('');
    setNotice('');
    try {
      await adminPost(`/api/admin/orders/${id}/${action}`, {});
      setNotice(action === 'refund' ? 'Order refunded' : 'Order marked as paid');
      load();
      setTimeout(() => setNotice(''), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold">Orders &amp; Transactions</h1>
        <div className="flex flex-wrap gap-2 sm:ml-auto" role="group" aria-label="Filter by status">
          {STATUSES.map((s) => (
            <button key={s} type="button" onClick={() => setStatus(s)} aria-pressed={status === s}
              className={`focus-ring rounded-full px-3.5 py-1.5 text-xs font-semibold ${status === s ? 'bg-primary text-primary-contrast' : 'bg-surface-raised text-ink-muted shadow-mat-1'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>
      {notice && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">{notice}</p>}
      {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}
      <div className="mt-5 overflow-x-auto rounded-mat border border-line bg-surface-raised shadow-mat-1">
        {!rows ? <Spinner /> : rows.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-ink-faint">No orders{status ? ` with status “${status}”` : ''} yet.</p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken text-xs uppercase tracking-wider text-ink-faint">
                <th scope="col" className="px-4 py-3">Ref</th><th scope="col" className="px-4 py-3">Customer</th>
                <th scope="col" className="px-4 py-3">Items</th><th scope="col" className="px-4 py-3">Amount</th>
                <th scope="col" className="px-4 py-3">Status</th><th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="sticky right-0 bg-surface-sunken px-4 py-3 text-right shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0 hover:bg-surface-sunken/60">
                  <td className="px-4 py-3 font-mono text-xs">{o.ref}<br /><span className="text-[10px] text-ink-faint">{o.paystack_ref ?? ''}</span></td>
                  <td className="px-4 py-3">{o.user_email}<br /><span className="text-xs text-ink-faint">{o.user_name ?? ''}</span></td>
                  <td className="px-4 py-3 text-xs text-ink-muted">{(o.items ?? []).map((i) => `${i.title} ×${i.qty}`).join(', ')}</td>
                  <td className="px-4 py-3 font-semibold"><Price cents={o.amount_cents} currency={o.currency} /></td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[o.status] ?? ''}`}>{o.status}</span></td>
                  <td className="px-4 py-3 text-xs text-ink-faint">{new Date(o.created_at).toLocaleString()}</td>
                  {/* Pinned so the actions stay on screen when the table scrolls sideways on phones */}
                  <td className="sticky right-0 bg-surface-raised px-4 py-3 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.15)]">
                    <div className="flex justify-end gap-1">
                      {o.status === 'paid' && (
                        <button type="button" onClick={() => act(o.id, 'refund')} className="focus-ring flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950">
                          <RotateCcw size={13} /> Refund
                        </button>
                      )}
                      {o.status === 'pending' && (
                        <button type="button" onClick={() => act(o.id, 'mark-paid')} className="focus-ring flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-ink-muted hover:bg-accent/10 hover:text-accent">
                          <BadgeCheck size={13} /> Mark paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
