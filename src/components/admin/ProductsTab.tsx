'use client';
import { useMemo, useState } from 'react';
import { HIDDEN_SUBS, SUB, type SubId } from '../../lib/classify';
import { imageOf } from '../../lib/product';
import { fa, faName, normalize, toman } from '../../lib/text';
import type { TabProps } from './Admin';
import { call, sendMedia, shrink, type Item } from './api';
import { Num, SubSelect, useMore } from './fields';

const FILTERS: Record<string, [string, (i: Item) => boolean]> = {
  all: ['همه', () => true],
  odd: ['عدد مشکوک', (i) => i.odd],
  hidden: ['پنهان', (i) => i.hidden],
  misc: ['بی‌قفسه', (i) => i.sub === 'misc'],
  edited: ['دستی عوض شده', (i) => i.edited],
};

export const matcher = (q: string) => {
  const t = normalize(q).split(' ').filter(Boolean).map((x) => x.replace(/^0+(?=\d{5})/, ''));
  return (i: Item) => { const n = `${normalize(i.name)} ${i.id}`; return t.every((x) => n.includes(x)); };
};

export function ProductsTab({ s, run, busy }: TabProps) {
  const [q, setQ] = useState('');
  const [f, setF] = useState(() => (s.items.some((i) => i.odd) ? 'odd' : 'all'));
  const [open, setOpen] = useState('');
  const m = useMore(50);
  const list = useMemo(() => s.items.filter(FILTERS[q ? 'all' : f][1]).filter(matcher(q)), [s.items, q, f]);

  return (
    <section>
      <h1>کالاها</h1>
      <p className="adm-sub">اسم، قفسه، عکس و پنهان بودنی که این‌جا عوض کنی، با اکسل بعدی هم می‌مونه. قیمت و موجودی رو اکسل بعدی تازه می‌کنه.</p>
      <input className="adm-search" type="search" placeholder="اسم کالا یا بارکد" aria-label="جستجوی کالا" value={q} onChange={(e) => { setQ(e.target.value); m.reset(); }} />
      {!q && (
        <div className="adm-chips" role="group" aria-label="فیلتر">
          {Object.entries(FILTERS).map(([k, [name, test]]) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => { setF(k); m.reset(); }}>{name} <small>{fa(s.items.filter(test).length)}</small></button>
          ))}
        </div>
      )}
      {list.length === 0 && <p className="adm-wait">{q ? 'کالایی با این اسم یا بارکد نیست.' : 'این‌جا چیزی نیست. همه‌چیز مرتبه.'}</p>}
      <ul className="adm-items">
        {list.slice(0, m.n).map((i) => (
          <li key={i.id} className={i.hidden ? 'off' : ''}>
            <button type="button" className="adm-row" aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? '' : i.id)}>
              <img src={imageOf(i)} alt="" width={56} height={56} loading="lazy" />
              <span>{faName(i.name)}<small>{SUB.get(i.sub)!.name}{i.hidden && '، پنهان'}{i.odd && '، عددش رو نگاه کن'}</small></span>
              <span className="adm-price">{toman(i.price)}<small>موجودی <bdi dir="ltr">{fa(i.stock)}</bdi></small></span>
            </button>
            {open === i.id && <Editor i={i} run={run} busy={busy} direct={s.direct} close={() => setOpen('')} />}
          </li>
        ))}
      </ul>
      {list.length > m.n && <button type="button" className="btn btn-line" onClick={m.more}>بیشتر</button>}
    </section>
  );
}

function Editor({ i, run, busy, direct, close }: { i: Item; run: TabProps['run']; busy: boolean; direct: boolean; close: () => void }) {
  const [name, setName] = useState(i.name);
  const [sub, setSub] = useState<string>(i.sub);
  const [price, setPrice] = useState(i.price);
  const [stock, setStock] = useState(Math.max(0, i.stock));
  const [hide, setHide] = useState(i.hidden);

  const save = () => run(async () => {
    const patch: Record<string, unknown> = {};
    if (name.trim() !== i.name) patch.name = name;
    if (sub !== i.sub) patch.sub = sub;
    if (hide !== i.hidden) patch.hide = hide === HIDDEN_SUBS.has(sub as SubId) ? null : hide;
    if (Object.keys(patch).length) await call('edits', { edits: { [i.id]: patch } });
    if (price !== i.price || stock !== i.stock) await call('row', { id: i.id, price, stock });
  }, 'ذخیره شد.').then((ok) => ok && close());

  const photo = (file?: File) => file && run(async () => {
    const url = await sendMedia(await shrink(file, 900, true), i.id, direct);
    await call('edits', { edits: { [i.id]: { photo: url } } });
  }, 'عکسش نشست روی سایت.');

  return (
    <div className="adm-edit">
      <label className="full">اسم روی سایت<input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <SubSelect value={sub} onChange={setSub} />
      <Num label="قیمت" unit="تومان" value={price} onChange={setPrice} />
      <Num label="موجودی" value={stock} onChange={setStock} />
      <label className="check full"><input type="checkbox" checked={!hide} onChange={(e) => setHide(!e.target.checked)} />روی سایت نشون داده بشه</label>
      <div className="adm-bar full">
        <button type="button" className="btn btn-orange" disabled={busy} onClick={save}>ذخیره</button>
        <label className="btn btn-black">{i.photo ? 'عوض کردن عکس' : 'گذاشتن عکس'}<input className="sr" type="file" accept="image/*" disabled={busy} onChange={(e) => photo(e.target.files?.[0])} /></label>
        {i.edited && <button type="button" className="link" disabled={busy} onClick={() => confirm('اسم، قفسه، عکس، قیمت و موجودی‌ای که دستی گذاشتی پاک بشه؟') && run(() => call('edits', { edits: { [i.id]: null } }), 'برگشت به حالت اکسل.').then((ok) => ok && close())}>پاک کردن تغییرهای دستی</button>}
      </div>
      <p className="adm-sub full">بارکد: {fa(i.id)}</p>
    </div>
  );
}
