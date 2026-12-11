export interface Product {
  id: number;
  title: string;
  slug: string;
  description_html: string;
  price_cents: number;
  currency: string;
  type: ProductType;
  tagline?: string | null;
  category: string | null;
  /** The app's own domain / website, e.g. https://ledgerly.app */
  app_url?: string | null;
  demo_url?: string | null;
  platforms?: Platform[] | null;
  version?: string | null;
  pricing_model?: PricingModel;
  billing_period?: 'month' | 'year' | null;
  cta_label?: string | null;
  features?: string[] | null;
  tags: string[];
  images: string[];
  files?: { name: string; path: string }[];
  published: number;
}

export type ProductType = 'ebook' | 'template' | 'solution' | 'web_app' | 'saas' | 'desktop_app';
export type PricingModel = 'one_time' | 'subscription' | 'free' | 'quote';
export type Platform = 'web' | 'windows' | 'macos' | 'linux' | 'ios' | 'android';

export interface Resource {
  id: number;
  title: string;
  slug: string;
  description_html: string;
  price_cents: number;
  currency: string;
  kind: 'powerbi' | 'excel' | 'ebook';
  tags: string[];
  images: string[];
  files: { name: string; path: string }[];
  preview_url: string | null;
  published: number;
}

export interface Schedule {
  start: string;
  end: string;
  time: string;
  mode: string;
}

export interface Trainer {
  name: string;
  bio: string;
}

export interface Training {
  id: number;
  title: string;
  slug: string;
  description_html: string;
  syllabus_html: string;
  price_cents: number;
  currency: string;
  schedules: Schedule[];
  capacity: number | null;
  enrolled_count: number;
  trainers: Trainer[];
  published: number;
}

export interface PagePost {
  id: number;
  title: string;
  slug: string;
  type: 'page' | 'post';
  content_html: string;
  excerpt: string | null;
  meta_title: string | null;
  meta_desc: string | null;
  featured_image: string | null;
  published: number;
  created_at?: string;
}

export interface CartItem {
  kind: 'product' | 'resource' | 'training';
  id: number;
  title: string;
  slug: string;
  price_cents: number;
  qty: number;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string | null;
  company: string | null;
  quote: string;
  /** 1–5 in half steps; null = no stars shown. */
  rating: number | null;
}

export type WorkMode = 'remote' | 'hybrid' | 'onsite';
export type EmploymentType = 'full_time' | 'part_time' | 'contract' | 'internship';

export interface Job {
  id: number;
  title: string;
  team: string | null;
  location: string | null;
  work_mode: WorkMode;
  employment_type: EmploymentType;
  salary: string | null;
  summary: string | null;
  /** One item per line. */
  responsibilities: string | null;
  /** One item per line. */
  requirements: string | null;
  apply_email: string | null;
  apply_url: string | null;
  /** YYYY-MM-DD, or null when open until unpublished. */
  closing_date: string | null;
}
