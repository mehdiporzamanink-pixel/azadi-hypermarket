import type { Metadata } from 'next';
import { OUR_FAULT, RETURN_RULES } from '../../../lib/rules';
import { pageMeta } from '../../../lib/seo';
import { SHOP } from '../../../lib/shop';

export const metadata: Metadata = pageMeta({ title: 'شرایط برگشت کالا', description: 'تا ۲۴ ساعت بعد از تحویل می‌تونی کالا رو برگردونی، به شرط سالم بودن بسته‌بندی و مخدوش نشدن کالا.', path: '/returns' });

export default function ReturnsPage() {
  return (
    <div className="page returns">
      <header className="page-head">
        <h1>۲۴ ساعت وقت داری برش گردونی</h1>
        <p>شرطش ساده‌ست: کالا و بسته‌بندیش همون‌جوری باشه که تحویل گرفتی.</p>
      </header>
      <dl className="rules">{RETURN_RULES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <section className="fault" aria-labelledby="fault-h">
        <h2 id="fault-h">هزینه‌ش با کیه؟</h2>
        <dl>{OUR_FAULT.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        <div className="visit-cta">
          <a className="btn btn-black" href={`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent('سلام، می‌خوام یه کالا رو برگردونم.')}`} target="_blank" rel="noopener">پیام در واتساپ</a>
          <a className="btn btn-white" href={`tel:${SHOP.phone}`}>زنگ بزن</a>
        </div>
      </section>
    </div>
  );
}
