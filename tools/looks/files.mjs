// Every picture a complete design has to have, and where it goes. Used to make the pictures and to check none is missing.
import fs from 'node:fs';
import path from 'node:path';
const PUB = path.resolve(import.meta.dirname, '../../public'), A = path.join(PUB, 'assets');
export const DESIGNS = ['paper', 'clay', 'cartoon'];
const ls = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []);
/** Paper Town keeps a word's photo and its drawing as two pictures; in the others both are the same model. */
export function wordFiles(design) {
  const out = new Map(), add = (from, to) => out.has(to) || out.set(to, { from, to });
  for (const pack of ls(path.join(A, 'packs'))) {
    const files = ls(path.join(A, 'packs', pack)), svg = new Set(files.filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)));
    for (const f of files) { const m = /^(.*)\.(svg|jpe?g|webp)$/i.exec(f); if (!m) continue; const drawn = m[2] === 'svg'; if (design === 'paper') add(`packs/${pack}/${f}`, `words/${pack}/${m[1]}${drawn ? '.draw' : ''}.webp`); else if (drawn || !svg.has(m[1])) add(`packs/${pack}/${f}`, `words/${pack}/${m[1]}.webp`); }
  }
  for (const f of ls(path.join(A, 'tiles'))) add(`tiles/${f}`, `tiles/${f.replace(/\.svg$/, '.webp')}`);
  for (const f of ls(path.join(PUB, 'avatars'))) add(`../avatars/${f}`, `avatars/${f.replace(/\.svg$/, '.webp')}`);
  for (const f of ls(path.join(PUB, 'backgrounds'))) add(`../backgrounds/${f}`, `backgrounds/${f.replace(/\.svg$/, '.webp')}`);
  return [...out.values()];
}
/** What a design's own screens show besides the words: its scenery, buildings, Bunny, cards and icons, as named in its code and styles. */
export function setFiles(design) {
  const dir = path.resolve(PUB, '../src/design', design), out = new Set();
  for (const f of ls(dir)) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const m of text.matchAll(/url\('\/assets\/looks\/([\w-]+)\/([^']+)'\)/g)) if (m[1] === design) out.add(m[2]);
    for (const m of text.matchAll(/(?:\w+\(|file=|pic: ?|mask: ?)['"]((?:ui|sky|town|prop|bunny)\/[\w-]+)['"]/g)) out.add(`${m[1]}.webp`);
  }
  return [...out];
}
