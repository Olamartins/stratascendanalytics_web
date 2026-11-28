import { motion } from 'framer-motion';
import { Award, Eye, Handshake, Lightbulb, Timer } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { CtaLink, PageHero } from '../components/ui';

const VALUES = [
  { icon: Award, name: 'Excellence', text: 'Every solution, delivered with precision.' },
  { icon: Eye, name: 'Insight', text: 'Transforming complexity into clarity.' },
  { icon: Handshake, name: 'Collaboration', text: 'Winning together with our clients.' },
  { icon: Lightbulb, name: 'Innovation', text: 'Harnessing AI and advanced analytics for impact.' },
  { icon: Timer, name: 'Timeliness', text: 'Delivering solutions when they matter most.' },
];

const TESTIMONIALS = [
  { quote: 'Their dashboards gave us the confidence to make quick, informed decisions. Growth followed fast.', name: 'Cynthia M.', role: 'Operations Lead' },
  { quote: 'The training was practical and patient. Our team now reports in Power BI with real confidence.', name: 'Samuel K.', role: 'Finance Manager' },
  { quote: 'Scattered data became one clear picture — we cut costs and improved efficiency within weeks.', name: 'Grace T.', role: 'SME Owner' },
  { quote: 'Seamless delivery, exactly as promised — on time and with outstanding professionalism.', name: 'Fatima O.', role: 'Managing Director' },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

export default function About() {
  return (
    <PageTransition>
      <PageHero title="About Us" sub="More than a digital agency — we are your growth partners." />
      <Container className="py-16">
        <motion.div {...fadeUp} className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Who we are</h2>
            <p className="mt-4 leading-relaxed text-ink-muted">
              We harness the power of data, technology and strategy to help businesses transform
              challenges into opportunities. From analytics-as-a-service to training, we walk with
              your team from raw data to confident decisions.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
              <h3 className="font-display font-bold text-primary">Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">To be the leading force in helping organizations elevate their strategies through data and achieve measurable growth.</p>
            </div>
            <div className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
              <h3 className="font-display font-bold text-primary">Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">To deliver insightful, actionable and innovative analytics solutions that empower decision-makers and unlock hidden business value.</p>
            </div>
          </div>
        </motion.div>

        <h2 className="mt-16 font-display text-2xl font-bold">Our core values</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {VALUES.map((v, i) => (
            <motion.div key={v.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} whileHover={{ y: -5 }} className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1 transition-shadow hover:shadow-mat-2">
              <v.icon size={22} className="text-primary" aria-hidden />
              <h3 className="mt-3 font-display font-bold">{v.name}</h3>
              <p className="mt-1.5 text-sm text-ink-muted">{v.text}</p>
            </motion.div>
          ))}
        </div>

        <h2 className="mt-16 font-display text-2xl font-bold">What our clients say</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure key={t.name} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.06 }} className="rounded-mat border border-line bg-surface-raised p-5 shadow-mat-1">
              <div className="flex gap-0.5 text-amber-400" aria-label="Rated 4.5 out of 5">
                {Array.from({ length: 5 }).map((_, s) => (
                  <span key={s} aria-hidden className={s === 4 ? 'opacity-40' : ''}>★</span>
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed text-ink-muted">“{t.quote}”</blockquote>
              <figcaption className="mt-4">
                <p className="font-display text-sm font-bold">{t.name}</p>
                <p className="text-xs text-ink-faint">{t.role}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <motion.div {...fadeUp} className="mt-16 rounded-mat-lg bg-primary px-8 py-12 text-center text-primary-contrast shadow-mat-3 sm:px-16">
          <p className="font-display text-2xl font-extrabold sm:text-3xl">“Let’s create something extraordinary together.”</p>
          <p className="mx-auto mt-3 max-w-xl text-primary-100">We’d love to elevate your business with smart, data-driven strategies that deliver results.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <CtaLink to="/contact" variant="ghost">Schedule a Call</CtaLink>
            <CtaLink to="/products" variant="ghost">Browse Products</CtaLink>
          </div>
        </motion.div>
      </Container>
    </PageTransition>
  );
}
