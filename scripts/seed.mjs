// ساخت داده‌ی اولیه‌ی کاتالوگ از یک فایل اکسل:  node scripts/seed.mjs "فایل.xls"
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';

const XLSX = createRequire(import.meta.url)('xlsx');
const file = process.argv[2];
const tmp = path.resolve('node_modules/.cache/seed.mjs');
await mkdir(path.dirname(tmp), { recursive: true });
await build({ entryPoints: ['src/lib/sheet.ts'], bundle: true, format: 'esm', outfile: tmp });
const { findColumns, parseRows, guessRial, toToman } = await import('file:///' + tmp.replace(/\\/g, '/'));
const wb = XLSX.read(await readFile(file));
const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: null });
const { header, cols } = findColumns(rows);
const p = parseRows(rows, header, cols);
const rial = guessRial(p.rows, new Map());
const out = { at: new Date().toISOString(), file: path.basename(file), total: p.total, rows: toToman(p.rows, rial) };
await mkdir('src/data/seed', { recursive: true });
await writeFile('src/data/seed/catalog.json', JSON.stringify(out));
await rm(tmp, { force: true });
console.log({ cols, rial, total: p.total, kept: p.rows.length, empty: p.empty, bad: p.bad, dup: p.dup });
