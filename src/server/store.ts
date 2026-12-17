import 'server-only';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as cloud from './supabase';

/**
 * انبار داده‌ی سایت: پوشه‌ی ‎.data‎ کنار برنامه، یا Supabase Storage اگر ‎SUPABASE_URL‎ و ‎SUPABASE_KEY‎ تنظیم شده باشند.
 * ورسل دیسک ماندگار ندارد و Supabase لازم دارد؛ روی هاست Node همان ‎.data‎ کافی است.
 * هر ذخیره یک نسخه‌ی تازه می‌سازد؛ برای همین «برگشت به قبلی» همیشه ممکن است.
 */
const KEEP = 12;
const DIR = path.join(/* turbopackIgnore: true */ process.cwd(), '.data');
export const useCloud = cloud.ready;
export const canWrite = useCloud || !process.env.VERCEL;

export type Doc = 'catalog' | 'edits' | 'settings' | 'content';
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-');

/** نسخه‌های یک سند، تازه‌ترین اول */
async function versions(doc: Doc): Promise<string[]> {
  if (useCloud) return cloud.list(doc);
  const files = await readdir(path.join(DIR, doc)).catch(() => [] as string[]);
  return files.filter((f) => f.endsWith('.json')).sort().reverse().map((f) => path.join(DIR, doc, f));
}
const remove = (files: string[]) => (useCloud ? cloud.remove(files) : Promise.all(files.map((f) => rm(f, { force: true }))));

const DOCS: Doc[] = ['catalog', 'edits', 'settings', 'content'];
export interface Saved { docs: Partial<Record<Doc, unknown>>; catalogVersions: number }

/** صفحه‌ها نباید مستقیم این را صدا بزنند تا هر بازدید یک درخواست به انبار نشود؛ data.ts نتیجه را نگه می‌دارد. */
export async function readAll(): Promise<Saved> {
  const docs: Saved['docs'] = {};
  let catalogVersions = 0;
  await Promise.all(DOCS.map(async (d) => {
    const files = await versions(d);
    if (d === 'catalog') catalogVersions = files.length;
    if (files[0]) docs[d] = JSON.parse(useCloud ? await cloud.readText(files[0]) : await readFile(files[0], 'utf8'));
  }));
  return { docs, catalogVersions };
}

export async function write(doc: Doc, data: unknown) {
  if (!canWrite) throw new Error('NO_STORAGE');
  const body = JSON.stringify(data);
  if (useCloud) await cloud.putDoc(`${doc}/${stamp()}.json`, body);
  else {
    const dir = path.join(DIR, doc);
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${stamp()}.json`);
    await writeFile(`${file}.tmp`, body);
    await rename(`${file}.tmp`, file);
  }
  const old = (await versions(doc)).slice(KEEP);
  if (old.length) await remove(old);
}

/** آخرین نسخه را کنار می‌گذارد. اگر نسخه‌ی قبلی نباشد، داده‌ی اولیه‌ی پروژه برمی‌گردد */
export async function undo(doc: Doc) {
  const [latest] = await versions(doc);
  if (!latest) return false;
  await remove([latest]);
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

/** نام تازه برای هر فایل، چون تصویرها یک‌ساله کش می‌شوند */
export const mediaName = (label: string, ext: string) =>
  `${label.replace(/[^\w-]/g, '').slice(0, 40) || 'file'}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.${ext}`;

export async function saveMedia(bytes: Uint8Array<ArrayBuffer>, label: string): Promise<string> {
  if (!canWrite) throw new Error('NO_STORAGE');
  const ext = sniff(bytes);
  if (!ext) throw new Error('BAD_TYPE');
  const name = mediaName(label, ext);
  if (useCloud) return cloud.putMedia(name, bytes, MEDIA[ext]);
  await mkdir(path.join(DIR, 'media'), { recursive: true });
  await writeFile(path.join(DIR, 'media', name), bytes);
  return `/media/${name}`;
}
export const readMedia = (name: string) =>
  /^[\w-]+\.(webp|jpg|png|mp4)$/.test(name) ? readFile(path.join(DIR, 'media', name)).catch(() => null) : Promise.resolve(null);
