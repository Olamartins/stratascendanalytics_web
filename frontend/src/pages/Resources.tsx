import { useEffect, useMemo, useState } from 'react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { ResourceCard } from '../components/Cards';
import { fetchResources } from '../lib/catalog';
import type { Resource } from '../lib/types';

const KINDS = [
  { key: '', label: 'All' },
  { key: 'powerbi', label: 'Power BI' },
  { key: 'excel', label: 'Excel' },
  { key: 'ebook', label: 'Ebooks' },
];

export default function Resources() {
  const [kind, setKind] = useState('');
  const [resources, setResources] = useState<Resource[] | null>(null);

  useEffect(() => {
    fetchResources(kind || undefined).then(setResources);
  }, [kind]);

  const list = useMemo(() => resources ?? [], [resources]);

  return (
    <PageTransition>
      <PageHero title="Resources" sub="Ready-to-use Power BI dashboards, Excel templates and ebooks — buy once, download instantly." />
      <Container className="py-14">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {KINDS.map((k) => (
            <button
              key={k.key}
              type="button"
              onClick={() => setKind(k.key)}
              aria-pressed={kind === k.key}
              className={`focus-ring rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                kind === k.key ? 'bg-primary text-primary-contrast shadow-mat-1' : 'bg-surface-raised text-ink-muted shadow-mat-1 hover:text-ink'
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="mt-10">
          {!resources ? (
            <Spinner />
          ) : list.length === 0 ? (
            <EmptyState title="No resources in this category yet" hint="Check the other tabs or check back soon." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((r, i) => (
                <ResourceCard key={r.id} r={r} index={i} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
