import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryView } from '../../../../../components/CategoryView';
import { SUB } from '../../../../../lib/classify';
import { pageMeta, subCard } from '../../../../../lib/seo';
import { SHOP, fa, toman } from '../../../../../lib/shop';
import { getSubs } from '../../../../../server/data';

type Props = { params: Promise<{ cat: string; sub: string }> };
export const generateStaticParams = async () => (await getSubs()).map((s) => ({ cat: s.category, sub: s.id }));
/** قفسه‌ی خالی صفحه ندارد؛ با اکسل بعدی که پر شود خودش ساخته می‌شود */
const find = async (params: Props['params']) => {
  const { cat, sub } = await params;
  return SUB.get(sub)?.category === cat ? (await getSubs()).find((s) => s.id === sub) : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params);
  if (!s) return {};
  return pageMeta({
    title: `خرید ${s.name} در کرمان`, path: `/c/${s.category}/${s.id}`, image: subCard(s.id),
    description: `قیمت ${s.name} در هایپرمارکت آزادی کرمان: ${fa(s.count)} کالا از ${toman(s.from)} تومان. آنلاین سفارش بده، زیر ${fa(SHOP.deliveryMinutes)} دقیقه می‌رسه.`,
  });
}

export default async function ShelfPage({ params }: Props) {
  const s = await find(params);
  if (!s) notFound();
  return <CategoryView cat={s.category} sub={s.id} />;
}
