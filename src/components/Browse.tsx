'use client';
import { useEffect, useMemo, useState } from 'react';
import { useCatalog } from '../lib/catalog';
import type { CategoryId } from '../lib/classify';
import { categoryOf, type Product } from '../lib/product';
import { fa } from '../lib/shop';
import { Cell } from './Shelves';

type Sort = 'shelf' | 'cheap' | 'dear';
const SORTS: Record<Sort, string> = { shelf: 'به ترتیب قفسه', cheap: 'ارزان‌ترین', dear: 'گران‌ترین' };
const PAGE = 48;

/** همه‌ی کالاهای یک دسته؛ ۴۸ تای اول از سرور می‌آید و بقیه بعد از رسیدن کاتالوگ */
export function Browse({ cat, first, total, subs }: { cat: CategoryId; first: Product[]; total: number; subs: { id: string; name: string; count: number }[] }) {
  const all = useCatalog();
  const [sub, setSub] = useState('');
  const [sort, setSort] = useState<Sort>('shelf');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    const s = new URLSearchParams(location.search).get('sub');
    if (s && subs.some((x) => x.id === s)) setSub(s);
  }, [subs]);

  const pick = (id: string) => {
    setSub(id);
    setShown(PAGE);
    history.replaceState(null, '', id ? `?sub=${id}` : location.pathname);
  };

  const list = useMemo(() => {
    const base = (all ? all.filter((p) => categoryOf(p) === cat) : first).filter((p) => !sub || p.sub === sub);
    return sort === 'shelf' ? base : [...base].sort((a, b) => (sort === 'cheap' ? a.price - b.price : b.price - a.price));
  }, [all, first, cat, sub, sort]);
  const count = sub ? subs.find((s) => s.id === sub)!.count : total;

  return (
    <>
      <div className="tabs">
        <div className="chips" role="group" aria-label="زیرقفسه‌ها">
          <button type="button" aria-pressed={!sub} onClick={() => pick('')}>همه<small>{fa(total)}</small></button>
          {subs.map((s) => <button key={s.id} type="button" aria-pressed={sub === s.id} onClick={() => pick(s.id)}>{s.name}<small>{fa(s.count)}</small></button>)}
        </div>
        <label className="sort">
          <span className="sr">مرتب‌سازی</span>
          <select value={sort} onChange={(e) => { setSort(e.target.value as Sort); setShown(PAGE); }}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <div className="row browse">
        <ul className="shelf" aria-busy={!all}>{list.slice(0, shown).map((p, i) => <Cell key={p.id} p={p} eager={i < 6} />)}</ul>
        {count > Math.min(shown, list.length) && (
          <button type="button" className="btn btn-black more" disabled={!all} onClick={() => setShown((n) => n + PAGE)}>
            {all ? `${fa(Math.min(PAGE, list.length - shown))} کالای بعدی` : 'در حال آوردن بقیه…'}
          </button>
        )}
      </div>
    </>
  );
}
