import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BarChart3, Code2, Database, Laptop, User, Users } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { TrainingCard } from '../components/Cards';
import { fetchTrainings } from '../lib/catalog';
import type { Training } from '../lib/types';

const DELIVERY = [
  { icon: User, title: 'Individual Training (One-on-One)', text: 'Personalized learning journeys.' },
  { icon: Users, title: 'Corporate Training (Teams/Groups)', text: 'Hands-on workshops tailored to organizational needs.' },
  { icon: Laptop, title: 'Self-Paced Learning', text: 'Flexible, high-quality content for independent learning.' },
];

const AREAS = [
  { icon: Database, title: 'Data & Business Intelligence Analysis' },
  { icon: BarChart3, title: 'Data Visualization (Excel, Power BI, Tableau)' },
  { icon: Code2, title: 'Web Design & Development' },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

export default function Trainings() {
  const [trainings, setTrainings] = useState<Training[] | null>(null);

  useEffect(() => {
    fetchTrainings().then(setTrainings);
  }, []);

  return (
    <PageTransition>
      <PageHero title="Training & Capacity Building" sub="Empowering people to drive transformation." />

      <Container className="pt-14">
        <motion.p {...fadeUp} className="max-w-3xl text-lg leading-relaxed text-ink-muted">
          Technology is only as powerful as the people using it. Our training programs are designed to equip individuals and teams with the
          skills to lead confidently in the digital era.
        </motion.p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <motion.section {...fadeUp} aria-labelledby="deliver-heading" className="rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-1">
            <h2 id="deliver-heading" className="font-display text-xl font-bold">What We Deliver</h2>
            <ul className="mt-5 space-y-4">
              {DELIVERY.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={19} aria-hidden /></span>
                  <div>
                    <p className="font-semibold">{title}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.section>

          <motion.section {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }} aria-labelledby="areas-heading" className="rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-1">
            <h2 id="areas-heading" className="font-display text-xl font-bold">Training Areas</h2>
            <ul className="mt-5 space-y-3">
              {AREAS.map(({ icon: Icon, title }) => (
                <li key={title} className="flex items-center gap-3 rounded-mat bg-surface-sunken px-4 py-3 text-sm font-medium">
                  <Icon size={18} className="shrink-0 text-accent" aria-hidden /> {title}
                </li>
              ))}
            </ul>
          </motion.section>
        </div>

        <motion.div {...fadeUp} className="mt-6 flex flex-col gap-3 rounded-mat-lg bg-primary px-6 py-6 text-primary-contrast shadow-mat-2 sm:flex-row sm:items-center sm:px-8">
          <Award size={28} className="shrink-0 opacity-90" aria-hidden />
          <p className="text-base sm:text-lg">
            <strong className="font-display">Why Choose Us:</strong> We don’t just teach skills—we build capabilities that last.
          </p>
        </motion.div>
      </Container>

      <Container className="py-14">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Available trainings</h2>
        <p className="mt-1 text-sm text-ink-muted">Live online courses, corporate bootcamps and self-paced learning — enroll in minutes.</p>
        <div className="mt-8">
          {!trainings ? (
            <Spinner />
          ) : trainings.length === 0 ? (
            <EmptyState title="No trainings open right now" hint="New cohorts are announced on our blog." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {trainings.map((t, i) => (
                <TrainingCard key={t.id} t={t} index={i} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
