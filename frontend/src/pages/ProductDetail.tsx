import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShoppingCart } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { Badge, EmptyState, Price, Spinner } from '../components/ui';
import { fetchProduct } from '../lib/catalog';
import type { Product } from '../lib/types';
import { useCart } from '../context/cart';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const { add } = useCart();

  useEffect(() => {
    setProduct(undefined);
    fetchProduct(slug).then((p) => setProduct(p ?? null));
  }, [slug]);

  return (
    <PageTransition>
      <Container className="py-14">
        <Link to="/products" className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-primary">
          <ArrowLeft size={15} aria-hidden /> All products
        </Link>
        {product === undefined ? (
          <Spinner />
        ) : product === null ? (
          <div className="mt-8"><EmptyState title="Product not found" hint="It may have been unpublished." /></div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <div className="flex items-center gap-2">
                <Badge>{product.type}</Badge>
                {product.category && <Badge tone="accent">{product.category}</Badge>}
              </div>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{product.title}</h1>
              <div
                className="prose mt-6 max-w-none text-ink-muted dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: product.description_html || '<p></p>' }}
              />
              {product.tags?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {product.tags.map((t) => (
                    <span key={t} className="rounded-full bg-surface-sunken px-3 py-1 text-xs text-ink-muted">#{t}</span>
                  ))}
                </div>
              )}
              <ul className="mt-8 space-y-2.5 text-sm text-ink-muted">
                {['Instant download after payment', 'Lifetime access to updates', 'Secure checkout via Paystack', 'Receipt emailed to you'].map((f) => (
                  <li key={f} className="flex items-center gap-2"><CheckCircle2 size={16} className="text-accent" aria-hidden /> {f}</li>
                ))}
              </ul>
            </div>
            <aside className="h-fit rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 lg:sticky lg:top-24">
              <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">Price</p>
              <Price cents={product.price_cents} currency={product.currency} className="mt-1 font-display text-4xl font-extrabold text-primary" />
              <button
                type="button"
                onClick={() => add({ kind: 'product', id: product.id, title: product.title, slug: product.slug, price_cents: product.price_cents })}
                className="focus-ring mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5"
              >
                <ShoppingCart size={17} aria-hidden /> Add to cart
              </button>
              <Link to="/checkout" className="focus-ring mt-3 flex w-full items-center justify-center rounded-full bg-surface-sunken px-6 py-3 text-sm font-semibold hover:text-primary">
                Go to checkout
              </Link>
              <p className="mt-4 text-center text-xs text-ink-faint">Payments are processed securely by Paystack.</p>
            </aside>
          </div>
        )}
      </Container>
    </PageTransition>
  );
}
