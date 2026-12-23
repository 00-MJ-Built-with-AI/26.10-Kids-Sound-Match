// node tools/looks/lay.mjs <out.webp> <background> <row height> <width> <file…>: lays pictures out in rows on one colour, to look at them.
import path from 'node:path';
import { launch, ROOT, saveDataUrl, serve } from './chrome.mjs';
const [out, bg, H, W, ...files] = process.argv.slice(2), sv = await serve(), b = await launch(), p = await b.page(sv.origin + '/blank');
const urls = files.map((f) => '/' + path.relative(ROOT, path.resolve(f)).replace(/\\/g, '/'));
saveDataUrl(await p.run(`const H=${H},W=${W},im=await Promise.all(${JSON.stringify(urls)}.map(async u=>{const i=new Image();i.src=u;await i.decode();return i}));let x=0,y=0;const at=im.map(i=>{const w=i.naturalWidth*H/i.naturalHeight;if(x+w>W&&x){x=0;y+=H+8}const r=[x,y,w];x+=w+8;return r});const o=new OffscreenCanvas(W,y+H),g=o.getContext('2d');g.fillStyle=${JSON.stringify(bg)};g.fillRect(0,0,W,y+H);im.forEach((i,k)=>g.drawImage(i,at[k][0],at[k][1],at[k][2],H));const bl=await o.convertToBlob({type:'image/webp',quality:.88});await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})`), out); await b.close(); sv.close();
