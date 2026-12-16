import type { SubId } from '../lib/classify';
import type { Motif, PackSpec, Shape } from './products';

/**
 * شکل نمادین هر قفسه، برای کالایی که هنوز عکس واقعی ندارد.
 * [شکل، اندازه، نوشته، طرح، سه ترکیب رنگ: زمینه/دوم/نوشته]
 */
type Row = [Shape, [number, number, number], string, Motif, string[]];
const BOX: [number, number, number] = [1.15, 1.5, 0.5];
const BAG: [number, number, number] = [1.15, 1.6, 0.5];
const BOTTLE: [number, number, number] = [0.72, 2, 0.72];
const CAN: [number, number, number] = [0.85, 1.05, 0.85];
const JAR: [number, number, number] = [0.9, 1.25, 0.9];
const TUB: [number, number, number] = [1.2, 0.95, 1.2];
const FLASK: [number, number, number] = [0.95, 1.95, 0.6];

const K: Record<SubId, Row> = {
  milk: ['carton', [0.78, 1.75, 0.78], 'شیر', 'wave', ['FFFFFF 2B8FE0 0B4E8F', 'FFFFFF 2E9E5B 14623A', 'FFFFFF 8A5A34 5A3313']],
  yogurt: ['tub', TUB, 'ماست', 'wave', ['FFFFFF 2E9E5B 14623A', 'FFFFFF 1E7FC9 0C4C86', 'FFFFFF E5486B A3123A']],
  cheese: ['tub', [1.25, 0.8, 1.25], 'پنیر', 'cubes', ['FFFFFF 1E7FC9 0C4C86', 'FFF3C4 E0A100 7A4B00', 'FFFFFF C8352B 8E1A12']],
  butter: ['box', [1.25, 0.62, 0.75], 'کره و خامه', 'sun', ['FFD84A FFFFFF 8A3B00', 'FFFFFF E0A100 7A4B00', 'BFE3F7 FFFFFF 0C4C86']],
  doogh: ['bottle', BOTTLE, 'دوغ', 'leaf', ['FFFFFF 2E9E5B 14623A', 'DFF3E4 1E7FC9 0C4C86', 'FFFFFF 1E7FC9 0C4C86']],
  egg: ['box', [1.6, 0.6, 1.1], 'تخم‌مرغ', 'rings', ['F2D9B8 A8642A 5A3313', 'FFE08A C8352B 8E1A12', 'D8E8C8 5E8C31 33521A']],
  jam: ['jar', JAR, 'مربا و عسل', 'fruit', ['C8352B FFE08A FFFFFF', 'E89B1C FFF3C4 5A2E00', '7B2436 F3C9D2 FFFFFF']],
  cereal: ['box', BOX, 'صبحانه', 'grain', ['F3B53A FFFFFF 5A2E00', '2E9E5B FFE08A FFFFFF', '1E5FA8 FFD84A FFFFFF']],
  beans: ['pouch', BAG, 'حبوبات', 'grain', ['7B2436 F3E3C8 FFFFFF', '6B7A2A F3E3C8 FFFFFF', 'A8642A F3E3C8 FFFFFF']],
  rice: ['pouch', [1.3, 1.8, 0.6], 'برنج', 'grain', ['F5EFE0 2E7D46 14401F', 'FFFFFF C8352B 8E1A12', 'F5EFE0 1E5FA8 0C2F5A']],
  pasta: ['pouch', BAG, 'ماکارونی', 'stripes', ['1E5FA8 FFD84A FFFFFF', 'C8352B FFD84A FFFFFF', '2E7D46 FFD84A FFFFFF']],
  oil: ['bottle', [0.85, 2.1, 0.85], 'روغن', 'sun', ['F6C21C 2E7D46 14401F', 'F2B01E C8352B 7A0F08', 'DDE07A 2E7D46 14401F']],
  sugar: ['pouch', BAG, 'قند و شکر', 'cubes', ['FFFFFF 1E7FC9 0C4C86', 'F3B53A FFFFFF 5A2E00', 'FFFFFF C8352B 8E1A12']],
  spice: ['jar', [0.62, 1.15, 0.62], 'ادویه', 'dots', ['E0A100 7B2436 4A0F1B', 'C8352B FFD84A FFFFFF', '5E8C31 F3E3C8 FFFFFF']],
  flour: ['box', BOX, 'آرد و پودر', 'peaks', ['FFFFFF C8352B 8E1A12', 'F3E3C8 A8642A 5A3313', 'FFE08A 1E5FA8 0C2F5A']],
  dessert: ['box', [1.05, 1.3, 0.4], 'ژله و دسر', 'fruit', ['E5486B FFFFFF FFFFFF', '7FBF3F FFFFFF 1F4208', 'F28C1C FFFFFF 5A2E00']],
  bread: ['pouch', [1.4, 1.5, 0.8], 'نان', 'grain', ['E8B876 7A4B1E 4A2A0C', 'F3E3C8 C8352B 8E1A12', 'D9A45B FFFFFF 4A2A0C']],
  instant: ['pouch', [1.15, 1.35, 0.4], 'نیمه‌آماده', 'wave', ['C8352B FFD84A FFFFFF', 'F28C1C FFFFFF 5A2E00', '2E7D46 FFD84A FFFFFF']],
  chips: ['pouch', [1.3, 1.75, 0.6], 'چیپس و اسنک', 'sun', ['FFC21C C8352B 8E1A12', 'C8352B FFD84A FFFFFF', '2E9E5B FFE08A FFFFFF']],
  biscuit: ['box', [1.6, 0.75, 0.6], 'بیسکویت', 'grain', ['C8352B FFE08A FFFFFF', '5A3313 F3C98A FFFFFF', '1E5FA8 FFD84A FFFFFF']],
  cake: ['pouch', [1.35, 0.95, 0.55], 'کیک', 'rings', ['F3C98A 5A3313 4A2A0C', '7A4B1E FFE08A FFFFFF', 'E5486B FFFFFF FFFFFF']],
  choco: ['box', [1.6, 0.85, 0.28], 'شکلات', 'stripes', ['4A2412 E0A100 FFE08A', '7B2436 E0A100 FFE08A', '12325E E0A100 FFE08A']],
  gum: ['pouch', [1.05, 1.3, 0.35], 'آدامس و پاستیل', 'bubbles', ['E5486B FFD84A FFFFFF', '1FA8B8 FFFFFF FFFFFF', '8A4FC0 FFD84A FFFFFF']],
  sour: ['pouch', [1.1, 1.35, 0.3], 'لواشک', 'fruit', ['8E1A34 FFD84A FFFFFF', 'C8552B FFE08A FFFFFF', '5E1A4A F3C9D2 FFFFFF']],
  nuts: ['pouch', [1.1, 1.5, 0.45], 'تخمه و آجیل', 'grain', ['1C1917 F3B53A FFFFFF', '2E7D46 F3E3C8 FFFFFF', 'A8642A FFE08A FFFFFF']],
  sweets: ['box', [1.4, 0.8, 0.9], 'شیرینی', 'dots', ['F3B53A 7B2436 5A0F1B', '2E7D46 FFE08A FFFFFF', 'E5486B FFE08A FFFFFF']],
  soda: ['bottle', BOTTLE, 'نوشابه', 'wave', ['C8201C FFFFFF FFFFFF', 'F28C1C FFFFFF FFFFFF', '1E5FA8 FFFFFF FFFFFF']],
  malt: ['can', [0.72, 1.4, 0.72], 'ماءالشعیر', 'grain', ['E0A100 FFFFFF 5A2E00', '2E7D46 FFE08A FFFFFF', 'C8352B FFE08A FFFFFF']],
  juice: ['carton', [0.8, 1.7, 0.8], 'آبمیوه', 'fruit', ['F28C1C FFFFFF FFFFFF', '8E1A34 FFE08A FFFFFF', '7FBF3F FFFFFF 1F4208']],
  water: ['bottle', BOTTLE, 'آب', 'wave', ['DDF1FB 1E7FC9 0C4C86', 'E8F6FF 1FA8B8 0B5A66', 'DDF1FB 2E9E5B 14623A']],
  energy: ['can', [0.66, 1.55, 0.66], 'انرژی‌زا', 'peaks', ['1C1917 7FD12B FFFFFF', '12325E C9CDD2 FFFFFF', '1C1917 C8201C FFFFFF']],
  tea: ['box', [1.2, 1.35, 0.6], 'چای', 'leaf', ['C8201C FFD84A FFFFFF', '2E7D46 FFE08A FFFFFF', '7A4B1E FFE08A FFFFFF']],
  coffee: ['box', [1.15, 1.45, 0.55], 'قهوه', 'bubbles', ['4A2412 E8B876 FFFFFF', '1C1917 C8201C FFFFFF', '7A4B1E FFE08A FFFFFF']],
  syrup: ['bottle', BOTTLE, 'شربت و عرقیات', 'leaf', ['D9F0C8 5E8C31 33521A', 'F7C8D4 C8355B 7A0F2F', 'FFE08A F28C1C 5A2E00']],
  can: ['can', CAN, 'کنسرو', 'dots', ['C8352B FFE08A FFFFFF', '2E7D46 FFE08A FFFFFF', 'E0A100 FFFFFF 5A2E00']],
  tuna: ['can', [1.15, 0.55, 1.15], 'تن ماهی', 'fish', ['1E5FA8 FFD84A FFFFFF', 'C8201C FFFFFF FFFFFF', '0E7490 FFE08A FFFFFF']],
  paste: ['can', CAN, 'رب گوجه', 'fruit', ['C8201C FFE08A FFFFFF', 'A81812 7FBF3F FFFFFF', 'D8342C FFFFFF FFFFFF']],
  sauce: ['bottle', [0.75, 1.75, 0.6], 'سس', 'wave', ['FFF3C4 C8201C 8E1A12', 'C8201C FFD84A FFFFFF', 'E0A100 FFFFFF 5A2E00']],
  pickle: ['jar', JAR, 'ترشی و شور', 'leaf', ['7F9A3A F3E3C8 FFFFFF', '5E7A2A FFE08A FFFFFF', '8E4A6B F3E3C8 FFFFFF']],
  vinegar: ['bottle', [0.7, 1.85, 0.7], 'سرکه و آبلیمو', 'leaf', ['E9E06A 2E7D46 14401F', 'D9A45B 7B2436 4A0F1B', 'F2F0D8 5E8C31 33521A']],
  compote: ['can', CAN, 'کمپوت', 'fruit', ['F3B53A C8352B 7A0F08', 'E5486B FFFFFF FFFFFF', '7FBF3F FFE08A 1F4208']],
  icecream: ['cone', [0.95, 1.7, 0.95], 'بستنی', 'peaks', ['F6B21A 8C1D18 5E100C', 'E88BAA FFFFFF 7A0F2F', '7A4B1E F3C98A FFFFFF']],
  meat: ['pouch', [1.45, 1.1, 0.4], 'پروتئینی', 'stripes', ['A51C1C F3C13A FFFFFF', 'D8342C FFFFFF FFFFFF', '7B2436 F3E3C8 FFFFFF']],
  ready: ['box', [1.6, 1.35, 0.35], 'منجمد', 'peaks', ['1E5FA8 FFFFFF FFFFFF', 'C8352B FFE08A FFFFFF', '2E7D46 FFFFFF FFFFFF']],
  laundry: ['flask', FLASK, 'لباس‌شویی', 'bubbles', ['1E5FA8 F28C1C FFFFFF', '8A4FC0 FFFFFF FFFFFF', '1FA8B8 FFD84A FFFFFF']],
  dish: ['flask', FLASK, 'ظرف‌شویی', 'bubbles', ['7FBF3F FFD84A 1F4208', 'F3D21C 2E7D46 14401F', '1E7FC9 FFD84A FFFFFF']],
  surface: ['spray', [0.85, 2, 0.5], 'تمیزکننده', 'bubbles', ['1FA8B8 FFFFFF FFFFFF', '1E5FA8 FFD84A FFFFFF', 'F28C1C FFFFFF FFFFFF']],
  tissue: ['box', [1.7, 0.75, 0.95], 'دستمال', 'leaf', ['DDF1FB 1E7FC9 0C4C86', 'F7D9E3 C8355B 7A0F2F', 'E2F0D4 5E8C31 33521A']],
  bags: ['box', [1.8, 0.5, 0.5], 'کیسه و سفره', 'stripes', ['1E7FC9 FFFFFF FFFFFF', '2E9E5B FFFFFF FFFFFF', 'F28C1C FFFFFF FFFFFF']],
  tools: ['pouch', [1.1, 1.5, 0.3], 'ابزار نظافت', 'dots', ['F3D21C 2E7D46 14401F', 'E5486B FFFFFF FFFFFF', '1E7FC9 FFD84A FFFFFF']],
  air: ['spray', [0.6, 1.95, 0.6], 'خوشبوکننده', 'leaf', ['C9A7E8 FFFFFF 4A1F78', '7FD1B9 FFFFFF 0B4A3A', 'F7C8D4 FFFFFF 7A0F2F']],
  hair: ['flask', [0.85, 1.9, 0.5], 'شامپو', 'wave', ['1E5FA8 FFFFFF FFFFFF', 'F7C8D4 C8355B 7A0F2F', '2E9E5B FFFFFF FFFFFF']],
  soap: ['flask', [0.85, 1.75, 0.55], 'صابون و شوینده', 'bubbles', ['F7C8D4 FFFFFF 7A0F2F', '9FDDD2 FFFFFF 0B4A3A', 'FFE9B8 F28C1C 5A2E00']],
  skin: ['tub', [1.1, 0.72, 1.1], 'کرم', 'rings', ['1E3F8A FFFFFF FFFFFF', 'F7E3D4 C88A5B 5A3313', 'CFEBD9 2E9E5B 14623A']],
  teeth: ['box', [1.75, 0.5, 0.45], 'دهان و دندان', 'wave', ['FFFFFF C8201C 8E1A12', '1E7FC9 FFFFFF FFFFFF', '1FA8B8 FFFFFF FFFFFF']],
  shave: ['pouch', [0.95, 1.5, 0.28], 'اصلاح', 'stripes', ['12325E C9CDD2 FFFFFF', 'F28C1C 1C1917 1C1917', '1C1917 1FA8B8 FFFFFF']],
  scent: ['spray', [0.55, 1.75, 0.55], 'عطر و ضدتعریق', 'rings', ['1C1917 C9CDD2 FFFFFF', 'F7C8D4 C8355B 7A0F2F', '12325E 1FA8B8 FFFFFF']],
  women: ['pouch', [1.4, 1.1, 0.6], 'بهداشت بانوان', 'leaf', ['F7C8D4 C8355B 7A0F2F', 'D9C7F0 6A3FA0 3A1A66', 'CDE6F7 1E7FC9 0C4C86']],
  baby: ['pouch', [1.5, 1.45, 0.75], 'کودک', 'bubbles', ['BFE3F7 F28C1C 0C4C86', 'F7D9E3 8A4FC0 4A1F78', 'FFE9B8 2E9E5B 14623A']],
  health: ['box', [1.2, 0.85, 0.45], 'سلامت', 'cubes', ['FFFFFF 2E9E5B 14623A', 'FFFFFF 1E7FC9 0C4C86', 'FFFFFF C8201C 8E1A12']],
  battery: ['box', [0.95, 1.35, 0.25], 'باتری و برق', 'peaks', ['1C1917 F3B53A FFFFFF', '1E5FA8 FFD84A FFFFFF', 'C8201C FFFFFF FFFFFF']],
  paper: ['box', [1.2, 1.6, 0.25], 'لوازم‌التحریر', 'stripes', ['1E7FC9 FFD84A FFFFFF', 'F3B53A 1C1917 1C1917', '2E9E5B FFFFFF FFFFFF']],
  toys: ['box', [1.5, 1.3, 0.7], 'اسباب‌بازی', 'dots', ['F3B53A C8352B 7A0F08', '8A4FC0 FFD84A FFFFFF', '1FA8B8 FFD84A FFFFFF']],
  acc: ['pouch', [0.95, 1.4, 0.2], 'گیره و کش مو', 'fruit', ['F7C8D4 C8355B 7A0F2F', 'D9C7F0 6A3FA0 3A1A66', 'FFE9B8 F28C1C 5A2E00']],
  misc: ['box', [1.25, 1.25, 0.8], 'آزادی', 'rings', ['FF8F02 FFFFFF 1C1917', 'FFFFFF FF8F02 1C1917', '1C1917 FF8F02 FFFFFF']],
  tobacco: ['box', [1, 1.4, 0.4], 'دخانیات', 'stripes', ['D9DADB 8A8A8A 1C1917', 'D9DADB 8A8A8A 1C1917', 'D9DADB 8A8A8A 1C1917']],
  adult: ['box', [1.1, 0.9, 0.4], 'سلامت', 'cubes', ['FFFFFF 1E7FC9 0C4C86', 'FFFFFF 1E7FC9 0C4C86', 'FFFFFF 1E7FC9 0C4C86']],
};

export const KIND_IDS = Object.keys(K) as SubId[];
export const VARIANTS = 3;
/** هر کالا همیشه همان یک رنگ را می‌گیرد */
export const variantOf = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % VARIANTS;

export function kindPack(sub: SubId, variant: number): PackSpec {
  const [shape, size, word, motif, palettes] = K[sub];
  const c = palettes[variant].split(' ').map((x) => `#${x}`) as [string, string, string];
  return { shape, size, word, motif, colors: c, cap: shape === 'bottle' && c[0] !== '#FFFFFF' ? c[0] : c[1] };
}
