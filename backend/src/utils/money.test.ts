import { describe, expect, it } from 'vitest';
import { computeCart, CartError, type PricedRow } from './money';

const rows: Record<string, PricedRow> = {
  'product:1': { id: 1, title: 'Playbook', slug: 'playbook', price_cents: 500000, currency: 'NGN', published: 1 },
  'training:2': { id: 2, title: 'Power BI', slug: 'power-bi', price_cents: 7500000, currency: 'NGN', published: 1 },
  'product:3': { id: 3, title: 'Draft', slug: 'draft', price_cents: 100, currency: 'NGN', published: 0 },
  'product:4': { id: 4, title: 'CRM Cloud', slug: 'crm', price_cents: 900000, currency: 'NGN', published: 1, pricing_model: 'subscription' },
};
const lookup = (kind: 'product' | 'resource' | 'training', id: number) => rows[`${kind}:${id}`];

describe('computeCart', () => {
  it('prices server-side from lookup, never from the client', () => {
    const { lines, total_cents } = computeCart(
      [{ kind: 'product', id: 1, qty: 2 }],
      lookup,
    );
    expect(lines[0].price_cents).toBe(500000);
    expect(total_cents).toBe(1000000);
  });

  it('rejects unknown items and unpublished items', () => {
    expect(() => computeCart([{ kind: 'product', id: 99, qty: 1 }], lookup)).toThrow(CartError);
    expect(() => computeCart([{ kind: 'product', id: 3, qty: 1 }], lookup)).toThrow(/not available/);
  });

  it('cart errors carry HTTP 400 so the API reports a client error, not a 500', () => {
    try {
      computeCart([{ kind: 'product', id: 3, qty: 1 }], lookup);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(CartError);
      expect((err as CartError).status).toBe(400);
    }
  });

  it('refuses products not sold one-time (subscriptions, free, quote)', () => {
    expect(() => computeCart([{ kind: 'product', id: 4, qty: 1 }], lookup)).toThrow(CartError);
  });

  it('rejects empty carts and clamps qty', () => {
    expect(() => computeCart([], lookup)).toThrow(CartError);
    const { lines } = computeCart([{ kind: 'training', id: 2, qty: 999 }], lookup);
    expect(lines[0].qty).toBe(99);
  });
});
