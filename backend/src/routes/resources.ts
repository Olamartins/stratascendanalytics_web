import { makeCrudRouter } from './crud';
import { pageSchema, productSchema, resourceSchema, trainingSchema } from './schemas';

export const pagesRouter = makeCrudRouter({
  table: 'pages',
  resourceType: 'page',
  publicColumns: 'id, title, slug, type, excerpt, meta_title, meta_desc, featured_image, published, created_at, updated_at, content_html',
  schema: pageSchema,
});

export const productsRouter = makeCrudRouter({
  table: 'products',
  resourceType: 'product',
  publicColumns: 'id, title, slug, description_html, price_cents, currency, type, category, tags, images, published, created_at, updated_at',
  schema: productSchema,
  jsonFields: ['tags', 'images', 'files'],
});

export const resourcesRouter = makeCrudRouter({
  table: 'resources',
  resourceType: 'resource',
  publicColumns: 'id, title, slug, description_html, price_cents, currency, kind, tags, images, preview_url, published, created_at, updated_at',
  schema: resourceSchema,
  jsonFields: ['tags', 'images', 'files'],
});

export const trainingsRouter = makeCrudRouter({
  table: 'trainings',
  resourceType: 'training',
  publicColumns: 'id, title, slug, description_html, syllabus_html, price_cents, currency, schedules, capacity, enrolled_count, trainers, published, created_at, updated_at',
  schema: trainingSchema,
  jsonFields: ['schedules', 'trainers', 'attachments'],
});
