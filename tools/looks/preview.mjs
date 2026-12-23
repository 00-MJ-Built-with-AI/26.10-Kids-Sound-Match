// node tools/looks/preview.mjs <design> <folder of shots>: the small picture that stands for a design in Settings and on Home,
// cut from a real question without words, so it suits both languages (node tools/looks/shots.mjs <design> <folder> preview).
import path from 'node:path';
import { launch, ROOT, saveDataUrl, serve } from './chrome.mjs';
const [design, dir] = process.argv.slice(2), sv = await serve({ '/shots/': dir }), b = await launch(), p = await b.page(sv.origin + '/blank');
const W = 440, H = 550, out = path.join(ROOT, 'public/assets/looks', design, 'ui/preview.webp');
saveDataUrl(await p.run(`const i=new Image();i.src='/shots/preview.webp';await i.decode();const o=new OffscreenCanvas(${W},${H}),g=o.getContext('2d');g.imageSmoothingQuality='high';const w=i.naturalWidth,h=w*${H / W};g.drawImage(i,0,0,w,h,0,0,${W},${H});const bl=await o.convertToBlob({type:'image/webp',quality:.86});await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(bl)})`), out);
console.log('saved', out); await b.close(); sv.close();
