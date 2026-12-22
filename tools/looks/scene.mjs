// node tools/looks/scene.mjs <scenes module> <scene name> <out file> [width] [height] [samples] [mode]
import { launch, saveDataUrl, serve } from './chrome.mjs';
const [mod, name, out, w = 412, h = 892, spp = 32, mode = 0] = process.argv.slice(2);
const sv = await serve(); const b = await launch(); const p = await b.page(sv.origin + '/tools/looks/render-page.html');
const t0 = Date.now();
try {
  saveDataUrl(await p.run(`const m=await import('./${mod}');const s=await m.scenes[${JSON.stringify(name)}]();s.out?s.out(${w},${h}).toDataURL('image/${out.endsWith('.png') ? 'png' : 'webp'}',.93):await T.render(s,{width:${w},height:${h},spp:${spp},mode:${mode}${out.endsWith('.png') ? ",type:'image/png'" : ''}})`), out);
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + 's');
} finally { await b.close(); sv.close(); }
