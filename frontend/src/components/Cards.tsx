import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Users, ArrowRight, ShoppingCart, GraduationCap } from 'lucide-react';
import type { Product, Resource, Training } from '../lib/types';
import { Badge, Price } from './ui';
import { useCart } from '../context/cart';

const cardMotion = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  whileHover: { y: -6 },
  transition: { duration: 0.4, ease: [0.2, 0, 0, 1] as const },
};

const cardCls =
  'group flex flex-col overflow-hidden rounded-mat border border-line bg-surface-raised shadow-mat-1 transition-shadow hover:shadow-mat-3';

function Cover({ label, kind }: { label: string; kind: string }) {
  return (
    <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900 text-primary-contrast">
      <span className="font-display text-4xl font-extrabold opacity-90" aria-hidden>
        {label}
      </span>
      <span className="absolute left-3 top-3"><Badge tone="accent">{kind}</Badge></span>
    </div>
  );
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const { add } = useCart();
  return (
    <motion.article {...cardMotion} transition={{ ...cardMotion.transition, delay: (index % 3) * 0.07 }} className={cardCls}>
      <Link to={`/products/${p.slug}`} aria-label={p.title}>
        <Cover label={p.title.slice(0, 2).toUpperCase()} kind={p.type} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug">
          <Link to={`/products/${p.slug}`} className="focus-ring rounded hover:text-primary">{p.title}</Link>
        </h3>
        <p className="mt-1 text-xs text-ink-faint">{p.category ?? 'Digital product'}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Price cents={p.price_cents} currency={p.currency} className="font-display text-lg font-extrabold text-primary" />
          <button
            type="button"
            onClick={() => add({ kind: 'product', id: p.id, title: p.title, slug: p.slug, price_cents: p.price_cents })}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5"
          >
            <ShoppingCart size={14} aria-hidden /> Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ResourceCard({ r, index = 0 }: { r: Resource; index?: number }) {
  const { add } = useCart();
  return (
    <motion.article {...cardMotion} transition={{ ...cardMotion.transition, delay: (index % 3) * 0.07 }} className={cardCls}>
      <Link to={`/resources/${r.slug}`} aria-label={r.title}>
        <Cover label={r.title.slice(0, 2).toUpperCase()} kind={r.kind} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug">
          <Link to={`/resources/${r.slug}`} className="focus-ring rounded hover:text-primary">{r.title}</Link>
        </h3>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Price cents={r.price_cents} currency={r.currency} className="font-display text-lg font-extrabold text-primary" />
          <button
            type="button"
            onClick={() => add({ kind: 'resource', id: r.id, title: r.title, slug: r.slug, price_cents: r.price_cents })}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-white shadow-mat-1 transition-transform hover:-translate-y-0.5"
          >
            <ShoppingCart size={14} aria-hidden /> Buy
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function TrainingCard({ t, index = 0 }: { t: Training; index?: number }) {
  const { add } = useCart();
  const seatsLeft = t.capacity != null ? Math.max(0, t.capacity - t.enrolled_count) : null;
  return (
    <motion.article {...cardMotion} transition={{ ...cardMotion.transition, delay: (index % 3) * 0.07 }} className={cardCls}>
      <div className="flex h-40 flex-col justify-center gap-2 bg-gradient-to-br from-accent to-primary-700 p-5 text-white">
        <GraduationCap size={28} aria-hidden />
        <p className="font-display text-lg font-bold leading-snug">{t.title}</p>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="space-y-1.5 text-sm text-ink-muted">
          {t.schedules?.[0] && (
            <p className="flex items-center gap-2"><CalendarDays size={15} aria-hidden /> {t.schedules[0].start} — {t.schedules[0].time}</p>
          )}
          {seatsLeft != null && (
            <p className="flex items-center gap-2"><Users size={15} aria-hidden /> {seatsLeft} of {t.capacity} seats left</p>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Price cents={t.price_cents} currency={t.currency} className="font-display text-lg font-extrabold text-primary" />
          <div className="flex gap-2">
            <Link to={`/training/${t.slug}`} className="focus-ring inline-flex items-center gap-1 rounded-full bg-surface-sunken px-3.5 py-2 text-xs font-semibold hover:text-primary">
              Details <ArrowRight size={13} aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => add({ kind: 'training', id: t.id, title: t.title, slug: t.slug, price_cents: t.price_cents })}
              className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5"
            >
              Enroll
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
