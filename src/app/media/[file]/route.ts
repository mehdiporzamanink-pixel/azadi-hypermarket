import { mediaType, readMedia } from '../../../server/store';

/** عکس و ویدئوهای پنل وقتی داده روی دیسک خود سایت است؛ با Supabase مستقیم از آن‌جا می‌آیند */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const buf = await readMedia(file);
  if (!buf) return new Response('not found', { status: 404 });
  const headers: Record<string, string> = { 'Content-Type': mediaType(file), 'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (m) {
    const from = +m[1];
    const to = Math.min(m[2] ? +m[2] : buf.length - 1, buf.length - 1);
    if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.length}` } });
    return new Response(new Uint8Array(buf.subarray(from, to + 1)), { status: 206, headers: { ...headers, 'Content-Range': `bytes ${from}-${to}/${buf.length}` } });
  }
  return new Response(new Uint8Array(buf), { headers });
}
