'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, type CategoryId } from '../lib/classify';
import type { Product } from '../lib/product';
import { fa, toman } from '../lib/shop';
import { AddControl, Pic, meta } from './ui';

export function Cell({ p, eager }: { p: Product; eager?: boolean }) {
  return (
    <li className="cell" data-item>
      <Link href={`/product/${p.id}`} prefetch={false} className={p.photo ? 'stand stand-photo' : 'stand'} tabIndex={-1} aria-hidden="true"><Pic p={p} eager={eager} /></Link>
      <div className="rail"><span className="ticket">{toman(p.price)}<small>تومان</small></span></div>
      <div className="info">
        <Link href={`/product/${p.id}`} prefetch={false}><h3>{p.name}</h3><small>{meta(p)}</small></Link>
        <AddControl p={p} />
      </div>
    </li>
  );
}

export function Shelves({ shelves }: { shelves: { id: CategoryId; count: number; items: Product[] }[] }) {
  const [here, setHere] = useState<string>(shelves[0]?.id);
  const bar = useRef<HTMLDivElement>(null);
  const rows = shelves.map((s) => ({ ...s, c: CATEGORIES.find((c) => c.id === s.id)! }));

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => { for (const e of es) if (e.isIntersecting) setHere(e.target.id.slice(2)); },
      { rootMargin: '-25% 0px -65% 0px' },
    );
    document.querySelectorAll('.shelves .row').forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>('[aria-current]');
    if (el && bar.current)
      bar.current.scrollTo({ left: el.offsetLeft - bar.current.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [here]);

  return (
    <section id="shelves" className="shelves" aria-label="همه‌ی قفسه‌ها">
      <div className="tabs">
        <nav ref={bar} aria-label="دسته‌بندی">
          {rows.map(({ c }) => <a key={c.id} href={`#s-${c.id}`} aria-current={here === c.id || undefined}>{c.name}</a>)}
        </nav>
      </div>
      {rows.map(({ c, items, count }, i) => (
        <section key={c.id} id={`s-${c.id}`} className="row" aria-labelledby={`h-${c.id}`}>
          <div className="row-head">
            <h2 id={`h-${c.id}`}>{c.name}</h2>
            <Link className="link" href={`/c/${c.id}`}>همه‌ی {fa(count)} کالا</Link>
          </div>
          <ul className="shelf">{items.map((p) => <Cell key={p.id} p={p} eager={i === 0} />)}</ul>
        </section>
      ))}
    </section>
  );
}
