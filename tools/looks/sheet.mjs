// node tools/looks/sheet.mjs <module.js> <fn> (or - pic for finished pictures) <out.webp> <cell> <columns> <url…>: a contact sheet, to look at many pictures at once.
import { launch, saveDataUrl, serve } from './chrome.mjs';
const [mod, fn, out, cell, cols, ...urls] = process.argv.slice(2); const sv = await serve(), b = await launch(); setTimeout(() => { console.error('too slow'); process.exit(1); }, 110000).unref();
const p = await b.page(sv.origin + '/tools/looks/render-page.html'); const t0 = Date.now();
try {
  saveDataUrl(await p.run(`const m=${mod === '-' ? `{pic:async u=>{const i=new Image();i.src=u;await i.decode();const c=new OffscreenCanvas(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);return c}}` : `await import('./${mod}')`};await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));const urls=${JSON.stringify(urls)},S=${cell},C=${cols};const o=new OffscreenCanvas(S*C,Math.ceil(urls.length/C)*S),g=o.getContext('2d');g.fillStyle='#BFE0EF';g.fillRect(0,0,o.width,o.height);
  for(const [i,u] of urls.entries()){ try{ const r=await m[${JSON.stringify(fn)}](u); const c=r.shots?r.shots[0]:r; const k=Math.min((S-8)/c.width,(S-8)/c.height); g.imageSmoothingQuality='high'; g.drawImage(c,(i%C)*S+(S-c.width*k)/2,Math.floor(i/C)*S+(S-c.height*k)/2,c.width*k,c.height*k);}catch(e){console.log(u,String(e.stack).slice(0,300));} }
  const bl=await o.convertToBlob({type:'image/webp',quality:.9});await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})`), out);
  console.log(urls.length, 'pictures', ((Date.now() - t0) / 1000).toFixed(1) + 's');
} finally { await b.close(); sv.close(); }
