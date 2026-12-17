import Link from 'next/link';
import { SHOP } from '../lib/shop';

/** مسیر صفحه، هم برای مشتری هم برای گوگل. آخری صفحه‌ی فعلی است. */
export function Crumbs({ trail }: { trail: [name: string, path: string][] }) {
  const all: [string, string][] = [['خانه', '/'], ...trail];
  const ld = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SHOP.url + (path === '/' ? '' : path) })),
  };
  return (
    <nav className="crumbs" aria-label="مسیر صفحه">
      <ol>{all.slice(0, -1).map(([name, path]) => <li key={path}><Link href={path}>{name}</Link></li>)}</ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </nav>
  );
}
