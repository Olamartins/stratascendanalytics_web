import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, GraduationCap, User, Users } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, Price, Spinner } from '../components/ui';
import { fetchTraining } from '../lib/catalog';
import type { Training } from '../lib/types';
import { useCart } from '../context/cart';

export default function TrainingDetail() {
  const { slug = '' } = useParams();
  const [training, setTraining] = useState<Training | null | undefined>(undefined);
  const { add } = useCart();

  useEffect(() => {
    setTraining(undefined);
    fetchTraining(slug).then((t) => setTraining(t ?? null));
  }, [slug]);

  return (
    <PageTransition>
      <Container className="py-14">
        <Link to="/training" className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-primary">
          <ArrowLeft size={15} aria-hidden /> All trainings
        </Link>
        {training === undefined ? (
          <Spinner />
        ) : training === null ? (
          <div className="mt-8"><EmptyState title="Training not found" /></div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{training.title}</h1>
              <div className="prose mt-6 max-w-none text-ink-muted dark:prose-invert" dangerouslySetInnerHTML={{ __html: training.description_html || '<p></p>' }} />

              <h2 className="mt-10 font-display text-xl font-bold">Syllabus</h2>
              <div className="prose mt-4 max-w-none text-ink-muted dark:prose-invert" dangerouslySetInnerHTML={{ __html: training.syllabus_html || '<p>Details coming soon.</p>' }} />

              <h2 className="mt-10 font-display text-xl font-bold">Schedule</h2>
              <ul className="mt-4 space-y-3">
                {(training.schedules ?? []).map((s, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-mat border border-line bg-surface-raised px-4 py-3 text-sm shadow-mat-1">
                    <span className="flex items-center gap-1.5 font-semibold"><CalendarDays size={15} className="text-primary" aria-hidden /> {s.start}{s.end ? ` → ${s.end}` : ''}</span>
                    <span className="text-ink-muted">{s.time}</span>
                    <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">{s.mode}</span>
                  </li>
                ))}
              </ul>

              <h2 className="mt-10 font-display text-xl font-bold">Trainers</h2>
              <ul className="mt-4 space-y-3">
                {(training.trainers ?? []).map((t) => (
                  <li key={t.name} className="flex items-center gap-3 rounded-mat border border-line bg-surface-raised px-4 py-3 shadow-mat-1">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-700 dark:bg-primary-100 dark:text-primary-300"><User size={18} aria-hidden /></span>
                    <div>
                      <p className="text-sm font-bold">{t.name}</p>
                      <p className="text-xs text-ink-faint">{t.bio}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <aside className="h-fit rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 lg:sticky lg:top-24">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-100 dark:text-primary-300">
                <GraduationCap size={13} aria-hidden /> Live training
              </span>
              <p className="mt-4 text-xs font-medium uppercase tracking-wider text-ink-faint">Price per seat</p>
              <Price cents={training.price_cents} currency={training.currency} className="mt-1 font-display text-4xl font-extrabold text-primary" />
              {training.capacity != null && (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-muted">
                  <Users size={15} aria-hidden /> {Math.max(0, training.capacity - training.enrolled_count)} of {training.capacity} seats left
                </p>
              )}
              <button
                type="button"
                onClick={() => add({ kind: 'training', id: training.id, title: training.title, slug: training.slug, price_cents: training.price_cents })}
                className="focus-ring mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5"
              >
                Enroll now
              </button>
              <Link to="/checkout" className="focus-ring mt-3 flex w-full items-center justify-center rounded-full bg-surface-sunken px-6 py-3 text-sm font-semibold hover:text-primary">
                Go to checkout
              </Link>
            </aside>
          </div>
        )}
      </Container>
    </PageTransition>
  );
}
