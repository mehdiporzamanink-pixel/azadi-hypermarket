import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RichText } from '../../../../components/RichText';
import { pageMeta } from '../../../../lib/seo';
import { SHOP, faDate } from '../../../../lib/shop';
import { getContent } from '../../../../server/data';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getContent()).articles.filter((a) => !a.draft).map((a) => ({ slug: a.slug }));
const find = async (params: Props['params']) => {
  const slug = decodeURIComponent((await params).slug);
  return (await getContent()).articles.find((a) => a.slug === slug && !a.draft);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await find(params);
  return a ? pageMeta({ title: a.title, description: a.summary, path: `/blog/${encodeURIComponent(a.slug)}`, image: a.cover }) : {};
}

export default async function ArticlePage({ params }: Props) {
  const a = await find(params);
  if (!a) notFound();
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.title, description: a.summary, datePublished: a.at, inLanguage: 'fa', publisher: { '@type': 'Organization', name: SHOP.name } };
  return (
    <article className="page article">
      <Link className="link" href="/blog">همه‌ی نوشته‌ها</Link>
      <h1>{a.title}</h1>
      <time dateTime={a.at}>{faDate(a.at)}</time>
      {a.cover && <img src={a.cover} alt="" />}
      <RichText text={a.body} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    </article>
  );
}
