import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Eye, ShoppingCart } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { Badge, EmptyState, Price, Spinner } from '../components/ui';
import { fetchResource } from '../lib/catalog';
import type { Resource } from '../lib/types';
import { useCart } from '../context/cart';

export default function ResourceDetail() {
  const { slug = '' } = useParams();
  const [resource, setResource] = useState<Resource | null | undefined>(undefined);
  const { add } = useCart();

  useEffect(() => {
    setResource(undefined);
    fetchResource(slug).then((r) => setResource(r ?? null));
  }, [slug]);

  return (
    <PageTransition>
      <Container className="py-14">
        <Link to="/resources" className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-primary">
          <ArrowLeft size={15} aria-hidden /> All resources
        </Link>
        {resource === undefined ? (
          <Spinner />
        ) : resource === null ? (
          <div className="mt-8"><EmptyState title="Resource not found" /></div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <Badge tone="accent">{resource.kind}</Badge>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{resource.title}</h1>
              <div className="prose mt-6 max-w-none text-ink-muted dark:prose-invert" dangerouslySetInnerHTML={{ __html: resource.description_html || '<p></p>' }} />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
                  <Eye className="text-primary" size={20} aria-hidden />
                  <h2 className="mt-2 font-display text-sm font-bold">Preview</h2>
                  <p className="mt-1 text-sm text-ink-muted">See the layout, visuals and KPI structure before you buy.</p>
                </div>
                <div className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
                  <Download className="text-primary" size={20} aria-hidden />
                  <h2 className="mt-2 font-display text-sm font-bold">Instant download</h2>
                  <p className="mt-1 text-sm text-ink-muted">Files are delivered securely right after payment is confirmed.</p>
                </div>
              </div>
            </div>
            <aside className="h-fit rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 lg:sticky lg:top-24">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">Price</p>
              <Price cents={resource.price_cents} currency={resource.currency} className="mt-1 font-display text-4xl font-extrabold text-primary" />
              <button
                type="button"
                onClick={() => add({ kind: 'resource', id: resource.id, title: resource.title, slug: resource.slug, price_cents: resource.price_cents })}
                className="focus-ring mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-white shadow-mat-2 transition-transform hover:-translate-y-0.5"
              >
                <ShoppingCart size={17} aria-hidden /> Buy &amp; download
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
