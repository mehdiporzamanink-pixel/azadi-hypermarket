import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Browse } from '../../../../components/Browse';
import { CATEGORIES, SUBS } from '../../../../lib/classify';
import { SHOP, fa } from '../../../../lib/shop';
import { getCategory } from '../../../../server/data';

type Props = { params: Promise<{ cat: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ cat: c.id }));
const find = async (params: Props['params']) => { const { cat } = await params; return CATEGORIES.find((c) => c.id === cat); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  return c ? { title: `خرید ${c.name} در کرمان`, description: `قیمت و خرید آنلاین ${c.name} از هایپرمارکت آزادی، ارسال زیر ${fa(SHOP.deliveryMinutes)} دقیقه در کرمان.`, alternates: { canonical: `/c/${c.id}` } } : {};
}

export default async function CategoryPage({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  const items = await getCategory(c.id);
  const subs = SUBS.filter((s) => s.category === c.id)
    .map((s) => ({ id: s.id, name: s.name, count: items.filter((p) => p.sub === s.id).length })).filter((s) => s.count > 0);
  return (
    <section className="shelves cat" aria-labelledby="cat-h">
      <div className="cat-head">
        <h1 id="cat-h">{c.name}</h1>
        <nav aria-label="قفسه‌های دیگر">{CATEGORIES.map((x) => <Link key={x.id} href={`/c/${x.id}`} aria-current={x.id === c.id ? 'page' : undefined}>{x.short}</Link>)}</nav>
      </div>
      <Browse key={c.id} cat={c.id} first={items.slice(0, 48)} total={items.length} subs={subs} />
    </section>
  );
}
