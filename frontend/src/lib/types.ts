export interface Product {
  id: number;
  title: string;
  slug: string;
  description_html: string;
  price_cents: number;
  currency: string;
  type: 'ebook' | 'template' | 'solution';
  category: string | null;
  tags: string[];
  images: string[];
  files: { name: string; path: string }[];
  published: number;
}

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
