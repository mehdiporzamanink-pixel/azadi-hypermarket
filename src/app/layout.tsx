import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { SHOP, fa } from '../lib/shop';
import './globals.css';

const description = `خرید آنلاین مواد غذایی، لبنیات و شوینده در کرمان. ارسال زیر ${fa(SHOP.deliveryMinutes)} دقیقه و ${fa(SHOP.returnHours)} ساعت مهلت برگشت کالا.`;

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.url),
  title: { default: 'هایپرمارکت آزادی کرمان | خرید آنلاین با ارسال سریع', template: '%s | هایپرمارکت آزادی' },
  description,
  alternates: { canonical: './' },
  openGraph: { type: 'website', locale: 'fa_IR', siteName: SHOP.name, title: `${SHOP.name}، ${SHOP.slogan}`, description, images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'ماکت هایپرمارکت آزادی' }] },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.png', apple: '/icon.png' },
};
export const viewport: Viewport = { themeColor: '#FF8F02' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preload" href="/fonts/lalezar.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/vazirmatn.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
