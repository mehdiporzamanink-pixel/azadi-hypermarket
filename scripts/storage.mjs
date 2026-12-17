// ساختن سطل‌های انبار داده در Supabase. یک بار برای هر پروژه‌ی تازه:
//   SUPABASE_URL=... SUPABASE_KEY=... npm run storage
const { SUPABASE_URL, SUPABASE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_KEY) { console.error('SUPABASE_URL و SUPABASE_KEY لازم است'); process.exit(1); }
const api = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/bucket`;
const headers = { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, 'content-type': 'application/json' };
const have = await (await fetch(api, { headers })).json();
if (!Array.isArray(have)) { console.error(have); process.exit(1); }
for (const b of [
  { id: 'azadi-data', public: false, file_size_limit: 10e6, allowed_mime_types: ['application/json'] },
  { id: 'azadi-media', public: true, file_size_limit: 50e6, allowed_mime_types: ['image/webp', 'image/jpeg', 'image/png', 'video/mp4'] },
]) {
  if (have.some((x) => x.id === b.id)) { console.log(b.id, 'از قبل هست'); continue; }
  const r = await fetch(api, { method: 'POST', headers, body: JSON.stringify({ ...b, name: b.id }) });
  console.log(b.id, r.ok ? 'ساخته شد' : await r.text());
  if (!r.ok) process.exitCode = 1;
}
