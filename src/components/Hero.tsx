'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, type CategoryId } from '../lib/classify';
import { onPick, useCart } from '../lib/cart';
import type { Product } from '../lib/product';
import { SHOP, fa, toman } from '../lib/shop';
import type { StoreScene } from '../three/store';
import { AddControl, Icon, Pic, meta } from './ui';

/** قفسه‌هایی که توی ماکت جا دارند */
const DEPTS = CATEGORIES.filter((c) => c.id !== 'care' && c.id !== 'home');

export function Hero({ shelves }: { shelves: { id: CategoryId; count: number; items: Product[] }[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef<Partial<Record<CategoryId, HTMLButtonElement | null>>>({});
  const scene = useRef<StoreScene | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'off'>('loading');
  const [dept, setDept] = useState<CategoryId | null>(null);
  const cart = useCart();

  useEffect(() => {
    let dead = false;
    let ro: ResizeObserver | undefined;
    let io: IntersectionObserver | undefined;
    let visible = true;
    const sync = () => scene.current?.setActive(visible && !document.hidden);
    const start = async () => {
      try {
        const { createStore } = await import('../three/store');
        if (dead || !canvas.current || !stage.current) return;
        const s = await createStore(canvas.current, (project) => {
          for (const d of scene.current?.depts ?? []) {
            const el = pins.current[d.id];
            if (!el) continue;
            const { x, y } = project(d.anchor);
            el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
          }
        }, { reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
        if (dead) return s.dispose();
        scene.current = s;
        s.resize(stage.current.clientWidth, stage.current.clientHeight);
        ro = new ResizeObserver(([e]) => s.resize(e.contentRect.width, e.contentRect.height));
        ro.observe(stage.current);
        io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
        io.observe(stage.current);
        document.addEventListener('visibilitychange', sync);
        sync();
        setState('ready');
      } catch (err) {
        console.warn('3D store unavailable', err);
        if (!dead) setState('off');
      }
    };
    // اول متن و پوستر دیده شوند، بعد مدل سه‌بعدی بارگذاری شود
    const t = setTimeout(start, 60);
    return () => {
      dead = true;
      clearTimeout(t);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.setCart(cart.lines.flatMap(({ p, qty }) => Array(Math.min(qty, 4)).fill({ id: p.id, sub: p.sub })));
  }, [cart, state]);
  useEffect(() => onPick((id) => scene.current?.pick(id)), []);

  const leave = useCallback(() => {
    setDept(null);
    opener.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    scene.current?.focus(dept);
    if (!dept) return;
    if (innerWidth < 900) stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    panel.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) leave(); };
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [dept, leave]);

  const enter = (id: CategoryId, el: HTMLElement) => {
    if (!dept) opener.current = el;
    setDept(id);
  };
  const active = DEPTS.find((c) => c.id === dept);
  const shelf = shelves.find((s) => s.id === dept);

  return (
    <section className={`hero${dept ? ' hero-in' : ''}`} aria-label="فروشگاه آزادی">
      <div className="hero-copy" inert={!!dept}>
        <h1>سوپرمارکت آنلاین کرمان</h1>
        <strong>{SHOP.slogan}</strong>
        <p>خرید خونه با ما. از همین قفسه‌ها بردار، زیر {fa(SHOP.deliveryMinutes)} دقیقه می‌رسونیم دم در.</p>
        <div className="hero-cta">
          <a className="btn btn-black" href="#shelves">شروع خرید</a>
          <a className="btn btn-white" href="#list">لیست خریدم رو بنویسم</a>
        </div>
      </div>

      <div className="stage" ref={stage} data-state={state}>
        <picture className="poster">
          <source media="(min-width: 900px)" srcSet="/store-wide.webp" />
          <img src="/store-tall.webp" alt="ماکت سه‌بعدی هایپرمارکت آزادی با قفسه‌های پر، صندوق و پیک موتوری" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        {state === 'ready' && DEPTS.map((c) => (
          <button
            key={c.id}
            type="button"
            className="pin"
            tabIndex={dept ? -1 : 0}
            ref={(el) => { pins.current[c.id] = el; }}
            onClick={(e) => enter(c.id, e.currentTarget)}
            aria-label={`رفتن جلوی قفسه‌ی ${c.name}`}
          >
            <span>{c.short}</span>
          </button>
        ))}
        {dept && (
          <button type="button" className="btn btn-black leave" onClick={leave}>
            <Icon name="back" size={18} />کل فروشگاه
          </button>
        )}
      </div>

      <div className="aisles" role="group" aria-label="قفسه‌ها">
        {DEPTS.map((c) => (
          <button key={c.id} type="button" aria-pressed={dept === c.id} onClick={(e) => enter(c.id, e.currentTarget)}>{c.short}</button>
        ))}
      </div>

      {active && (
        <div className="panel" ref={panel} tabIndex={-1} role="region" aria-label={active.name} key={active.id}>
          <h2>{active.name}</h2>
          <ul>
            {shelf?.items.map((p) => (
              <li key={p.id} data-item>
                <Pic p={p} size={64} eager />
                <span className="panel-name">{p.name}<small>{meta(p)}</small></span>
                <span className="panel-buy"><b>{toman(p.price)}</b><AddControl p={p} fly={state !== 'ready'} /></span>
              </li>
            ))}
          </ul>
          {shelf && <Link className="btn btn-black" href={`/c/${active.id}`}>همه‌ی {active.name}<span>{fa(shelf.count)} کالا</span></Link>}
        </div>
      )}
    </section>
  );
}
