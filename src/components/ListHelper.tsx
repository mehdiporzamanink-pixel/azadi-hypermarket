'use client';
import { useMemo, useState } from 'react';
import { useCatalog, useCatalogFailed } from '../lib/catalog';
import { setCartOpen, setQty, useCart } from '../lib/cart';
import { parseList } from '../lib/search';
import type { Product } from '../lib/product';
import { fa, toman } from '../lib/shop';
import { Icon, Pic } from './ui';

const SAMPLE = '۲ تا شیر\nماست\nرب گوجه\nتن ماهی ۳ تا\nمایع ظرفشویی';

export function ListHelper() {
  const [text, setText] = useState('');
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const cart = useCart();
  const items = useCatalog(text !== '');
  const failed = useCatalogFailed();
  const lines = useMemo(
    () => (items ? parseList(items, text) : []).map((l) => {
      const p = l.matches.find((m) => m.id === choice[l.text]) ?? l.matches[0];
      return { ...l, p, n: p ? Math.min(l.qty, p.stock) : 0 };
    }),
    [items, text, choice],
  );
  const picked = lines.filter((l) => l.p);
  const sum = picked.reduce((a, l) => a + l.p.price * l.n, 0);

  function addPicked() {
    const want = new Map<Product, number>();
    for (const l of picked) want.set(l.p, (want.get(l.p) ?? 0) + l.n);
    // اگر لیست را ویرایش کند و دوباره بزند، تعدادها دوبرابر نمی‌شوند
    const have = new Map(cart.lines.map((l) => [l.p.id, l.qty]));
    want.forEach((n, p) => setQty(p, Math.max(n, have.get(p.id) ?? 0)));
    setDone(true);
  }

  return (
    <section id="list" className="list">
      <div className="list-in">
        <div className="list-say">
          <h2>لیستت رو بنویس، ما از قفسه برمی‌داریم</h2>
          <p>همون‌جوری که روی کاغذ می‌نویسی. هر خط یه چیز، تعدادش رو هم خواستی بنویس.</p>
          <div className="paper">
            <label htmlFor="list-text" className="sr">لیست خرید</label>
            <textarea id="list-text" rows={7} value={text} placeholder={SAMPLE} onChange={(e) => { setText(e.target.value); setDone(false); }} />
          </div>
          <button type="button" className="link" onClick={() => { setText(text ? '' : SAMPLE); setDone(false); }}>
            {text ? 'پاک کردن لیست' : 'با همین نمونه امتحان کن'}
          </button>
        </div>

        <div className="list-got" aria-live="polite">
          {lines.length === 0 ? (
            <p className="list-empty">{text && failed ? 'به سرور وصل نشدیم. اینترنتت رو چک کن و یه حرف دیگه بنویس.' : text && !items ? 'داریم قفسه‌ها رو نگاه می‌کنیم…' : 'هر چی بنویسی، کالاش همین‌جا پیدا می‌شه.'}</p>
          ) : (
            <ul>
              {lines.map((l, i) => l.p ? (
                <li key={i}>
                  <Pic p={l.p} size={64} eager />
                  <span className="got-name">
                    {l.matches.length > 1 ? (
                      <select aria-label={`انتخاب کالا برای ${l.text}`} value={l.p.id} onChange={(e) => { setChoice({ ...choice, [l.text]: e.target.value }); setDone(false); }}>
                        {l.matches.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    ) : l.p.name}
                    <small>{fa(l.n)} عدد{l.qty > l.p.stock && `، موجودی همین ${fa(l.p.stock)} تاست`}</small>
                  </span>
                  <b>{toman(l.p.price * l.n)}</b>
                </li>
              ) : (
                <li key={i} className="got-none">
                  <span className="got-name">{l.text}<small>توی قفسه‌ها پیدا نشد. می‌تونی توی توضیحات سفارش بنویسی.</small></span>
                </li>
              ))}
            </ul>
          )}
          {picked.length > 0 && (done && cart.lines.length > 0 ? (
            <button type="button" className="btn btn-white wide" onClick={() => setCartOpen(true)}><Icon name="check" />رفت توی سبد، ببینمش</button>
          ) : (
            <button type="button" className="btn btn-orange wide" onClick={() => { addPicked(); }}>
              {picked.length === 1 ? 'بذار توی سبد' : `هر ${fa(picked.length)} قلم رو بذار توی سبد`}<span>{toman(sum)} تومان</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
