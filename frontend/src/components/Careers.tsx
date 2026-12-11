import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Briefcase, CalendarClock, MapPin, Radar } from 'lucide-react';
import Container from './Container';
import { useJobs } from '../lib/useJobs';
import { closingLabel, daysLeft, employmentLabel, whereLabel } from '../lib/jobs';
import type { Job } from '../lib/types';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

export function JobMeta({ job, className = '' }: { job: Job; className?: string }) {
  const soon = job.closing_date != null && daysLeft(job.closing_date) <= 7;
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-muted ${className}`}>
      <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden /> {whereLabel(job)}</span>
      <span className="inline-flex items-center gap-1"><Briefcase size={13} aria-hidden /> {employmentLabel(job.employment_type)}</span>
      <span className={`inline-flex items-center gap-1 ${soon ? 'font-semibold text-amber-700 dark:text-amber-300' : ''}`}>
        <CalendarClock size={13} aria-hidden /> {closingLabel(job.closing_date)}
      </span>
    </p>
  );
}

/** The "radar" shown when nothing is open: a quiet, friendly way of saying "not hiring right now". */
export function NoVacancies({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-mat-lg border border-dashed border-line bg-surface-raised text-center ${compact ? 'px-6 py-10' : 'px-6 py-16'}`}>
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/15 [animation-duration:2.4s]" />
        <span className="absolute inset-3 rounded-full bg-primary/10" />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-contrast shadow-mat-2">
          <Radar size={22} />
        </span>
      </div>
      <h3 className="mt-5 font-display text-xl font-bold">No vacancies right now</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        We&apos;re not hiring at the moment, but our radar is always on. New roles are posted here first, so check back soon.
      </p>
    </div>
  );
}

/** Careers section for the Home page: up to three open roles, or a "no vacancies" note. */
export function CareersTeaser() {
  const jobs = useJobs();
  const shown = jobs?.slice(0, 3) ?? [];
  const count = jobs?.length ?? 0;

  return (
    <section className="py-20" aria-labelledby="careers-heading">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center">
          <motion.div {...fadeUp}>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-700 dark:bg-primary-100 dark:text-primary-300">
              <Briefcase size={13} aria-hidden /> Careers
            </p>
            <h2 id="careers-heading" className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Turn data into your <span className="text-primary">career story.</span>
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-muted">
              Join a remote-first team of analysts, trainers and VizNerd creatives helping organisations make smarter decisions.
            </p>
            {jobs !== undefined && (
              <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold" role="status">
                <span className={`h-2.5 w-2.5 rounded-full ${count ? 'animate-pulse bg-accent' : 'bg-ink-faint'}`} aria-hidden />
                {jobs === null ? 'See our careers page for open roles' : count ? `${count} open ${count === 1 ? 'role' : 'roles'}` : 'Not hiring right now'}
              </p>
            )}
            <div className="mt-6">
              <Link to="/careers" className="focus-ring inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5">
                {count ? 'See all open roles' : 'Visit our careers page'} <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
          </motion.div>

          <div>
            {jobs === undefined ? (
              <div className="grid gap-3" aria-hidden>
                {[0, 1].map((i) => <div key={i} className="h-28 animate-pulse rounded-mat bg-surface-sunken" />)}
              </div>
            ) : count === 0 ? (
              <motion.div {...fadeUp}>
                <NoVacancies compact />
              </motion.div>
            ) : (
              <ul className="grid gap-3">
                {shown.map((job, i) => (
                  <motion.li key={job.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.08 }}>
                    <Link
                      to={`/careers#job-${job.id}`}
                      className="focus-ring group relative flex items-center gap-4 overflow-hidden rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-mat-3"
                    >
                      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary to-accent opacity-0 transition-opacity group-hover:opacity-100" />
                      <div className="min-w-0 flex-1">
                        {job.team && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{job.team}</p>}
                        <h3 className="mt-0.5 font-display text-lg font-bold leading-snug">{job.title}</h3>
                        <JobMeta job={job} className="mt-2" />
                      </div>
                      <ArrowRight size={18} className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
                    </Link>
                  </motion.li>
                ))}
                {count > shown.length && (
                  <li className="text-sm text-ink-muted">
                    + {count - shown.length} more on the <Link to="/careers" className="font-semibold text-primary hover:underline">careers page</Link>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
