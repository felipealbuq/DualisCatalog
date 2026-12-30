'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type QItem = { id: string; name: string; slug: string; price: number; image: string | null; qty: number };
type Ctx = {
  items: QItem[]; ready: boolean; count: number; total: number;
  add: (i: Omit<QItem, 'qty'>, q: number) => void;
  setQty: (id: string, q: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};
const C = createContext<Ctx | null>(null);
export const useQuote = () => {
  const c = useContext(C);
  if (!c) throw new Error('QuoteProvider ausente');
  return c;
};
const KEY = 'dualis_quote_v1';
const clamp = (n: number) => Math.max(1, Math.min(999, Math.floor(n) || 1));

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<QItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) set(v); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {} }, [items, ready]);

  const add = useCallback((i: Omit<QItem, 'qty'>, q: number) =>
    set((a) => a.some((x) => x.id === i.id)
      ? a.map((x) => (x.id === i.id ? { ...x, price: i.price, qty: clamp(x.qty + q) } : x))
      : [...a, { ...i, qty: clamp(q) }]), []);
  const setQty = useCallback((id: string, q: number) => set((a) => a.map((x) => (x.id === id ? { ...x, qty: clamp(q) } : x))), []);
  const remove = useCallback((id: string) => set((a) => a.filter((x) => x.id !== id)), []);
  const clear = useCallback(() => set([]), []);
  const value = useMemo(() => ({
    items, ready, add, setQty, remove, clear,
    count: items.reduce((s, x) => s + x.qty, 0),
    total: items.reduce((s, x) => s + x.qty * x.price, 0),
  }), [items, ready, add, setQty, remove, clear]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
