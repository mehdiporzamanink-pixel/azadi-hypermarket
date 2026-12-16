import { cleanId } from './product';
import { normalize, toLatinDigits } from './text';

/** خواندن اکسل فروشگاه: پیدا کردن ستون‌ها، ریال یا تومان، و ساخت ردیف‌های تمیز. بدون وابستگی به مرورگر یا سرور. */
export type Field = 'code' | 'name' | 'price' | 'stock';
export type Columns = Record<Field, number>;
export const FIELD_NAMES: Record<Field, string> = { code: 'بارکد', name: 'نام کالا', price: 'قیمت فروش', stock: 'موجودی' };

const WORDS: Record<Field, string[]> = {
  code: ['شماره بارکد', 'بارکد', 'کد کالا', 'barcode', 'code', 'کد'],
  name: ['نام کالا', 'شرح کالا', 'عنوان کالا', 'نام محصول', 'شرح', 'نام', 'عنوان', 'name'],
  price: ['قیمت فروش', 'قیمت مصرف کننده', 'قیمت مصرف', 'فی فروش', 'قیمت تکی', 'قیمت', 'فی', 'price'],
  stock: ['موجودی', 'تعداد موجود', 'مانده', 'تعداد', 'stock', 'qty'],
};
type Cell = string | number | null | undefined;

/** سطر عنوان را در ۱۵ سطر اول پیدا می‌کند. ستون پیدا نشده ‎-1‎ است */
export function findColumns(rows: Cell[][]): { header: number; cols: Columns; titles: string[] } {
  let best = { header: 0, cols: { code: -1, name: -1, price: -1, stock: -1 } as Columns, titles: [] as string[], hits: -1 };
  rows.slice(0, 15).forEach((row, i) => {
    const t = row.map((c) => normalize(String(c ?? '')));
    const cols: Columns = { code: -1, name: -1, price: -1, stock: -1 };
    for (const f of Object.keys(WORDS) as Field[])
      for (const w of WORDS[f]) {
        const n = normalize(w);
        let at = t.findIndex((x, k) => x === n && !Object.values(cols).includes(k));
        if (at < 0 && n.length > 3) at = t.findIndex((x, k) => x.includes(n) && !Object.values(cols).includes(k));
        if (at >= 0) { cols[f] = at; break; }
      }
    const hits = Object.values(cols).filter((c) => c >= 0).length;
    if (hits > best.hits) best = { header: i, cols, titles: row.map((c, k) => String(c ?? '').trim() || `ستون ${k + 1}`), hits };
  });
  return { header: best.header, cols: best.cols, titles: best.titles };
}

const num = (c: Cell) => {
  if (typeof c === 'number') return c;
  const n = Number(toLatinDigits(String(c ?? '')).replace(/[,،٬\s]|ریال|تومان/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export type ParsedRow = [id: string, name: string, price: number, stock: number];
export interface Parsed { rows: ParsedRow[]; total: number; empty: number; bad: number; dup: number }

/** قیمت هنوز به واحد خود فایل است */
export function parseRows(rows: Cell[][], header: number, c: Columns): Parsed {
  const out = new Map<string, ParsedRow>();
  let total = 0, empty = 0, bad = 0, dup = 0;
  for (const r of rows.slice(header + 1)) {
    const name = String(r[c.name] ?? '').trim();
    const id = cleanId(r[c.code]);
    if (!name && !id) continue;
    total++;
    if (!name || !id || id.length > 24) { bad++; continue; }
    const stock = Math.trunc(num(r[c.stock]));
    if (stock === 0) { empty++; continue; }
    const old = out.get(id);
    if (old) { dup++; if (old[3] >= stock) continue; }
    out.set(id, [id, name.slice(0, 160), num(r[c.price]), stock]);
  }
  return { rows: [...out.values()], total, empty, bad, dup };
}

/** اول با قیمت‌های فعلی سایت مقایسه می‌کند؛ اگر مشترکی نبود از روی بزرگی عددها حدس می‌زند */
export function guessRial(rows: ParsedRow[], now: Map<string, number>): boolean {
  const ratios = rows.flatMap(([id, , p]) => { const n = now.get(id); return n && p ? [p / n] : []; }).sort((a, b) => a - b);
  if (ratios.length >= 5) return ratios[ratios.length >> 1] > 3.2;
  const prices = rows.map((r) => r[2]).sort((a, b) => a - b);
  return (prices[prices.length >> 1] ?? 0) > 400_000;
}
export const toToman = (rows: ParsedRow[], rial: boolean): ParsedRow[] =>
  rows.map(([id, n, p, s]) => [id, n, Math.round(rial ? p / 10 : p), s]);
