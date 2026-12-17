'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import type { CategoryId } from '../lib/classify';
import { categoryOf, type Product } from '../lib/product';
import { fa } from '../lib/shop';
import { Cell } from './Shelves';

type Sort = 'shelf' | 'cheap' | 'dear';
const SORTS: Record<Sort, string> = { shelf: 'به ترتیب قفسه', cheap: 'ارزان‌ترین', dear: 'گران‌ترین' };
const PAGE = 48;

/** کالاهای یک دسته یا قفسه. قفسه کامل از سرور می‌آید؛ از دسته ۴۸ تای اول، و بقیه بعد از رسیدن کاتالوگ */
export function Browse({ cat, sub, first, total, subs }: { cat: CategoryId; sub?: string; first: Product[]; total: number; subs: { id: string; name: string; count: number }[] }) {
  const all = useCatalog(!sub);
  const [sort, setSort] = useState<Sort>('shelf');
  const [shown, setShown] = useState(sub ? first.length : PAGE);
  const ready = !!sub || !!all;
  const bar = useRef<HTMLElement>(null);

  // روی گوشی، قفسه‌ی فعلی وسط نوار بیاید
  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (sub && el) { const a = el.getBoundingClientRect(), b = bar.current!.getBoundingClientRect(); bar.current!.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: 'instant' }); }
  }, [sub]);

  const list = useMemo(() => {
    const base = !sub && all ? all.filter((p) => categoryOf(p) === cat) : first;
    return sort === 'shelf' ? base : [...base].sort((a, b) => (sort === 'cheap' ? a.price - b.price : b.price - a.price));
  }, [all, first, cat, sub, sort]);
  const count = sub ? first.length : total;

  return (
    <>
      <div className="tabs">
        <nav ref={bar} className="chips" aria-label="قفسه‌ها">
          <Link href={`/c/${cat}`} aria-current={sub ? undefined : 'page'}>همه<small>{fa(total)}</small></Link>
          {subs.map((s) => <Link key={s.id} href={`/c/${cat}/${s.id}`} prefetch={false} aria-current={sub === s.id ? 'page' : undefined}>{s.name}<small>{fa(s.count)}</small></Link>)}
        </nav>
        <label className="sort">
          <span className="sr">مرتب‌سازی</span>
          <select value={sort} onChange={(e) => { setSort(e.target.value as Sort); if (!sub) setShown(PAGE); }}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <div className="row browse">
        <ul className="shelf" aria-busy={!ready}>{list.slice(0, shown).map((p, i) => <Cell key={p.id} p={p} eager={i < 6} />)}</ul>
        {count > Math.min(shown, list.length) && (
          <button type="button" className="btn btn-black more" disabled={!ready} onClick={() => setShown((n) => n + PAGE)}>
            {ready ? `${fa(Math.min(PAGE, list.length - shown))} کالای بعدی` : 'در حال آوردن بقیه…'}
          </button>
        )}
      </div>
    </>
  );
}
