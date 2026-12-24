// node tools/looks/shots.mjs <design> <out folder> [name…]: opens the running dev server as a parent with one child would, and
// takes a picture of each screen. Names pick shots (home, game3…); size and language come from the list below, or from SIZE=side|pc|small|tab and UILANG=ar.
import path from 'node:path';
process.env.QUIET = '1';
import { launch } from './chrome.mjs';
const [design, out, ...only] = process.argv.slice(2), BASE = process.env.BASE ?? 'http://localhost:5173';
const PHONE = [412, 892], SMALL = [360, 740], SIDE = [892, 412], PC = [1280, 800], TAB = [800, 1180];
/** what: a list of taps (css selectors), 'text:…' for a button by its words, or a number of ms to wait. */
if (!out || !path.isAbsolute(out)) throw new Error('Give a full folder path for the pictures.');
await fetch(BASE).catch(() => { throw new Error(`Nothing answers at ${BASE}: start the dev server first.`); });
const S = {
  home: { size: PHONE }, homeAr: { size: SMALL, lang: 'ar' }, homeSide: { size: SIDE }, homePc: { size: PC }, homeTab: { size: TAB, lang: 'ar' }, homeAll: { size: PHONE, full: true },
  homeNight: { size: PHONE, hour: 21 }, homeRamadan: { size: PHONE, date: '2027-02-20', lang: 'ar' }, homeEid: { size: PHONE, date: '2027-03-10' },
  learn: { size: PHONE, do: ['[data-go=learn]', 500] }, her: { size: PHONE, do: ['[data-go=her]', 500], lang: 'ar' }, parents: { size: PHONE, do: ['[data-go=parents]', 500] },
  game2: { size: PHONE, set: { choiceCount: 2 }, play: 'start' }, game3: { size: PHONE, set: { choiceCount: 3 }, play: 'start' }, game4: { size: PHONE, set: { choiceCount: 4 }, play: 'start' }, game6: { size: PHONE, set: { choiceCount: 6 }, play: 'start' }, game10: { size: PHONE, set: { choiceCount: 10 }, play: 'start' },
  preview: { size: [400, 500], set: { choiceCount: 2, cardNames: false }, play: 'start' },
  game3Side: { size: SIDE, set: { choiceCount: 3 }, play: 'start' }, game4Pc: { size: PC, set: { choiceCount: 4 }, play: 'start' }, game3Plain: { size: PHONE, set: { choiceCount: 3, cardNames: false }, play: 'start' }, game3Calm: { size: PHONE, set: { choiceCount: 3, eveningCalm: 19 }, hour: 21, play: 'start' }, menuCalm: { size: PHONE, set: { eveningCalm: 19 }, hour: 21, do: ['[data-go=menu]', 900] }, game6Small: { size: SMALL, lang: 'ar', set: { choiceCount: 6 }, play: 'start' }, game10Side: { size: SIDE, set: { choiceCount: 10 }, play: 'start' }, game2Pc: { size: PC, set: { choiceCount: 2 }, play: 'start' }, learnPc: { size: PC, do: ['[data-go=learn]', 500] }, settingsPc: { size: PC, do: ['[data-go=parents]', 400, 'link:4', 900] },
  rightNow: { size: PHONE, set: { choiceCount: 3 }, play: 'start', do: ['right', 1] },
  right: { size: PHONE, set: { choiceCount: 3 }, play: 'start', do: ['right', 380] }, wrong: { size: PHONE, set: { choiceCount: 3 }, play: 'start', do: ['wrong', 600] },
  party: { size: PHONE, set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 350] }, end: { size: PHONE, set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 9000] }, partyPc: { size: PC, set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 1500] },
  album: { size: PHONE, set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 7000, '.end-album', 900] }, picker: { size: PHONE, set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 7000, '.end-pick', 900] }, endLook: { size: SMALL, lang: 'ar', set: { questionsPerSession: 5, choiceCount: 2, repeatIntervalSec: 1 }, play: 'start', do: ['finish', 7000, '.end-look', 900] },
  gate: { size: PHONE, set: { playMinutes: 5 }, tired: true, play: 'start', do: [4500, 'hold:.gate', 700] }, first: { size: PHONE, pin: false, ready: '.first-run' }, first2: { size: PHONE, pin: false, ready: '.first-run', do: ['.first-run .btn.primary', 500] }, first3: { size: SMALL, pin: false, lang: 'ar', ready: '.first-run', do: ['.first-run .btn.primary', 300, '.first-run .btn.primary', 500] }, first4: { size: SMALL, pin: false, ready: '.first-run', do: ['.first-run .btn.primary', 300, '.first-run .btn.primary', 300, '.first-run .btn.primary', 500] }, firstPc: { size: PC, pin: false, ready: '.first-run' }, rest: { size: PHONE, set: { playMinutes: 5 }, tired: true, play: 'start', do: [4500] },
  settingsLook: { size: PHONE, do: ['[data-go=parents]', 400, 'link:4', 900], full: true }, homeOpen: { size: PHONE, do: ['[data-go=parents]', 500], lang: 'ar' },
  menu: { size: PHONE, do: ['[data-go=menu]', 900] }, settings: { size: PHONE, do: ['[data-go=parents]', 400, 'link:4', 900] }, report: { size: PHONE, do: ['[data-go=parents]', 400, 'link:0', 900] }, words: { size: PHONE, do: ['[data-go=parents]', 400, 'link:1', 900] },
};
const PLACE = { learn: ['lesson', 'variety', 'newone', 'verbs', 'showme', 'instructions', 'places', 'feelings'], songs: ['rhymes', 'sing', 'music', 'garden', 'story', 'mystory', 'book', 'daybook'], bed: ['bedtime', 'sleep', 'routine', 'potty'], together: ['talk', 'phrases', 'manners', 'sounds', 'bring', 'camera', 'point', 'actions', 'hunt', 'feel', 'turns'], her: ['peekaboo', 'paint', 'hide', 'cups', 'bubbles', 'care', 'explore', 'puzzle', 'shapes', 'big', 'opposites', 'count', 'missing', 'tidy', 'scene', 'memory', 'odd'] };
for (const [p, ids] of Object.entries(PLACE)) for (const id of ids) S[`g-${id}`] = { size: PHONE, do: [`[data-go=${p}]`, 350, `.tile-${id}`, 1500] };
for (let i = 0; i < 14; i++) for (const [k, lang] of [['p', 'en'], ['q', 'ar']]) S[`${k}-${i}`] = { size: PHONE, do: ['[data-go=parents]', 400, `link:${i}`, 900], full: true, lang };
const names = only.length ? Object.keys(S).filter((n) => only.some((o) => (o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o))) : Object.keys(S).filter((n) => !/^[gpq]-/.test(n));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function one(b, name) {
  const s = { ...S[name], ...(process.env.SIZE ? { size: { phone: PHONE, small: SMALL, side: SIDE, pc: PC, tab: TAB }[process.env.SIZE] } : {}), ...(process.env.UILANG ? { lang: process.env.UILANG } : {}) }, p = await b.page('', { width: s.size[0], height: s.size[1], dpr: s.size[0] > 1000 ? 1 : 1.5, mobile: s.size[0] < 1000 });
  const now = s.date ? `${s.date}T10:00:00` : s.hour !== undefined ? `2026-12-23T${s.hour}:00:00` : '2026-12-23T10:00:00';
  const settings = { look: 'now', language: 'both', uiLanguageOverride: s.lang ?? 'en', cardNames: true, choiceCount: 3, adaptive: false, ...s.set };
  await p.send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const O=Date,t0=new O(${JSON.stringify(now)}).getTime()-O.now();window.Date=class extends O{constructor(...a){a.length?super(...a):super(O.now()+t0)}static now(){return O.now()+t0}};
    if(!sessionStorage.getItem('seeded')){localStorage.clear();sessionStorage.setItem('seeded','1');${s.pin === false ? '' : "localStorage.setItem('ksm.pin.v1',JSON.stringify({v:1,salt:'x',hash:'x'}));"}localStorage.setItem('ksm.profiles.v1',JSON.stringify({profiles:[{id:'p1',animal:'🦊',color:'#e76f51',arGender:'f'}],activeId:'p1'}));localStorage.setItem('ksm.settings.v1',${JSON.stringify(JSON.stringify(settings))});localStorage.setItem('ksm.settings.v1.child.p1',${JSON.stringify(JSON.stringify(settings))});}
    ${s.tired ? 'const T=window.setTimeout;window.setTimeout=(f,ms,...a)=>T(f,ms>200000&&ms<400000?2500:ms===30000?200:ms,...a);' : ''}let full=null;Object.defineProperty(Document.prototype,'fullscreenElement',{configurable:true,get:()=>full});Element.prototype.requestFullscreen=function(){full=this;return Promise.resolve()};Document.prototype.exitFullscreen=()=>{full=null;return Promise.resolve()};})()` });
  await p.goto(`${BASE}/?design=${design}`);
  if (s.calm) await p.run(`document.documentElement.setAttribute('data-calm','')`);
  const until = async (sel, ms = 8000) => { for (let t = 0; t < ms; t += 100) { if (await p.run(`Boolean(document.querySelector(${JSON.stringify(sel)}))`)) return true; await wait(100); } console.log(name, 'not there:', sel); return false; };
  await until(s.ready ?? '[data-go=start],.start-btn,.home-start', 12000); await wait(500);
  const tap = (sel) => p.run(`(()=>{let e=${sel.startsWith('link:') ? `document.querySelectorAll('.link-row')[${sel.slice(5)}]` : `document.querySelector(${JSON.stringify(sel)})`};if(!e)return 'missing';const r=e.getBoundingClientRect(),o={bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerId:1};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click()})()`).then((r) => r && console.log(name, sel, r));
  /** Past the sound check and the full-screen notice, as a parent would. */
  const into = async (ms = 4000) => { for (let t = 0; t < ms; t += 150) { if (await p.run(`Boolean(document.querySelector('.kid'))`)) return; if (await p.run(`Boolean(document.querySelector('.sound-check-art'))`)) await tap('.btn.primary'); await wait(150); } };
  if (s.play === 'start') { await tap('[data-go=start],.start-btn'); await into(); await until('.option'); await wait(900); }
  for (const d of s.do ?? []) {  if (typeof d === 'number') { await wait(Math.min(d, 400)); await into(300); await wait(d); } else if (d === 'finish') { // plays the whole game, right answers and wrong ones, to its party
    for (let i = 0; i < 260 && !(await p.run(`Boolean(document.querySelector('.paper-party,.clay-party,.toon-party,.party,.scene,.end-screen'))`)); i++) { const keys = await p.run(`document.querySelector('.option.celebrate')?[]:[...document.querySelectorAll('.option[data-key]:not(.faded)')].map(e=>e.dataset.key)`); if (keys.length) await tap(`.option[data-key="${keys[i % keys.length]}"]`); await wait(200); }
  } else if (d.startsWith?.('hold:')) { await p.run(`(()=>{const e=document.querySelector(${JSON.stringify(d.slice(5))});const r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+20,clientY:r.y+20,pointerId:1}))})()`); await wait(3600); }
  else if (d === 'right' || d === 'wrong') { // try the pictures until one is what we want
    const want = d === 'right' ? '.option.celebrate' : '.option.faded';
    for (let i = 0; i < 40 && !(await p.run(`Boolean(document.querySelector('${want}'))`)); i++) {
      const keys = await p.run(`[...document.querySelectorAll('.option[data-key]:not(.faded)')].map(e=>e.dataset.key)`);
      if (d === 'wrong' && (await p.run(`Boolean(document.querySelector('.option.celebrate'))`))) { await wait(400); continue; }
      await tap(`.option[data-key="${keys[i % keys.length]}"]`); await wait(220); } } else await tap(d); }
  await p.run(`document.querySelectorAll('img[loading=lazy]').forEach(i=>{i.loading='eager'})`); await wait(120);
  // A lazy picture that has only just been asked for already calls itself complete: wait until each one really has a size.
  await p.run(`Promise.race([Promise.all([...document.images].map(i=>i.naturalWidth||i.decode().catch(()=>0))),new Promise(r=>setTimeout(r,9000))]).then(()=>0)`); await wait(250);
  const info = await p.run(`(()=>{const o=[...document.querySelectorAll('.option')].map(e=>e.getBoundingClientRect()),broken=[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src.slice(-60)),wide=document.documentElement.scrollWidth-innerWidth;return {cover:o.length?Math.round(o.reduce((s,r)=>s+r.width*r.height,0)/innerWidth/innerHeight*100)+'%':undefined,tall:(document.documentElement.scrollHeight/innerHeight).toFixed(2),broken,wide}})()`);
  console.log(name.padEnd(12), [info.cover && `pictures ${info.cover}`, `${info.tall} screens`, info.wide > 0 && `TOO WIDE by ${info.wide}`, info.broken.length && `BROKEN ${info.broken.slice(0, 4)}`].filter(Boolean).join(', '));
  if (process.env.PROBE) console.log(name, JSON.stringify(await p.run(process.env.PROBE), null, 1));
  const h = s.full ? await p.run('document.documentElement.scrollHeight') : 0; if (h) { await p.size(s.size[0], h); await wait(300); }
  await p.shot(path.join(out, `${name}.webp`)); await p.close();
}
const todo = [...names], t0 = Date.now(), workers = Array.from({ length: Math.min(4, todo.length) }, async () => { const b = await launch(); for (let n = todo.shift(); n; n = todo.shift()) { let late; await Promise.race([one(b, n).catch((e) => console.log(n, 'failed', String(e.message).slice(0, 160))), new Promise((r) => (late = setTimeout(() => r(console.log(n, 'gave up')), 70000)))]); clearTimeout(late); } await b.close(); });
await Promise.all(workers); console.log(`${names.length} shots, ${((Date.now() - t0) / 1000).toFixed(0)}s`); process.exit(0);
