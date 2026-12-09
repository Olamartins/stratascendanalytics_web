import { motion } from 'framer-motion';
import { BarChart3, BrainCircuit, GraduationCap, Layers, LineChart, MonitorSmartphone, Rocket, Workflow, LayoutDashboard } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { CtaLink, PageHero } from '../components/ui';

const SERVICES = [
  { icon: LineChart, title: 'Data Analytics as a Service (DAaaS)', tag: 'Turning data chaos into clarity', points: ['End-to-end data collection, cleaning and processing', 'In-depth reports with actionable insights', 'On-demand analytics for your toughest questions', 'Continuous monitoring of market and customer patterns'] },
  { icon: LayoutDashboard, title: 'Business Intelligence (BI)', tag: 'Your single source of truth', points: ['Enterprise-grade BI platforms tailored to you', 'Seamless integration of multiple data sources', 'Automated, real-time reporting systems', 'Custom KPIs and performance dashboards'] },
  { icon: BarChart3, title: 'Data Visualization — Dashboards', tag: 'See your story unfold in real time', points: ['Intuitive dashboards in Power BI, Tableau and Excel', 'Interactive visuals that highlight trends and gaps', 'Role-based dashboards for every team', 'Mobile-responsive — insights anywhere, anytime'] },
  { icon: BrainCircuit, title: 'Predictive Analytics', tag: 'Stay ahead of the curve', points: ['Forecasting of sales, demand and performance', 'Risk modeling to prevent costly setbacks', 'Customer segmentation and behavior prediction', 'AI-driven market and trend analysis'] },
  { icon: Rocket, title: 'Web and Software Development', tag: 'Your digital presence, reimagined', points: ['Custom designs tailored to your brand', 'Web apps, SaaS platforms and desktop software', 'Fast, secure, mobile-first builds', 'SEO-ready structures for visibility', 'Analytics integration for performance tracking'] },
  { icon: Workflow, title: 'Digital Transformation', tag: 'Redefine how you work and grow', points: ['Process optimization and workflow automation', 'Cloud migration and integration', 'AI-driven operational improvements', 'Tailored long-term transformation strategies'] },
  { icon: GraduationCap, title: 'Training & Capacity Building', tag: 'Empowering people to drive transformation', points: ['Individual 1:1 personalized learning', 'Corporate workshops for teams', 'Self-paced, high-quality content', 'Data/BI, visualization (Excel, Power BI, Tableau) and web and software development'] },
  { icon: MonitorSmartphone, title: 'Dashboard Templates (Power BI & more)', tag: 'Instant insights, zero wait time', points: ['Pre-built, customizable Power BI dashboards', 'Templates for industries and personal projects', 'Easy integration with existing systems', 'Browse them in our Resources store'], link: { to: '/resources', label: 'Browse resources' } },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.45, ease: [0.2, 0, 0, 1] as const },
};

export default function Services() {
  return (
    <PageTransition>
      <PageHero title="Services" sub="Insights that drive action — eight ways we move you closer to growth, efficiency and competitive advantage." />
      <Container className="py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {SERVICES.map((s, i) => (
            <motion.article key={s.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 2) * 0.08 }} whileHover={{ y: -5 }} className="rounded-mat border border-line bg-surface-raised p-7 shadow-mat-1 transition-shadow hover:shadow-mat-3">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-100 dark:text-primary-300">
                  <s.icon size={22} aria-hidden />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold">{s.title}</h2>
                  <p className="mt-1 text-sm font-medium text-accent">{s.tag}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-sm leading-relaxed text-ink-muted">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />{p}</li>
                ))}
              </ul>
              {'link' in s && s.link && <div className="mt-5"><CtaLink to={s.link.to}>{s.link.label}</CtaLink></div>}
            </motion.article>
          ))}
        </div>
        <motion.div {...fadeUp} className="mt-14 rounded-mat-lg bg-surface-sunken border border-line p-10 text-center">
          <h2 className="font-display text-2xl font-extrabold">Have a project in mind?</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-muted">Let’s talk about what we can build and raise together.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <CtaLink to="/contact">Schedule a Call</CtaLink>
            <CtaLink to="/training" variant="ghost">Explore Training</CtaLink>
          </div>
        </motion.div>
        <Layers className="sr-only" aria-hidden />
      </Container>
    </PageTransition>
  );
}
