import type { MetadataRoute } from 'next';
import { CATEGORIES } from '../lib/classify';
import { SHOP } from '../lib/shop';
import { getContent, getProducts, getSubs } from '../server/data';

export const revalidate = 21600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, { articles }, subs] = await Promise.all([getProducts(), getContent(), getSubs()]);
  return [
    { url: SHOP.url, priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${SHOP.url}/c/${c.id}`, priority: 0.8 })),
    ...subs.map((s) => ({ url: `${SHOP.url}/c/${s.category}/${s.id}`, priority: 0.7 })),
    ...['posts', 'blog', 'about', 'returns'].map((p) => ({ url: `${SHOP.url}/${p}`, priority: 0.5 })),
    ...articles.filter((a) => !a.draft).map((a) => ({ url: `${SHOP.url}/blog/${a.slug}`, lastModified: a.at, priority: 0.6 })),
    ...products.map((p) => ({ url: `${SHOP.url}/product/${p.id}`, priority: 0.6 })),
  ];
}
