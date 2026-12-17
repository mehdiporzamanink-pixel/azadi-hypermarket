import 'server-only';
import { cache } from 'react';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import seedCatalog from '../data/seed/catalog.json';
import seedPhotos from '../data/seed/photos.json';
import { seedContent } from '../data/seed/content';
import { PRODUCT_BY_ID, fullName } from '../data/products';
import { CATEGORIES, HIDDEN_SUBS, SUB, SUBS, classify, type CategoryId, type SubId } from '../lib/classify';
import { categoryOf, type Product, type Settings } from '../lib/product';
import { cleanName, faName } from '../lib/text';
import { readAll, useCloud, write, type Doc, type Saved } from './store';

// ---------- شکل داده‌ها ----------
/** ردیف اکسل: [بارکد، نام، قیمت به تومان، موجودی] */
export type Row = [string, string, number, number];
export interface Catalog { at: string; file: string; total: number; rows: Row[] }
/** کارهای دستی مدیر روی یک کالا؛ با اکسل بعدی پاک نمی‌شود */
export interface Edit { name?: string; sub?: SubId; photo?: string; hide?: boolean;
  /** قیمت و موجودی دستی؛ فقط تا وقتی همان اکسل (at) روی سایت است اعتبار دارد */
  fix?: { price: number; stock: number; at: string } }
export type Edits = Record<string, Edit>;
export interface Coupon { code: string; percent: number; on: boolean }
export interface SiteSettings extends Settings { coupons: Coupon[] }
export interface Post { id: string; type: 'image' | 'video'; src: string; poster?: string; caption: string; link?: string; at: string }
export interface Article { slug: string; title: string; summary: string; body: string; cover?: string; at: string; draft?: boolean }
export interface Content { posts: Post[]; articles: Article[] }

const DEFAULTS: SiteSettings = {
  deliveryFee: 50_000, freeDeliveryFrom: 700_000, openHour: 8, closeHour: 23,
  coupons: [{ code: 'AZADI10', percent: 10, on: true }],
};

const catalogOf = ({ docs }: Saved) => (docs.catalog as Catalog) ?? (seedCatalog as unknown as Catalog);
const editsOf = ({ docs }: Saved) => (docs.edits as Edits) ?? {};
const settingsOf = ({ docs }: Saved): SiteSettings => ({ ...DEFAULTS, ...(docs.settings as Partial<SiteSettings>) });
const contentOf = ({ docs }: Saved) => (docs.content as Content) ?? seedContent;

/** یک نسخه برای همه‌ی صفحه‌ها؛ با هر ذخیره در پنل تازه می‌شود، نه با هر بازدید */
const kept = unstable_cache(readAll, ['store'], { tags: ['store'], revalidate: 21_600 });
let downUntil = 0;
/** انبار در دسترس نباشد، فروشگاه با داده‌ی همراه پروژه باز می‌ماند و بعداً خودش دوباره سر می‌زند */
const saved = cache(async (): Promise<Saved> => {
  const none: Saved = { docs: {}, catalogVersions: 0 };
  if (!useCloud) return readAll();
  if (Date.now() < downUntil) return none;
  try { return await kept(); } catch (e) {
    console.error('store down, using bundled data', e);
    downUntil = Date.now() + 15 * 60_000;
    return none;
  }
});
export const getSettings = cache(async () => settingsOf(await saved()));
export const getContent = cache(async () => contentOf(await saved()));

/** فقط برای پنل: مستقیم از انبار و بدون داده‌ی جایگزین، تا ذخیره‌ی بعدی روی داده‌ی واقعی بنشیند */
export async function openStore() {
  const s = await readAll();
  return { catalog: catalogOf(s), edits: editsOf(s), settings: settingsOf(s), content: contentOf(s), items: itemsOf(s), backups: s.catalogVersions };
}

// ---------- کاتالوگ ----------
/** قیمت یا موجودی‌ای که تقریباً حتماً اشتباه تایپی است؛ چنین کالایی روی سایت نمی‌آید */
export const oddPrice = (price: number) => price < 1_000;
export const oddStock = (stock: number) => stock < 0 || stock > 20_000;

