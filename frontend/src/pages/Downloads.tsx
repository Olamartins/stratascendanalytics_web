import { useState } from 'react';
import { Download } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero } from '../components/ui';
import { get } from '../lib/catalog';

interface DownloadLink {
  item: string;
  name: string;
  fileId: string;
  url: string;
}

/** Look up paid-order downloads with order reference + email. */
export default function Downloads() {
  const [ref, setRef] = useState('');
  const [email, setEmail] = useState('');
  const [links, setLinks] = useState<DownloadLink[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setLinks(null);
    try {
      const res = await get<{ downloads: DownloadLink[] }>(
        `/api/orders/${encodeURIComponent(ref)}/downloads?email=${encodeURIComponent(email)}`,
        { downloads: [] },
      );
      setLinks(res.downloads);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = 'focus-ring w-full rounded-mat border border-line bg-surface-raised px-4 py-2.5 text-sm placeholder:text-ink-faint';

  return (
    <PageTransition>
      <PageHero title="Downloads" sub="Enter your order reference and email to access files from a paid order." />
      <Container className="py-14">
        <form onSubmit={lookup} className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row">
          <input value={ref} onChange={(e) => setRef(e.target.value)} required placeholder="Order ref (SA-…)" aria-label="Order reference" className={inputCls} />
          <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="Email used at checkout" aria-label="Email" className={inputCls} />
          <button type="submit" disabled={loading} className="focus-ring shrink-0 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-contrast shadow-mat-2 disabled:opacity-60">
            {loading ? 'Looking up…' : 'Find downloads'}
          </button>
        </form>
        {error && <p className="mx-auto mt-6 max-w-xl text-sm font-medium text-red-500" role="alert">{error}</p>}
        {links && (
          <div className="mx-auto mt-8 max-w-xl">
            {links.length === 0 ? (
              <EmptyState title="No downloadable files on this order" hint="Training enrollments and services have no files." />
            ) : (
              <ul className="space-y-2">
                {links.map((d) => (
                  <li key={d.fileId}>
                    <a href={d.url} className="focus-ring flex items-center gap-2 rounded-mat border border-line bg-surface-raised px-4 py-3 text-sm font-medium shadow-mat-1 hover:text-primary">
                      <Download size={16} aria-hidden /> {d.name} <span className="text-xs text-ink-faint">({d.item})</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Container>
    </PageTransition>
  );
}
