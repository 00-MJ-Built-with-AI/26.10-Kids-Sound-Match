// node tools/looks/coverage.mjs [design]: every picture a design needs and doesn't have yet. No gaps = it can be offered.
import fs from 'node:fs';
import path from 'node:path';
import { DESIGNS, setFiles, wordFiles } from './files.mjs';
const LOOKS = path.resolve(import.meta.dirname, '../../public/assets/looks');
/** What `design` is still missing, as paths under public/assets/looks/<design>/. */
export function gaps(design) {
  return [...wordFiles(design).map((f) => f.to), ...setFiles(design)].filter((f) => !fs.existsSync(path.join(LOOKS, design, f)));
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  for (const d of process.argv[2] ? [process.argv[2]] : DESIGNS) {
    const need = wordFiles(d).length + setFiles(d).length, missing = gaps(d), by = {};
    for (const f of missing) (by[f.split('/').slice(0, -1).join('/')] ??= []).push(path.basename(f, '.webp'));
    console.log(`${d}: ${need - missing.length} of ${need}${missing.length ? '' : ', no gaps'}`);
    for (const [k, v] of Object.entries(by)) console.log(`  ${k} (${v.length}): ${v.slice(0, 8).join(', ')}${v.length > 8 ? '...' : ''}`);
  }
}
