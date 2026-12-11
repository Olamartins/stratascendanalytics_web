import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, GraduationCap, Laptop, Palette } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { PageHero, Spinner } from '../components/ui';
import { JobMeta, NoVacancies } from '../components/Careers';
import { useJobs } from '../lib/useJobs';
import { applyHref, lines } from '../lib/jobs';
import type { Job } from '../lib/types';

const PERKS = [
  { icon: Laptop, title: 'Remote-first', text: 'We work mainly online, so great work can happen from wherever you do your best thinking.' },
  { icon: GraduationCap, title: 'Always learning', text: 'Training is part of what we do. Expect to grow your skills in Excel, Power BI, Tableau and beyond.' },
  { icon: Palette, title: 'Data meets design', text: 'Work alongside analysts, trainers and the VizNerd creative team on projects that matter.' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

function Bullets({ title, text }: { title: string; text: string | null }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <div>
      <h4 className="font-display text-sm font-bold uppercase tracking-wider text-ink">{title}</h4>
      <ul className="mt-3 space-y-2">
        {items.map((l, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink-muted">
            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-primary to-accent" />
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}

function JobCard({ job, open, onToggle }: { job: Job; open: boolean; onToggle: () => void }) {
  const href = applyHref(job);
  const external = href?.startsWith('http');
  const panelId = `job-${job.id}-details`;
  return (
    <motion.article
      id={`job-${job.id}`}
      {...fadeUp}
      className={`scroll-mt-24 overflow-hidden rounded-mat-lg border bg-surface-raised shadow-mat-1 transition-shadow ${open ? 'border-primary/40 shadow-mat-3' : 'border-line hover:shadow-mat-2'}`}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={panelId} className="focus-ring flex w-full items-start gap-4 p-5 text-left sm:p-6">
        <div className="min-w-0 flex-1">
          {job.team && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{job.team}</p>}
          <h3 className="mt-0.5 font-display text-xl font-bold">{job.title}</h3>
          <JobMeta job={job} className="mt-2" />
          {job.summary && <p className="mt-3 text-sm leading-relaxed text-ink-muted">{job.summary}</p>}
        </div>
        <span className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform ${open ? 'rotate-180 bg-primary text-primary-contrast' : 'bg-surface-sunken'}`} aria-hidden>
          <ChevronDown size={18} />
        </span>
        <span className="sr-only">{open ? 'Hide details' : 'Show details'}</span>
      </button>

      {open && (
        <div id={panelId} className="border-t border-line px-5 pb-6 pt-5 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Bullets title="What you’ll do" text={job.responsibilities} />
            <Bullets title="What we’re looking for" text={job.requirements} />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {href && (
              <a
                href={href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="focus-ring inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5"
              >
                Apply for this role <ArrowUpRight size={16} aria-hidden />
                {external && <span className="sr-only">(opens in a new tab)</span>}
              </a>
            )}
            {job.salary && <p className="text-sm font-semibold">Pay: <span className="font-normal text-ink-muted">{job.salary}</span></p>}
            {!external && job.apply_email && (
              <p className="text-xs text-ink-faint">
                Or email your CV to <a href={href ?? undefined} className="font-medium text-primary hover:underline">{job.apply_email}</a> with the job title as the subject.
              </p>
            )}
          </div>
        </div>
      )}
    </motion.article>
  );
}

export default function Careers() {
  const jobs = useJobs();
  const { hash } = useLocation();
  const [openId, setOpenId] = useState<number | null>(null);
  const [team, setTeam] = useState<string>('All');

  useEffect(() => {
    document.title = 'Careers — Stratascend Analytics';
  }, []);

  // /careers#job-12 (from the Home page) opens that role and scrolls to it.
  useEffect(() => {
    const m = /^#job-(\d+)$/.exec(hash);
    if (!m || !jobs) return;
    const id = Number(m[1]);
    if (!jobs.some((j) => j.id === id)) return;
    setOpenId(id);
    const t = window.setTimeout(() => document.getElementById(`job-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    return () => window.clearTimeout(t);
  }, [hash, jobs]);

  const teams = useMemo(() => {
    const t = Array.from(new Set((jobs ?? []).map((j) => j.team).filter((x): x is string => !!x)));
    return t.length > 1 ? ['All', ...t] : [];
  }, [jobs]);
  const visible = (jobs ?? []).filter((j) => team === 'All' || j.team === team);

  return (
    <PageTransition>
      <PageHero title="Careers at Stratascend" sub="Help organisations turn data into decisions, and grow your own story along the way." />
      <Container className="py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {PERKS.map((p, i) => (
            <motion.div
              key={p.title}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.08 }}
              whileHover={{ y: -5 }}
              className="rounded-mat border border-line bg-surface-raised p-6 shadow-mat-1 transition-shadow hover:shadow-mat-2"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-mat-1">
                <p.icon size={20} aria-hidden />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{p.text}</p>
            </motion.div>
          ))}
        </div>

        <section className="mt-16" aria-labelledby="open-roles">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="open-roles" className="font-display text-3xl font-bold tracking-tight">Open roles</h2>
              {jobs && jobs.length > 0 && (
                <p className="mt-2 text-ink-muted">
                  {jobs.length} {jobs.length === 1 ? 'vacancy' : 'vacancies'} open now. Tap a role to see the details and apply.
                </p>
              )}
            </div>
            {teams.length > 0 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by team">
                {teams.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTeam(t)}
                    aria-pressed={team === t}
                    className={`focus-ring rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${team === t ? 'bg-primary text-primary-contrast' : 'bg-surface-sunken text-ink-muted hover:text-ink'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8">
            {jobs === undefined ? (
              <Spinner />
            ) : jobs === null ? (
              <p className="rounded-mat border border-line bg-surface-raised px-6 py-10 text-center text-ink-muted" role="alert">
                We couldn&apos;t load the open roles just now. Please refresh the page in a moment.
              </p>
            ) : jobs.length === 0 ? (
              <NoVacancies />
            ) : (
              <div className="grid gap-4">
                {visible.map((job) => (
                  <JobCard key={job.id} job={job} open={openId === job.id} onToggle={() => setOpenId((o) => (o === job.id ? null : job.id))} />
                ))}
              </div>
            )}
          </div>
        </section>
      </Container>
    </PageTransition>
  );
}
