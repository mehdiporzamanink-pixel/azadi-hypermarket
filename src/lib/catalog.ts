'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { fromWire, type Product, type Settings, type Wire } from './product';

/** کل کاتالوگ فقط وقتی لازم شود می‌آید: جستجو، لیست خرید، سبد یا صفحه‌ی قفسه */
let items: Product[] | null = null;
let byId = new Map<string, Product>();
let pending: Promise<Product[]> | null = null;
let failed = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => { subs.add(f); return () => void subs.delete(f); };

export function loadCatalog(): Promise<Product[]> {
  if (items) return Promise.resolve(items);
  pending ??= fetch('/api/catalog')
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Wire[]>; })
    .then((w) => {
      items = w.map(fromWire);
      byId = new Map(items.map((p) => [p.id, p]));
      failed = false;
      tell();
      return items;
    })
    .catch((e) => { pending = null; failed = true; tell(); throw e; });
  return pending;
}
export const catalogItem = (id: string) => byId.get(id);
export const useCatalogFailed = () => useSyncExternalStore(subscribe, () => failed, () => false);

/** ‎when‎ که درست شود دانلود شروع می‌شود؛ تا برسد null است */
export function useCatalog(when = true) {
  useEffect(() => { if (when) loadCatalog().catch(() => {}); }, [when]);
  return useSyncExternalStore(subscribe, () => items, () => null);
}

// ---------- تنظیمات فروشگاه ----------
let conf: Settings = { deliveryFee: 50_000, freeDeliveryFrom: 700_000, openHour: 8, closeHour: 23 };
export const getConf = () => conf;
/** از لایه‌ی سرور می‌آید و قبل از اولین رندر سبد می‌نشیند */
export function ShopConfig({ value }: { value: Settings }) { conf = value; return null; }
