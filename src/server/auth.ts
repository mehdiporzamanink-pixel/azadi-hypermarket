import 'server-only';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE = 'azadi-admin';
const DAYS = 14;
const password = () => process.env.ADMIN_PASSWORD ?? '';
/** کلید امضا از خود رمز ساخته می‌شود؛ با عوض شدن رمز همه‌ی ورودهای قبلی باطل می‌شوند */
let keyFor = '';
let key: Buffer | null = null;
const secret = () => {
  if (!key || keyFor !== password()) { keyFor = password(); key = scryptSync(keyFor, 'azadimarket-session', 32); }
  return key;
};
const sign = (v: string) => createHmac('sha256', secret()).update(v).digest('base64url');
const same = (a: string, b: string) => {
  const x = createHmac('sha256', 'cmp').update(a).digest();
  const y = createHmac('sha256', 'cmp').update(b).digest();
  return timingSafeEqual(x, y);
};

/** بدون رمز (یا با رمز خیلی کوتاه) پنل کلاً بسته است */
export const adminReady = () => password().length >= 8;

export async function isAdmin() {
  if (!adminReady()) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? '').split('.');
  return !!sig && Number(exp) > Date.now() && same(sig, sign(exp));
}
export async function login(pass: string) {
  if (!adminReady() || !same(pass, password())) return false;
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true, sameSite: 'strict', secure: !!process.env.VERCEL, path: '/', maxAge: DAYS * 86400,
  });
  return true;
}
export async function logout() { (await cookies()).delete(COOKIE); }
