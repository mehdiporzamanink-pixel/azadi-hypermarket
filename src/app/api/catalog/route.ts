import { toWire } from '../../../lib/product';
import { getProducts } from '../../../server/data';

// یک فایل ثابت که با هر ذخیره در پنل دوباره ساخته می‌شود
export const dynamic = 'force-static';
export const revalidate = 21600;
export async function GET() {
  return Response.json((await getProducts()).map(toWire), { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } });
}
