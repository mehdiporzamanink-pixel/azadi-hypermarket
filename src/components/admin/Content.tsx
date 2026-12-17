'use client';
import { useRef, useState } from 'react';
import type { Article, Post } from '../../server/data';
import { faDate } from '../../lib/shop';
import { fa } from '../../lib/text';
import { RichText } from '../RichText';
import type { TabProps } from './Admin';
import { ApiError, call, sendMedia, shrink, videoPoster } from './api';

// ---------- پست‌ها ----------
export function Posts({ s, run, busy }: TabProps) {
  const [file, setFile] = useState<File | null>(null);
  const [view, setView] = useState('');
  const [caption, setCaption] = useState('');
  const [link, setLink] = useState('');
  const [sent, setSent] = useState(0);
  const { posts, articles } = s.content;
  const put = (next: Post[]) => call('content', { posts: next, articles });

  const choose = (f?: File) => {
    if (view) URL.revokeObjectURL(view);
    setFile(f ?? null);
    setView(f ? URL.createObjectURL(f) : '');
  };
  const add = async () => {
    if (!file) return;
    const ok = await run(async () => {
      const video = file.type.startsWith('video/');
      if (video && file.type !== 'video/mp4') throw new ApiError('ویدئو باید MP4 باشه. همون که از اینستاگرام ذخیره می‌شه خوبه.');
      const id = `p${Date.now().toString(36)}`;
      const src = await sendMedia(video ? file : await shrink(file, 1400, false), id, s.direct, setSent);
      const frame = video ? await videoPoster(file) : null;
      const poster = frame ? await sendMedia(frame, `${id}-cover`, s.direct) : undefined;
      await put([{ id, type: video ? 'video' : 'image', src, poster, caption, link: link || undefined, at: new Date().toISOString() }, ...posts]);
    }, 'پست رفت روی سایت.');
    setSent(0);
    if (ok) { choose(); setCaption(''); setLink(''); }
  };
  const move = (i: number, d: number) => { const n = [...posts]; [n[i], n[i + d]] = [n[i + d], n[i]]; return run(() => put(n), 'جاش عوض شد.'); };

  return (
    <section>
      <h1>پست‌ها</h1>
      <p className="adm-sub">هر چی توی اینستاگرام می‌ذاری، عکس یا ویدئوش رو این‌جا هم بذار.</p>
      <div className="adm-box adm-post-new">
        <label className="adm-pick">
          {view ? (file!.type.startsWith('video/') ? <video src={view} muted playsInline autoPlay loop /> : <img src={view} alt="" />) : <span>انتخاب عکس یا ویدئو</span>}
          <input type="file" accept="image/*,video/mp4" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <div>
          <label>متن پست<textarea rows={4} value={caption} onChange={(e) => setCaption(e.target.value)} /></label>
          <label>لینک پست در اینستاگرام، اگه داری<input type="url" dir="ltr" placeholder="https://instagram.com/p/…" value={link} onChange={(e) => setLink(e.target.value)} /></label>
          <button type="button" className="btn btn-orange" disabled={!file || busy} onClick={add}>{busy ? (sent ? `${fa(sent)}٪ فرستاده شد` : 'داره می‌ره…') : 'بذار روی سایت'}</button>
          {busy && file?.type.startsWith('video/') && <p>تا تموم شدنش این صفحه رو نبند. ویدئوی بزرگ با اینترنت کند چند دقیقه طول می‌کشه.</p>}
        </div>
      </div>
      <ul className="adm-posts">
        {posts.map((p, i) => (
          <li key={p.id}>
            {p.type === 'video' ? <video src={p.src} poster={p.poster} preload="none" controls playsInline /> : <img src={p.src} alt="" loading="lazy" />}
            <p>{p.caption || 'بدون متن'}</p>
            <div>
              <button type="button" className="link" disabled={i === 0 || busy} onClick={() => move(i, -1)}>جلوتر</button>
              <button type="button" className="link" disabled={i === posts.length - 1 || busy} onClick={() => move(i, 1)}>عقب‌تر</button>
              <button type="button" className="link del" disabled={busy} onClick={() => confirm('این پست از سایت پاک بشه؟') && run(() => put(posts.filter((x) => x.id !== p.id)), 'پاک شد.')}>پاک کن</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- بلاگ ----------
const BLANK: Article = { slug: '', title: '', summary: '', body: '', at: '', draft: false };

export function Articles({ s, run, busy }: TabProps) {
  const [edit, setEdit] = useState<{ a: Article; old: string | null } | null>(null);
  const { posts, articles } = s.content;
  const put = (next: Article[]) => call('content', { posts, articles: next });

  if (edit)
    return (
      <Writer
        key={edit.old ?? 'new'}
        first={edit.a} isNew={edit.old === null} busy={busy} direct={s.direct} run={run}
        back={() => setEdit(null)}
        save={(a) => put(edit.old === null ? [a, ...articles] : articles.map((x) => (x.slug === edit.old ? a : x)))}
      />
    );
  return (
    <section>
      <h1>بلاگ</h1>
      <div className="adm-bar"><button type="button" className="btn btn-orange" onClick={() => setEdit({ a: { ...BLANK, at: new Date().toISOString() }, old: null })}>نوشته‌ی جدید</button></div>
      <ul className="adm-items">
        {articles.map((a) => (
          <li key={a.slug} className="adm-row">
            {a.cover ? <img src={a.cover} alt="" width={56} height={56} /> : <i className="adm-blank" />}
            <span>{a.title}<small>{faDate(a.at)}{a.draft && '، پیش‌نویس'}</small></span>
            <button type="button" className="btn btn-line" onClick={() => setEdit({ a, old: a.slug })}>ویرایش</button>
            <button type="button" className="link del" disabled={busy} onClick={() => confirm(`«${a.title}» پاک بشه؟`) && run(() => put(articles.filter((x) => x.slug !== a.slug)), 'پاک شد.')}>پاک کن</button>
          </li>
        ))}
      </ul>
      {!articles.length && <p className="adm-wait">هنوز نوشته‌ای نیست. با «نوشته‌ی جدید» شروع کن.</p>}
    </section>
  );
}

interface WriterProps { first: Article; isNew: boolean; busy: boolean; direct: boolean; back: () => void; run: TabProps['run']; save: (a: Article) => Promise<unknown> }

function Writer({ first, isNew, busy, direct, back, run, save }: WriterProps) {
  const [a, setA] = useState(first);
  const box = useRef<HTMLTextAreaElement>(null);
  const set = (p: Partial<Article>) => setA((x) => ({ ...x, ...p }));
  const wrap = (before: string, after = '', line = false) => {
    const t = box.current!;
    const { selectionStart: x, selectionEnd: y, value } = t;
    const lead = line && x > 0 && value[x - 1] !== '\n' ? '\n\n' : '';
    const text = value.slice(x, y) || (line ? 'متن' : 'متن پررنگ');
    set({ body: value.slice(0, x) + lead + before + text + after + value.slice(y) });
    const p = x + lead.length + before.length;
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(p, p + text.length); });
  };
  const cover = (f?: File) => f && run(async () => { set({ cover: await sendMedia(await shrink(f, 1400, false), 'cover', direct) }); }, 'عکس آماده‌ست. یادت نره ذخیره کنی.');
  const done = (draft: boolean) => run(() => save({ ...a, draft }), draft ? 'پیش‌نویس ذخیره شد.' : 'نوشته رفت روی سایت.').then((ok) => ok && back());

  return (
    <section>
      <button type="button" className="link" onClick={() => (JSON.stringify(a) === JSON.stringify(first) || confirm('تغییرهات ذخیره نشده. برگردیم؟')) && back()}>برگشت به لیست</button>
      <h1>{isNew ? 'نوشته‌ی جدید' : 'ویرایش نوشته'}</h1>
      <div className="adm-write">
        <div className="adm-form">
          <label>عنوان<input value={a.title} onChange={(e) => set({ title: e.target.value })} /></label>
          <label>خلاصه، یکی دو جمله<textarea rows={2} value={a.summary} onChange={(e) => set({ summary: e.target.value })} /></label>
          <div className="adm-bar">
            <label className="btn btn-line">{a.cover ? 'عوض کردن عکس' : 'عکس بالای نوشته'}<input className="sr" type="file" accept="image/*" disabled={busy} onChange={(e) => cover(e.target.files?.[0])} /></label>
            {a.cover && <button type="button" className="link" onClick={() => set({ cover: undefined })}>برداشتن عکس</button>}
          </div>
          <div className="adm-tools" role="group" aria-label="شکل متن">
            <button type="button" onClick={() => wrap('## ', '', true)}>تیتر</button>
            <button type="button" onClick={() => wrap('**', '**')}>پررنگ</button>
            <button type="button" onClick={() => wrap('- ', '', true)}>لیست</button>
          </div>
          <textarea aria-label="متن نوشته" ref={box} rows={18} value={a.body} placeholder="بنویس. برای پاراگراف جدید یه خط خالی بذار." onChange={(e) => set({ body: e.target.value })} />
          <div className="adm-bar">
            <button type="button" className="btn btn-orange" disabled={busy || !a.title.trim() || !a.body.trim()} onClick={() => done(false)}>بذار روی سایت</button>
            <button type="button" className="btn btn-line" disabled={busy || !a.title.trim()} onClick={() => done(true)}>ذخیره‌ی پیش‌نویس</button>
          </div>
        </div>
        <div className="adm-preview" aria-label="پیش‌نمایش">
          <h1>{a.title || 'عنوان نوشته'}</h1>
          {a.cover && <img src={a.cover} alt="" />}
          <RichText text={a.body || 'پیش‌نمایش نوشته این‌جا دیده می‌شه.'} />
        </div>
      </div>
    </section>
  );
}
