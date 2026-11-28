import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Download, Loader2, XCircle } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { Price } from '../components/ui';
import { get } from '../lib/catalog';

interface VerifyResponse {
  paystack: string;
  order: {
    ref: string;
    status: string;
    amount_cents: number;
    currency: string;
    user_email: string;
    items: { title: string; kind: string; id: number }[];
  } | null;
}

interface DownloadLink {
  item: string;
  name: string;
  fileId: string;
  url: string;
}

export default function CheckoutReturn() {
  const [params] = useSearchParams();
  const reference = params.get('reference') ?? '';
  const [state, setState] = useState<'loading' | 'paid' | 'pending' | 'error'>('loading');
  const [order, setOrder] = useState<VerifyResponse['order']>(null);
  const [downloads, setDownloads] = useState<DownloadLink[]>([]);

  useEffect(() => {
    if (!reference) {
      setState('error');
      return;
    }
    get<VerifyResponse>(`/api/checkout/verify/${encodeURIComponent(reference)}`, { paystack: 'unknown', order: null })
      .then(async (res) => {
        setOrder(res.order);
        if (res.order?.status === 'paid') {
          setState('paid');
          const dl = await get<{ downloads: DownloadLink[] }>(
            `/api/orders/${res.order.ref}/downloads?email=${encodeURIComponent(res.order.user_email)}`,
            { downloads: [] },
          );
          setDownloads(dl.downloads);
        } else {
          setState('pending');
        }
      })
      .catch(() => setState('error'));
  }, [reference]);

  return (
    <PageTransition>
      <Container className="flex flex-col items-center py-24 text-center">
        {state === 'loading' && <p className="flex items-center gap-2 text-ink-muted" role="status"><Loader2 className="animate-spin" size={20} aria-hidden /> Confirming your payment…</p>}
        {state === 'paid' && order && (
          <>
            <CheckCircle2 size={56} className="text-accent" aria-hidden />
            <h1 className="mt-5 font-display text-3xl font-extrabold">Payment successful</h1>
            <p className="mt-3 max-w-md text-ink-muted">
              Order <strong>{order.ref}</strong> is confirmed — a receipt was sent to <strong>{order.user_email}</strong>.
            </p>
            <p className="mt-2 text-sm text-ink-faint">Amount paid: <Price cents={order.amount_cents} currency={order.currency} /></p>
            {downloads.length > 0 && (
              <div className="mt-8 w-full max-w-md rounded-mat-lg border border-line bg-surface-raised p-6 text-left shadow-mat-2">
                <h2 className="font-display text-lg font-bold">Your downloads</h2>
                <ul className="mt-4 space-y-2">
                  {downloads.map((d) => (
                    <li key={d.fileId}>
                      <a href={d.url} className="focus-ring flex items-center gap-2 rounded-mat bg-surface-sunken px-4 py-2.5 text-sm font-medium hover:text-primary">
                        <Download size={15} aria-hidden /> {d.name} <span className="text-xs text-ink-faint">({d.item})</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-8 flex gap-3">
              <Link to="/products" className="focus-ring rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-contrast shadow-mat-2">Continue shopping</Link>
              <Link to="/blog" className="focus-ring rounded-full bg-surface-raised px-6 py-2.5 text-sm font-semibold shadow-mat-1 hover:text-primary">Read our insights</Link>
            </div>
          </>
        )}
        {state === 'pending' && (
          <>
            <Loader2 size={48} className="animate-spin text-primary" aria-hidden />
            <h1 className="mt-5 font-display text-2xl font-bold">Payment still processing</h1>
            <p className="mt-3 max-w-md text-ink-muted">We haven’t confirmed your payment yet. If you completed payment, it will be confirmed automatically via webhook within a minute.</p>
            <Link to="/" className="focus-ring mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-contrast shadow-mat-2">Back to home</Link>
          </>
        )}
        {state === 'error' && (
          <>
            <XCircle size={48} className="text-red-500" aria-hidden />
            <h1 className="mt-5 font-display text-2xl font-bold">Could not verify payment</h1>
            <p className="mt-3 max-w-md text-ink-muted">No reference was provided or the payment could not be verified. If you were charged, contact us with your reference.</p>
            <Link to="/contact" className="focus-ring mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-contrast shadow-mat-2">Contact us</Link>
          </>
        )}
      </Container>
    </PageTransition>
  );
}
