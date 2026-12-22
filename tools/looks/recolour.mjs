// node tools/looks/recolour.mjs <design>: the pictures drawn in code (class "drawn": the baby, the toy box, the shapes, the
// doll's house…) keep their shapes and take the design's own colours. Writes src/design/<design>/drawn.css.
import fs from 'node:fs';
import path from 'node:path';
import { launch, ROOT, serve } from './chrome.mjs';
const design = process.argv[2], files = ['Baby', 'KidPlay', 'KidMore', 'KidPeekaboo', 'sceneArt', 'KidSleep', 'KidHide'].map((f) => path.join(ROOT, 'src/ui/kid', `${f}.tsx`));
const found = new Set(); for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) found.add(m[0].toLowerCase());
const skip = new Set(['#5a3b2b', '#fff', '#ffffff']), list = [...found].filter((c) => !skip.has(c)).sort();
const sv = await serve(), b = await launch(), p = await b.page(sv.origin + '/tools/looks/render-page.html');
const mod = { paper: './paper2d.js', clay: './clay2d.js', cartoon: './toon2d.js' }[design];
const to = await p.run(`const m=await import('${mod}'),s=await import('./svg-pieces.js');${JSON.stringify(list)}.map(c=>m.card(s.rgba(c)))`); await b.close(); sv.close();
const by = new Map(); list.forEach((c, i) => by.set(to[i], [...(by.get(to[i]) ?? []), c]));
const rule = (what, colour, from) => `:root[data-design='${design}'] .drawn :is(${from.map((c) => `[${what}='${c}' i]`).join(', ')}) { ${what}: ${colour}; }`;
const css = [...by].flatMap(([c, from]) => [rule('fill', c, from), rule('stroke', c, from), `:root[data-design='${design}'] .drawn stop:is(${from.map((x) => `[stop-color='${x}' i]`).join(', ')}) { stop-color: ${c}; }`]);
fs.writeFileSync(path.join(ROOT, 'src/design', design, 'drawn.css'), `/* Made by tools/looks/recolour.mjs: the pictures drawn in code, in this design's colours. */\n${css.join('\n')}\n`);
console.log(`${list.length} colours, ${by.size} left`);
