import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Container from './Container';
import Stars from './Stars';
import { fetchTestimonials } from '../lib/catalog';
import type { Testimonial } from '../lib/types';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

/**
 * "What our clients say", fed from Admin → Testimonials.
 * Renders nothing while loading or when no feedback is published, so visitors never see an empty section.
 *   variant="home"  — its own full-width section with the average rating
 *   variant="inline" — a heading + grid inside an existing page container (About)
 */
export default function Testimonials({ variant = 'home', limit }: { variant?: 'home' | 'inline'; limit?: number }) {
  const [items, setItems] = useState<Testimonial[]>([]);

  useEffect(() => {
    let alive = true;
    fetchTestimonials().then((t) => alive && setItems(t));
    return () => {
      alive = false;
    };
  }, []);

  if (items.length === 0) return null;

  const shown = limit ? items.slice(0, limit) : items;
  const rated = items.filter((t) => t.rating);
  const average = rated.length ? Math.round((rated.reduce((s, t) => s + (t.rating ?? 0), 0) / rated.length) * 2) / 2 : null;
  const cols = shown.length >= 4 && variant === 'inline' ? 'md:grid-cols-2 lg:grid-cols-4' : shown.length === 2 ? 'md:grid-cols-2' : shown.length >= 3 ? 'md:grid-cols-3' : '';

  const grid = (
    <div className={`grid gap-5 ${cols}`}>
      {shown.map((t, i) => (
        <motion.figure
          key={t.id}
          {...fadeUp}
          transition={{ ...fadeUp.transition, delay: (i % 4) * 0.07 }}
          className="flex flex-col rounded-mat border border-line bg-surface-raised p-6 shadow-mat-1"
        >
          <Stars value={t.rating} />
          <blockquote className={`${t.rating ? 'mt-3' : ''} flex-1 text-sm leading-relaxed text-ink-muted`}>“{t.quote}”</blockquote>
          <figcaption className="mt-5">
            <p className="font-display text-sm font-bold">{t.name}</p>
            {(t.role || t.company) && <p className="text-xs text-ink-faint">{[t.role, t.company].filter(Boolean).join(', ')}</p>}
          </figcaption>
        </motion.figure>
      ))}
    </div>
  );

  if (variant === 'inline') {
    return (
      <section aria-labelledby="testimonials-heading" className="mt-16">
        <h2 id="testimonials-heading" className="font-display text-2xl font-bold">What our clients say</h2>
        <div className="mt-8">{grid}</div>
      </section>
    );
  }

  return (
    <section aria-labelledby="testimonials-heading" className="py-20">
      <Container>
        <motion.div {...fadeUp} className="max-w-2xl">
          <h2 id="testimonials-heading" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">What our clients say</h2>
          {average && (
            <div className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
              <Stars value={average} size={16} />
              Rated {average} out of 5 by our clients
            </div>
          )}
        </motion.div>
        <div className="mt-10">{grid}</div>
      </Container>
    </section>
  );
}
