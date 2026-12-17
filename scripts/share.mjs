// کارت پیش‌نمایش لینک برای واتساپ و تلگرام، از روی تصویرهای ‎public/kinds‎ و ‎public/products‎.
//   npm run share
// اول ‎npm run render‎ اجرا شده باشد. Chrome نصب‌شده روی سیستم لازم است.
import { chromium } from 'playwright-core';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp'; // همراه Next نصب می‌شود

const pub = path.join(process.cwd(), 'public');
const b64 = async (f) => (await readFile(path.join(pub, f))).toString('base64');
const out = path.join(pub, 'og');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<!doctype html><html dir="rtl"><style>
@font-face{font-family:Lalezar;src:url(data:font/woff2;base64,${await b64('fonts/lalezar-fa.woff2')})}
@font-face{font-family:Vazirmatn;font-weight:100 900;src:url(data:font/woff2;base64,${await b64('fonts/vazirmatn.woff2')})}
body{margin:0;width:1200px;height:630px;background:#FF8F02;color:#000;display:grid;grid-template-columns:1fr 600px;align-items:center;overflow:hidden}
div{padding-inline-start:70px}b{display:block;font:400 92px/1.1 Lalezar}span{display:block;font:600 34px/1.6 Vazirmatn;margin-top:22px}
i{height:630px;background:#fff;display:grid;place-items:center}img{width:470px;height:490px;object-fit:contain}
</style><div><b>هایپرمارکت<br>آزادی</b><span>کرمان، زیر ۳۰ دقیقه دم در</span></div><i><img></i>`);
await page.evaluate(() => document.fonts.load('92px Lalezar', 'آ').then(() => document.fonts.load('600 34px Vazirmatn', 'آ')));
let n = 0;
for (const dir of ['kinds', 'products'])
  for (const f of (await readdir(path.join(pub, dir))).filter((x) => x.endsWith('.webp'))) {
    // حاشیه‌ی شفاف بریده می‌شود تا بسته وسط کادر بنشیند
    const src = `data:image/webp;base64,${(await sharp(path.join(pub, dir, f)).trim().webp().toBuffer()).toString('base64')}`;
    await page.evaluate(async (s) => { const i = document.querySelector('img'); i.src = s; await i.decode(); }, src);
    await page.screenshot({ path: path.join(out, f.replace('.webp', '.jpg')), type: 'jpeg', quality: 78 });
    n++;
  }
await browser.close();
console.log(`${n} cards`);
