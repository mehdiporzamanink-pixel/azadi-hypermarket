import 'server-only';

/** لایه‌ی نازک روی Supabase Storage. سندها در سطل خصوصی‌اند، عکس و ویدئو در سطل عمومی. سطل‌ها با ‎npm run storage‎ ساخته می‌شوند. */
const URL_ = (process.env.SUPABASE_URL ?? '').replace(/\/$/, '');
const KEY = process.env.SUPABASE_KEY ?? '';
const DATA = 'azadi-data';
const MEDIA = 'azadi-media';
export const ready = !!URL_ && !!KEY;

async function call(path: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_}/storage/v1${path}`, {
    ...init, cache: 'no-store', signal: AbortSignal.timeout(20_000), headers: { apikey: KEY, authorization: `Bearer ${KEY}`, ...init.headers },
  });
  if (!r.ok) throw new Error(`انبار ${init.method ?? 'GET'} ${path} جواب ${r.status} داد: ${(await r.text()).slice(0, 200)}`);
  return r;
}
const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body), headers: { 'content-type': 'application/json' } });

export async function list(dir: string): Promise<string[]> {
  const r = await call(`/object/list/${DATA}`, json('POST', { prefix: `${dir}/`, limit: 100, sortBy: { column: 'name', order: 'desc' } }));
  return ((await r.json()) as { name: string }[]).filter((f) => f.name.endsWith('.json')).map((f) => `${dir}/${f.name}`);
}
export const readText = async (file: string) => (await call(`/object/${DATA}/${file}`)).text();
export const putDoc = (file: string, body: string) => call(`/object/${DATA}/${file}`, { method: 'POST', body, headers: { 'content-type': 'application/json' } });
export const remove = (files: string[]) => call(`/object/${DATA}`, json('DELETE', { prefixes: files }));

export const publicUrl = (name: string) => `${URL_}/storage/v1/object/public/${MEDIA}/${name}`;
export async function putMedia(name: string, body: Uint8Array<ArrayBuffer>, type: string) {
  await call(`/object/${MEDIA}/${name}`, { method: 'POST', body, headers: { 'content-type': type, 'cache-control': 'max-age=31536000' } });
  return publicUrl(name);
}
/** اجازه‌ی یک‌باره برای آپلود مستقیم از مرورگر؛ سقف بدنه‌ی درخواست ورسل ۴٫۵ مگابایت است */
export async function signUpload(name: string) {
  const { url } = (await (await call(`/object/upload/sign/${MEDIA}/${name}`, json('POST', {}))).json()) as { url: string };
  return { put: `${URL_}/storage/v1${url}`, url: publicUrl(name) };
}
