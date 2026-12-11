import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Trash2 } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Price } from '../components/ui';
import { useCart } from '../context/cart';
import { apiPost } from '../lib/catalog';

export default function Checkout() {
  const { items, setQty, remove, total_cents, clear } = useCart();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState('');

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      const res = await apiPost<{ orderRef: string; authorizationUrl: string }>('/api/checkout/initiate', {
        email,
        name,
        items: items.map((i) => ({ kind: i.kind, id: i.id, qty: i.qty })),
      });
      clear();
      window.location.href = res.authorizationUrl; // redirect to Paystack checkout
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Could not start payment.');
    }
  };

  return (
    <PageTransition>
      <PageHero title="Checkout" sub="Review your items and pay securely with Paystack." />
      <Container className="py-14">
        {items.length === 0 ? (
          <EmptyState title="Your cart is empty" hint="Browse products, resources or training to add something." />
        ) : (
          <form onSubmit={pay} className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <section aria-label="Cart items" className="space-y-3">
              {items.map((i) => (
                <div key={`${i.kind}-${i.id}`} className="flex items-center gap-4 rounded-mat border border-line bg-surface-raised p-4 shadow-mat-1">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold">{i.title}</p>
                    <p className="text-xs capitalize text-ink-faint">{i.kind}</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <span className="sr-only">Quantity for {i.title}</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={i.qty}
                      onChange={(e) => setQty(i.kind, i.id, Number(e.target.value))}
                      className="focus-ring w-16 rounded-lg border border-line bg-surface-sunken px-2 py-1.5 text-center text-sm"
                    />
                  </label>
                  <Price cents={i.qty * i.price_cents} className="w-24 text-right text-sm font-bold" />
                  <button
                    type="button"
                    onClick={() => remove(i.kind, i.id)}
                    aria-label={`Remove ${i.title}`}
                    className="focus-ring flex h-9 w-9 items-center justify-center rounded-full text-ink-faint hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </section>

            <aside className="h-fit rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-bold">Order summary</h2>
              <div className="mt-4 flex justify-between text-sm"><span className="text-ink-muted">Items</span><span>{items.reduce((n, i) => n + i.qty, 0)}</span></div>
              <div className="mt-2 flex justify-between border-t border-line pt-3 text-base font-bold">
                <span>Total</span><Price cents={total_cents} className="font-display text-xl text-primary" />
              </div>
              <div className="mt-5 space-y-3">
                <div>
                  <label htmlFor="co-name" className="mb-1.5 block text-sm font-medium">Full name</label>
                  <input id="co-name" value={name} onChange={(e) => setName(e.target.value)} className="focus-ring w-full rounded-mat border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-ink-faint" placeholder="Ada Lovelace" />
                </div>
                <div>
                  <label htmlFor="co-email" className="mb-1.5 block text-sm font-medium">Email *</label>
                  <input id="co-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="focus-ring w-full rounded-mat border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-ink-faint" placeholder="you@company.com" />
                  <p className="mt-1 text-xs text-ink-faint">Receipt and download links are sent here.</p>
                </div>
              </div>
              {status === 'error' && <p className="mt-3 text-sm font-medium text-red-500" role="alert">{error}</p>}
              <button
                type="submit"
                disabled={status === 'sending'}
                className="focus-ring mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Lock size={15} aria-hidden /> {status === 'sending' ? 'Redirecting to Paystack…' : 'Pay securely with Paystack'}
              </button>
              <p className="mt-3 text-center text-xs text-ink-faint">You will be redirected to Paystack to complete payment.</p>
              <p className="mt-2 text-center text-xs"><Link to="/products" className="focus-ring rounded text-primary hover:underline">Continue shopping</Link></p>
            </aside>
          </form>
        )}
      </Container>
    </PageTransition>
  );
}
