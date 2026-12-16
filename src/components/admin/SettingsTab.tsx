'use client';
import { useState } from 'react';
import type { TabProps } from './Admin';
import { call } from './api';
import { Num } from './fields';

export function SettingsTab({ s, run, busy }: TabProps) {
  const [v, setV] = useState(s.settings);
  const set = (p: Partial<typeof v>) => setV({ ...v, ...p });
  const coupon = (i: number, p: Partial<(typeof v.coupons)[number]>) => set({ coupons: v.coupons.map((c, k) => (k === i ? { ...c, ...p } : c)) });
  return (
    <section className="adm-form adm-settings">
      <h1>تنظیمات</h1>
      <h2>ارسال</h2>
      <div className="adm-pair">
        <Num label="کرایه‌ی پیک" unit="تومان" value={v.deliveryFee} onChange={(n) => set({ deliveryFee: n })} />
        <Num label="ارسال رایگان از" unit="تومان" value={v.freeDeliveryFrom} onChange={(n) => set({ freeDeliveryFrom: n })} />
      </div>
      <h2>ساعت کار</h2>
      <div className="adm-pair">
        <Num label="باز شدن" value={v.openHour} onChange={(n) => set({ openHour: Math.min(23, n) })} />
        <Num label="بسته شدن" value={v.closeHour} onChange={(n) => set({ closeHour: Math.min(24, n) })} />
      </div>
      <h2>کدهای تخفیف</h2>
      {v.coupons.map((c, i) => (
        <div className="adm-coupon" key={i}>
          <label>کد<input dir="ltr" value={c.code} onChange={(e) => coupon(i, { code: e.target.value.toUpperCase().replace(/\s/g, '') })} /></label>
          <Num label="درصد" unit="٪" value={c.percent} onChange={(n) => coupon(i, { percent: Math.min(90, n) })} />
          <label className="check"><input type="checkbox" checked={c.on} onChange={(e) => coupon(i, { on: e.target.checked })} />فعال</label>
          <button type="button" className="link del" onClick={() => set({ coupons: v.coupons.filter((_, k) => k !== i) })}>حذف</button>
        </div>
      ))}
      <button type="button" className="btn btn-line" onClick={() => set({ coupons: [...v.coupons, { code: '', percent: 10, on: true }] })}>کد جدید</button>
      <div className="adm-bar"><button type="button" className="btn btn-orange" disabled={busy} onClick={() => run(() => call('settings', v), 'ذخیره شد و روی سایت نشست.')}>ذخیره‌ی تنظیمات</button></div>
    </section>
  );
}
