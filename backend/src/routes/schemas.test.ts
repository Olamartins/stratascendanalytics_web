import { describe, expect, it } from 'vitest';
import { productSchema } from './schemas';

describe('productSchema app fields', () => {
  const base = { title: 'Ledgerly', price_cents: 0 };
  it('adds https:// to a bare domain and blanks empty links', () => {
    const r = productSchema.parse({ ...base, type: 'saas', app_url: 'ledgerly.app', demo_url: '' });
    expect(r.app_url).toBe('https://ledgerly.app');
    expect(r.demo_url).toBeNull();
  });
  it('rejects a malformed domain', () => {
    expect(productSchema.safeParse({ ...base, app_url: 'not a domain' }).success).toBe(false);
  });
  it('defaults to a one-time sale', () => {
    expect(productSchema.parse(base).pricing_model).toBe('one_time');
  });
});

describe('testimonialSchema', () => {
  it('needs a name and quote, blanks optional fields, and checks the rating', async () => {
    const { testimonialSchema } = await import('./schemas');
    const ok = testimonialSchema.parse({ name: 'Ada', quote: 'Great work', role: '', rating: '4.5' });
    expect(ok).toMatchObject({ role: null, rating: 4.5, published: true, sort_order: 0 });
    expect(testimonialSchema.safeParse({ name: '', quote: 'x' }).success).toBe(false);
    expect(testimonialSchema.safeParse({ name: 'A', quote: 'x', rating: 6 }).success).toBe(false);
  });
});

describe('jobSchema', () => {
  it('needs somewhere to apply when creating', async () => {
    const { jobCreateSchema } = await import('./schemas');
    expect(jobCreateSchema.safeParse({ title: 'Data Analyst' }).success).toBe(false);
    const r = jobCreateSchema.parse({ title: 'Data Analyst', apply_email: 'jobs@example.com', team: '', closing_date: '' });
    expect(r.team).toBeNull();
    expect(r.closing_date).toBeNull();
    expect(r.work_mode).toBe('remote');
  });
  it('normalises links and rejects bad emails or dates', async () => {
    const { jobCreateSchema } = await import('./schemas');
    expect(jobCreateSchema.parse({ title: 'X', apply_url: 'forms.example.com/apply' }).apply_url).toBe('https://forms.example.com/apply');
    expect(jobCreateSchema.safeParse({ title: 'X', apply_email: 'not-an-email' }).success).toBe(false);
    expect(jobCreateSchema.safeParse({ title: 'X', apply_email: 'a@b.co', closing_date: '31/12/2026' }).success).toBe(false);
  });
});
