import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '../lib/types';
import { CartContext, type CartContextValue } from './cart';

const KEY = 'strat-cart';

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const add = useCallback((item: Omit<CartItem, 'qty'>, qty = 1) => {
    setItems((cur) => {
      const found = cur.find((c) => c.kind === item.kind && c.id === item.id);
      if (found) return cur.map((c) => (c === found ? { ...c, qty: Math.min(99, c.qty + qty) } : c));
      return [...cur, { ...item, qty }];
    });
  }, []);

  const remove = useCallback((kind: CartItem['kind'], id: number) => {
    setItems((cur) => cur.filter((c) => !(c.kind === kind && c.id === id)));
  }, []);

  const setQty = useCallback((kind: CartItem['kind'], id: number, qty: number) => {
    setItems((cur) =>
      qty <= 0
        ? cur.filter((c) => !(c.kind === kind && c.id === id))
        : cur.map((c) => (c.kind === kind && c.id === id ? { ...c, qty: Math.min(99, qty) } : c)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const total_cents = items.reduce((n, i) => n + i.qty * i.price_cents, 0);
    return { items, count, total_cents, add, remove, setQty, clear };
  }, [items, add, remove, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
