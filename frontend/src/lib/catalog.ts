import type { Job, PagePost, Product, Resource, Testimonial, Training } from './types';

const API = import.meta.env.VITE_API_URL ?? '';

/** Fetch JSON; on any failure return the local placeholder so the demo always renders. */
export async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API}${path}`);
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error ?? `Request failed (${res.status})`);
  return json as T;
}

// ---------- local placeholder data (mirrors database/seed.sql; replaced by API when backend is up) ----------

export const FALLBACK_PRODUCTS: Product[] = [
  { id: 1, title: 'Sales Analytics Power BI Template', slug: 'sales-analytics-power-bi-template', description_html: '<p>Pre-built Power BI sales dashboard: revenue, pipeline, conversion and cohort views.</p>', price_cents: 1500000, currency: 'NGN', type: 'template', category: 'Power BI', tags: ['power-bi', 'sales'], images: [], files: [], published: 1 },
  { id: 2, title: 'Marketing Funnel Excel Template', slug: 'marketing-funnel-excel-template', description_html: '<p>Track funnel stages, drop-off and channel ROI in Excel.</p>', price_cents: 900000, currency: 'NGN', type: 'template', category: 'Excel', tags: ['excel', 'marketing'], images: [], files: [], published: 1 },
  { id: 3, title: 'Inventory Tracker Excel Kit', slug: 'inventory-tracker-excel-kit', description_html: '<p>Stock levels, reorder points and valuation in one workbook.</p>', price_cents: 1200000, currency: 'NGN', type: 'template', category: 'Excel', tags: ['excel', 'inventory'], images: [], files: [], published: 1 },
  { id: 4, title: 'HR Scorecard Power BI Template', slug: 'hr-scorecard-power-bi-template', description_html: '<p>Headcount, attrition and performance KPIs for people teams.</p>', price_cents: 1500000, currency: 'NGN', type: 'template', category: 'Power BI', tags: ['power-bi', 'hr'], images: [], files: [], published: 1 },
  { id: 5, title: 'The Data-Driven SME Playbook', slug: 'the-data-driven-sme-playbook', description_html: '<p>A practical guide to using data for everyday decisions in small businesses.</p>', price_cents: 500000, currency: 'NGN', type: 'ebook', category: 'Ebooks', tags: ['ebook', 'sme'], images: [], files: [], published: 1 },
  { id: 6, title: 'KPI Design Masterclass (Ebook)', slug: 'kpi-design-masterclass-ebook', description_html: '<p>Choose metrics that actually move the business.</p>', price_cents: 700000, currency: 'NGN', type: 'ebook', category: 'Ebooks', tags: ['ebook', 'kpi'], images: [], files: [], published: 1 },
  { id: 7, title: 'Custom BI Dashboard (Solution)', slug: 'custom-bi-dashboard-solution', description_html: '<p>We design and deliver a tailored BI dashboard for your data sources.</p>', price_cents: 25000000, currency: 'NGN', type: 'solution', category: 'Solutions', tags: ['bi', 'custom'], images: [], files: [], published: 1 },
  { id: 8, title: 'Analytics Audit (Solution)', slug: 'analytics-audit-solution', description_html: '<p>A structured audit of your data, reporting and decision workflows.</p>', price_cents: 15000000, currency: 'NGN', type: 'solution', category: 'Solutions', tags: ['audit'], images: [], files: [], published: 1 },
];

export const FALLBACK_RESOURCES: Resource[] = [
  { id: 1, title: 'Retail Performance Power BI Template', slug: 'retail-performance-power-bi-template', description_html: '<p>Same-store sales, basket size and stock-out views for retailers.</p>', price_cents: 1800000, currency: 'NGN', kind: 'powerbi', tags: ['power-bi', 'retail'], images: [], files: [], preview_url: null, published: 1 },
  { id: 2, title: 'Executive KPI Power BI Template', slug: 'executive-kpi-power-bi-template', description_html: '<p>One-page executive overview across finance, sales and operations.</p>', price_cents: 2000000, currency: 'NGN', kind: 'powerbi', tags: ['power-bi', 'executive'], images: [], files: [], preview_url: null, published: 1 },
  { id: 3, title: 'Budget vs Actual Excel Template', slug: 'budget-vs-actual-excel-template', description_html: '<p>Monthly budget tracking with variance flags and charts.</p>', price_cents: 800000, currency: 'NGN', kind: 'excel', tags: ['excel', 'budget'], images: [], files: [], preview_url: null, published: 1 },
  { id: 4, title: 'Cash Flow Forecast Excel Template', slug: 'cash-flow-forecast-excel-template', description_html: '<p>13-week rolling cash flow forecast with scenario switches.</p>', price_cents: 1000000, currency: 'NGN', kind: 'excel', tags: ['excel', 'cashflow'], images: [], files: [], preview_url: null, published: 1 },
  { id: 5, title: 'Power BI for Beginners (Ebook)', slug: 'power-bi-for-beginners-ebook', description_html: '<p>From raw data to your first interactive dashboard.</p>', price_cents: 600000, currency: 'NGN', kind: 'ebook', tags: ['ebook', 'power-bi'], images: [], files: [], preview_url: null, published: 1 },
  { id: 6, title: 'Excel Data Analysis Toolkit (Ebook)', slug: 'excel-data-analysis-toolkit-ebook', description_html: '<p>Pivot tables, lookups and automation for analysts.</p>', price_cents: 600000, currency: 'NGN', kind: 'ebook', tags: ['ebook', 'excel'], images: [], files: [], preview_url: null, published: 1 },
];

export const FALLBACK_TRAININGS: Training[] = [
  { id: 1, title: 'Power BI Fundamentals — Live Online', slug: 'power-bi-fundamentals-live-online', description_html: '<p>Four-week live course from raw data to interactive dashboards.</p>', syllabus_html: '<ul><li>Week 1: Data modeling & Power Query</li><li>Week 2: DAX essentials</li><li>Week 3: Dashboard design</li><li>Week 4: Publishing & sharing</li></ul>', price_cents: 7500000, currency: 'NGN', schedules: [{ start: '2025-10-06', end: '2025-10-31', time: 'Mon–Fri 18:00–20:00 WAT', mode: 'online' }], capacity: 30, enrolled_count: 12, trainers: [{ name: 'Adaeze Obi', bio: 'Senior BI Consultant, 8+ years with Power BI' }], published: 1 },
  { id: 2, title: 'Advanced DAX & Analytics', slug: 'advanced-dax-and-analytics', description_html: '<p>Deep-dive into DAX patterns, time intelligence and performance tuning.</p>', syllabus_html: '<ul><li>DAX patterns & iterators</li><li>Time intelligence</li><li>Row vs filter context</li><li>Optimizing large models</li></ul>', price_cents: 12000000, currency: 'NGN', schedules: [{ start: '2025-11-03', end: '2025-11-28', time: 'Tue/Thu 18:00–21:00 WAT', mode: 'online' }], capacity: 20, enrolled_count: 5, trainers: [{ name: 'Adaeze Obi', bio: 'Senior BI Consultant' }, { name: 'Tunde Bakare', bio: 'Data Engineer' }], published: 1 },
  { id: 3, title: 'Corporate Analytics Bootcamp (On-site)', slug: 'corporate-analytics-bootcamp-onsite', description_html: '<p>Two-day on-site bootcamp for teams: dashboards, storytelling with data, governance.</p>', syllabus_html: '<ul><li>Day 1: Foundations & visualization</li><li>Day 2: Team dashboards & governance</li></ul>', price_cents: 30000000, currency: 'NGN', schedules: [{ start: 'By arrangement', end: '', time: '2 days on-site', mode: 'onsite' }], capacity: 40, enrolled_count: 0, trainers: [{ name: 'Stratascend Training Team', bio: 'Certified analytics trainers' }], published: 1 },
];

export const FALLBACK_POSTS: PagePost[] = [
  { id: 1, title: '5 KPIs every SME should watch weekly', slug: 'post-5-kpis-every-sme-should-watch-weekly', type: 'post', content_html: '<p>A short weekly KPI shortlist for small businesses: revenue, margin, cash runway, churn and pipeline coverage.</p>', excerpt: 'A weekly KPI shortlist for small businesses.', meta_title: null, meta_desc: null, featured_image: null, published: 1, created_at: '2025-09-02' },
  { id: 2, title: 'From spreadsheet chaos to one dashboard', slug: 'post-from-spreadsheet-chaos-to-one-dashboard', type: 'post', content_html: '<p>How to consolidate scattered reports into a single source of truth.</p>', excerpt: 'Consolidate reporting into one dashboard.', meta_title: null, meta_desc: null, featured_image: null, published: 1, created_at: '2025-08-21' },
  { id: 3, title: 'Predictive analytics: a starter guide', slug: 'post-predictive-analytics-a-starter-guide', type: 'post', content_html: '<p>Forecasting basics for business teams — what you need and when it helps.</p>', excerpt: 'Forecasting basics for business teams.', meta_title: null, meta_desc: null, featured_image: null, published: 1, created_at: '2025-08-05' },
  { id: 4, title: 'Why dashboards beat gut feeling', slug: 'post-why-dashboards-beat-gut-feeling', type: 'post', content_html: '<p>Data-driven decisions made simple: start with the three numbers that matter.</p>', excerpt: 'Data-driven decisions made simple.', meta_title: null, meta_desc: null, featured_image: null, published: 1, created_at: '2025-07-28' },
];

// ---------- fetchers ----------

export const fetchProducts = () =>
  get<{ items: Product[] }>('/api/products', { items: FALLBACK_PRODUCTS }).then((r) => r.items);
export const fetchProduct = (slug: string) =>
  get<Product>(`/api/products/${slug}`, FALLBACK_PRODUCTS.find((p) => p.slug === slug) as Product);
export const fetchResources = (kind?: string) =>
  get<{ items: Resource[] }>(`/api/resources${kind ? `?kind=${kind}` : ''}`, { items: FALLBACK_RESOURCES }).then((r) =>
    kind ? r.items.filter((x) => x.kind === kind) : r.items,
  );
export const fetchResource = (slug: string) =>
  get<Resource>(`/api/resources/${slug}`, FALLBACK_RESOURCES.find((r) => r.slug === slug) as Resource);
export const fetchTrainings = () =>
  get<{ items: Training[] }>('/api/trainings', { items: FALLBACK_TRAININGS }).then((r) => r.items);
export const fetchTraining = (slug: string) =>
  get<Training>(`/api/trainings/${slug}`, FALLBACK_TRAININGS.find((t) => t.slug === slug) as Training);
export const fetchPosts = () =>
  get<{ items: PagePost[] }>('/api/pages?type=post', { items: FALLBACK_POSTS }).then((r) => r.items);
export const fetchPost = (slug: string) =>
  get<PagePost>(`/api/pages/${slug}`, FALLBACK_POSTS.find((p) => p.slug === slug) as PagePost);
export const fetchCmsPage = (slug: string, fallbackHtml: string, fallbackTitle: string) =>
  get<PagePost>(`/api/pages/${slug}`, {
    id: 0, title: fallbackTitle, slug, type: 'page', content_html: fallbackHtml, excerpt: null,
    meta_title: fallbackTitle, meta_desc: null, featured_image: null, published: 1,
  });
/** Published client feedback. Falls back to none, so the section stays hidden if the API is down. */
export const fetchTestimonials = () =>
  get<{ items: Testimonial[] }>('/api/testimonials', { items: [] }).then((r) => r.items);

/** Open vacancies. Resolves to null if the list could not be loaded, so pages don't wrongly say "no vacancies". */
export const fetchJobs = () =>
  get<{ items: Job[] } | null>('/api/jobs', null).then((r) => r?.items ?? null);
export const searchAll = (q: string) =>
  get<{ results: { type: string; title: string; slug: string; excerpt: unknown; url: string }[] }>(
    `/api/search?q=${encodeURIComponent(q)}`,
    { results: [] },
  ).then((r) => r.results);
