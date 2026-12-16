import { Hero } from '../../components/Hero';
import { ListHelper } from '../../components/ListHelper';
import { About, Facts } from '../../components/Sections';
import { Shelves } from '../../components/Shelves';
import { CLIP_IDS } from '../../lib/clips';
import { Showcase } from '../../components/Showcase';
import { Visit } from '../../components/Visit';
import { getProducts, getSettings, getShelves } from '../../server/data';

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
