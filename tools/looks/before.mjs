// node tools/looks/before.mjs <out folder>: pictures of the app as it is now (dev server on 5173), in a throwaway Chrome.
// The saved values below exist only in that throwaway browser; the lock record matches no code.
import { launch } from './chrome.mjs';
const out = process.argv[2], b = await launch(), p = await b.page('http://localhost:5173/', { width: 412, height: 892, dpr: 2, mobile: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const buttons = () => p.run(`[...document.querySelectorAll('button')].filter(b=>b.offsetParent).slice(0,14).map(b=>b.className+' | '+(b.ariaLabel||b.innerText)).join('\\n')`);
const click = async (js) => { const r = await p.run(`(()=>{const e=${js}; if(!e) return null; e.scrollIntoView({block:'nearest'}); const q=e.getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2]})()`); if (!r) return false; const [x, y] = r; for (const t of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', clickCount: 1 }); return true; };
await wait(1500);
await p.run(`localStorage.setItem('ksm.pin.v1',JSON.stringify({v:1,salt:'throwaway',hash:'none'})); localStorage.setItem('ksm.settings.v1',JSON.stringify({uiLanguageOverride:'en',language:'en',packId:'animals',choiceCount:3,enabledItems:{animals:['elephant','rooster','camel']},toddlerMode:true})); 1`);
await p.goto('http://localhost:5173/'); await wait(2500);
await p.shot(`${out}/now-home.webp`); console.log('home height', await p.run('document.documentElement.scrollHeight'));
console.log('start', await click(`document.querySelector('.start-btn')`)); await wait(2500);
console.log(await buttons(), '\n--', (await p.run('document.body.innerText')).slice(0, 300)); await p.shot(`${out}/now-a.webp`);
for (let i = 0; i < 3 && !(await p.run(`!!document.querySelector('[class*=option]')`)); i++) { await click(`[...document.querySelectorAll('button')].find(b=>/start|play|go|yes|ok|begin/i.test(b.innerText))`); await wait(2500); }
await p.shot(`${out}/now-game.webp`); console.log(await buttons());
for (let i = 0; i < 3; i++) { await click(`document.querySelectorAll('[class*=option]:is(button)')[${i}]`); await wait(900); await p.shot(`${out}/now-tap${i}.webp`); console.log(i, await p.run(`[...document.querySelectorAll('body *')].map(e=>e.className).filter(c=>typeof c=='string'&&/celeb|reward|success|cheer/i.test(c)).slice(0,5).join(' ; ')`)); await wait(1500); }
await b.close();
