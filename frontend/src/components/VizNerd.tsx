import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppWindow, ArrowRight, ArrowUpRight, Monitor, PenTool, ShoppingCart, Smartphone, Sparkles, Target } from 'lucide-react';
import Container from './Container';

export const VIZNERD_URL = 'https://www.viznerd.ng';
const TAGLINE = ['Design That Speaks.', 'Technology That Works.'] as const;

/** VizNerd's services, as listed on viznerd.ng. */
const SERVICES = [
  { icon: Monitor, title: 'Web Design', text: 'Visually stunning, responsive and user-friendly websites.' },
  { icon: AppWindow, title: 'Web Applications', text: 'Custom apps engineered for performance and scalability.' },
  { icon: Smartphone, title: 'Mobile Applications', text: "Engaging mobile apps that put your business in your customer's hands." },
  { icon: PenTool, title: 'UI Design', text: 'Beautiful, user-friendly interfaces that maximise interaction.' },
  { icon: ShoppingCart, title: 'e-Commerce', text: 'Secure online stores that convert clicks into loyal customers.' },
  { icon: Target, title: 'Product Management', text: 'Strategic oversight to turn ideas into successful products.' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.5, ease: [0.2, 0, 0, 1] as const },
};

/** Decorative glow and grid shared by both versions. Stays dark in light and dark mode. */
function Backdrop() {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
    </>
  );
}

function Wordmark() {
  return (
    <span className="font-display font-extrabold tracking-tight">
      Viz<span className="bg-gradient-to-r from-primary-300 to-accent bg-clip-text text-transparent">Nerd</span>
    </span>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-200">
      <Sparkles size={13} aria-hidden /> {children}
    </p>
  );
}

function ServiceIcon({ icon: Icon, size = 19 }: { icon: (typeof SERVICES)[number]['icon']; size?: number }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-mat-2">
      <Icon size={size} aria-hidden />
    </span>
  );
}

/** Short introduction for the Home page. */
export function VizNerdTeaser() {
  return (
    <section className="py-20">
      <Container>
        <motion.div
          {...fadeUp}
          className="relative isolate overflow-hidden rounded-mat-lg bg-slate-950 px-6 py-12 text-white shadow-mat-3 sm:px-12 lg:px-16"
        >
          <Backdrop />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <Eyebrow>Meet VizNerd, our creative studio</Eyebrow>
              <h2 className="mt-5 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                {TAGLINE[0]}
                <br />
                <span className="bg-gradient-to-r from-primary-300 to-accent bg-clip-text text-transparent">{TAGLINE[1]}</span>
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-300">
                Numbers tell the story. <Wordmark /> makes people want to read it. As Stratascend&apos;s digital and creative team, VizNerd
                blends strategy, creativity and technology into websites, apps and digital products your customers will love to use.
              </p>
              <Link
                to="/about#viznerd"
                className="focus-ring mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 shadow-mat-2 transition-transform hover:-translate-y-0.5"
              >
                Meet VizNerd <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="What VizNerd builds">
              {SERVICES.map((s, i) => (
                <motion.li
                  key={s.title}
                  {...fadeUp}
                  transition={{ ...fadeUp.transition, delay: 0.08 + i * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition-colors hover:border-white/25"
                >
                  <ServiceIcon icon={s.icon} size={18} />
                  <span className="font-display text-sm font-bold leading-snug">{s.title}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

/** Fuller introduction for the About page, with the link to viznerd.ng. */
export function VizNerdFeature() {
  const { hash } = useLocation();
  const ref = useRef<HTMLElement>(null);

  // The Home page links to /about#viznerd: bring the section into view once the page has rendered.
  useEffect(() => {
    if (hash !== '#viznerd') return;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    return () => window.clearTimeout(t);
  }, [hash]);

  return (
    <motion.section
      ref={ref}
      id="viznerd"
      {...fadeUp}
      aria-labelledby="viznerd-heading"
      className="relative isolate mt-16 scroll-mt-24 overflow-hidden rounded-mat-lg bg-slate-950 px-6 py-12 text-white shadow-mat-3 sm:px-12 lg:px-16"
    >
      <Backdrop />
      <div className="relative">
        <Eyebrow>The creative side of Stratascend</Eyebrow>
        <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <h2 id="viznerd-heading" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Analysts find the story.
              <br />
              <Wordmark /> makes it unforgettable.
            </h2>
            <p className="mt-4 font-display text-lg font-semibold text-primary-200">
              {TAGLINE[0]} {TAGLINE[1]}
            </p>
          </div>
          <div className="space-y-4 leading-relaxed text-slate-300">
            <p>
              VizNerd is Stratascend&apos;s digital and creative team, responsible for our creative work and digital products. Where our
              analysts ask <em className="text-white">&ldquo;what does the data say?&rdquo;</em>, VizNerd asks{' '}
              <em className="text-white">&ldquo;how do we make people feel it?&rdquo;</em>
            </p>
            <p>
              Your brand deserves more than a digital presence; it deserves an experience. VizNerd combines strategy, creativity and
              technology to craft digital solutions that captivate your audience, strengthen your brand and drive measurable results.
            </p>
          </div>
        </div>

        <h3 className="mt-12 font-display text-xl font-bold">How VizNerd can help</h3>
        <p className="mt-1.5 text-sm text-slate-400">Expertise across the full digital spectrum, so your business has everything it needs to thrive online.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <motion.li
              key={s.title}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: (i % 3) * 0.08 }}
              whileHover={{ y: -5 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur transition-colors hover:border-white/25"
            >
              <ServiceIcon icon={s.icon} />
              <h4 className="mt-4 font-display text-lg font-bold">{s.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{s.text}</p>
            </motion.li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={VIZNERD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-950 shadow-mat-2 transition-transform hover:-translate-y-0.5"
          >
            Visit viznerd.ng <ArrowUpRight size={16} aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="text-sm text-slate-400">Ready to create an amazing business website? Start a project with VizNerd.</p>
        </div>
      </div>
    </motion.section>
  );
}
