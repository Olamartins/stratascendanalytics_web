import { createContext, useContext } from 'react';
import type { CartItem } from '../lib/types';

export interface CartContextValue {
  items: CartItem[];
  count: number;
  total_cents: number;
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  remove: (kind: CartItem['kind'], id: number) => void;
  setQty: (kind: CartItem['kind'], id: number, qty: number) => void;
  clear: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