const PHOTOS = seedPhotos as Record<string, string>;

export interface AdminItem extends Product { hidden: boolean; odd: boolean; edited: boolean }

export function buildItem([id, raw, xlsPrice, xlsStock]: Row, saved: Edit = {}, at = ''): AdminItem {
  const { fix, ...rest } = saved;
  const e: Edit = fix?.at === at ? saved : rest;
  const { price, stock } = e.fix ?? { price: xlsPrice, stock: xlsStock };
  const show = PRODUCT_BY_ID.get(id);
  const sub = e.sub && SUB.has(e.sub) ? e.sub : classify(raw);
  const item: AdminItem = {
    id, name: e.name || (show ? fullName(show) : cleanName(raw)), sub, price, stock,
    hidden: e.hide ?? HIDDEN_SUBS.has(sub), odd: oddPrice(price) || oddStock(stock), edited: Object.keys(e).length > 0,
  };
  const photo = e.photo || PHOTOS[id];
  if (photo) item.photo = photo;
  return item;
}

function itemsOf(s: Saved) {
  const { rows, at } = catalogOf(s);
  const edits = editsOf(s);
  return rows.map((r) => buildItem(r, edits[r[0]], at));
}

const rank = (p: Product) => (p.photo ? 0 : PRODUCT_BY_ID.has(p.id) ? 1 : 2);

/** فقط چیزی که مشتری باید ببیند */
export const getProducts = cache(async (): Promise<Product[]> =>
  itemsOf(await saved())
    .filter((i) => !i.hidden && !i.odd && i.stock > 0)
    .map(({ id, name, sub, price, stock, photo }) => ({ id, name: faName(name), sub, price, stock, ...(photo && { photo }) }))
    .sort((a, b) => rank(a) - rank(b) || Math.min(b.stock, 30) - Math.min(a.stock, 30)));

export const getProduct = cache(async (id: string) => (await getProducts()).find((p) => p.id === id));
export const getCategory = async (c: CategoryId) => (await getProducts()).filter((p) => categoryOf(p) === c);

/** قفسه‌هایی که الان کالا دارند، با تعداد و ارزان‌ترین قیمت */
export const getSubs = cache(async () => {
  const all = await getProducts();
  return SUBS.map((s) => {
    const prices = all.filter((p) => p.sub === s.id).map((p) => p.price);
    return { ...s, count: prices.length, from: Math.min(...prices) };
  }).filter((s) => s.count > 0);
});

/** چند کالای متنوع از هر دسته برای صفحه‌ی اول: از هر زیرقفسه نوبتی یکی */
export function variety(items: Product[], n: number) {
  const groups = new Map<string, Product[]>();
  for (const p of items) groups.set(p.sub, [...(groups.get(p.sub) ?? []), p]);
  const lanes = [...groups.values()];
  const out: Product[] = [];
  const first = items.filter((p) => PRODUCT_BY_ID.has(p.id)).slice(0, n);
  out.push(...first);
  for (let i = 0; out.length < n && i < 60; i++)
    for (const lane of lanes) if (lane[i] && out.length < n && !out.includes(lane[i])) out.push(lane[i]);
  return out;
}

export const getShelves = cache(async () => {
  const all = await getProducts();
  return CATEGORIES.map((c) => {
    const items = all.filter((p) => categoryOf(p) === c.id);
    return { id: c.id, count: items.length, items: variety(items, 12) };
  }).filter((s) => s.count > 0);
});

// ---------- ذخیره ----------
export async function save(doc: Doc, data: unknown) {
  await write(doc, data);
  refresh();
}
/** همه‌ی صفحه‌های ساخته‌شده با داده‌ی تازه دوباره ساخته می‌شوند */
export const refresh = () => { downUntil = 0; revalidateTag('store', { expire: 0 }); revalidatePath('/', 'layout'); };
