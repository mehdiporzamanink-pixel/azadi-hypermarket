'use client';
import { useSyncExternalStore } from 'react';
import { catalogItem, getConf, loadCatalog } from './catalog';
import type { Product } from './product';

/**
 * سبد خرید. کنار هر ردیف نسخه‌ای از خود کالا هم نگه می‌داریم تا سبد بدون دانلود کاتالوگ نشان داده شود؛
 * وقتی سبد باز شد قیمت و موجودی با کاتالوگ تازه یکی می‌شود.
 */
export interface Line { p: Product; qty: number }
export interface CartState { lines: Line[]; coupon: { code: string; percent: number } | null; gone: string[] }

const KEY = 'azadi-cart-2';
const EMPTY: CartState = { lines: [], coupon: null, gone: [] };
let state: CartState = EMPTY;
let loaded = false;
const subs = new Set<() => void>();
const pickSubs = new Set<(id: string) => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as CartState | null;
    state = raw && Array.isArray(raw.lines)
      ? { ...EMPTY, lines: raw.lines.filter((l) => l?.p?.id && l.p.price > 0 && l.qty > 0) } : EMPTY;
  } catch { /* سبد خراب نادیده گرفته می‌شود */ }
}
function set(next: CartState) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify({ lines: next.lines })); } catch { /* حالت خصوصی مرورگر */ }
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  const sync = (e: StorageEvent) => { if (e.key === KEY) { loaded = false; load(); f(); } };
  window.addEventListener('storage', sync);
  return () => { subs.delete(f); window.removeEventListener('storage', sync); };
};

export const useCart = () => useSyncExternalStore(subscribe, () => { load(); return state; }, () => EMPTY);
const qtyOf = (id: string) => { load(); return state.lines.find((l) => l.p.id === id)?.qty ?? 0; };
export const useQty = (id: string) => useSyncExternalStore(subscribe, () => qtyOf(id), () => 0);

export function setQty(p: Product, qty: number) {
  const now = catalogItem(p.id) ?? p;
  const q = Math.max(0, Math.min(now.stock, qty));
  const had = qtyOf(p.id);
  set({
    ...state, gone: [],
    lines: q === 0 ? state.lines.filter((l) => l.p.id !== p.id)
      : had ? state.lines.map((l) => (l.p.id === p.id ? { p: now, qty: q } : l)) : [...state.lines, { p: now, qty: q }],
  });
  if (q > had) pickSubs.forEach((f) => f(p.id));
}
export const addQty = (p: Product, n: number) => setQty(p, qtyOf(p.id) + n);
export const setCoupon = (coupon: CartState['coupon']) => set({ ...state, coupon });
export const clearCart = () => set(EMPTY);
export const onPick = (f: (id: string) => void) => { pickSubs.add(f); return () => void pickSubs.delete(f); };

/** قیمت و موجودی روز؛ کالای تمام‌شده از سبد بیرون می‌رود و اسمش به مشتری گفته می‌شود */
export async function refreshCart() {
  load();
  if (!state.lines.length) return;
  await loadCatalog();
  const gone: string[] = [];
  const lines = state.lines.flatMap(({ p, qty }) => {
    const now = catalogItem(p.id);
    if (!now) { gone.push(p.name); return []; }
    return [{ p: now, qty: Math.min(qty, now.stock) }];
  });
  set({ ...state, lines, gone });
}

export interface Totals { items: { p: Product; qty: number; total: number }[]; count: number; subtotal: number; discount: number; delivery: number; toFree: number; total: number }
export function totals(s: CartState): Totals {
  const c = getConf();
  const items = s.lines.map(({ p, qty }) => ({ p, qty, total: p.price * qty }));
  const subtotal = items.reduce((a, i) => a + i.total, 0);
  const discount = s.coupon ? Math.round((subtotal * s.coupon.percent) / 100) : 0;
  const after = subtotal - discount;
  const toFree = Math.max(0, c.freeDeliveryFrom - after);
  const delivery = items.length && toFree > 0 ? c.deliveryFee : 0;
  return { items, count: items.reduce((a, i) => a + i.qty, 0), subtotal, discount, delivery, toFree, total: after + delivery };
}

// باز و بسته بودن سبد، از هر جای صفحه
let open = false;
const openSubs = new Set<() => void>();
export const setCartOpen = (v: boolean) => {
  open = v;
  openSubs.forEach((f) => f());
  if (v) refreshCart().catch(() => { /* بدون اینترنت همان نسخه‌ی ذخیره‌شده می‌ماند */ });
};
export const useCartOpen = () =>
  useSyncExternalStore((f) => { openSubs.add(f); return () => openSubs.delete(f); }, () => open, () => false);
