import { useEffect, useMemo, useState } from 'react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { ProductCard } from '../components/Cards';
import { fetchProducts } from '../lib/catalog';
import type { Product } from '../lib/types';

const TYPES = [
  { key: '', label: 'All' },
  { key: 'ebook', label: 'Ebooks' },
  { key: 'template', label: 'Templates' },
  { key: 'solution', label: 'Solutions' },
];

export default function Products() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [type, setType] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    return products.filter(
      (p) =>
        (!type || p.type === type) &&
        (!q || p.title.toLowerCase().includes(q.toLowerCase()) || (p.tags ?? []).some((t) => t.includes(q.toLowerCase()))),
    );
  }, [products, type, q]);

  return (
    <PageTransition>
      <PageHero title="Products" sub="Digital products and solutions — ebooks, Power BI & Excel templates, and done-for-you analytics engagements." />
      <Container className="py-14">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            {TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setType(t.key)}
                aria-pressed={type === t.key}
                className={`focus-ring rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  type === t.key ? 'bg-primary text-primary-contrast shadow-mat-1' : 'bg-surface-raised text-ink-muted shadow-mat-1 hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products…"
            aria-label="Search products"
            className="focus-ring ml-auto w-full max-w-xs rounded-full border border-line bg-surface-raised px-4 py-2 text-sm shadow-mat-1 placeholder:text-ink-faint"
          />
        </div>
        <div className="mt-10">
          {!products ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <EmptyState title="No products match" hint="Try a different filter or search term." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
