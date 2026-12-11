import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Globe, MonitorPlay, ShoppingCart, Tag } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { Badge, EmptyState, Spinner } from '../components/ui';
import { fetchProduct } from '../lib/catalog';
import type { Product } from '../lib/types';
import { useCart } from '../context/cart';
import { PLATFORMS, PRODUCT_TYPES, domainOf, isSoftware, priceLabel, pricingOf, primaryAction } from '../lib/products';

/** Honest, model-specific notes under the buy button. */
function purchaseNotes(p: Product): string[] {
  const model = pricingOf(p);
  const domain = domainOf(p.app_url);
  if (model === 'subscription') return [domain ? `Sign up and choose your plan on ${domain}` : 'Sign up through our team'];
  if (model === 'free') return [p.type === 'desktop_app' ? 'Free download' : 'Free to use', domain ? `Hosted at ${domain}` : ''].filter(Boolean);
  if (model === 'quote') return ['Tell us what you need through the contact form', 'We reply with a tailored quote'];
  const delivery = p.type === 'desktop_app' ? 'Download link for the installer after payment' : p.type === 'solution' ? 'We contact you to schedule kick-off after payment' : 'Instant download after payment';
  return [delivery, 'Secure checkout via Paystack', 'Receipt emailed to you'];
}

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [shot, setShot] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const { add } = useCart();

  useEffect(() => {
    setProduct(undefined);
    setShot(0);
    setBroken([]);
    fetchProduct(slug).then((p) => setProduct(p ?? null));
  }, [slug]);

  const btnPrimary =
    'focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5';
  const btnSecondary =
    'focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-surface-sunken px-6 py-3 text-sm font-semibold hover:text-primary';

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
          (() => {
            const p = product;
            const info = PRODUCT_TYPES[p.type] ?? PRODUCT_TYPES.template;
            const Icon = info.icon;
            const action = primaryAction(p);
            const domain = domainOf(p.app_url);
            const software = isSoftware(p.type);
            const images = (p.images ?? []).filter((src) => !broken.includes(src));
            return (
              <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
                <div className="min-w-0">
                  <div className="flex items-start gap-4">
                    <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-mat-2 ${info.cover}`}>
                      <Icon size={26} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{info.label}</Badge>
                        {p.category && <Badge tone="accent">{p.category}</Badge>}
                        {p.version && <span className="text-xs text-ink-faint">v{p.version}</span>}
                      </div>
                      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{p.title}</h1>
                      {p.tagline && <p className="mt-2 text-lg text-ink-muted">{p.tagline}</p>}
                      {domain && (
                        <a href={p.app_url!} target="_blank" rel="noopener noreferrer" className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-primary hover:underline">
                          <Globe size={15} aria-hidden /> {domain} <ArrowUpRight size={14} aria-hidden />
                        </a>
                      )}
                    </div>
                  </div>

                  {images.length > 0 && (
                    <div className="mt-8">
                      <div className="overflow-hidden rounded-mat-lg border border-line bg-surface-sunken shadow-mat-1">
                        <img src={images[shot]} alt={`${p.title} screenshot ${shot + 1}`} className="aspect-video w-full object-cover" onError={() => { setBroken((b) => [...b, images[shot]]); setShot(0); }} />
                      </div>
                      {images.length > 1 && (
                        <div className="mt-3 flex gap-2 overflow-x-auto">
                          {images.map((src, i) => (
                            <button key={src + i} type="button" onClick={() => setShot(i)} aria-label={`Show screenshot ${i + 1}`} aria-pressed={i === shot}
                              className={`focus-ring h-16 w-28 shrink-0 overflow-hidden rounded-mat border-2 ${i === shot ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                              <img src={src} alt="" className="h-full w-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {!!p.features?.length && (
                    <section className="mt-10" aria-labelledby="features">
                      <h2 id="features" className="font-display text-xl font-bold">Key features</h2>
                      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2.5 rounded-mat border border-line bg-surface-raised p-3 text-sm shadow-mat-1">
                            <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden /> {f}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {p.description_html && (
                    <section className="mt-10" aria-label="Description">
                      <div className="prose max-w-none text-ink-muted dark:prose-invert" dangerouslySetInnerHTML={{ __html: p.description_html }} />
                    </section>
                  )}

                  {p.tags?.length > 0 && (
                    <div className="mt-8 flex flex-wrap items-center gap-2">
                      <Tag size={14} className="text-ink-faint" aria-hidden />
                      {p.tags.map((t) => (
                        <span key={t} className="rounded-full bg-surface-sunken px-3 py-1 text-xs text-ink-muted">#{t}</span>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="h-fit rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 lg:sticky lg:top-24">
                  <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">{pricingOf(p) === 'subscription' ? 'Pricing' : 'Price'}</p>
                  <p className="mt-1 font-display text-4xl font-extrabold text-primary">{priceLabel(p)}</p>

                  <div className="mt-6 space-y-3">
                    {action.kind === 'cart' ? (
                      <>
                        <button type="button" onClick={() => add({ kind: 'product', id: p.id, title: p.title, slug: p.slug, price_cents: p.price_cents })} className={btnPrimary}>
                          <ShoppingCart size={17} aria-hidden /> {action.label}
                        </button>
                        <Link to="/checkout" className={btnSecondary}>Go to checkout</Link>
                      </>
                    ) : action.kind === 'external' ? (
                      <a href={action.href} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                        {action.label} <ArrowUpRight size={17} aria-hidden />
                      </a>
                    ) : (
                      <Link to={action.href ?? '/contact'} className={btnPrimary}>{action.label}</Link>
                    )}
                    {p.demo_url && (
                      <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                        <MonitorPlay size={16} aria-hidden /> Live demo
                      </a>
                    )}
                    {action.kind === 'cart' && domain && (
                      <a href={p.app_url!} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                        Visit {domain} <ArrowUpRight size={15} aria-hidden />
                      </a>
                    )}
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                    {purchaseNotes(p).map((n) => (
                      <li key={n} className="flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden /> {n}</li>
                    ))}
                  </ul>

                  {software && !!p.platforms?.length && (
                    <div className="mt-6 border-t border-line pt-5">
                      <p className="text-xs font-medium uppercase tracking-wider text-ink-faint">Runs on</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.platforms.map((pl) => (
                          <span key={pl} className="rounded-full bg-surface-sunken px-3 py-1 text-xs font-medium">{PLATFORMS[pl]}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </aside>
              </div>
            );
          })()
        )}
      </Container>
    </PageTransition>
  );
}
