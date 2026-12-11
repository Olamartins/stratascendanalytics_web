import { z } from 'zod';

const jsonish = z.union([z.string(), z.array(z.any()), z.object({}).passthrough(), z.null()]).optional();
/** Optional http(s) link; a bare domain like "app.example.com" gets https:// added. Blank -> null. */
const httpUrl = z
  .string()
  .max(500)
  .nullish()
  .transform((v) => {
    const t = (v ?? '').trim();
    if (!t) return null;
    return /^https?:\/\//i.test(t) ? t : `https://${t}`;
  })
  .refine((v) => v === null || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v), 'Enter a valid web address, e.g. app.example.com');
const tags = z.union([z.array(z.string()), z.string()]).optional().transform((v) =>
  Array.isArray(v) ? v : typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : [],
);

export const testimonialSchema = z.object({
  name: z.string().trim().min(1, 'Client name is required').max(120),
  role: z.string().trim().max(120).nullish().transform((v) => v || null),
  company: z.string().trim().max(120).nullish().transform((v) => v || null),
  quote: z.string().trim().min(1, 'Feedback text is required').max(2000),
  rating: z.coerce.number().min(1).max(5).multipleOf(0.5).nullish(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.coerce.boolean().default(true),
});

const optText = (max: number) => z.string().trim().max(max).nullish().transform((v) => v || null);

export const jobSchema = z
  .object({
    title: z.string().trim().min(1, 'Job title is required').max(160),
    team: optText(120),
    location: optText(120),
    work_mode: z.enum(['remote', 'hybrid', 'onsite']).default('remote'),
    employment_type: z.enum(['full_time', 'part_time', 'contract', 'internship']).default('full_time'),
    salary: optText(120),
    summary: optText(500),
    responsibilities: optText(5000),
    requirements: optText(5000),
    apply_email: z
      .string()
      .trim()
      .max(190)
      .nullish()
      .transform((v) => v || null)
      .refine((v) => v == null || z.string().email().safeParse(v).success, 'Enter a valid email address'),
    apply_url: z
      .string()
      .trim()
      .max(500)
      .nullish()
      .transform((v) => (!v ? null : /^https?:\/\//i.test(v) ? v : `https://${v}`))
      .refine((v) => v == null || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v), 'Enter a valid web address'),
    closing_date: z
      .string()
      .trim()
      .nullish()
      .transform((v) => v || null)
      .refine((v) => v == null || /^\d{4}-\d{2}-\d{2}$/.test(v), 'Use the date picker (YYYY-MM-DD)'),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
    published: z.coerce.boolean().default(true),
  });

/** A new vacancy needs somewhere to send applications. */
export const jobCreateSchema = jobSchema.refine((j) => j.apply_email || j.apply_url, {
  message: 'Add an email address or a link where people can apply',
  path: ['apply_email'],
});

export const pageSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).nullish(),
  type: z.enum(['page', 'post']).default('page'),
  content_html: z.string().nullish(),
  excerpt: z.string().max(500).nullish(),
  meta_title: z.string().max(200).nullish(),
  meta_desc: z.string().max(500).nullish(),
  featured_image: z.string().max(500).nullish(),
  published: z.coerce.boolean().default(false),
});

export const productSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).nullish(),
  description_html: z.string().nullish(),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().length(3).default('NGN'),
  type: z.enum(['ebook', 'template', 'solution', 'web_app', 'saas', 'desktop_app']).default('template'),
  tagline: z.string().max(200).nullish(),
  category: z.string().max(100).nullish(),
  app_url: httpUrl,
  demo_url: httpUrl,
  platforms: z.array(z.enum(['web', 'windows', 'macos', 'linux', 'ios', 'android'])).nullish(),
  version: z.string().max(50).nullish(),
  pricing_model: z.enum(['one_time', 'subscription', 'free', 'quote']).default('one_time'),
  billing_period: z.enum(['month', 'year']).nullish(),
  cta_label: z.string().max(60).nullish(),
  features: z.array(z.string().max(200)).max(30).nullish(),
  tags: tags,
  images: jsonish,
  files: jsonish,
  stock: z.coerce.number().int().nullable().optional(),
  published: z.coerce.boolean().default(false),
});

export const resourceSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).nullish(),
  description_html: z.string().nullish(),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().length(3).default('NGN'),
  kind: z.enum(['powerbi', 'excel', 'ebook']).default('ebook'),
  tags: tags,
  images: jsonish,
  files: jsonish,
  preview_url: z.string().max(500).nullish(),
  published: z.coerce.boolean().default(false),
});

export const trainingSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).nullish(),
  description_html: z.string().nullish(),
  syllabus_html: z.string().nullish(),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().length(3).default('NGN'),
  schedules: jsonish,
  capacity: z.coerce.number().int().positive().nullable().optional(),
  trainers: jsonish,
  attachments: jsonish,
  published: z.coerce.boolean().default(false),
});

export const checkoutSchema = z.object({
  email: z.string().email(),
  name: z.string().max(200).nullish(),
  items: z
    .array(
      z.object({
        kind: z.enum(['product', 'resource', 'training']),
        id: z.coerce.number().int().positive(),
        qty: z.coerce.number().int().min(1).max(99).default(1),
      }),
    )
    .min(1)
    .max(50),
});

export const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
});

export const userSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  // Blank password in the editor means "keep the current one".
  password: z.preprocess((v) => (v === '' || v === null ? undefined : v), z.string().min(8).max(100).optional()),
  role: z.enum(['admin', 'editor', 'viewer']).default('viewer'),
});

export const settingsSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.any(),
});
