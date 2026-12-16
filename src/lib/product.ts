import { PRODUCT_BY_ID, type PackSpec } from '../data/products';
import { kindPack, variantOf } from '../data/kinds';
import { SUB, type CategoryId, type SubId } from './classify';

/** کالایی که همه‌جای سایت نشان داده می‌شود: عدد و اسم از اکسل، قفسه و عکس از پنل */
export interface Product {
  id: string;
  name: string;
  sub: SubId;
  /** تومان */
  price: number;
  stock: number;
  /** نشانی عکس واقعی، اگر باشد */
  photo?: string;
}

export const categoryOf = (p: Product): CategoryId => SUB.get(p.sub)!.category;
export const packOf = (p: { id: string; sub?: SubId }): PackSpec =>
  PRODUCT_BY_ID.get(p.id)?.pack ?? kindPack(p.sub ?? 'misc', variantOf(p.id));
export const imageOf = (p: Product) =>
  p.photo ?? (PRODUCT_BY_ID.has(p.id) ? `/products/${p.id}.webp` : `/kinds/${p.sub}-${variantOf(p.id)}.webp`);

/** بارکد بدون صفرهای اول؛ اکسل‌ها گاهی صفر را می‌اندازند */
export const cleanId = (code: unknown) => String(code ?? '').trim().replace(/\D/g, '').replace(/^0+/, '');

export interface Settings {
  deliveryFee: number;
  freeDeliveryFrom: number;
  openHour: number;
  closeHour: number;
}
/** شکل فشرده‌ای که مرورگر می‌گیرد */
export type Wire = [id: string, name: string, sub: string, price: number, stock: number, photo?: string];
export const toWire = (p: Product): Wire => (p.photo ? [p.id, p.name, p.sub, p.price, p.stock, p.photo] : [p.id, p.name, p.sub, p.price, p.stock]);
export const fromWire = ([id, name, sub, price, stock, photo]: Wire): Product => ({ id, name, sub: sub as SubId, price, stock, photo });
