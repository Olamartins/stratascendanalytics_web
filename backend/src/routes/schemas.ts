import { z } from 'zod';

const jsonish = z.union([z.string(), z.array(z.any()), z.object({}).passthrough(), z.null()]).optional();
const tags = z.union([z.array(z.string()), z.string()]).optional().transform((v) =>
  Array.isArray(v) ? v : typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : [],
);

export const pageSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).optional(),
  type: z.enum(['page', 'post']).default('page'),
  content_html: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  meta_title: z.string().max(200).optional(),
  meta_desc: z.string().max(500).optional(),
  featured_image: z.string().max(500).optional(),
  published: z.coerce.boolean().default(false),
});

export const productSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).optional(),
  description_html: z.string().optional(),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().length(3).default('NGN'),
  type: z.enum(['ebook', 'template', 'solution']).default('template'),
  category: z.string().max(100).optional(),
  tags: tags,
  images: jsonish,
  files: jsonish,
  stock: z.coerce.number().int().nullable().optional(),
  published: z.coerce.boolean().default(false),
});

export const resourceSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).optional(),
  description_html: z.string().optional(),
  price_cents: z.coerce.number().int().min(0),
  currency: z.string().length(3).default('NGN'),
  kind: z.enum(['powerbi', 'excel', 'ebook']).default('ebook'),
  tags: tags,
  images: jsonish,
  files: jsonish,
  preview_url: z.string().max(500).optional(),
  published: z.coerce.boolean().default(false),
});

export const trainingSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().max(200).optional(),
  description_html: z.string().optional(),
  syllabus_html: z.string().optional(),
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
  name: z.string().max(200).optional(),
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
  password: z.string().min(8).max(100).optional(),
  role: z.enum(['admin', 'editor', 'viewer']).default('viewer'),
});

export const settingsSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.any(),
});
