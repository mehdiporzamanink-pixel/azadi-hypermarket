import type { Post } from '../server/data';
import { faDate } from '../lib/shop';

export function PostCard({ p }: { p: Post }) {
  return (
    <article className="post" id={p.id}>
      {p.type === 'video'
        ? <video src={p.src} poster={p.poster} controls playsInline preload="none" aria-label={p.caption || 'ویدئوی آزادی'} />
        : <img src={p.src} alt="" loading="lazy" decoding="async" />}
      {p.caption && <p>{p.caption}</p>}
      <footer>
        <time dateTime={p.at}>{faDate(p.at)}</time>
        {p.link && <a href={p.link} target="_blank" rel="noopener">دیدن در اینستاگرام</a>}
      </footer>
    </article>
  );
}
