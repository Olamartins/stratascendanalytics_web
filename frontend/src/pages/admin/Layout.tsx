import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, FileText, GraduationCap, Image as ImageIcon, LayoutDashboard, LogOut,
  Package, ShoppingBag, ScrollText, Settings, ShoppingCart, Users,
} from 'lucide-react';
import { adminGet, adminPost } from './api';
import ThemeToggle from '../../components/ThemeToggle';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pages', label: 'Pages & Blog', icon: FileText },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/resources', label: 'Resources', icon: ShoppingBag },
  { to: '/admin/trainings', label: 'Trainings', icon: GraduationCap },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/media', label: 'Media', icon: ImageIcon },
  { to: '/admin/users', label: 'Users & Roles', icon: Users },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
];

export default function AdminLayout() {
  const nav = useNavigate();
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    adminGet<{ user: typeof user }>('/api/admin/me')
      .then((r) => setUser(r.user))
      .catch(() => setDenied(true));
  }, []);

  useEffect(() => {
    if (denied) nav('/admin/login');
  }, [denied, nav]);

  const logout = async () => {
    await adminPost('/api/admin/logout', {}).catch(() => {});
    nav('/admin/login');
  };

  if (!user) {
    return <div className="flex min-h-screen items-center justify-center bg-surface text-ink-muted">Loading admin…</div>;
  }

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-line bg-surface-raised">
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-contrast"><BarChart3 size={20} aria-hidden /></span>
          <div>
            <p className="font-display text-sm font-bold">Stratascend</p>
            <p className="text-[11px] text-ink-faint">Admin CMS</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-50 text-primary-700 dark:bg-primary-100 dark:text-primary-200' : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
                }`
              }
            >
              <n.icon size={17} aria-hidden /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold">{user.name}</p>
            <p className="truncate text-[11px] text-ink-faint">{user.role}</p>
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button type="button" onClick={logout} aria-label="Log out" className="focus-ring flex h-9 w-9 items-center justify-center rounded-full text-ink-muted hover:bg-surface-sunken hover:text-red-500">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6 lg:p-8">
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}
