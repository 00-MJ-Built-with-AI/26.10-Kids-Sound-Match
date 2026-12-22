// node tools/looks/board.mjs <folder of shots> <height> <name…>: puts screenshots side by side in <folder>/board.webp, to judge them together.
import path from 'node:path';
import { launch, saveDataUrl, serve } from './chrome.mjs';
const [dir, H, ...names] = process.argv.slice(2), sv = await serve({ '/shots/': dir }), b = await launch(), p = await b.page(sv.origin + '/blank');
saveDataUrl(await p.run(`const L=[];for(const n of ${JSON.stringify(names)}){const i=new Image();i.src='/shots/'+n+'.webp';await i.decode().then(()=>L.push(i),()=>0)}const H=${H},w=L.map(i=>i.naturalWidth*H/i.naturalHeight),o=new OffscreenCanvas(w.reduce((a,x)=>a+x+10,0),H),g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,H);g.imageSmoothingQuality='high';let x=0;L.forEach((i,k)=>{g.drawImage(i,x,0,w[k],H);x+=w[k]+10});const bl=await o.convertToBlob({type:'image/webp',quality:.9});await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})`), path.join(dir, 'board.webp'));
await b.close(); sv.close();
