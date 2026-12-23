// node tools/looks/word-sheet.mjs <design> <out folder> [pack…]: every picture of each pack on one sheet a pack. NEW=1: only the new drawings.
import fs from 'node:fs';
import { launch, saveDataUrl, serve } from './chrome.mjs';
import { wordFiles } from './files.mjs';
const [design, out, ...only] = process.argv.slice(2), sv = await serve(), packs = new Map();
const fresh = new Set(JSON.parse(fs.readFileSync(import.meta.dirname + '/drawings/list.json')));
for (const j of wordFiles(design)) { const id = j.to.replace(/^words\/|\.webp$/g, ''); if (process.env.NEW && !fresh.has(id)) continue; const k = j.to.startsWith('words/') ? j.to.split('/')[1] : j.to.split('/')[0]; if (only.length && !only.includes(k)) continue; (packs.get(k) ?? packs.set(k, []).get(k)).push(j); }
const todo = [...packs];
await Promise.all([0, 1, 2].map(async () => {
  const b = await launch(), p = await b.page(sv.origin + '/tools/looks/render-page.html', { width: 800, height: 600 }); await p.run(`window.R=await import('./${design}-words.js');await Promise.all([...document.fonts].map(f=>f.load().catch(()=>0)));0`);
  for (let t = todo.shift(); t; t = todo.shift()) { const [k, list] = t; await p.run('window.C=[];0'); for (const j of list) { try { await p.run(`{const m=await R.word(${JSON.stringify(j.from)},{size:300,spp:${process.env.SPP ?? 24}});C.push([${JSON.stringify(j.to.split('/').pop().slice(0, -5))},m.shots[0]])}0`); } catch (e) { console.log(j.from, String(e.message).slice(0, 160)); } }
    saveDataUrl(await p.run(`{const n=9,S=210,c=document.createElement('canvas');c.width=n*S;c.height=Math.ceil(C.length/n)*S;const g=c.getContext('2d');C.forEach(([t,q],i)=>{const x=i%n*S,y=Math.floor(i/n)*S;g.fillStyle=['#7AD3B4','#FFD65C','#8C9CFF','#F2C9A1','#FF7A66'][i%5];g.fillRect(x,y,S,S);const k=Math.min((S-14)/q.width,(S-26)/q.height);g.drawImage(q,x+(S-q.width*k)/2,y+S-20-q.height*k,q.width*k,q.height*k);g.fillStyle='#2A2350';g.font='13px sans-serif';g.fillText(t,x+6,y+S-6)});window.O=c.toDataURL('image/webp',.9)}O`), `${out}/${k}.webp`); console.log(k, list.length); }
  await b.close();
})); sv.close();
