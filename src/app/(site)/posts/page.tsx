import type { Metadata } from 'next';
import { PostCard } from '../../../components/PostCard';
import { pageMeta } from '../../../lib/seo';
import { SHOP } from '../../../lib/shop';
import { getContent } from '../../../server/data';

export const metadata: Metadata = pageMeta({ title: 'پست‌های آزادی', description: 'ویدئوها و پست‌های اینستاگرام هایپرمارکت آزادی کرمان، همین‌جا.', path: '/posts' });

export default async function PostsPage() {
  const { posts } = await getContent();
  return (
    <div className="page">
      <header className="page-head">
        <h1>پست‌های آزادی</h1>
        <p>هر چی توی اینستاگرام می‌ذاریم، این‌جا هم هست.</p>
        <a className="btn btn-black" href={`https://instagram.com/${SHOP.instagram}`} target="_blank" rel="noopener">دنبال کردن <span dir="ltr">@{SHOP.instagram}</span></a>
      </header>
      {posts.length ? <div className="posts">{posts.map((p) => <PostCard key={p.id} p={p} />)}</div> : <p>هنوز پستی نذاشتیم. زود برمی‌گردیم.</p>}
    </div>
  );
}
