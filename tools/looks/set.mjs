// node tools/looks/set.mjs <design> [only…]: makes a design's own things (cards, scenery, Bunny, icons).
import fs from 'node:fs';
import path from 'node:path';
import { launch, ROOT, serve } from './chrome.mjs';
const [design, ...only] = process.argv.slice(2), sv = await serve(), t0 = Date.now();
const open = async () => { const b = await launch(), p = await b.page(sv.origin + '/tools/looks/render-page.html'); await p.run(`window.R=await import('./${design}-set.js');await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));0`); return { b, p }; };
const first = await open(), jobs = (await first.p.run('Object.keys(R.art)')).filter((n) => !only.length || only.some((o) => n.includes(o))), total = jobs.length; let bytes = 0, bad = 0;
const work = async ({ b, p }) => { for (let n = jobs.shift(); n; n = jobs.shift()) { try { const r = await p.run(`const o=await R.art[${JSON.stringify(n)}]();const bl=await o.shots[0].convertToBlob({type:'image/webp',quality:o.quality??.8});await new Promise(k=>{const f=new FileReader();f.onload=()=>k(f.result.split(',')[1]);f.readAsDataURL(bl)})`); const out = path.join(ROOT, 'public/assets/looks', design, n + '.webp'), d = Buffer.from(r, 'base64'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, d); bytes += d.length; } catch (e) { bad++; console.error(n, String(e.message).slice(0, 300)); } } await b.close(); };
await Promise.all([work(first), ...Array.from({ length: Math.min(3, Math.floor(total / 6)) }, async () => work(await open()))]);
sv.close(); console.log(`${total - bad} of ${total}, ${(bytes / 1e6).toFixed(2)} MB, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
