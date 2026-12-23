// node tools/looks/drawings/make.mjs: writes the new drawings as SVG files beside this one, with a list of them.
import fs from 'node:fs';
import path from 'node:path';
import { svg } from './kit.mjs';
const here = import.meta.dirname, all = {}; for (const f of fs.readdirSync(here)) if (f.endsWith('.mjs') && !['kit.mjs', 'make.mjs'].includes(f)) Object.assign(all, (await import('./' + f)).default);
for (const [k, v] of Object.entries(all)) { const f = path.join(here, k + '.svg'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, svg(v)); }
fs.writeFileSync(path.join(here, 'list.json'), JSON.stringify(Object.keys(all).sort())); console.log(Object.keys(all).length, 'drawings');
