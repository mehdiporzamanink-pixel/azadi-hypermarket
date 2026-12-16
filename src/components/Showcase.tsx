'use client';
import { useEffect, useRef, useState } from 'react';
import type { Product } from '../lib/product';
import { SHOP, toman } from '../lib/shop';
import { AddControl, Icon } from './ui';

/** id یعنی کالا توی قفسه‌های سایت هست و از همین‌جا خریده می‌شود */
const CLIPS: { file: string; title: string; id?: string; wide?: boolean }[] = [
  { file: 'cola', title: 'نوشابه کوکاکولا', id: '6262238767870' },
  { file: 'snickers', title: 'شکلات اسنیکرز', id: '5900951311505' },
  { file: 'coffeemix', title: 'کافی‌میکس نسکافه', id: '6260418703304' },
  { file: 'cappuccino', title: 'کاپوچینو ترابیکا' },
  { file: 'energy', title: 'ردبول بدون قند' },
  { file: 'oatmeal', title: 'جودوسر تدکس', id: '6266020000404', wide: true },
];

function Clip({ file, title, wide, loud, onLoud, p }: (typeof CLIPS)[number] & { p?: Product; loud: boolean; onLoud: (on: boolean) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const held = useRef(false); // خود کاربر نگهش داشته
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current!;
    held.current = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !held.current) v.play().catch(() => {});
      if (!e.isIntersecting) { v.pause(); onLoud(false); }
    }, { threshold: 0.55 });
    io.observe(v);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { ref.current!.muted = !loud; }, [loud]);

  const toggle = () => {
    const v = ref.current!;
    held.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };

  return (
    <li className={wide ? 'clip clip-wide' : 'clip'}>
      <div className="clip-film">
        <video ref={ref} src={`/clips/${file}.mp4`} poster={`/clips/${file}.webp`} muted loop playsInline preload="none" aria-label={`ویدئوی ${title}`} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        <button type="button" className="clip-play" onClick={toggle} aria-label={playing ? `توقف ویدئوی ${title}` : `پخش ویدئوی ${title}`}>
          {!playing && <span><Icon name="play" size={26} /></span>}
        </button>
        <button type="button" className="clip-sound" aria-pressed={loud} aria-label={`صدای ویدئوی ${title}`} onClick={() => { onLoud(!loud); if (!loud) { held.current = false; ref.current!.play().catch(() => {}); } }}>
          <Icon name={loud ? 'sound' : 'mute'} size={20} />
        </button>
      </div>
      <div className="clip-buy">
        <h3>{p ? p.name : title}{p && <small>{toman(p.price)} تومان</small>}</h3>
        {p ? <AddControl p={p} fly={false} /> : (
          <a href={`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(`سلام، ${title} دارید؟`)}`} target="_blank" rel="noopener">بپرس داریم یا نه</a>
        )}
      </div>
    </li>
  );
}

export function Showcase({ products }: { products: Product[] }) {
  const [loud, setLoud] = useState<string | null>(null);
  return (
    <section className="show" aria-labelledby="show-h">
      <h2 id="show-h">از بیلبورد، مستقیم توی دستت</h2>
      <ul>
        {CLIPS.map((c) => <Clip key={c.file} {...c} p={products.find((p) => p.id === c.id)} loud={loud === c.file} onLoud={(on) => setLoud((x) => (on ? c.file : x === c.file ? null : x))} />)}
      </ul>
    </section>
  );
}
