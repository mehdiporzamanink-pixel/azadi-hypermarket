# هایپرمارکت آزادی

فروشگاه آنلاین هایپرمارکت آزادی کرمان، با پنل مدیریت. ساخته‌شده با Next.js.

## اجرا

```bash
npm install
npm run dev
```

برای باز شدن پنل (`/admin`) فایل `.env.local` بسازید:

```
ADMIN_PASSWORD=یک رمز با دست‌کم ۸ نویسه
```

روی ورسل، متغیر `ADMIN_PASSWORD` و یک Blob Store (متغیر `BLOB_READ_WRITE_TOKEN`) لازم است. بدون Blob، تغییرهای پنل ذخیره نمی‌شوند.

توسعه و طراحی: [آکادمی EPo](https://epo-platform.vercel.app)
