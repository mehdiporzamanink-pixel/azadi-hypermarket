'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { loadCatalog, useCatalog, useCatalogFailed } from '../lib/catalog';
import { setCartOpen, totals, useCart } from '../lib/cart';
import { searchProducts } from '../lib/search';
import { fa, toman } from '../lib/shop';
import { AddControl, Icon, Logo, Pic, meta } from './ui';

export function CartButton({ className = '' }: { className?: string }) {
  const t = totals(useCart());
  return (
    <button type="button" className={`cart-btn ${className}`} data-cart-target onClick={() => setCartOpen(true)} aria-label={`سبد خرید، ${fa(t.count)} کالا`}>
      <Icon name="bag" />
      {t.count > 0 ? <><span className="cart-sum">{toman(t.subtotal)} تومان</span><b>{fa(t.count)}</b></> : <span className="cart-word">سبد خرید</span>}
    </button>
  );
}

export const LINKS = [['/posts', 'پست‌ها'], ['/blog', 'بلاگ'], ['/about', 'درباره‌ی ما'], ['/returns', 'شرایط برگشت']] as const;

export function Header() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const items = useCatalog(open);
  const failed = useCatalogFailed();
  const found = items && q.trim() ? searchProducts(items, q, 8) : [];

  useEffect(() => {
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener('pointerdown', away);
    return () => removeEventListener('pointerdown', away);
  }, []);

  return (
    <header className="head">
      <Link href="/" className="head-logo" aria-label="هایپرمارکت آزادی، صفحه‌ی اصلی"><Logo /></Link>
      <form
        ref={box}
        className="search"
        role="search"
        onSubmit={(e) => { e.preventDefault(); if (found[0]) { setOpen(false); router.push(`/product/${found[0].id}`); } }}
        onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
      >
        <Icon name="search" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => { setOpen(true); loadCatalog().catch(() => {}); }}
          type="search"
          enterKeyHint="search"
          placeholder="دنبال چی می‌گردی؟ مثلاً شیر"
          aria-label="جستجوی کالا"
          autoComplete="off"
        />
        {open && q.trim() && (
          <div className="search-drop">
            {found.length ? (
              <ul>
                {found.map((p) => (
                  <li key={p.id} data-item>
                    <Link href={`/product/${p.id}`} onClick={() => setOpen(false)}>
                      <Pic p={p} size={56} eager />
                      <span>{p.name}<small>{meta(p)}</small></span>
                    </Link>
                    <b>{toman(p.price)}</b>
                    <AddControl p={p} />
                  </li>
                ))}
              </ul>
            ) : (
              !items ? <p>{failed ? 'به سرور وصل نشدیم. اینترنتت رو چک کن و دوباره بنویس.' : 'داریم می‌گردیم…'}</p> :
              <p>«{q.trim()}» رو توی قفسه‌ها پیدا نکردیم. اسم کلی‌ترش رو امتحان کن یا توی توضیحات سفارش بنویس.</p>
            )}
          </div>
        )}
      </form>
      <nav className="links" aria-label="صفحه‌ها">{LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={path === h || path.startsWith(h + '/') ? 'page' : undefined}>{t}</Link>)}</nav>
      <CartButton className="head-cart" />
      <details className="menu" ref={menu}>
        <summary aria-label="منو"><Icon name="menu" /></summary>
        <nav aria-label="منوی موبایل">{LINKS.map(([h, t]) => <Link key={h} href={h} onClick={() => menu.current?.removeAttribute('open')}>{t}</Link>)}</nav>
      </details>
    </header>
  );
}

/** نوار پایین موبایل: فقط وقتی سبد پر است */
export function MobileBar() {
  const count = totals(useCart()).count;
  return count ? <div className="mbar"><CartButton /></div> : null;
}
