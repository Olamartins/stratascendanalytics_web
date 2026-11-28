import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-ink-muted" role="status">
      <Loader2 className="animate-spin" size={20} aria-hidden /> <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-mat border border-dashed border-line bg-surface-raised p-10 text-center">
      <p className="font-display font-semibold">{title}</p>
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
    </div>
  );
}

export function Badge({ children, tone = 'primary' }: { children: React.ReactNode; tone?: 'primary' | 'accent' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        tone === 'accent' ? 'bg-accent/10 text-accent' : 'bg-primary-50 text-primary-700 dark:bg-primary-100 dark:text-primary-300'
      }`}
    >
      {children}
    </span>
  );
}

export function SectionHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
      className="flex flex-wrap items-end justify-between gap-4"
    >
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-3 text-lg text-ink-muted">{sub}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function CtaLink({ to, children, variant = 'primary' }: { to: string; children: React.ReactNode; variant?: 'primary' | 'ghost' }) {
  const base = 'focus-ring inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform hover:-translate-y-0.5';
  return (
    <Link to={to} className={`${base} ${variant === 'primary' ? 'bg-primary text-primary-contrast shadow-mat-2' : 'bg-surface-raised text-ink shadow-mat-1 hover:text-primary'}`}>
      {children}
    </Link>
  );
}

export function PageHero({ title, sub }: { title: string; sub?: string }) {
  return (
    <section className="border-b border-line bg-surface-sunken">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHead title={title} sub={sub} />
      </div>
    </section>
  );
}

export function Price({ cents, currency = 'NGN', className = '' }: { cents: number; currency?: string; className?: string }) {
  return (
    <span className={className}>
      {new Intl.NumberFormat('en-NG', { style: 'currency', currency }).format(cents / 100)}
    </span>
  );
}
