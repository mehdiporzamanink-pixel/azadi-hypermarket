'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Settings } from '../lib/product';
import { PAY_TEXT, SHOP, fa, isOpenNow, toman } from '../lib/shop';
import { LINKS } from './Header';
import { LogoMark } from './ui';

export function Facts({ s }: { s: Settings }) {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const f = () => setOpen(isOpenNow(s));
    f();
    const t = setInterval(f, 60_000);
    return () => clearInterval(t);
  }, [s]);
  return (
    <ul className="facts" aria-label="شرایط خرید">
      <li><b>زیر {fa(SHOP.deliveryMinutes)} دقیقه</b>ارسال توی کرمان</li>
      <li><b>{toman(s.freeDeliveryFrom)} تومان</b>به بالا، ارسال رایگان</li>
      <li><b>{fa(SHOP.returnHours)} ساعت</b><Link href="/returns">مهلت برگشت کالا، با این شرایط</Link></li>
      <li><b>{fa(s.openHour)} صبح تا {fa(s.closeHour)}</b>{open === null ? 'هر روز هفته' : open ? 'الان بازیم' : 'الان بسته‌ایم'}</li>
    </ul>
  );
}

const STEPS = [
  ['از قفسه بردار', 'از ماکت، از قفسه‌ها یا با نوشتن لیست خرید.'],
  ['آدرست رو بنویس', 'یک بار می‌نویسی، دفعه‌ی بعد خودش یادشه.'],
  ['سفارش رو بفرست', 'با واتساپ یا پیامک. متنش آماده‌ست، فقط دکمه‌ی ارسال رو بزن.'],
  ['در رو باز کن', `پیک آزادی توی کرمان زیر ${fa(SHOP.deliveryMinutes)} دقیقه می‌رسه. همون‌جا هم می‌تونی کارت بکشی.`],
];

const faq = (s: Settings) => [
  ['هزینه‌ی ارسال چقدره؟', `خرید ${toman(s.freeDeliveryFrom)} تومان به بالا رایگان می‌رسه. پایین‌تر از اون، ${toman(s.deliveryFee)} تومان.`],
  ['چطور پرداخت کنم؟', `${PAY_TEXT}. موقع ثبت سفارش انتخاب می‌کنی. توی سایت پولی ازت نمی‌گیریم.`],
  ['اگه از کالا راضی نبودم؟', `تا ${fa(SHOP.returnHours)} ساعت بعد از تحویل می‌تونی برش گردونی، به شرطی که بسته‌بندیش سالم باشه و باز یا مخدوش نشده باشه. کافیه زنگ بزنی یا توی واتساپ پیام بدی.`],
  ['کالایی که می‌خوام توی سایت نیست.', 'اسمش رو توی توضیحات سفارش بنویس. اگه توی فروشگاه باشه، باهات هماهنگ می‌کنیم.'],
  ['چه ساعتی کار می‌کنید؟', `هر روز از ${fa(s.openHour)} صبح تا ${fa(s.closeHour)} شب.`],
];

export function About({ s }: { s: Settings }) {
  return (
    <section className="about" id="how">
      <div className="how">
        <h2>از قفسه تا دم در</h2>
        <ol>{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </div>
      <div className="two">
        <div className="faq">
          <h2>سؤال‌هایی که می‌پرسن</h2>
          {faq(s).map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          <Link className="link" href="/returns">شرایط کامل برگشت کالا</Link>
        </div>
        <figure className="founder">
          <blockquote>دوست داریم توی این مسیر سخت ولی زیبا، از نظر شما همشهری‌های کرمانی استفاده کنیم.</blockquote>
          <figcaption>مهدی پورزمانی و هدا ایلاقی<small>مؤسسین هایپرمارکت آزادی</small></figcaption>
        </figure>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div><span className="foot-logo" role="img" aria-label="لوگوی آزادی"><LogoMark full keyline /></span><p>{SHOP.slogan}.</p></div>
        <nav aria-label="صفحه‌های سایت">
          <Link href="/#shelves">قفسه‌ها</Link>
          {LINKS.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}
        </nav>
        <address>
          <p>{SHOP.address}</p>
          <p><a href={`tel:${SHOP.phone}`}>{fa(SHOP.phone)}</a></p>
          <p><a href={`https://instagram.com/${SHOP.instagram}`} target="_blank" rel="noopener" dir="ltr">@{SHOP.instagram}</a></p>
          <p><a href={`mailto:${SHOP.email}`} dir="ltr">{SHOP.email}</a></p>
        </address>
      </div>
      <p className="foot-note">
        بعضی کالاها هنوز عکس واقعی ندارن و تصویرشون نمادینه. نام، قیمت و موجودی از خود فروشگاه میاد. بعضی عکس‌ها از <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> با مجوز CC BY-SA.
      </p>
      <p className="foot-by">
        <svg viewBox="0 0 64 64" width="24" height="24" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#fff" /><path d="M22 16h22v8H31.5v4H42v8H31.5v4H44v8H22z" fill="#1e3a8a" /></svg>
        <span>توسعه و طراحی سایت توسط <a href="https://epo-platform.vercel.app" target="_blank" rel="noopener">آکادمی <bdi>EPo</bdi></a></span>
      </p>
    </footer>
  );
}
