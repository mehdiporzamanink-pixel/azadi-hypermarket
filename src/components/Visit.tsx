import type { Settings } from '../lib/product';
import { SHOP, fa } from '../lib/shop';
import { LogoMark } from './ui';

const PHOTOS = [
  ['cleaning', 'ردیف شوینده‌ها در فروشگاه آزادی', 1024, 768],
  ['entrance', 'قفسه‌ی تنقلات و شونه‌های تخم‌مرغ', 638, 640],
  ['snacks', 'راهروی نون و کیک کنار یخچال‌ها', 768, 1024],
] as const;

/** کروکی، از روی موقعیت فروشگاه در گوگل‌مپ */
function Map() {
  return (
    <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="کروکی: هایپرمارکت آزادی نبش تقاطع خیابان زهره کرمانی و خیابان شهید لاری نجفی">
      <rect width="640" height="400" fill="#E4E4E4" />
      <g stroke="#fff" fill="none">
        <path d="M-20 460 680 6" strokeWidth="58" />
        <path d="M245 -30 500 430" strokeWidth="58" />
        <path d="M-20 130 150 440M470 -40 690 340" strokeWidth="20" />
        <path d="M-20 160 280 -35M400 440 700 245" strokeWidth="20" />
      </g>
      <g fontFamily="Vazirmatn" fontSize="19" fontWeight="600" fill="#1C1917" textAnchor="middle">
        <text transform="translate(548 98) rotate(-33)">خیابان زهره کرمانی</text>
        <text transform="translate(425 308) rotate(61)">خ. شهید لاری نجفی</text>
      </g>
      <path d="M288 172 322 232 246 281 212 221Z" fill="#FF8F02" />
      <path d="M232 226 183 176H62a12 12 0 0 1-12-12V62a12 12 0 0 1 12-12h190a12 12 0 0 1 12 12v102a12 12 0 0 1-12 12h-12Z" fill="#000" />
      <svg x="102" y="57" width="110" height="70"><LogoMark keyline /></svg>
      <text x="157" y="158" fontFamily="Lalezar" fontSize="25" fill="#fff" textAnchor="middle">هایپرمارکت آزادی</text>
    </svg>
  );
}

export function Visit({ s }: { s: Settings }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('هایپر مارکت آزادی، خیابان زهره کرمانی، کرمان')}`;
  return (
    <section className="visit" id="visit">
      <div className="visit-photos">
        {PHOTOS.map(([f, alt, w, h]) => <img key={f} src={`/shop/${f}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" />)}
      </div>
      <div className="visit-in">
        <div>
          <h2>خود مغازه هم سر بزن</h2>
          <p>{SHOP.address}</p>
          <p>هر روز {fa(s.openHour)} صبح تا {fa(s.closeHour)} شب</p>
          <div className="visit-cta">
            <a className="btn btn-black" href={maps} target="_blank" rel="noopener">مسیریابی</a>
            <a className="btn btn-line" href={`tel:${SHOP.phone}`}>زنگ بزن</a>
          </div>
        </div>
        <Map />
      </div>
    </section>
  );
}
