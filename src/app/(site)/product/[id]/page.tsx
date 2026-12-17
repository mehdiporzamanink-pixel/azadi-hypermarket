import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Crumbs } from '../../../../components/Crumbs';
import { PackViewer } from '../../../../components/PackViewer';
import { Cell } from '../../../../components/Shelves';
import { AddControl } from '../../../../components/ui';
import { PRODUCTS, PRODUCT_BY_ID } from '../../../../data/products';
import { CATEGORIES, SUB } from '../../../../lib/classify';
import { categoryOf, imageOf } from '../../../../lib/product';
import { productCard, pageMeta } from '../../../../lib/seo';
import { PAY_TEXT, SHOP, fa, toman } from '../../../../lib/shop';
import { getCategory, getProduct } from '../../../../server/data';

type Props = { params: Promise<{ id: string }> };
/** کالاهای ویترین موقع ساخت سایت آماده می‌شوند و بقیه با اولین بازدید */
export const generateStaticParams = () => PRODUCTS.map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return {};
  return pageMeta({
    title: p.name, shareTitle: `${p.name}، ${toman(p.price)} تومان`, path: `/product/${p.id}`, image: productCard(p),
    description: `خرید ${p.name} به قیمت ${toman(p.price)} تومان از هایپرمارکت آزادی، ارسال زیر ${fa(SHOP.deliveryMinutes)} دقیقه در کرمان.`,
  });
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  const show = PRODUCT_BY_ID.get(p.id);
  const sub = SUB.get(p.sub)!;
  const cat = CATEGORIES.find((c) => c.id === categoryOf(p))!;
  const near = (await getCategory(cat.id)).filter((x) => x.id !== p.id);
  const nearby = [...near.filter((x) => x.sub === p.sub), ...near.filter((x) => x.sub !== p.sub)].slice(0, 12);
  const img = imageOf(p);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.id, category: cat.name,
    ...(show?.brand && { brand: { '@type': 'Brand', name: show.brand } }),
    ...(p.photo && { image: img.startsWith('/') ? SHOP.url + img : img }),
    offers: { '@type': 'Offer', price: p.price * 10, priceCurrency: 'IRR', availability: 'https://schema.org/InStock', url: `${SHOP.url}/product/${p.id}` },
  };
  return (
    <article className="pp">
      <div className="pp-top">
        <PackViewer p={p} />
        <div className="pp-info">
          <Crumbs trail={[[cat.name, `/c/${cat.id}`], [sub.name, `/c/${cat.id}/${sub.id}`], [p.name, `/product/${p.id}`]]} />
          <h1>{show ? show.name : p.name}</h1>
          <dl>
            {show?.brand && <div><dt>برند</dt><dd>{show.brand}</dd></div>}
            {show?.amount && <div><dt>مقدار</dt><dd>{show.amount}</dd></div>}
            <div><dt>بارکد</dt><dd>{fa(p.id)}</dd></div>
          </dl>
          <p className="pp-price">{toman(p.price)}<small>تومان</small></p>
          <AddControl p={p} big />
          <p className="pp-note">پرداخت: {PAY_TEXT}.</p>
          <p className="pp-note">
            توی کرمان زیر {fa(SHOP.deliveryMinutes)} دقیقه می‌رسه و تا {fa(SHOP.returnHours)} ساعت می‌تونی برش گردونی، <Link href="/returns">با این شرایط</Link>.
            {!p.photo && ' تصویر بسته نمادینه.'}
          </p>
        </div>
      </div>
      <section className="row" aria-labelledby="near">
        <h2 id="near">از همین قفسه</h2>
        <ul className="shelf">{nearby.map((x) => <Cell key={x.id} p={x} />)}</ul>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </article>
  );
}
