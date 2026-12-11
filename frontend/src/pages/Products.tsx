import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { ProductCard } from '../components/Cards';
import { fetchProducts } from '../lib/catalog';
import { PRODUCT_TYPES, TYPE_ORDER } from '../lib/products';
import type { Product, ProductType } from '../lib/types';

/** Sections shown on the unfiltered page, in order. */
const GROUPS: { key: 'software' | 'service' | 'download'; title: string; sub: string }[] = [
  { key: 'software', title: 'Software', sub: 'SaaS platforms, web apps and desktop applications we build and run.' },
  { key: 'service', title: 'Solutions & services', sub: 'Done-for-you analytics engagements, tailored to your business.' },
  { key: 'download', title: 'Templates & ebooks', sub: 'Instant downloads: Power BI and Excel templates, guides and playbooks.' },
];

export default function Products() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [params, setParams] = useSearchParams();
  const type = (params.get('type') ?? '') as ProductType | '';
  const [q, setQ] = useState('');

  useEffect(() => {
    fetchProducts().then(setProducts);
  }, []);

  const setType = (t: string) => {
    const next = new URLSearchParams(params);
    if (t) next.set('type', t);
    else next.delete('type');
    setParams(next, { replace: true });
  };

  // Only offer filters for types that have products.
  const available = useMemo(() => TYPE_ORDER.filter((t) => products?.some((p) => p.type === t)), [products]);

  const filtered = useMemo(() => {
    if (!products) return [];
    const needle = q.trim().toLowerCase();
    return products.filter(
      (p) =>
        (!type || p.type === type) &&
        (!needle ||
          [p.title, p.tagline, p.category, p.app_url, ...(p.tags ?? [])].some((v) => v && String(v).toLowerCase().includes(needle))),
    );
  }, [products, type, q]);

  const grouped = !type && !q.trim();

  return (
    <PageTransition>
      <PageHero title="Products" sub="Software, analytics solutions and ready-to-use templates: built to help your business decide faster." />
      <Container className="py-14">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            {(['', ...available] as const).map((t) => (
              <button
                key={t || 'all'}
                type="button"
                onClick={() => setType(t)}
                aria-pressed={type === t}
                className={`focus-ring rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  type === t ? 'bg-primary text-primary-contrast shadow-mat-1' : 'bg-surface-raised text-ink-muted shadow-mat-1 hover:text-ink'
                }`}
              >
                {t ? PRODUCT_TYPES[t].plural : 'All'}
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
          ) : grouped ? (
            <div className="space-y-14">
              {GROUPS.map((g) => {
                const items = TYPE_ORDER.flatMap((t) => (PRODUCT_TYPES[t].group === g.key ? filtered.filter((p) => p.type === t) : []));
                if (!items.length) return null;
                return (
                  <section key={g.key} aria-labelledby={`grp-${g.key}`}>
                    <h2 id={`grp-${g.key}`} className="font-display text-2xl font-extrabold tracking-tight">{g.title}</h2>
                    <p className="mt-1 text-sm text-ink-muted">{g.sub}</p>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
            </div>
          )}
        </div>
      </Container>
    </PageTransition>
  );
}
