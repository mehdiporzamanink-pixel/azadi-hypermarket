import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { SUB } from '../../../../lib/classify';
import { cleanId } from '../../../../lib/product';
import { adminReady, isAdmin, login, logout } from '../../../../server/auth';
import {
  getAllItems, getCatalogDoc, getContent, getEdits, getSettings, refresh, save,
  type Article, type Catalog, type Content, type Edit, type Post, type Row, type SiteSettings,
} from '../../../../server/data';
import { canWrite, saveMedia, undo, versionCount } from '../../../../server/store';

export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ action: string }> };

const ok = (data: object = {}) => Response.json({ ok: true, ...data }, { headers: { 'Cache-Control': 'no-store' } });
const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });

// ---------- جلوی حدس زدن رمز ----------
const tries = new Map<string, { n: number; until: number }>();
function tooMany(ip: string) {
  const t = tries.get(ip);
  if (!t || t.until < Date.now()) { tries.set(ip, { n: 1, until: Date.now() + 10 * 60_000 }); return false; }
  return ++t.n > 8;
}

// ---------- ورودی تمیز ----------
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v: unknown, lo: number, hi: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const mediaUrl = (v: unknown) => { const s = str(v, 400); return /^(https:\/\/|\/(media|photos|clips|shop|products)\/)/.test(s) ? s : ''; };
const link = (v: unknown) => { const s = str(v, 400); return /^https?:\/\//.test(s) ? s : undefined; };
const date = (v: unknown) => { const d = new Date(str(v, 40)); return Number.isNaN(+d) ? new Date().toISOString() : d.toISOString(); };

function readRows(v: unknown): Row[] | null {
  if (!Array.isArray(v) || v.length > 60_000) return null;
  const out: Row[] = [];
  for (const r of v) {
    if (!Array.isArray(r)) return null;
    const id = cleanId(r[0]);
    const name = str(r[1], 160);
    const price = int(r[2], 0, 1e11);
    const stock = int(r[3], -1e12, 1e12);
    if (!id || !name || price === null || stock === null) continue;
    out.push([id, name, price, stock]);
  }
  return out;
}
function cleanContent(v: { posts?: unknown; articles?: unknown }): Content {
  const posts = (Array.isArray(v.posts) ? v.posts : []).slice(0, 500).flatMap((p): Post[] => {
    const src = mediaUrl(p?.src);
    return src ? [{ id: str(p.id, 40).replace(/[^\w-]/g, '') || `p${Date.now().toString(36)}`, type: p.type === 'video' ? 'video' : 'image', src, poster: mediaUrl(p.poster) || undefined, caption: str(p.caption, 2200), link: link(p.link), at: date(p.at) }] : [];
  });
  const seen = new Set<string>();
  const articles = (Array.isArray(v.articles) ? v.articles : []).slice(0, 500).flatMap((a): Article[] => {
    const title = str(a?.title, 160);
    let slug = str(a?.slug || title, 120).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase();
    if (!title || !slug) return [];
    while (seen.has(slug)) slug += '-2';
    seen.add(slug);
    return [{ slug, title, summary: str(a.summary, 400), body: str(a.body, 60_000), cover: mediaUrl(a.cover) || undefined, at: date(a.at), draft: !!a.draft }];
  });
  return { posts, articles };
}

async function state() {
  const [doc, items, settings, content, backups] = await Promise.all([getCatalogDoc(), getAllItems(), getSettings(), getContent(), versionCount('catalog')]);
  return { catalog: { at: doc.at, file: doc.file, total: doc.total }, items, settings, content, canUndo: backups > 0, canWrite, blob: !!process.env.BLOB_READ_WRITE_TOKEN };
}
export type AdminState = Awaited<ReturnType<typeof state>>;

export async function GET(_: Request, { params }: Ctx) {
  if ((await params).action !== 'state') return fail('NOT_FOUND', 404);
  if (!(await isAdmin())) return fail('LOGIN', 401);
  return ok(await state());
}

export async function POST(req: Request, { params }: Ctx) {
  const { action } = await params;

  if (action === 'blob') { // آپلود مستقیم فایل بزرگ از مرورگر به Blob
    const body = (await req.json()) as HandleUploadBody;
    try {
      return Response.json(await handleUpload({
        body, request: req,
        onBeforeGenerateToken: async () => {
          if (!(await isAdmin())) throw new Error('LOGIN');
          return { allowedContentTypes: ['image/webp', 'image/jpeg', 'image/png', 'video/mp4'], maximumSizeInBytes: 80e6, addRandomSuffix: true };
        },
      }));
    } catch { return fail('LOGIN', 401); }
  }
  // فرم سایت‌های دیگر نمی‌تواند این سرآیند را بفرستد
  if (req.headers.get('x-azadi') !== '1') return fail('BAD_REQUEST', 403);

  if (action === 'login') {
    if (!adminReady()) return fail('NO_PASSWORD', 503);
    if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'local')) return fail('TOO_MANY', 429);
    const { password } = (await req.json().catch(() => ({}))) as { password?: string };
    await new Promise((r) => setTimeout(r, 400));
    if (!(await login(String(password ?? '')))) return fail('WRONG', 401);
    tries.clear();
    return ok();
  }
  if (!(await isAdmin())) return fail('LOGIN', 401);
  if (action === 'logout') { await logout(); return ok(); }
  if (!canWrite) return fail('NO_STORAGE', 503);

  try {
    if (action === 'media') {
      const buf = await req.arrayBuffer();
      if (buf.byteLength > 80e6) return fail('TOO_BIG', 413);
      return ok({ url: await saveMedia(new Uint8Array(buf), new URL(req.url).searchParams.get('label') ?? '') });
    }
    if (action === 'undo') {
      if (!(await undo('catalog'))) return fail('NOTHING', 409);
      refresh();
      return ok();
    }
    const body = (await req.json()) as Record<string, unknown>;
    if (action === 'catalog') {
      const rows = readRows(body.rows);
      if (!rows?.length) return fail('EMPTY');
      const doc: Catalog = { at: new Date().toISOString(), file: str(body.file, 120), total: int(body.total, 0, 1e7) ?? rows.length, rows };
      await save('catalog', doc);
      return ok({ count: rows.length });
    }
    if (action === 'row') { // اصلاح سریع قیمت و موجودی؛ تا اکسل بعدی می‌ماند و نسخه‌ی پشتیبان اکسل را مصرف نمی‌کند
      const id = cleanId(body.id);
      const price = int(body.price, 0, 1e11);
      const stock = int(body.stock, 0, 1e6);
      const doc = await getCatalogDoc();
      if (price === null || stock === null || !doc.rows.some((r) => r[0] === id)) return fail('BAD_REQUEST');
      const all = await getEdits();
      await save('edits', { ...all, [id]: { ...all[id], fix: { price, stock, at: doc.at } } });
      return ok();
    }
    if (action === 'edits') {
      const all = { ...(await getEdits()) };
      for (const [id, patch] of Object.entries((body.edits ?? {}) as Record<string, Record<string, unknown> | null>).slice(0, 5000)) {
        if (!/^\d{1,24}$/.test(id)) continue;
        if (patch === null) { delete all[id]; continue; }
        const e: Edit = { ...all[id] };
        if ('name' in patch) { const n = str(patch.name, 160); if (n) e.name = n; else delete e.name; }
        if ('sub' in patch) { const s = str(patch.sub, 20); if (SUB.has(s)) e.sub = s as Edit['sub']; else delete e.sub; }
        if ('photo' in patch) { const u = mediaUrl(patch.photo); if (u) e.photo = u; else delete e.photo; }
        if ('hide' in patch) { if (typeof patch.hide === 'boolean') e.hide = patch.hide; else delete e.hide; }
        if (Object.keys(e).length) all[id] = e; else delete all[id];
      }
      await save('edits', all);
      return ok();
    }
    if (action === 'settings') {
      const fee = int(body.deliveryFee, 0, 1e8), free = int(body.freeDeliveryFrom, 0, 1e10), open = int(body.openHour, 0, 23), close = int(body.closeHour, 1, 24);
      if (fee === null || free === null || open === null || close === null) return fail('BAD_REQUEST');
      const coupons = (Array.isArray(body.coupons) ? body.coupons : []).slice(0, 50).flatMap((c) => {
        const code = str(c?.code, 32).toUpperCase().replace(/\s/g, '');
        const percent = int(c?.percent, 1, 90);
        return code && percent !== null ? [{ code, percent, on: !!c.on }] : [];
      });
      await save('settings', { deliveryFee: fee, freeDeliveryFrom: free, openHour: open, closeHour: close, coupons } satisfies SiteSettings);
      return ok();
    }
    if (action === 'content') { await save('content', cleanContent(body)); return ok(); }
  } catch (e) {
    const m = e instanceof Error ? e.message : '';
    if (m === 'BAD_TYPE') return fail('BAD_TYPE', 415);
    console.error('admin', action, e);
    return fail('SERVER', 500);
  }
  return fail('NOT_FOUND', 404);
}
