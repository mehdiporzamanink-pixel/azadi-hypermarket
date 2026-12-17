import type { Metadata } from 'next';
import Link from 'next/link';
import { Visit } from '../../../components/Visit';
import { pageMeta } from '../../../lib/seo';
import { SHOP, fa } from '../../../lib/shop';
import { getProducts, getSettings } from '../../../server/data';

export const metadata: Metadata = pageMeta({ title: 'درباره‌ی ما', description: 'داستان هایپرمارکت آزادی کرمان و مؤسسینش.', path: '/about' });

export default async function AboutPage() {
  const [items, { coupons: _, ...s }] = await Promise.all([getProducts(), getSettings()]);
  return (
    <>
      <div className="page about-page">
        <header className="page-head">
          <h1>سوپرمارکت محله‌ت، آنلاین</h1>
          <p>آزادی یه مغازه‌ی واقعیه، نبش زهره کرمانی و لاری نجفی. همون قفسه‌ها رو آوردیم توی گوشیت که وقتت رو صرف کارهای مهم‌ترت کنی.</p>
        </header>
        <div className="about-text">
          <p>خیلی از مشتری‌هامون روزشون پره: سر کار می‌رن، بچه مدرسه‌ای دارن و آخر شب تازه یادشون می‌افته شیر و نون ندارن. این سایت برای همون آدم‌هاست. لیستت رو می‌نویسی، ما از قفسه برمی‌داریم و زیر {fa(SHOP.deliveryMinutes)} دقیقه دم در خونه‌ته.</p>
          <p>الان {fa(Math.floor(items.length / 100) * 100)} کالا توی سایت داریم. قیمت و موجودی هر کدوم از فهرست انبار خود مغازه میاد.</p>
          <p><Link href="/returns">شرایط برگشت کالا</Link> رو هم روشن نوشتیم که با خیال راحت خرید کنی.</p>
        </div>
      </div>

      <section className="founders" aria-labelledby="founders-h">
        <div className="founders-in">
          <div>
            <h2 id="founders-h">مؤسسین</h2>
            <blockquote>دوست داریم توی این مسیر سخت ولی زیبا، از نظر شما همشهری‌های کرمانی استفاده کنیم.</blockquote>
            <p><b>مهدی پورزمانی</b> و <b>هدا ایلاقی</b>، مؤسسین هایپرمارکت آزادی</p>
          </div>
          <img src="/shop/founders-1.webp" alt="مؤسسین آزادی در حال چیدن ماکت فروشگاه" width={928} height={1152} loading="lazy" />
          <img src="/shop/founders-2.webp" alt="مؤسسین آزادی کنار ماکت دوطبقه‌ی فروشگاه" width={928} height={1152} loading="lazy" />
        </div>
      </section>
      <Visit s={s} />
    </>
  );
}
