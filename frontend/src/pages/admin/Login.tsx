import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Loader2 } from 'lucide-react';
import { adminPost } from './api';

export default function AdminLogin() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminPost('/api/admin/login', { email, password });
      nav('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm rounded-mat-lg border border-line bg-surface-raised p-8 shadow-mat-3">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-contrast">
            <BarChart3 size={22} aria-hidden />
          </span>
          <div>
            <p className="font-display font-bold">Stratascend Admin</p>
            <p className="text-xs text-ink-faint">CMS sign in</p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
            <input id="email" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)}
              className="focus-ring w-full rounded-mat border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-ink-faint" placeholder="admin@stratascendanalytics.com" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="focus-ring w-full rounded-mat border border-line bg-surface px-4 py-2.5 text-sm" />
          </div>
          {error && <p className="text-sm font-medium text-red-500" role="alert">{error}</p>}
          <button type="submit" disabled={busy}
            className="focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5 disabled:opacity-60">
            {busy && <Loader2 size={15} className="animate-spin" aria-hidden />} {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-ink-faint">Demo: admin@stratascendanalytics.com / Admin@12345</p>
      </div>
    </div>
  );
}
