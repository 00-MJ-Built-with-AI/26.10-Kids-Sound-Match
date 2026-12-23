// node tools/looks/offline.mjs <design>: after `npm run build:test`, opens the built app with this design chosen, waits until its pictures
// are stored, stops the server altogether, then reloads and plays: anything that needed the internet shows as broken.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { launch, ROOT } from './chrome.mjs';
const design = process.argv[2] ?? 'paper', dist = path.join(ROOT, 'dist'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff: 'font/woff', woff2: 'font/woff2', mp3: 'audio/mpeg', wav: 'audio/wav', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname)), file = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f; if (!file.startsWith(dist) || !fs.existsSync(file)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1)] ?? 'application/octet-stream' }); fs.createReadStream(file).pipe(r); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = `http://localhost:${server.address().port}/`;
const b = await launch(), p = await b.page('', { width: 412, height: 892, dpr: 1, mobile: true });
const settings = JSON.stringify({ look: design, language: 'both', uiLanguageOverride: 'en', choiceCount: 3 });
await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('ksm.pin.v1',JSON.stringify({v:1,salt:'x',hash:'x'}));localStorage.setItem('ksm.profiles.v1',JSON.stringify({profiles:[{id:'p1',animal:'🦊',color:'#e76f51',arGender:'f'}],activeId:'p1'}));localStorage.setItem('ksm.settings.v1',${JSON.stringify(settings)});localStorage.setItem('ksm.settings.v1.child.p1',${JSON.stringify(settings)});let full=null;Object.defineProperty(Document.prototype,'fullscreenElement',{configurable:true,get:()=>full});Element.prototype.requestFullscreen=function(){full=this;return Promise.resolve()};` });
await p.goto(url); await wait(2500);
const count = `await (async()=>{let n=0;for(const k of await caches.keys())n+=(await (await caches.open(k)).keys()).filter(r=>r.url.includes('/looks/${design === 'now' ? 'sticker' : design}/')).length;return n})()`;
const sounds = `await (async()=>{let n=0;for(const k of await caches.keys())n+=(await (await caches.open(k)).keys()).filter(r=>/\\/assets\\/(packs|feedback)\\/.*\\.(mp3|wav|m4a|ogg)/.test(r.url)).length;return n})()`;
const heard = ['packs', 'feedback'].flatMap((d) => fs.readdirSync(path.join(dist, 'assets', d), { recursive: true })).filter((f) => /\.(mp3|wav|m4a|ogg)$/.test(f)).length;
const want = fs.readdirSync(path.join(dist, 'assets/looks', design === 'now' ? 'sticker' : design), { recursive: true }).filter((f) => /\.\w+$/.test(f)).length; let have = 0;
for (let i = 0; i < 90 && have < want && !(design === 'now' && i > 25); i++) { have = await p.run(count); await wait(1000); if (i === 3) await p.goto(url); }
let kept = 0; for (let i = 0; i < 60 && kept < heard; i++) { kept = await p.run(sounds); await wait(1000); } // the sounds come after the pictures
console.log(`stored ${have} of ${want} pictures of the design, ${kept} of ${heard} sounds`); server.closeAllConnections(); server.close(); await wait(300);
const broken = `[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src.slice(-50)).slice(0,5).join()||'none broken'`;
const t0 = Date.now(); await p.goto(url).catch((e) => console.log('reload:', e.message));
for (let i = 0; i < 200 && !(await p.run(`Boolean(document.querySelector('[data-go=start],.start-btn,.home-start'))`)); i++) await wait(100);
console.log('Home after', ((Date.now() - t0) / 1000).toFixed(1), 's without a connection'); await wait(2500);
const missed = await p.run(`performance.getEntriesByType('resource').filter(r=>r.responseStatus===0||r.responseStatus>=400).map(r=>r.name.slice(r.name.indexOf('/',9)))`); if (missed.length) console.log('could not get', missed.length, missed.slice(0, 8));
if (process.argv[3]) await p.shot(path.join(process.argv[3], 'offline.webp'));
console.log('offline Home:', await p.run(`document.documentElement.dataset.design+' '+document.images.length+' pictures, '+(${broken})`));
await p.run(`document.querySelector('[data-go=start],.start-btn,.home-start')?.click()`); for (let i = 0; i < 100 && !(await p.run(`document.querySelectorAll('.option').length`)); i++) { await p.run(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Yes, start'))?.click()`); await wait(100); }
console.log('offline game:', await p.run(`document.querySelectorAll('.option').length+' choices, '+(${broken})+' '+document.body.innerText.slice(0,80)`));
await b.close(); process.exit(0);
