import type { Settings } from './product';
export { fa, toman, toLatinDigits } from './text';

/** اطلاعات ثابت فروشگاه. کرایه، ساعت کار و کد تخفیف از پنل مدیریت عوض می‌شوند، نه از این‌جا. */
export const SHOP = {
  name: 'هایپرمارکت آزادی',
  slogan: 'وقتت رو صرف کارهای مهم‌ترت کن',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://azadimarket.vercel.app',
  phone: '09136129391',
  whatsapp: '989136129391',
  instagram: 'Azadistore.ir',
  email: 'Azadistore.ir@gmail.com',
  address: 'کرمان، نبش تقاطع زهره کرمانی با لاری نجفی',
  deliveryMinutes: 30,
  returnHours: 24,
};

/** راه‌های پرداخت؛ اولی پیش‌فرض فرم سفارش است */
export const PAYMENTS = ['کارت‌خوان دم در', 'کارت‌به‌کارت', 'نقدی'] as const;
export const PAY_TEXT = 'کارت‌خوان دم در، کارت‌به‌کارت یا نقدی';

/** ساعت کرمان، مستقل از ساعت دستگاه مشتری */
export function isOpenNow(s: Settings, now = new Date()) {
  const h = Number(new Intl.DateTimeFormat('en-US', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran' }).format(now));
  return s.openHour < s.closeHour ? h >= s.openHour && h < s.closeHour : h >= s.openHour || h < s.closeHour;
}
/** ۲۴ یعنی نیمه‌شب */
export const faDate = (iso: string) =>
  new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'Asia/Tehran' }).format(new Date(iso));
