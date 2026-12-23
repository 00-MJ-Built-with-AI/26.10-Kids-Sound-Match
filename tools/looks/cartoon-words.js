// Cartoon World's words: every drawing inked (cartoon-ink.js), and the cast of the frames drawn by hand (toon-animals.js).
import { Cel } from './toon.js';
import { animals } from './toon-animals.js';
import { FACES } from './cartoon-faces.js';
import { ink, trim } from './cartoon-ink.js';
import { LETTERS, wordPieces } from './models.js';
import { garland, place, plainRoom } from './cartoon-worlds.js';
import { canvas } from './paper2d.js';
await Promise.all([document.fonts.load("800 60px 'Baloo 2'", 'Start'), document.fonts.load('800 60px Bhaijaan', 'ابدأ')]);
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BY_HAND = { 'animals/camel': animals.camel, 'animals/rooster': animals.rooster, 'animals/elephant': animals.elephant };
/** A drawing by hand, in the same size and weight of line as the inked ones. */
const byHand = (d, size, lw) => { const k = size / Math.max(d.w, d.h), c = new Cel(d.w, d.h, k, (lw * size) / 512 / k); d.draw(c); return c.canvas; };
const ALIVE = /^(animals|animal-babies|hide)\//, THINGS = /^(eid|potty|weather|first-words|care|toys|tiles|\.\.\/tiles|who-eats-what\/(?!worm|fly)|clothes)/, KEEP = /tiles\/(sleep|garden)|snowman|dinosaur|doll|rubber_duck|rocking_horse|teddy|hug|slippers|robot/;
const spot = (id) => ({ face: FACES[id], brows: ALIVE.test(id), plain: THINGS.test(id) && !KEEP.test(id), dots: /hide/.test(id) });
/** A letter with its word standing beside it: the letter inked large, the word's own finished picture small. */
async function letter(from, size) {
  const s = await wordPieces(from), g = canvas(size, size), k = size / 564, L = ink({ ...s, pieces: s.pieces.filter((p) => p.glyph), frames: 1 }, 0, { size, lw: 10 }); const to = LETTERS[/letter_(\w+)/.exec(from)[1]][1], [w] = (await word(`packs/${to}.svg`, { size: 460, lw: 15 })).shots, z = (236 * k) / Math.max(w.width, w.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(L, 0, 0, size, size); g.drawImage(w, 545 * k - w.width * z, 545 * k - w.height * z, w.width * z, w.height * z); return { shots: trim([g.canvas]), sec: 0, quality: 0.8 };
}
const off = (c) => { const g = canvas(c.width, c.height); g.drawImage(c, 0, 0); return g.canvas; };
/** A whole view: a painted place, a season's garland, or the hiding room with its furniture where the game expects it. */
async function view(from) {
  const name = /backgrounds\/([\w-]+)\./.exec(from)[1]; if (name.startsWith('season-')) return { shots: [off(garland(name.slice(7)))], sec: 0, quality: 0.8 }; if (name !== 'hide-room') return { shots: [off(place(name, 'wide'))], sec: 0, quality: 0.8 };
  const s = await wordPieces(from), S = 1000, g = canvas(S, S), furniture = { ...s, tile: null, pieces: s.pieces.filter((p) => p.box && p.box.w < 480 && Math.max(p.box.w, p.box.h) > 9) };
  g.drawImage(plainRoom(S), 0, 0); const pad = 26, c = ink(furniture, 0, { size: S, lw: 4.4, pad }); g.drawImage(c, -pad * (S / 512), -pad * (S / 512)); return { shots: [g.canvas], sec: 0, quality: 0.82 };
}
export async function word(from, { size = 460, lw = 9 } = {}) {
  if (/backgrounds\//.test(from)) return view(from);
  if (/letters\/letter_/.test(from)) return letter(from, size);
  const id = from.replace(/^packs\//, '').replace(/\.\w+$/, ''); if (BY_HAND[id]) return { shots: trim([byHand(BY_HAND[id], size, lw)]), sec: 0, quality: 0.8 };
  const s = await wordPieces(from), o = { size, lw, ...spot(id) }; if (/shapes\//.test(from)) o.own = () => un('#3D6BFF'); if (id === 'animals/bee') o.own = (p) => (p.fill?.[0] > 200 && p.fill[2] < 110 ? un('#FFC72E') : null);
  const shots = []; for (let f = 0; f < s.frames; f++) shots.push(ink(s, f, o));
  return { shots: trim(shots), sec: s.sec, quality: 0.8 };
}
