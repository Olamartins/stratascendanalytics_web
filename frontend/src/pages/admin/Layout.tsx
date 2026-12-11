import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase, FileText, GraduationCap, Image as ImageIcon, LayoutDashboard, LogOut,
  Menu, MessageSquareQuote, Package, ShoppingBag, ScrollText, Settings, ShoppingCart, Users, X,
} from 'lucide-react';
import { adminGet, adminPost } from './api';
import ThemeToggle from '../../components/ThemeToggle';
import Logo from '../../components/Logo';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/pages', label: 'Pages & Blog', icon: FileText },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/resources', label: 'Resources', icon: ShoppingBag },
  { to: '/admin/trainings', label: 'Trainings', icon: GraduationCap },
  { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/admin/vacancies', label: 'Vacancies', icon: Briefcase },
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
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the drawer on navigation; lock page scroll and allow Escape while it is open.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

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

  const sidebar = (
    <>
      <div className="flex items-center gap-2 border-b border-line px-5 py-4">
        <Logo size="sm" sub="Admin CMS" />
        <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="focus-ring ml-auto flex h-9 w-9 items-center justify-center rounded-full text-ink-muted hover:bg-surface-sunken lg:hidden">
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors lg:py-2 ${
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
    </>
  );

  const current = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label ?? 'Admin';

  return (
    <div className="min-h-screen bg-surface lg:flex">
      {/* Desktop: fixed sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface-raised lg:flex">{sidebar}</aside>

      {/* Mobile / tablet: top bar + slide-out drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface-raised/95 px-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="admin-drawer"
          className="focus-ring flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-sunken"
        >
          <Menu size={20} />
        </button>
        <span className="truncate font-display text-base font-bold">{current}</span>
        <div className="ml-auto"><ThemeToggle /></div>
      </header>
      {/* `invisible` when closed keeps the links out of keyboard focus; the delay lets the slide-out finish. */}
      <div className={`fixed inset-0 z-50 transition-[visibility] duration-200 lg:hidden ${menuOpen ? 'visible' : 'invisible'}`}>
        <div onClick={() => setMenuOpen(false)} className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${menuOpen ? 'opacity-100' : 'opacity-0'}`} />
        <aside
          id="admin-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Admin menu"
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface-raised shadow-mat-3 transition-transform duration-200 ease-out ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          {sidebar}
        </aside>
      </div>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet context={{ user }} />
      </main>
    </div>
  );
}
