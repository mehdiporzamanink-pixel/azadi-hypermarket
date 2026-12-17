import type { ReactNode } from 'react';
import { ShopConfig } from '../lib/catalog';
import { SHOP } from '../lib/shop';
import { getSettings } from '../server/data';
import { CartDrawer } from './CartDrawer';
import { Header, MobileBar } from './Header';
import { Footer } from './Sections';

/** سربرگ، پابرگ و سبد؛ دور همه‌ی صفحه‌های مشتری. پنل مدیریت این‌ها را ندارد. */
export async function Chrome({ children }: { children: ReactNode }) {
  const { coupons: _, ...s } = await getSettings();
  const ld = {
    '@context': 'https://schema.org', '@type': 'GroceryStore', name: SHOP.name, alternateName: 'Azadi Market', url: SHOP.url,
    image: `${SHOP.url}/og.jpg`, telephone: '+98' + SHOP.phone.slice(1), email: SHOP.email, areaServed: 'کرمان',
    address: { '@type': 'PostalAddress', streetAddress: SHOP.address, addressLocality: 'کرمان', addressCountry: 'IR' },
    openingHours: `Mo-Su ${String(s.openHour).padStart(2, '0')}:00-${String(s.closeHour).padStart(2, '0')}:00`,
    currenciesAccepted: 'IRR', paymentAccepted: 'Debit Card, Bank Transfer, Cash',
    sameAs: [`https://instagram.com/${SHOP.instagram}`],
  };
  return (
    <>
      <ShopConfig value={s} />
      <a className="skip" href="#main">رفتن به محتوا</a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <MobileBar />
      <CartDrawer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
