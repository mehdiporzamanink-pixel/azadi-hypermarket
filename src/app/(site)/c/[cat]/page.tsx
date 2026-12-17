import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryView } from '../../../../components/CategoryView';
import { CATEGORIES, SUBS } from '../../../../lib/classify';
import { pageMeta, subCard } from '../../../../lib/seo';
import { SHOP, fa } from '../../../../lib/shop';

type Props = { params: Promise<{ cat: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ cat: c.id }));
const find = async (params: Props['params']) => { const { cat } = await params; return CATEGORIES.find((c) => c.id === cat); };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  if (!c) return {};
  return pageMeta({
    title: `خرید ${c.name} در کرمان`, path: `/c/${c.id}`, image: subCard(SUBS.find((s) => s.category === c.id)!.id),
    description: `قیمت و خرید آنلاین ${c.name} از هایپرمارکت آزادی، ارسال زیر ${fa(SHOP.deliveryMinutes)} دقیقه در کرمان.`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return <CategoryView cat={c.id} />;
}
