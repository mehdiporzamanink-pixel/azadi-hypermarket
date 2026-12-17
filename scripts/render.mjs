// رندر تصویر کالاها و پوسترها از روی مدل‌های سه‌بعدی.
//   npm run render            همه‌ی کالاها
//   npm run render -- <id>    فقط یک کالا
//   npm run render -- kinds    شکل نمادین قفسه‌ها، برای کالای بدون عکس
//   npm run render -- art     پوستر ماکت، تصویر اشتراک‌گذاری و آیکون
// Chrome نصب‌شده روی سیستم لازم است.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const only = process.argv[2];
const { outputFiles } = await build({
  entryPoints: [path.join(root, 'scripts/render-entry.ts')],
  bundle: true, write: false, format: 'iife', target: 'es2022',
});
const html = `<!doctype html><html dir="rtl"><style>
@font-face{font-family:Lalezar;src:url(/fonts/lalezar-zwnj.woff2)}
@font-face{font-family:Vazirmatn;font-weight:100 900;src:url(/fonts/vazirmatn.woff2)}
</style><body><script src="/entry.js"></script></body></html>`;
const server = createServer(async (req, res) => {
  if (req.url === '/') return res.setHeader('content-type', 'text/html; charset=utf-8').end(html);
  if (req.url === '/entry.js') return res.setHeader('content-type', 'text/javascript; charset=utf-8').end(outputFiles[0].text);
  try { res.end(await readFile(path.join(root, 'public', path.normalize(req.url)))); } catch { res.statusCode = 404; res.end(); }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto(`http://localhost:${port}/`);
await mkdir(path.join(root, 'public/products'), { recursive: true });
const kinds = only === 'kinds';
const dir = kinds ? 'kinds' : 'products';
await mkdir(path.join(root, 'public', dir), { recursive: true });
let ids = await page.evaluate(() => window.productIds());
if (kinds) ids = await page.evaluate(() => window.kindIds());
let bytes = 0;
if (only === 'art') await art();
else {
for (const id of ids.filter((i) => !only || kinds || i === only)) {
  const url = await page.evaluate((i) => window.renderProduct(i), id);
  const buf = Buffer.from(url.split(',')[1], 'base64');
  bytes += buf.length;
  await writeFile(path.join(root, `public/${dir}/${id}.webp`), buf);
}
console.log(`rendered ${only && !kinds ? 1 : ids.length} packs, ${(bytes / 1024).toFixed(0)} KB`);
}
await browser.close();
server.close();

async function webp(png, file) {
  const url = await page.evaluate(async (b64) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    c.getContext('2d').drawImage(i, 0, 0);
    return c.toDataURL('image/webp', 0.82);
  }, png.toString('base64'));
  await writeFile(path.join(root, 'public', file), Buffer.from(url.split(',')[1], 'base64'));
}
async function art() {
  for (const [file, width, height] of [['store-wide.webp', 1440, 728], ['store-tall.webp', 780, 655]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(([w, h]) => window.renderStore(w, h), [width, height]);
    await webp(await page.screenshot({ omitBackground: true }), file);
  }
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.evaluate(() => window.renderStore(1200, 630));
  await page.evaluate(() => {
    document.body.style.cssText = 'margin:0;background:#FF8F02';
    const d = document.createElement('div');
    d.id = 'og';
    d.style.cssText = 'position:absolute;right:52px;top:150px;width:400px;font:76px/1.08 Lalezar;color:#000';
    d.innerHTML = 'وقتت رو صرف کارهای مهم‌ترت کن<p style="font:600 25px/1.7 Vazirmatn;margin:22px 0 0">هایپرمارکت آزادی، کرمان</p>';
    document.body.append(d);
  });
  await page.screenshot({ path: path.join(root, 'public/og.jpg'), type: 'jpeg', quality: 86 });
  await page.setViewportSize({ width: 512, height: 512 });
  await page.evaluate(() => {
    document.body.style.background = '#fff';
    document.body.innerHTML = '';
    document.body.append(window.iconCanvas(512));
  });
  await page.screenshot({ path: path.join(root, 'public/icon.png') });
  console.log('rendered posters, og image and icon');
}
