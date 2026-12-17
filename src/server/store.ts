import 'server-only';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, list, put } from '@vercel/blob';

/**
 * انبار داده‌ی سایت. روی ورسل در Vercel Blob و روی سیستم محلی در پوشه‌ی ‎.data‎.
 * هر ذخیره یک نسخه‌ی تازه می‌سازد؛ برای همین «برگشت به قبلی» همیشه ممکن است.
 */
const KEEP = 12;
const DIR = path.join(/* turbopackIgnore: true */ process.cwd(), '.data');
export const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
/** روی ورسل بدون Blob چیزی نمی‌شود ذخیره کرد */
export const canWrite = useBlob || !process.env.VERCEL;

export type Doc = 'catalog' | 'edits' | 'settings' | 'content';
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

async function versions(doc: Doc): Promise<string[]> {
  if (useBlob) {
    const { blobs } = await list({ prefix: `data/${doc}/`, limit: 1000 });
    return blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1)).map((b) => b.url);
  }
  const files = await readdir(path.join(DIR, doc)).catch(() => [] as string[]);
  return files.filter((f) => f.endsWith('.json')).sort().reverse().map((f) => path.join(DIR, doc, f));
}

const DOCS: Doc[] = ['catalog', 'edits', 'settings', 'content'];
export interface Saved { docs: Partial<Record<Doc, unknown>>; catalogVersions: number }

/**
 * آخرین نسخه‌ی همه‌ی سندها با یک درخواست فهرست. سهمیه‌ی رایگان Blob ماهی ۲۰۰۰ درخواست list و put است و با پر شدنش
 * کل انبار بسته می‌شود؛ پس صفحه‌ها نباید مستقیم این را صدا بزنند (data.ts نتیجه را نگه می‌دارد).
 */
export async function readAll(): Promise<Saved> {
  const files = new Map<Doc, string[]>();
  if (useBlob) {
    const { blobs } = await list({ prefix: 'data/', limit: 1000 });
    blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1));
    for (const d of DOCS) files.set(d, blobs.filter((b) => b.pathname.startsWith(`data/${d}/`)).map((b) => b.url));
  } else for (const d of DOCS) files.set(d, await versions(d));
  const docs: Saved['docs'] = {};
  await Promise.all(DOCS.map(async (d) => {
    const latest = files.get(d)![0];
    if (!latest) return;
    if (!useBlob) { docs[d] = JSON.parse(await readFile(latest, 'utf8')); return; }
    const r = await fetch(latest, { cache: 'no-store' });
    if (!r.ok) throw new Error(`خواندن ${d} ناموفق بود (${r.status})`);
    docs[d] = await r.json();
  }));
  return { docs, catalogVersions: files.get('catalog')!.length };
}

export async function write(doc: Doc, data: unknown) {
  if (!canWrite) throw new Error('NO_STORAGE');
  const body = JSON.stringify(data);
  if (useBlob) {
    await put(`data/${doc}/${stamp()}.json`, body, { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
    const old = (await versions(doc)).slice(KEEP);
    if (old.length) await del(old);
    return;
  }
  const dir = path.join(DIR, doc);
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${stamp()}.json`);
  await writeFile(`${file}.tmp`, body);
  await rename(`${file}.tmp`, file);
  await Promise.all((await versions(doc)).slice(KEEP).map((f) => rm(f, { force: true })));
}

/** آخرین نسخه را کنار می‌گذارد. اگر نسخه‌ی قبلی نباشد، داده‌ی اولیه‌ی پروژه برمی‌گردد */
export async function undo(doc: Doc) {
  const [latest] = await versions(doc);
  if (!latest) return false;
  if (useBlob) await del(latest);
  else await rm(latest, { force: true });
  return true;
}

const MEDIA: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
export const mediaType = (name: string) => MEDIA[name.split('.').pop() ?? ''];

/** نوع فایل از روی بایت‌های خودش، نه از روی ادعای مرورگر */
export function sniff(b: Uint8Array): keyof typeof MEDIA | null {
  const s = (a: number, z: number) => String.fromCharCode(...b.subarray(a, z));
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WEBP') return 'webp';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x89 && s(1, 4) === 'PNG') return 'png';
  if (s(4, 8) === 'ftyp') return 'mp4';
  return null;
}

export async function saveMedia(bytes: Uint8Array<ArrayBuffer>, label: string): Promise<string> {
  if (!canWrite) throw new Error('NO_STORAGE');
  const ext = sniff(bytes);
  if (!ext) throw new Error('BAD_TYPE');
  const name = `${label.replace(/[^\w-]/g, '').slice(0, 40) || 'file'}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;
  if (useBlob) return (await put(`media/${name}`, Buffer.from(bytes), { access: 'public', contentType: MEDIA[ext] })).url;
  await mkdir(path.join(DIR, 'media'), { recursive: true });
  await writeFile(path.join(DIR, 'media', name), bytes);
  return `/media/${name}`;
}
export const readMedia = (name: string) =>
  /^[\w-]+\.(webp|jpg|png|mp4)$/.test(name) ? readFile(path.join(DIR, 'media', name)).catch(() => null) : Promise.resolve(null);
