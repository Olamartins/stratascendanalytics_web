import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Facebook, Mail, MapPin, Phone, Send, Twitter, Youtube } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { PageHero } from '../components/ui';
import { apiPost } from '../lib/catalog';
import { formatPhone, telHref, useSiteSettings } from '../context/siteSettings';

export default function Contact() {
  const { site } = useSiteSettings();
  const socials = [
    { href: site.socials.facebook, label: 'Facebook', Icon: Facebook },
    { href: site.socials.twitter, label: 'X (Twitter)', Icon: Twitter },
    { href: site.socials.youtube, label: 'YouTube', Icon: Youtube },
  ].filter((x) => x.href);
  const [params] = useSearchParams();
  const [form, setForm] = useState({ first: '', last: '', email: '', subject: (params.get('subject') ?? '').slice(0, 150), message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await apiPost('/api/contact', {
        name: `${form.first} ${form.last}`.trim(),
        email: form.email,
        subject: form.subject,
        message: form.message,
      });
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Could not send your message.');
    }
  };

  const inputCls =
    'focus-ring w-full rounded-mat border border-line bg-surface-raised px-4 py-2.5 text-sm shadow-mat-1 placeholder:text-ink-faint';

  return (
    <PageTransition>
      <PageHero title="Contact" sub="We are here to help — send a message or reach us directly." />
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <aside className="space-y-5">
            <div className="rounded-mat border border-line bg-surface-raised p-6 shadow-mat-1">
              <h2 className="font-display text-lg font-bold">Reach us</h2>
              <ul className="mt-4 space-y-3 text-sm text-ink-muted">
                {site.address && <li className="flex items-start gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0 text-primary" aria-hidden /> {site.address}</li>}
                {site.phone && <li className="flex items-center gap-2.5"><Phone size={17} className="text-primary" aria-hidden /> <a href={telHref(site.phone)} className="focus-ring rounded hover:text-primary">{formatPhone(site.phone)}</a></li>}
                {site.contactEmail && <li className="flex items-center gap-2.5"><Mail size={17} className="text-primary" aria-hidden /> <a href={`mailto:${site.contactEmail}`} className="focus-ring rounded hover:text-primary">{site.contactEmail}</a></li>}
              </ul>
              {socials.length > 0 && (
                <>
                  <h3 className="mt-6 font-display text-sm font-bold uppercase tracking-wider text-ink-faint">Follow us</h3>
                  <div className="mt-3 flex gap-2">
                    {socials.map(({ href, label, Icon }) => (
                      <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-surface-sunken text-ink-muted transition-colors hover:text-primary">
                        <Icon size={16} />
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          </aside>

          <form onSubmit={submit} className="rounded-mat-lg border border-line bg-surface-raised p-6 shadow-mat-2 sm:p-8">
            <h2 className="font-display text-xl font-bold">Send us a message</h2>
            {status === 'sent' ? (
              <div className="mt-6 rounded-mat bg-accent/10 p-5 text-sm font-medium text-accent" role="status">
                Thank you! Your message has been sent — we’ll get back to you shortly.
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="first" className="mb-1.5 block text-sm font-medium">First name *</label>
                  <input id="first" required value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="last" className="mb-1.5 block text-sm font-medium">Last name</label>
                  <input id="last" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email *</label>
                  <input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="subject" className="mb-1.5 block text-sm font-medium">Subject *</label>
                  <input id="subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium">Message *</label>
                  <textarea id="message" required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputCls} />
                </div>
                {status === 'error' && <p className="text-sm font-medium text-red-500 sm:col-span-2" role="alert">{error}</p>}
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-contrast shadow-mat-2 transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    <Send size={15} aria-hidden /> {status === 'sending' ? 'Sending…' : 'Get a Quote'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </Container>
    </PageTransition>
  );
}
