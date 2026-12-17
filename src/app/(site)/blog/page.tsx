import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMeta } from '../../../lib/seo';
import { faDate } from '../../../lib/shop';
import { getContent } from '../../../server/data';

export const metadata: Metadata = pageMeta({ title: 'بلاگ', description: 'نکته‌های خرید، نگهداری و آشپزخونه از هایپرمارکت آزادی کرمان.', path: '/blog' });

export default async function BlogPage() {
  const articles = (await getContent()).articles.filter((a) => !a.draft);
  return (
    <div className="page">
      <header className="page-head"><h1>بلاگ آزادی</h1><p>نکته‌های کوتاه برای خرید و خونه‌داری راحت‌تر.</p></header>
      {articles.length ? (
        <ul className="blog-list">
          {articles.map((a) => (
            <li key={a.slug}>
              {a.cover && <img src={a.cover} alt="" loading="lazy" decoding="async" />}
              <div>
                <h2><Link href={`/blog/${a.slug}`}>{a.title}</Link></h2>
                <p>{a.summary}</p>
                <time dateTime={a.at}>{faDate(a.at)}</time>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>هنوز چیزی ننوشتیم. زود برمی‌گردیم.</p>}
    </div>
  );
}
