import { useEffect, useState } from 'react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { TrainingCard } from '../components/Cards';
import { fetchTrainings } from '../lib/catalog';
import type { Training } from '../lib/types';

export default function Trainings() {
  const [trainings, setTrainings] = useState<Training[] | null>(null);

  useEffect(() => {
    fetchTrainings().then(setTrainings);
  }, []);

  return (
    <PageTransition>
      <PageHero title="Training" sub="Live online courses, corporate bootcamps and self-paced learning — enroll in minutes." />
      <Container className="py-14">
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
      </Container>
    </PageTransition>
  );
}
