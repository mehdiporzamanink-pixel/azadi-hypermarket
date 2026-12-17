'use client';
import { useMemo, useState } from 'react';
import { SUB } from '../../lib/classify';
import { cleanId, imageOf } from '../../lib/product';
import { fa, faName, toLatinDigits, toman } from '../../lib/text';
import type { TabProps } from './Admin';
import { call, sendMedia, shrink, type Item } from './api';
import { useMore } from './fields';
import { matcher } from './ProductsTab';

export function PhotosTab({ s, run, busy }: TabProps) {
  const [q, setQ] = useState('');
  const [work, setWork] = useState('');
  const [missed, setMissed] = useState<string[]>([]);
  const m = useMore(40);
  const live = useMemo(() => s.items.filter((i) => !i.hidden && !i.odd && i.stock > 0), [s.items]);
  const done = live.filter((i) => i.photo).length;
  const list = useMemo(() => live.filter((i) => (q ? matcher(q)(i) : !i.photo)).sort((a, b) => b.stock - a.stock), [live, q]);

  const one = (i: Item, file?: File) => file && run(async () => {
    const url = await sendMedia(await shrink(file, 900, true), i.id, s.direct);
    await call('edits', { edits: { [i.id]: { photo: url } } });
  }, `عکس «${faName(i.name)}» نشست روی سایت.`);

  async function many(files: File[]) {
    if (!files.length) return;
    const ids = new Set(s.items.map((i) => i.id));
    const jobs: [string, File][] = [];
    const no: string[] = [];
    for (const f of files) {
      // اسم فایل: بارکد، یا بارکد به‌علاوه‌ی هر چیز دیگر (6260…-1.jpg)
      const id = cleanId(/\d{4,}/.exec(toLatinDigits(f.name))?.[0] ?? '');
      if (id && ids.has(id)) jobs.push([id, f]); else no.push(f.name);
    }
    setMissed(no);
    if (!jobs.length) return;
    let edits: Record<string, { photo: string }> = {};
    let sent = 0;
    const flush = async () => { const e = edits; edits = {}; const n = Object.keys(e).length; if (n) { await call('edits', { edits: e }); sent += n; } };
    await run(async () => {
      try {
        for (const [n, [id, f]] of jobs.entries()) {
          setWork(`عکس ${fa(n + 1)} از ${fa(jobs.length)}`);
          try { edits[id] = { photo: await sendMedia(await shrink(f, 900, true), id, s.direct) }; }
          catch (e) { if (n === 0 && jobs.length === 1) throw e; setMissed((x) => [...x, f.name]); }
          if (n % 25 === 24) await flush();
        }
        await flush();
      } finally { setWork(''); }
    }, () => `${fa(sent)} عکس نشست روی سایت.`);
  }

  return (
    <section>
      <h1>عکس‌ها</h1>
      <div className="adm-progress" role="img" aria-label={`${fa(done)} از ${fa(live.length)} کالا عکس دارد`}><i style={{ width: `${(done / Math.max(1, live.length)) * 100}%` }} /></div>
      <p className="adm-sub">{fa(done)} از {fa(live.length)} کالا عکس واقعی داره. بقیه فعلاً با بسته‌ی نمادین نشون داده می‌شن.</p>

      <div className="adm-two">
        <div className="adm-box">
          <h2>با گوشی، کنار قفسه</h2>
          <p>همین صفحه رو با گوشی باز کن، کالا رو پیدا کن و «عکس بگیر» رو بزن. کالا رو بذار جلوی یه کاغذ یا دیوار سفید که تمیز دربیاد.</p>
        </div>
        <div className="adm-box">
          <h2>یکجا، از کامپیوتر</h2>
          <p>اسم هر عکس بارکد کالا باشه، مثل <bdi dir="ltr">6260161576941.jpg</bdi>. همه رو با هم انتخاب کن، خودش می‌ذاره سر جاش.</p>
          <label className="btn btn-black">{work || 'انتخاب عکس‌ها'}<input className="sr" type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { many([...(e.target.files ?? [])]); e.target.value = ''; }} /></label>
        </div>
      </div>
      {missed.length > 0 && (
        <details className="adm-list" open><summary>{fa(missed.length)} عکس جای خودش رو پیدا نکرد</summary><ul>{missed.slice(0, 60).map((x, i) => <li key={i}><bdi>{x}</bdi></li>)}</ul></details>
      )}

      <input className="adm-search" type="search" placeholder="اسم کالا یا بارکد" aria-label="جستجوی کالا" value={q} onChange={(e) => { setQ(e.target.value); m.reset(); }} />
      {!q && list.length > 0 && <h2>اول این‌ها رو بگیر، موجودیشون بیشتره</h2>}
      <ul className="adm-items">
        {list.slice(0, m.n).map((i) => (
          <li key={i.id} className="adm-row">
            <img src={imageOf(i)} alt="" width={56} height={56} loading="lazy" />
            <span>{faName(i.name)}<small>{SUB.get(i.sub)!.name}، {toman(i.price)} تومان</small></span>
            <label className="btn btn-orange">{i.photo ? 'عوض کن' : 'عکس بگیر'}<input className="sr" type="file" accept="image/*" capture="environment" disabled={busy} onChange={(e) => one(i, e.target.files?.[0])} /></label>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="adm-wait">{q ? 'کالایی با این اسم یا بارکد روی سایت نیست.' : 'همه‌ی کالاها عکس دارن. دمت گرم.'}</p>}
      {list.length > m.n && <button type="button" className="btn btn-line" onClick={m.more}>بیشتر</button>}
    </section>
  );
}
