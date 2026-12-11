import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Users, ArrowRight, ArrowUpRight, Globe, ShoppingCart, GraduationCap } from 'lucide-react';
import { PLATFORMS, PRODUCT_TYPES, domainOf, priceLabel, primaryAction } from '../lib/products';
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
  const info = PRODUCT_TYPES[p.type] ?? PRODUCT_TYPES.template;
  const Icon = info.icon;
  const action = primaryAction(p);
  const domain = domainOf(p.app_url);
  const [imgOk, setImgOk] = useState(true);
  const btn =
    'focus-ring relative z-10 inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5';
  return (
    <motion.article {...cardMotion} transition={{ ...cardMotion.transition, delay: (index % 3) * 0.07 }} className={`${cardCls} relative`}>
      <div className={`relative flex h-36 items-end bg-gradient-to-br p-5 text-white ${info.cover}`}>
        {p.images?.[0] && imgOk ? (
          <img src={p.images[0]} alt="" loading="lazy" onError={() => setImgOk(false)} className="absolute inset-0 h-full w-full object-cover opacity-90" />
        ) : (
          <Icon size={64} strokeWidth={1.25} className="absolute right-4 top-4 opacity-25" aria-hidden />
        )}
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
          <Icon size={13} aria-hidden /> {info.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug">
          {/* Whole card is clickable through this link's ::after; buttons sit above it. */}
          <Link to={`/products/${p.slug}`} className="focus-ring rounded after:absolute after:inset-0 hover:text-primary">{p.title}</Link>
        </h3>
        {p.tagline && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{p.tagline}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-faint">
          {domain && (
            <span className="inline-flex items-center gap-1"><Globe size={12} aria-hidden /> {domain}</span>
          )}
          {!!p.platforms?.length && <span>{p.platforms.map((pl) => PLATFORMS[pl]).join(' · ')}</span>}
          {!domain && !p.platforms?.length && <span>{p.category ?? info.label}</span>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="font-display text-lg font-extrabold text-primary">{priceLabel(p)}</span>
          {action.kind === 'cart' ? (
            <button type="button" onClick={() => add({ kind: 'product', id: p.id, title: p.title, slug: p.slug, price_cents: p.price_cents })} className={btn}>
              <ShoppingCart size={14} aria-hidden /> Add
            </button>
          ) : action.kind === 'external' ? (
            <a href={action.href} target="_blank" rel="noopener noreferrer" className={btn}>
              Visit <ArrowUpRight size={13} aria-hidden />
            </a>
          ) : (
            <Link to={action.href ?? '/contact'} className={btn}>
              Enquire <ArrowRight size={13} aria-hidden />
            </Link>
          )}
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
