'use client';
import { addQty, setQty, useQty } from '../lib/cart';
import { SUB } from '../lib/classify';
import { imageOf, type Product } from '../lib/product';
import { BRAND_ORANGE, LOGO } from '../lib/logo';
import { fa } from '../lib/shop';

const PATHS = {
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.3 15.3 20 20',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  bin: 'M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 10.5v5.5M13.5 10.5v5.5',
  bag: 'M5.5 9h13l-1.2 11H6.7L5.5 9ZM8.5 9V7.5a3.5 3.5 0 0 1 7 0V9',
  back: 'M9.5 6l6 6-6 6',
  play: 'M8 5.5v13l10.5-6.5L8 5.500Z',
  sound: 'M4 9.5v5h3.500L12 18.500v-13L7.500 9.500H4ZM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM16 9.500l5 5M21 9.500l-5 5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  check: 'M5 12.5l5 5 9-10.5',
} as const;

export function Icon({ name, size = 22 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** نشان رسمی. بدون full نوشته‌ی لاتین داخلش نمی‌آید، چون در اندازه‌ی کوچک خوانده نمی‌شود. */
export function LogoMark({ full = false, keyline = false }: { full?: boolean; keyline?: boolean }) {
  const { disc, swoosh, wheels, wheelR, hubR, words, wordX } = LOGO;
  const box = full ? LOGO.full : LOGO.mark;
  const text = full && words.map(([t, size, y, w]) => <text key={t} x={wordX} y={y} fontSize={size} textLength={w} lengthAdjust="spacingAndGlyphs">{t}</text>);
  return (
    <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} aria-hidden="true" fontFamily="Vazirmatn" fontWeight="800" direction="ltr">
      {keyline && (
        <g fill="#fff" stroke="#fff" strokeWidth="24" strokeLinejoin="round">
          <circle cx={disc.x} cy={disc.y} r={disc.r} /><path d={swoosh} />{wheels.map((w) => <circle key={w.x} cx={w.x} cy={w.y} r={wheelR} />)}{text}
        </g>
      )}
      <circle cx={disc.x} cy={disc.y} r={disc.r} fill={BRAND_ORANGE} />
      <path d={swoosh} />
      {wheels.map((w) => <g key={w.x}><circle cx={w.x} cy={w.y} r={wheelR} /><circle cx={w.hx} cy={w.hy} r={hubR} fill="none" stroke="#fff" strokeWidth="8" /></g>)}
      {text}
    </svg>
  );
}

export function Logo() {
  return <span className="logo"><LogoMark /><span className="logo-word">هایپرمارکت آزادی</span></span>;
}

export function Pic({ p, size = 280, eager = false }: { p: Product; size?: number; eager?: boolean }) {
  // تصویرها از قبل WebP و کوچک‌اند؛ بهینه‌ساز تصویر لازم نیست
  return <img src={imageOf(p)} alt="" width={size} height={size} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/** پرواز تصویر کالا تا دکمه‌ی سبد */
function flyToCart(from: HTMLElement | null) {
  const img = from?.closest('[data-item]')?.querySelector('img');
  const cart = [...document.querySelectorAll<HTMLElement>('[data-cart-target]')].find((e) => e.getClientRects().length > 0);
  if (!img || !cart || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = img.getBoundingClientRect();
  const b = cart.getBoundingClientRect();
  const c = img.cloneNode() as HTMLImageElement;
  Object.assign(c.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    zIndex: '90', pointerEvents: 'none', margin: '0',
  });
  document.body.append(c);
  const dx = b.left + b.width / 2 - a.left - a.width / 2;
  const dy = b.top + b.height / 2 - a.top - a.height / 2;
  c.animate(
    [
      { transform: 'none' },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(.72) rotate(-8deg)`, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(10deg)`, opacity: 0.5 },
    ],
    { duration: 620, easing: 'cubic-bezier(.4,.1,.5,1)' },
  ).onfinish = () => {
    c.remove();
    cart.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 220 });
  };
}

export const meta = (p: Product) => SUB.get(p.sub)!.name;

export function AddControl({ p, big = false, fly = true }: { p: Product; big?: boolean; fly?: boolean }) {
  const qty = useQty(p.id);
  if (!qty)
    return (
      <button
        type="button"
        className={`add${big ? ' add-big' : ''}`}
        aria-label={`افزودن ${p.name} به سبد`}
        onClick={(e) => { if (fly) flyToCart(e.currentTarget); addQty(p, 1); }}
      >
        <Icon name="plus" size={20} />
        {big && 'بذار توی سبد'}
      </button>
    );
  const max = qty >= p.stock;
  return (
    <span className={`step${big ? ' step-big' : ''}`} role="group" aria-label={`تعداد ${p.name}`}>
      <button type="button" aria-label="یکی بیشتر" disabled={max} title={max ? `موجودی همین ${fa(p.stock)} عدد است` : undefined} onClick={() => addQty(p, 1)}>
        <Icon name="plus" size={18} />
      </button>
      <output aria-live="polite">{fa(qty)}</output>
      <button type="button" aria-label={qty === 1 ? 'حذف از سبد' : 'یکی کمتر'} onClick={() => setQty(p, qty - 1)}>
        <Icon name={qty === 1 ? 'bin' : 'minus'} size={18} />
      </button>
    </span>
  );
}
