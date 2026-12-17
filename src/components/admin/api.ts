import type { AdminState } from '../../app/api/admin/[action]/route';
export type { AdminState };
export type Item = AdminState['items'][number];

const TEXT: Record<string, string> = {
  LOGIN: 'زمان ورودت تموم شده. صفحه رو تازه کن و دوباره وارد شو.',
  WRONG: 'رمز درست نیست.',
  TOO_MANY: 'چند بار پشت هم اشتباه زدی. ده دقیقه‌ی دیگه دوباره امتحان کن.',
  NO_PASSWORD: 'هنوز رمزی برای پنل تعیین نشده.',
  STORE_DOWN: 'انبار داده‌ی سایت الان جواب نمی‌ده، پس پنل باز نمی‌شه. فروشگاه برای مشتری‌ها بازه و سفارش می‌گیره.',
  NO_STORAGE: 'انبار داده‌ی سایت هنوز وصل نشده، پس چیزی ذخیره نمی‌شه.',
  BAD_TYPE: 'این نوع فایل رو نمی‌شناسیم. عکس باید JPG، PNG یا WebP باشه و ویدئو MP4.',
  TOO_BIG: 'این فایل خیلی بزرگه. زیر ۵۰ مگابایت باشه.',
  EMPTY: 'توی این فایل کالایی پیدا نشد.',
  NOTHING: 'نسخه‌ی قبلی‌ای برای برگشتن نیست.',
};
export class ApiError extends Error {}

export async function call<T = object>(action: string, body?: unknown, query = ''): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api/admin/${action}${query}`, body === undefined ? { cache: 'no-store' } : {
      method: 'POST',
      headers: { 'x-azadi': '1', ...(body instanceof Blob ? {} : { 'content-type': 'application/json' }) },
      body: body instanceof Blob ? body : JSON.stringify(body),
    });
  } catch { throw new ApiError('به سرور وصل نشدیم. اینترنتت رو چک کن و دوباره بزن.'); }
  const j = (await r.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!r.ok || !j?.ok) throw new ApiError(TEXT[j?.error ?? ''] ?? (r.status === 413 ? TEXT.TOO_BIG : 'ذخیره نشد. یه بار دیگه امتحان کن.'));
  return j as T;
}

/** عکس گوشی چند مگابایت است؛ قبل از فرستادن کوچک و WebP می‌شود. ‎square‎ برای کالا: وسط مربع سفید */
export async function shrink(file: Blob, max: number, square: boolean): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => { throw new ApiError('این عکس باز نشد. با فرمت JPG یا PNG امتحان کن.'); });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = document.createElement('canvas');
  const s = Math.max(w, h);
  c.width = square ? s : w;
  c.height = square ? s : h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, (c.width - w) / 2, (c.height - h) / 2, w, h);
  bmp.close();
  return new Promise((res) => c.toBlob((b) => res(b && b.type === 'image/webp' ? b : null!), 'image/webp', 0.84)).then((b) => (b as Blob | null) ?? new Promise<Blob>((res) => c.toBlob((x) => res(x!), 'image/jpeg', 0.86)));
}

export async function sendMedia(file: Blob, label: string, direct: boolean, onProgress?: (percent: number) => void): Promise<string> {
  if (file.size > 50e6) throw new ApiError(TEXT.TOO_BIG);
  if (!direct || file.type !== 'video/mp4') return (await call<{ url: string }>('media', file, `?label=${encodeURIComponent(label)}`)).url;
  const to = await call<{ put: string; url: string }>('sign', { label });
  await new Promise<void>((res, rej) => { // fetch درصد آپلود را نمی‌دهد
    const x = new XMLHttpRequest();
    x.open('PUT', to.put);
    x.setRequestHeader('content-type', file.type);
    x.setRequestHeader('cache-control', 'max-age=31536000');
    x.upload.onprogress = (e) => onProgress?.(Math.floor((e.loaded / e.total) * 100));
    x.onload = () => (x.status < 300 ? res() : rej(new ApiError('ویدئو فرستاده نشد. یه بار دیگه امتحان کن.')));
    x.onerror = () => rej(new ApiError('وسط فرستادن ویدئو اینترنت قطع شد. دوباره امتحان کن.'));
    x.send(file);
  });
  return to.url;
}

/** یک قاب از ویدئو برای تصویر روی جلد */
export async function videoPoster(file: File): Promise<Blob | null> {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  v.src = URL.createObjectURL(file);
  try {
    await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(); setTimeout(rej, 12_000); });
    v.currentTime = Math.min(1, (v.duration || 2) / 2);
    await new Promise<void>((res) => { v.onseeked = () => res(); setTimeout(res, 4000); });
    const c = document.createElement('canvas');
    const k = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight));
    c.width = v.videoWidth * k; c.height = v.videoHeight * k;
    c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, 'image/webp', 0.8));
  } catch { return null; } finally { URL.revokeObjectURL(v.src); }
}
