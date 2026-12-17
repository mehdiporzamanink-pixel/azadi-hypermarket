import type { Metadata } from 'next';
import { PRODUCT_BY_ID } from '../data/products';
import { variantOf } from '../data/kinds';
import type { SubId } from './classify';
import type { Product } from './product';
import { SHOP } from './shop';

/** کارت‌های ۱۲۰۰×۶۳۰ با ‎npm run share‎ ساخته می‌شوند */
export const subCard = (sub: SubId, variant = 0) => `/og/${sub}-${variant}.jpg`;
export const productCard = (p: Product) => p.photo ?? (PRODUCT_BY_ID.has(p.id) ? `/og/${p.id}.jpg` : subCard(p.sub, variantOf(p.id)));

/** عنوان، توضیح، آدرس اصلی و پیش‌نمایش لینک در واتساپ و تلگرام؛ همه از یک‌جا تا با هم فرق نکنند */
export function pageMeta(m: { title: string; description: string; path: string; shareTitle?: string; image?: string; absolute?: boolean }): Metadata {
  const title = m.shareTitle ?? m.title;
  return {
    title: m.absolute ? { absolute: m.title } : m.title,
    description: m.description,
    alternates: { canonical: m.path },
    openGraph: { type: 'website', locale: 'fa_IR', siteName: SHOP.name, title, description: m.description, url: m.path, images: [{ url: m.image ?? '/og.jpg', alt: title }] },
    twitter: { card: 'summary_large_image', title, description: m.description, images: [m.image ?? '/og.jpg'] },
  };
}
