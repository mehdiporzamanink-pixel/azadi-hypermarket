import { getSettings } from '../../../server/data';

// کدها سمت سرور می‌مانند تا در کد صفحه دیده نشوند؛ از پنل مدیریت کم و زیاد می‌شوند
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase().slice(0, 32) : '';
  const hit = (await getSettings()).coupons.find((c) => c.on && c.code === code);
  return hit ? Response.json({ ok: true, code, percent: hit.percent }) : Response.json({ ok: false }, { status: 404 });
}
