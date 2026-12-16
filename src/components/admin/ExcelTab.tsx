'use client';
import { useMemo, useRef, useState } from 'react';
import { classify, HIDDEN_SUBS } from '../../lib/classify';
import { FIELD_NAMES, findColumns, guessRial, parseRows, toToman, type Columns, type Field, type ParsedRow } from '../../lib/sheet';
import { cleanName, fa, faName, toman } from '../../lib/text';
import { faDate } from '../../lib/shop';
import type { TabProps } from './Admin';
import { call } from './api';

type Cell = string | number | null;
interface Loaded { file: string; rows: Cell[][]; header: number; titles: string[] }
const odd = (r: ParsedRow) => r[2] < 1000 || r[3] < 0 || r[3] > 20_000;

export function ExcelTab({ s, run, busy, go }: TabProps & { go: (t: 'products' | 'photos') => void }) {
  const [x, setX] = useState<Loaded | null>(null);
  const [cols, setCols] = useState<Columns>({ code: -1, name: -1, price: -1, stock: -1 });
  const [rial, setRial] = useState<boolean | null>(null);
  const [err, setErr] = useState('');
  const [over, setOver] = useState(false);
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const live = s.items.filter((i) => !i.hidden && !i.odd && i.stock > 0);
  const oddNow = s.items.filter((i) => i.odd);
  const noPhoto = live.filter((i) => !i.photo).length;

  async function open(f?: File) {
    if (!f) return;
    setErr('');
    setReading(true);
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(await f.arrayBuffer());
      // برگه‌ای که بیشترین سطر را دارد
      const sheets = wb.SheetNames.map((n) => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[n], { header: 1, raw: true, defval: null }));
      const rows = sheets.sort((a, b) => b.length - a.length)[0] ?? [];
      if (rows.length < 2) throw new Error();
      const found = findColumns(rows);
      setCols(found.cols);
      setRial(null);
      setX({ file: f.name, rows, header: found.header, titles: found.titles });
      scrollTo(0, 0);
    } catch { setErr('این فایل باز نشد. باید خروجی اکسل (xls، xlsx یا csv) باشه.'); }
    setReading(false);
    if (input.current) input.current.value = '';
  }

  const ready = Object.values(cols).every((c) => c >= 0);
  const plan = useMemo(() => {
    if (!x || !ready) return null;
    const parsed = parseRows(x.rows, x.header, cols);
    const now = new Map(s.items.map((i) => [i.id, i]));
    const guess = guessRial(parsed.rows, new Map(s.items.map((i) => [i.id, i.price])));
    const rows = toToman(parsed.rows, rial ?? guess);
    const ids = new Set(rows.map((r) => r[0]));
    const fresh: ParsedRow[] = [], up: [ParsedRow, number][] = [], down: [ParsedRow, number][] = [];
    for (const r of rows) {
      const old = now.get(r[0]);
      if (!old) fresh.push(r);
      else if (r[2] > old.price) up.push([r, old.price]);
      else if (r[2] < old.price) down.push([r, old.price]);
    }
    const jump = [...up, ...down].filter(([r, o]) => o > 0 && (r[2] / o > 2.5 || r[2] / o < 0.4));
    return {
      parsed, guess, rows, fresh, up, down, jump,
      gone: s.items.filter((i) => i.stock > 0 && !ids.has(i.id)),
      odd: rows.filter(odd),
      hidden: rows.filter((r) => HIDDEN_SUBS.has(classify(r[1]))).length,
    };
  }, [x, ready, cols, rial, s.items]);

  const publish = async () => {
    if (!plan || !x) return;
    const ok = await run(() => call('catalog', { file: x.file, total: plan.parsed.total, rows: plan.rows }), 'نشست روی سایت. مشتری‌ها از همین الان قیمت‌های تازه رو می‌بینن.');
    if (ok) { setX(null); scrollTo(0, 0); }
  };

  if (x)
    return (
      <section>
        <h1>قبل از این‌که بره روی سایت، یه نگاه بنداز</h1>
        <p className="adm-sub"><bdi>{x.file}</bdi></p>

        {!ready && <p className="adm-warn">بعضی ستون‌ها رو پیدا نکردیم. خودت بگو کدومه:</p>}
        <details className="adm-cols" open={!ready}>
          <summary>ستون‌های فایل</summary>
          <div className="adm-grid4">
            {(Object.keys(FIELD_NAMES) as Field[]).map((f) => (
              <label key={f}>{FIELD_NAMES[f]}
                <select value={cols[f]} onChange={(e) => setCols({ ...cols, [f]: +e.target.value })}>
                  <option value={-1}>انتخاب کن</option>
                  {x.titles.map((t, i) => <option key={i} value={i}>{t}</option>)}
                </select>
              </label>
            ))}
          </div>
        </details>

        {plan && (
          <>
            <fieldset className="adm-unit">
              <legend>قیمت‌های این فایل</legend>
              {[true, false].map((v) => (
                <label key={String(v)}><input type="radio" name="unit" checked={(rial ?? plan.guess) === v} onChange={() => setRial(v)} />{v ? 'ریاله' : 'تومانه'}</label>
              ))}
              {plan.rows[0] && <p>مثلاً «{faName(cleanName(plan.rows[0][1]))}» روی سایت می‌شه <b>{toman(plan.rows[0][2])} تومان</b>.</p>}
            </fieldset>

            <ul className="adm-stats">
              <li><b>{fa(plan.rows.length)}</b>کالای موجود توی فایل</li>
              <li><b>{fa(plan.fresh.length)}</b>کالای تازه</li>
              <li><b>{fa(plan.up.length)}</b>گرون‌تر شده</li>
              <li><b>{fa(plan.down.length)}</b>ارزون‌تر شده</li>
              <li><b>{fa(plan.gone.length)}</b>تموم شده و از سایت می‌ره</li>
            </ul>
            <p className="adm-sub">فایل {fa(plan.parsed.total)} ردیف داره؛ {fa(plan.parsed.empty)} تاش موجودی صفره و نمایش داده نمی‌شه.{plan.parsed.bad > 0 && ` ${fa(plan.parsed.bad)} ردیف هم اسم یا بارکد نداره.`}</p>

            {plan.gone.length > s.items.length / 2 && <p className="adm-warn">بیشتر از نصف کالاهای سایت توی این فایل نیستن. مطمئنی فایل کامله؟</p>}
            {plan.jump.length > 0 && (
              <details className="adm-list" open={plan.jump.length < 30}>
                <summary>{fa(plan.jump.length)} کالا قیمتش خیلی عوض شده، یه نگاه بنداز</summary>
                <ul>{plan.jump.slice(0, 100).map(([r, o]) => <li key={r[0]}><span>{faName(cleanName(r[1]))}</span><span>از {toman(o)} به {toman(r[2])}</span></li>)}</ul>
              </details>
            )}
            {plan.odd.length > 0 && (
              <details className="adm-list" open>
                <summary>{fa(plan.odd.length)} کالا عددش اشتباه به نظر میاد؛ تا درست نشه روی سایت نمیاد</summary>
                <ul>{plan.odd.slice(0, 100).map((r) => <li key={r[0]}><span>{faName(cleanName(r[1]))}</span><span>{toman(r[2])} تومان، موجودی <bdi dir="ltr">{fa(r[3])}</bdi></span></li>)}</ul>
              </details>
            )}
            {plan.hidden > 0 && <p className="adm-sub">{fa(plan.hidden)} کالا (دخانیات و تنظیم خانواده) به‌صورت پیش‌فرض پنهان می‌مونن. از بخش کالاها می‌تونی روشنشون کنی.</p>}
          </>
        )}

        <div className="adm-bar">
          <button type="button" className="btn btn-orange" disabled={!plan || !plan.rows.length || busy} onClick={publish}>{busy ? 'داره می‌شینه روی سایت…' : 'بذار روی سایت'}</button>
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => setX(null)}>بی‌خیال</button>
        </div>
      </section>
    );

  return (
    <section>
      <h1>اکسل جدید رو این‌جا بذار</h1>
      <p className="adm-sub">همون خروجی نرم‌افزار فروشگاه، بدون دست زدن. ستون‌ها، ریال و تومان و قفسه‌ی هر کالا خودش تشخیص داده می‌شه.</p>
      <label
        className={`adm-drop${over ? ' over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); open(e.dataTransfer.files[0]); }}
      >
        <input ref={input} type="file" accept=".xls,.xlsx,.csv" onChange={(e) => open(e.target.files?.[0])} />
        <b>{reading ? 'دارم می‌خونمش…' : 'فایل رو بکش بنداز این‌جا'}</b>
        <span className="btn btn-black">انتخاب فایل اکسل</span>
      </label>
      <p className="err" role="alert">{err}</p>

      <ul className="adm-stats">
        <li><b>{fa(live.length)}</b>کالا روی سایته</li>
        <li><button type="button" onClick={() => go('photos')}><b>{fa(noPhoto)}</b>هنوز عکس واقعی نداره</button></li>
        <li><button type="button" onClick={() => go('products')}><b>{fa(oddNow.length)}</b>عددش اشتباه به نظر میاد</button></li>
      </ul>
      <div className="adm-last">
        <p>آخرین فایل: <b><bdi>{s.catalog.file}</bdi></b>، {faDate(s.catalog.at)}</p>
        {s.canUndo && <button type="button" className="link" disabled={busy} onClick={() => confirm('کالاها و قیمت‌ها برگردن به نسخه‌ی قبل؟') && run(() => call('undo', {}), 'برگشت به نسخه‌ی قبل.')}>برگشت به نسخه‌ی قبلی</button>}
      </div>
    </section>
  );
}
