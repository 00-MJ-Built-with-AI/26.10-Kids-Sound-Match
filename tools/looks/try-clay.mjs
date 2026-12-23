// node tools/looks/try-clay.mjs <out.webp> <picture under public/assets, with .svg>...: a sheet of clay models to look at.
import { launch, saveDataUrl, serve } from './chrome.mjs';
const [out, ...list] = process.argv.slice(2), sv = await serve(), b = await launch(), p = await b.page(sv.origin + '/tools/looks/render-page.html', { width: 800, height: 600 });
try {
  await p.run(`window.R=await import('./clay-relief.js');window.C=[];await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));0`);
  for (const f of list) { const t = Date.now(); await p.run(`{const m=await R.model(${JSON.stringify(f.startsWith('/') ? f : '/public/assets/packs/' + f + '.svg')},{spp:${process.env.SPP ?? 128}${/counting/.test(f) ? ",board:'#FFF6EA'" : ''}});C.push(m.shots[0])}0`); console.log(f, Date.now() - t, 'ms'); }
  saveDataUrl(await p.run(`{const n=Math.min(6,C.length),S=380,c=document.createElement('canvas');c.width=n*S;c.height=Math.ceil(C.length/n)*S;const g=c.getContext('2d');['#FF7A66','#7AD3B4','#FFD65C','#8C9CFF','#F2C9A1'].forEach((k,i,a)=>{});C.forEach((q,i)=>{const x=i%n*S,y=Math.floor(i/n)*S;g.fillStyle=['#7AD3B4','#FFD65C','#8C9CFF','#F2C9A1','#FF7A66'][i%5];g.fillRect(x,y,S,S);const k=Math.min((S-20)/q.width,(S-20)/q.height);g.drawImage(q,x+(S-q.width*k)/2,y+S-10-q.height*k,q.width*k,q.height*k)});window.O=c.toDataURL('image/webp',.92)}O`), out);
} finally { await b.close(); sv.close(); }
