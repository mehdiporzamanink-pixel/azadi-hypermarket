import { PRODUCT_BY_ID } from '../data/products';
import { CATEGORIES, SUB } from './classify';
import { categoryOf, type Product } from './product';
import { normalize } from './text';

interface Entry { p: Product; head: string[]; name: string[]; rest: string[]; joined: string }

const cache = new WeakMap<Product[], Entry[]>();
/** فهرست جستجو یک بار برای هر نسخه از کاتالوگ ساخته می‌شود */
function indexOf(items: Product[]): Entry[] {
  let ix = cache.get(items);
  if (!ix) {
    ix = items.map((p) => {
      const sub = SUB.get(p.sub)!;
      const show = PRODUCT_BY_ID.get(p.id);
      const name = normalize(p.name).split(' ');
      return {
        p,
        head: [name[0], ...(sub.id === 'misc' ? [] : normalize(sub.name).split(' '))],
        name,
        rest: normalize(`${CATEGORIES.find((c) => c.id === categoryOf(p))!.name} ${show?.tags ?? ''}`).split(' '),
        joined: name.join('') + p.id,
      };
    });
    cache.set(items, ix);
  }
  return ix;
}

/** پسوندهای جمع و نسبت را کنار می‌گذارد: «ماست‌ها» ← «ماست» */
const stem = (t: string) => (t.length > 4 ? t.replace(/(های|ها|هایی|ی)$/u, '') : t);
/** شکل گفتاری یا املای دیگر همان کلمه */
const SAME: Record<string, string> = { نون: 'نان', باطری: 'باتری', باتری: 'باطری', تخمرغ: 'تخم', ابمیوه: 'نکتار', کوکاکولا: 'کوکا', پرتقال: 'پرتغال', دسمال: 'دستمال', شامپوی: 'شامپو', ادامسی: 'ادامس' };

function score(e: Entry, tokens: string[]) {
  let s = 0;
  let hit = 0;
  for (const raw of tokens) {
    const t = stem(raw);
    const alt = SAME[raw];
    let best = 0;
    if (e.name[0] === raw || e.name[0] === t || (alt && e.name[0] === alt)) best = 10;
    else if (e.name.some((x) => x === raw || stem(x) === t || x === alt)) best = 7;
    else if (e.head.some((x) => x === raw || x === t)) best = 6;
    else if (e.rest.some((x) => x === raw || stem(x) === t)) best = 4;
    else if (t.length >= 2 && e.name.some((x) => x.startsWith(t))) best = 3;
    // «شیر» یعنی قفسه‌ی شیر، نه «شیر قهوه»
    if (best >= 7 && e.head.slice(1).includes(raw)) best += 3;
    if (best) hit++;
    s += best;
  }
  if (tokens.length > 1 && e.joined.includes(tokens.join(''))) s += 6;
  if (PRODUCT_BY_ID.has(e.p.id) || e.p.photo) s += 0.5;
  return { s, cover: hit / tokens.length };
}

/** جستجوی زنده: همه‌ی کلمه‌ها باید پیدا شوند */
export function searchProducts(items: Product[], q: string, limit = 60): Product[] {
  const n = normalize(q);
  if (!n) return [];
  if (/^\d{4,}$/.test(n)) return items.filter((p) => p.id.includes(n.replace(/^0+/, ''))).slice(0, limit);
  const tokens = n.split(' ');
  return indexOf(items).map((e) => ({ e, ...score(e, tokens) }))
    .filter((r) => r.cover === 1)
    .sort((a, b) => b.s - a.s || a.e.name.length - b.e.name.length)
    .slice(0, limit)
    .map((r) => r.e.p);
}

/** کسی که می‌نویسد «شیر» شیر معمولی می‌خواهد، نه طالبی یا تک‌نفره؛ مگر خودش نوشته باشد */
const NICHE = /^(طالبی|نارگیل.*|موز.*|کاکائو.*|کاکایو.*|موسیر|ارد|کودکان|شکلات.*|فندق.*|انار|هویج|پستو|کودک|بچه|تکنفره|نفره|ذرت|نخودچی|سوخاری|سرلاک|فرنی|حیوانی|ماشین|همزده|پارمسان|قهوه|شیرمال|تخم|کنسرو|نعناع|ماست|دستی|رنگ.*)$/;
const PLAIN = /^(پرچرب|نیم|کم|کمچرب|ساده|سفید|افتابگردان|ایرانی|روزانه|گوجه|طبیعی|گندم)$/;
const likely = (e: Entry, tokens: string[]) =>
  (e.name.some((x) => NICHE.test(x) && !tokens.includes(x) && !tokens.includes(stem(x))) ? -3 : 0)
  + (e.name.some((x) => PLAIN.test(x)) ? 1 : 0)
  + Math.min(e.p.stock, 40) / 80;

const NUM: Record<string, number> = { یک: 1, یه: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, شیش: 6, هفت: 7, هشت: 8, نه: 9, ده: 10 };
const COUNT_UNIT = new Set(['تا', 'عدد', 'بسته', 'قوطی', 'بطری', 'پاکت', 'جعبه', 'شیشه', 'دونه', 'دانه']);
const SIZE_UNIT = new Set(['کیلو', 'کیلویی', 'کیلوگرم', 'گرم', 'گرمی', 'لیتر', 'لیتری', 'میلی', 'سی', 'نیم']);
const NOISE = new Set(['و', 'از', 'برای', 'خونه', 'لطفا', 'هم', 'با', 'یا', 'رو']);

export interface ListLine { text: string; qty: number; matches: Product[] }

/** «۲ تا شیر، ماست، رب گوجه» را به ردیف‌های قابل خرید تبدیل می‌کند */
export function parseList(items: Product[], text: string): ListLine[] {
  const index = indexOf(items);
  return text
    .split(/[\n،,;؛]+/)
    .flatMap((l) => l.split(/\s+و\s+/))
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 40)
    .map((raw) => {
      let qty = 1;
      const words = normalize(raw).split(' ').filter(Boolean);
      const keep: string[] = [];
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const glued = /^(\d+)تا$/.exec(w);
        const n = glued ? +glued[1] : /^\d+$/.test(w) ? +w : NUM[w];
        const next = words[i + 1];
        if (n !== undefined && words.length > 1) {
          // «۲ کیلو» اندازه است نه تعداد؛ تعداد را دست نمی‌زنیم
          if (next && SIZE_UNIT.has(next)) { i++; continue; }
          if (n >= 1 && n <= 50) qty = n;
          if (next && COUNT_UNIT.has(next) && i + 2 < words.length + (keep.length ? 1 : 0)) i++;
          continue;
        }
        if (NOISE.has(w) || /^[\d.]+$/.test(w)) continue;
        keep.push(w);
      }
      const tokens = keep.length ? keep : words;
      const matches = index.map((e) => { const r = score(e, tokens); return { e, ...r, s: r.s && r.s + likely(e, tokens) }; })
        .filter((r) => r.cover >= 0.5 && r.s >= 5)
        .sort((a, b) => b.cover - a.cover || b.s - a.s || a.e.name.length - b.e.name.length)
        .slice(0, 8)
        .map((r) => r.e.p);
      return { text: raw, qty, matches };
    });
}
