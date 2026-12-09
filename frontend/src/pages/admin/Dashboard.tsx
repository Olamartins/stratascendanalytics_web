import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Image as ImageIcon, Package, ShoppingCart, Users, Wallet } from 'lucide-react';
import { adminGet } from './api';
import { Price, Spinner } from '../../components/ui';

interface DashboardData {
  kpis: {
    revenue_cents: number;
    paid_orders: number;
    pending_orders: number;
    enrollments: number;
    customers: number;
    products: number;
    trainings: number;
    posts: number;
    media: number;
  };
  recentOrders: { id: number; ref: string; user_email: string; amount_cents: number; currency: string; status: string; created_at: string }[];
}

const STATUS_STYLE: Record<string, string> = {
  paid: 'bg-accent/10 text-accent',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  failed: 'bg-red-50 text-red-600 dark:bg-red-950',
  refunded: 'bg-surface-sunken text-ink-muted',
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminGet<DashboardData>('/api/admin/dashboard')
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'));
  }, []);

  if (!data) return <div>{error ? <p className="text-red-500" role="alert">{error}</p> : <Spinner label="Loading dashboard…" />}</div>;

  const cards = [
    { icon: Wallet, label: 'Revenue (paid)', value: <Price cents={data.kpis.revenue_cents} className="font-display text-2xl font-extrabold" />, to: '/admin/orders' },
    { icon: ShoppingCart, label: 'Orders', value: `${data.kpis.paid_orders} paid · ${data.kpis.pending_orders} pending`, to: '/admin/orders' },
    { icon: GraduationCap, label: 'Enrollments', value: String(data.kpis.enrollments), to: '/admin/trainings' },
    { icon: Users, label: 'Customers', value: String(data.kpis.customers), to: '/admin/customers' },
    { icon: Package, label: 'Products', value: String(data.kpis.products), to: '/admin/products' },
    { icon: ImageIcon, label: 'Media files', value: String(data.kpis.media), to: '/admin/media' },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-muted">Sales, enrollments and recent orders at a glance.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="focus-ring rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1 transition-shadow hover:shadow-mat-2">
            <div className="flex items-center gap-2 text-ink-faint"><c.icon size={17} aria-hidden /><span className="text-xs font-semibold uppercase tracking-wider">{c.label}</span></div>
            <div className="mt-2">{c.value}</div>
          </Link>
        ))}
      </div>

      <h2 className="mt-10 font-display text-lg font-bold">Recent orders</h2>
      <div className="mt-4 overflow-x-auto rounded-mat border border-line bg-surface-raised shadow-mat-1">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface-sunken text-xs uppercase tracking-wider text-ink-faint">
              <th scope="col" className="px-4 py-3">Ref</th><th scope="col" className="px-4 py-3">Email</th>
              <th scope="col" className="px-4 py-3">Amount</th><th scope="col" className="px-4 py-3">Status</th><th scope="col" className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {data.recentOrders.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-mono text-xs">{o.ref}</td>
                <td className="px-4 py-3">{o.user_email}</td>
                <td className="px-4 py-3 font-semibold"><Price cents={o.amount_cents} currency={o.currency} /></td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[o.status] ?? ''}`}>{o.status}</span></td>
                <td className="px-4 py-3 text-ink-faint">{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {data.recentOrders.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-left text-ink-faint sm:text-center">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
