import type { Metadata } from 'next';
import { Hero } from '../../components/Hero';
import { ListHelper } from '../../components/ListHelper';
import { About, Facts } from '../../components/Sections';
import { Shelves } from '../../components/Shelves';
import { CLIP_IDS } from '../../lib/clips';
import { SHOP, fa } from '../../lib/shop';
import { pageMeta } from '../../lib/seo';
import { Showcase } from '../../components/Showcase';
import { Visit } from '../../components/Visit';
import { getProducts, getSettings, getShelves } from '../../server/data';

export const metadata: Metadata = pageMeta({
  title: 'سوپرمارکت آنلاین کرمان | هایپرمارکت آزادی', absolute: true, path: '/', shareTitle: `${SHOP.name}، سوپرمارکت آنلاین کرمان`,
  description: `خرید آنلاین مواد غذایی، لبنیات و شوینده در کرمان. ارسال زیر ${fa(SHOP.deliveryMinutes)} دقیقه، پرداخت دم در و ${fa(SHOP.returnHours)} ساعت مهلت برگشت کالا.`,
});

export default async function Home() {
  const [shelves, all, { coupons: _, ...s }] = await Promise.all([getShelves(), getProducts(), getSettings()]);
  return (
    <>
      <Hero shelves={shelves} />
      <Facts s={s} />
      <Shelves shelves={shelves} />
      <ListHelper />
      <Showcase products={all.filter((p) => CLIP_IDS.includes(p.id))} />
      <About s={s} />
      <Visit s={s} />
    </>
  );
}
