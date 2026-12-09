import { HttpError } from '../middleware/error';

export interface CartItem {
  kind: 'product' | 'resource' | 'training';
  id: number;
  qty: number;
}

export interface PricedRow {
  id: number;
  title: string;
  slug: string;
  price_cents: number;
  currency: string;
  published: number;
  files?: unknown;
  /** Products only: anything but 'one_time' (subscription, free, quote) is not sold through the cart. */
  pricing_model?: string | null;
}

export interface CartLine extends CartItem {
  title: string;
  slug: string;
  price_cents: number;
  total_cents: number;
  currency: string;
  files: unknown;
}

/** Client error in the submitted cart — surfaced to the caller as HTTP 400. */
export class CartError extends HttpError {
  constructor(message: string) {
    super(400, message);
  }
}

/**
 * Prices are ALWAYS looked up server-side from the DB — never trust client-sent prices.
 */
export function computeCart(
  items: CartItem[],
  lookup: (kind: CartItem['kind'], id: number) => PricedRow | null | undefined,
): { lines: CartLine[]; total_cents: number; currency: string } {
  if (!Array.isArray(items) || items.length === 0) throw new CartError('Cart is empty');
  if (items.length > 50) throw new CartError('Too many items');
  const lines: CartLine[] = [];
  let total = 0;
  let currency = 'NGN';
  for (const it of items) {
    const qty = Math.max(1, Math.min(99, Math.floor(it.qty || 1)));
    const row = lookup(it.kind, it.id);
    if (!row) throw new CartError(`Item not found: ${it.kind} #${it.id}`);
    if (!row.published) throw new CartError(`"${row.title}" is not available for purchase`);
    if (row.pricing_model && row.pricing_model !== 'one_time') {
      throw new CartError(`"${row.title}" is not sold through the cart; see its product page`);
    }
    currency = row.currency || currency;
    const lineTotal = row.price_cents * qty;
    total += lineTotal;
    lines.push({
      kind: it.kind,
      id: row.id,
      qty,
      title: row.title,
      slug: row.slug,
      price_cents: row.price_cents,
      total_cents: lineTotal,
      currency: row.currency,
      files: row.files ?? null,
    });
  }
  return { lines, total_cents: total, currency };
}
