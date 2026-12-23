// node tools/looks/words.mjs <design> [only]: makes a design's picture of every word (and tile, avatar, sticker…).
// Soft shadows are kept in 26 steps, which the eye can't tell from 255 and which take half the room. `only` is a part of a path. Four browsers share the list.
import fs from 'node:fs';
import path from 'node:path';
import { launch, ROOT, serve } from './chrome.mjs';
import { flipBook, plain } from './webp.mjs';
import { wordFiles } from './files.mjs';
const [design, only = ''] = process.argv.slice(2), jobs = wordFiles(design).filter((j) => j.from.includes(only) || j.to.includes(only)), sv = await serve(), t0 = Date.now(), total = jobs.length; let bytes = 0, bad = 0;
await Promise.all(Array.from({ length: Math.min(4, total) }, async () => {
  const b = await launch(), p = await b.page(sv.origin + '/tools/looks/render-page.html'); await p.run(`window.R=await import('./${design}-words.js');await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));0`);
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    try {
      const r = await p.run(`const o=await R.word(${JSON.stringify(j.from)});const s=[];for(const c of o.shots){const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;for(let i=3;i<d.length;i+=4)if(d[i]<255)d[i]=d[i]<7?0:Math.min(255,Math.round(d[i]/10)*10);g.putImageData(im,0,0);const bl=await c.convertToBlob({type:'image/webp',quality:o.quality??.8});s.push(await new Promise(k=>{const f=new FileReader();f.onload=()=>k(f.result.split(',')[1]);f.readAsDataURL(bl)}))}({s,sec:o.sec,w:o.shots[0].width,h:o.shots[0].height})`);
      const stills = r.s.map((x) => plain(Buffer.from(x, 'base64'))), out = path.join(ROOT, 'public/assets/looks', design, j.to); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, stills[0]); bytes += stills[0].length;
      if (stills.length > 1 && r.sec) { const m = flipBook(stills, Math.round((r.sec * 1000) / stills.length), r.w, r.h); fs.writeFileSync(out.replace(/\.webp$/, '.move.webp'), m); bytes += m.length; }
    } catch (e) { bad++; console.error(j.from, String(e.message).slice(0, 200)); }
  }
  await b.close();
}));
sv.close(); console.log(`${total - bad} of ${total} pictures, ${(bytes / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
