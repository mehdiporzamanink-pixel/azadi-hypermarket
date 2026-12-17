import Link from 'next/link';
import { CATEGORIES, SUBS, type CategoryId, type SubId } from '../lib/classify';
import { SHOP, fa, toman } from '../lib/shop';
import { getCategory } from '../server/data';
import { Browse } from './Browse';
import { Crumbs } from './Crumbs';

/** صفحه‌ی یک دسته، یا یک قفسه از آن دسته */
export async function CategoryView({ cat, sub }: { cat: CategoryId; sub?: SubId }) {
  const c = CATEGORIES.find((x) => x.id === cat)!;
  const items = await getCategory(cat);
  const subs = SUBS.filter((s) => s.category === cat)
    .map((s) => ({ id: s.id, name: s.name, count: items.filter((p) => p.sub === s.id).length })).filter((s) => s.count > 0);
  const here = subs.find((s) => s.id === sub);
  const list = here ? items.filter((p) => p.sub === here.id) : items;
  const name = here?.name ?? c.name;
  return (
    <section className="shelves cat" aria-labelledby="cat-h">
      <div className="cat-head">
        <Crumbs trail={[[c.name, `/c/${cat}`], ...(here ? [[here.name, `/c/${cat}/${here.id}`] as [string, string]] : [])]} />
        <h1 id="cat-h">{name}</h1>
        {list.length > 0 && <p>{fa(list.length)} کالا، از {toman(Math.min(...list.map((p) => p.price)))} تومان. توی کرمان زیر {fa(SHOP.deliveryMinutes)} دقیقه می‌رسونیم دم در.</p>}
        <nav aria-label="دسته‌های دیگر">{CATEGORIES.map((x) => <Link key={x.id} href={`/c/${x.id}`} aria-current={x.id === cat ? 'page' : undefined}>{x.short}</Link>)}</nav>
      </div>
      {/* صفحه‌ی قفسه همه‌ی کالاها را همان اول دارد تا گوگل هم لینک همه را ببیند */}
      <Browse key={`${cat}/${sub ?? ''}`} cat={cat} sub={here?.id} first={here ? list : list.slice(0, 48)} total={items.length} subs={subs} />
    </section>
  );
}
