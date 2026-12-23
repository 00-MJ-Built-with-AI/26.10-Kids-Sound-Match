// The Paper Town recipe for single things and scenery layers: the same card, scissors and lamp as paper.js, but on a
// see-through sheet, so the app can move each layer. Everything Paper Town shows is made here.
import { boxOf, hex, LINE, piecesOf, snip } from './svg-pieces.js';
export const INK = '#1D2A44';
/** The box of coloured card. A drawing's colours are matched to the nearest sheet. */
export const CARD = ['#E8452C', '#C93A2A', '#F2765A', '#F6A81C', '#FFC94A', '#FBE08A', '#2F8F4E', '#5DB374', '#A9D88F', '#1F6B3A', '#2B4FBF', '#5C86E0', '#22387F', '#8CCBE8', '#C4E5F3', '#2C9C9A', '#F490A8', '#FAC3CF', '#D94F7E', '#7A4FB8', '#B79BE0', '#FBFBF7', '#EDE6D8', '#C99A66', '#9A6A3E', '#6B4527', '#F6CBA5', '#DDA373', '#E2A57C', '#A86F48', '#8C5636', '#8A93A3', '#C5CBD4', '#4A5568', '#1D2A44'];
const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export function lab([r, g, b]) { [r, g, b] = [r, g, b].map(lin); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cards = CARD.map((h) => ({ h, l: lab(un(h)) })); const memo = new Map();
export function card(c, pull = 0.72) {
  const key = hex(c); if (memo.has(key)) return memo.get(key); if (key === LINE) return INK;
  const l = lab(c); let best = cards[0], d = 9; for (const k of cards) { const e = Math.hypot((k.l[0] - l[0]) * 0.8, k.l[1] - l[1], k.l[2] - l[2]); if (e < d) { d = e; best = k; } }
  const t = d < 0.11 ? pull : d < 0.17 ? pull * 0.5 : 0.15, b = un(best.h), out = hex(c.slice(0, 3).map((v, i) => v + (b[i] - v) * t)); memo.set(key, out); return out;
}
let seed = 3; export const reseed = (n) => (seed = (n * 7919 + 13) % 2147483647 || 1); export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Card seen close up under one lamp: soft pulp, a few long fibres. Tiles without a seam. */
let grain; export function fibre() {
  if (grain) return grain; const N = 512, h = new Float32Array(N * N), keep = seed; seed = 77;
  const oct = (cells, amp) => { const g = Float32Array.from({ length: cells * cells }, rnd); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x / N) * cells, v = (y / N) * cells, i = Math.floor(u), j = Math.floor(v), f = u - i, q = v - j, a = f * f * (3 - 2 * f), b = q * q * (3 - 2 * q), at = (p, r) => g[(r % cells) * cells + (p % cells)]; h[y * N + x] += amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); } };
  oct(24, 1.6); oct(64, 1.1); oct(128, 0.6); oct(256, 0.2);
  for (let i = 0; i < 1500; i++) { let x = rnd() * N, y = rnd() * N, a = rnd() * 6.28; const bend = (rnd() - 0.5) * 0.16, up = 0.25 + rnd() * 0.4; for (let k = 0; k < 16; k++) { h[(Math.floor(y + N) % N) * N + (Math.floor(x + N) % N)] += up; x += Math.cos(a); y += Math.sin(a); a += bend; } }
  const c = new OffscreenCanvas(N, N), g = c.getContext('2d'), im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const H = (p, q) => h[((q + N) % N) * N + ((p + N) % N)], s = (H(x + 1, y) - H(x - 1, y)) * 0.6 + (H(x, y + 1) - H(x, y - 1)) * 0.8, v = 128 + Math.max(-46, Math.min(46, s * 30)), k = (y * N + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); seed = keep; return (grain = c);
}
export const canvas = (w, h, k = 1) => { const g = new OffscreenCanvas(Math.ceil(w * k), Math.ceil(h * k)).getContext('2d', { willReadFrequently: true }); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; g.k = k; g.w = w; g.h = h; return g; };
/** Lays the grain of the card over everything already on the sheet. */
export function finish(g, { grainSize = 0.8, strength = 0.5 } = {}) {
  const { width: W, height: H } = g.canvas; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const keep = canvas(W, H); keep.drawImage(g.canvas, 0, 0);
  g.globalAlpha = strength; const p = g.createPattern(fibre(), 'repeat'); p.setTransform(new DOMMatrix().scale(grainSize)); g.globalCompositeOperation = 'overlay'; g.fillStyle = p; g.fillRect(0, 0, W, H);
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(keep.canvas, 0, 0); g.restore(); return g;
}
const tmp = {}; const layer = (g, i) => { const { width: W, height: H } = g.canvas; let t = tmp[i]; if (!t || t.canvas.width !== W || t.canvas.height !== H) t = tmp[i] = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.globalAlpha = 1; t.clearRect(0, 0, W, H); t.setTransform(g.getTransform()); t.lineJoin = t.lineCap = 'round'; return t; };
/**
 * Glues one piece on. draw(t) paints its outline in any solid colour. lift: how far it stands off what is below.
 * The lamp is up and to the left: a bright cut edge there, a soft shadow the other way.
 */
export function piece(g, draw, color, { lift = 3, edge = 1.1, alpha = 1, shade = 0.1 } = {}) {
  const k = g.k, m = layer(g, 0); m.fillStyle = m.strokeStyle = color; draw(m);
  const e = layer(g, 1); e.setTransform(1, 0, 0, 1, 0, 0); e.drawImage(m.canvas, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(m.canvas, edge * k * 0.75, edge * k * 0.9);
  e.globalCompositeOperation = 'source-in'; e.fillStyle = '#fff'; e.fillRect(0, 0, e.canvas.width, e.canvas.height);
  const d = layer(g, 2); d.setTransform(1, 0, 0, 1, 0, 0); d.drawImage(m.canvas, 0, 0); d.globalCompositeOperation = 'destination-out'; d.drawImage(m.canvas, -edge * k * 0.6, -edge * k * 0.8); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#0A1030'; d.fillRect(0, 0, d.canvas.width, d.canvas.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha;
  if (lift) { g.shadowColor = 'rgba(14,18,52,.30)'; g.shadowBlur = lift * 2.6 * k; g.shadowOffsetX = lift * 0.7 * k; g.shadowOffsetY = lift * 1.05 * k; g.drawImage(m.canvas, 0, 0); g.shadowColor = 'rgba(14,18,52,.34)'; g.shadowBlur = lift * 0.7 * k; g.shadowOffsetX = lift * 0.28 * k; g.shadowOffsetY = lift * 0.4 * k; }
  g.drawImage(m.canvas, 0, 0); g.shadowColor = 'transparent';
  g.globalAlpha = alpha * 0.42; g.drawImage(e.canvas, 0, 0); g.globalAlpha = alpha * shade * 1.6; g.drawImage(d.canvas, 0, 0); g.restore();
}
/** Paints outlines (from svg-pieces) onto a sheet, cut with a little wander. */
export function trace(t, subs, { eps = 0.9, wander = 0.5, close = true, even = false, fill = true, line = 0 } = {}) {
  t.beginPath(); for (const s of subs) { const p = snip(s.p, eps); p.forEach(([x, y], i) => { const a = i && i < p.length - 1 ? wander : 0, X = x + (rnd() - 0.5) * a, Y = y + (rnd() - 0.5) * a; i ? t.lineTo(X, Y) : t.moveTo(X, Y); }); if (close && s.closed) t.closePath(); }
  if (fill) t.fill(even ? 'evenodd' : 'nonzero'); if (line) { t.lineWidth = line; t.stroke(); }
}
/** A printed photo cut out with scissors: its white edge follows the shape. */
export function print(g, im, x, y, w, h, { edge = 8, lift = 5 } = {}) {
  piece(g, (t) => { const c = t.fillStyle, q = canvas(t.canvas.width, t.canvas.height); q.setTransform(t.getTransform()); for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.2832; q.drawImage(im, x + Math.cos(a) * edge, y + Math.sin(a) * edge, w, h); } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, q.canvas.width, q.canvas.height); t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(q.canvas, 0, 0); t.restore(); }, '#FBFBF7', { lift, edge: 1.2 });
  g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h); g.restore();
}
/** One of the app's drawings, made again as a paper collage. Returns canvases (one for each step of its movement). */
/** A colour of its own, where two things she must tell apart would come out alike (the small bird and the parrot). */
const OWN = { 'animals/bird': ([r, g, b]) => (r > 150 && g < 120 && b > 60 ? '#5C86E0' : r > 200 && g > 120 && b < 110 ? '#F6A81C' : undefined) };
/** The old landscapes were washes of pale colour. Here each big sheet, from the back to the front, is a sheet of card. */
const SHEETS = { farm: ['#8CCBE8', '#F8BD4A', '#5DB374'], garden: ['#C4E5F3', '#A9D88F', '#5DB374'], park: ['#8CCBE8', '#F6A81C', '#5DB374'], road: ['#C4E5F3', '#6D7686'], kitchen: ['#FFDF9B', '#2C9C9A', '#F6A81C'], playroom: ['#FAC3CF', '#F6A81C'], space: ['#22387F'], stage: ['#FCEFD2', '#E8452C', '#C99A66'], sea: ['#5C86E0', '#C4E5F3', '#F8BD4A'] };
export async function collage(url, { size = 400, pad = 16, margin = true, tileCard = true, whole = false } = {}) {
  const s = await piecesOf(url), shots = [], k = size / 512; let area = null;
  const own = OWN[/packs\/(.+)\.svg/.exec(url)?.[1]];
  const sheets = SHEETS[/backgrounds\/([\w-]+)\.svg/.exec(url)?.[1]]; let nth = 0;
  if (sheets) for (const p of s.pieces) if (p.subs && p.fill && p.box.w > 490 && p.box.h > 14 && sheets[nth]) p.sheet = sheets[nth++];
  for (let f = 0; f < s.frames; f++) {
    reseed(url.length + 5); const g = canvas(512 + pad * 2, 512 + pad * 2, k); g.translate(pad, pad); const full = s.tile?.full && tileCard;
    if (full) { piece(g, (t) => { t.beginPath(); t.roundRect(6, 6, 500, 500, 40); t.fill(); }, card(s.tile.color), { lift: 5 }); g.save(); g.beginPath(); g.roundRect(7, 7, 498, 498, 39); g.clip(); }
    for (const p of s.pieces) {
      if (p.frame !== null && p.frame !== f) { continue; }
      if (p.text !== undefined) { const c = card(p.fill); piece(g, (t) => { t.font = `400 ${p.size * 1.12}px Lalezar`; t.textAlign = p.anchor === 'middle' ? 'center' : p.anchor === 'end' ? 'right' : 'left'; t.fillText(p.text, p.at[0], p.at[1]); }, c, { lift: 3 }); continue; }
      if (p.image) { const im = new Image(); im.src = p.image; await im.decode(); const a = im.naturalWidth / im.naturalHeight, w = Math.min(p.box.w, p.box.h * a), h = w / a; print(g, im, p.box.x + (p.box.w - w) / 2, p.box.y + (p.box.h - h) / 2, w, h, { edge: 7, lift: 4 }); continue; }
      const bitten = p.bite ? (d) => (t) => { d(t); t.save(); t.globalCompositeOperation = 'destination-out'; t.beginPath(); for (const c of p.bite) c.p.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.fill(); t.restore(); } : (d) => d, cutTo = p.bite ? bitten : p.clip ? (draw) => (t) => { t.save(); t.beginPath(); for (const c of p.clip) c.p.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.clip(); draw(t); t.restore(); } : (d) => d;
      if (!p.subs) continue; const big = Math.max(p.box.w, p.box.h), eps = Math.min(1.5, 0.05 + big * 0.0068), wander = Math.min(0.9, big * 0.008), lift = Math.min(6, 1.1 + big * 0.014);
      const inked = p.line && (hex(p.line.c) === LINE || (p.fill && hex(p.line.c) === hex(p.fill)));
      if (p.fill && p.fill[3] > 0.04) {
        const c = p.sheet ?? own?.(p.fill) ?? (/letters\//.test(url) && hex(p.fill) === '#FFFFFF' ? '#C4E5F3' : card(p.fill)), grow = inked ? p.line.w : (p.inked ?? 0), alpha = p.fill[3] > 0.7 ? 1 : p.fill[3];
        piece(g, cutTo((t) => trace(t, p.subs, { eps, wander, even: p.even, line: grow })), c, { lift: alpha < 1 ? 0 : lift, alpha, edge: Math.min(1.5, 0.5 + big * 0.006) });
      }
      if (p.line && !(p.fill && inked)) {
        const w = p.line.w + (p.inked ? p.inked - p.line.w : 0), c = card(p.line.c), thin = p.line.w < 7; const keep = Math.min(0.5, eps);
        piece(g, cutTo((t) => trace(t, p.subs, { eps: keep, wander: wander * 0.5, fill: false, line: Math.max(w, 2.4) })), c, { lift: thin ? 0.8 : lift, edge: thin ? 0.4 : 1.2, alpha: p.line.c[3] > 0.6 ? 1 : p.line.c[3] });
      }
    }
    if (full) g.restore(); finish(g); shots.push(g.canvas); const b = alphaBox(g.canvas); area = area ? { x: Math.min(area.x, b.x), y: Math.min(area.y, b.y), r: Math.max(area.r, b.r), b: Math.max(area.b, b.b) } : b;
  }
  if (whole) return { shots: shots.map((c) => crop(c, { x: Math.round(pad * k), y: Math.round(pad * k), r: Math.round((pad + s.w) * k) - 1, b: Math.round((pad + s.h) * k) - 1 })) };
  return { shots: margin ? shots.map((c) => crop(c, area)) : shots, sec: s.sec };
}
export function alphaBox(c) { const { width: W, height: H } = c, d = c.getContext('2d').getImageData(0, 0, W, H).data; let x = W, y = H, r = 0, b = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 6) { if (i < x) x = i; if (i > r) r = i; if (j < y) y = j; if (j > b) b = j; } return { x, y, r, b }; }
export function crop(c, a) { const o = canvas(Math.max(1, a.r - a.x + 1), Math.max(1, a.b - a.y + 1)); o.drawImage(c, -a.x, -a.y); return o.canvas; }

const load = async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = canvas(im.naturalWidth, im.naturalHeight); c.drawImage(im, 0, 0); return c.canvas; };
/** Clears what `ok` accepts, walking in from the given pixels. */
function flood(d, W, H, starts, ok) { const seen = new Uint8Array(W * H), todo = [...starts]; let n = 0; while (todo.length) { const i = todo.pop(); if (seen[i]) continue; seen[i] = 1; if (!ok(i * 4)) continue; d[i * 4 + 3] = 0; n++; const x = i % W; if (x) todo.push(i - 1); if (x < W - 1) todo.push(i + 1); if (i >= W) todo.push(i - W); if (i < W * (H - 1)) todo.push(i + W); } return n; }
/** Only the pieces worth keeping: crumbs of background go. */
function big(d, W, H) { const mark = new Int32Array(W * H), size = [0]; for (let s = 0; s < W * H; s++) { if (mark[s] || d[s * 4 + 3] < 128) continue; const k = size.length; let n = 0; const todo = [s]; mark[s] = k; while (todo.length) { const i = todo.pop(); n++; const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !mark[j] && d[j * 4 + 3] >= 128) { mark[j] = k; todo.push(j); } } size.push(n); } const top = Math.max(...size); for (let i = 0; i < W * H; i++) if (size[mark[i]] < top * 0.06) d[i * 4 + 3] = 0; }
/** Photos whose cut-out lost a pale part: every gap inside them is paper, not air. */
const SOLID = ['animals/wolf', 'food/water', 'instruments/harp', 'toys/trampoline', 'food/milk'];
/** The photo doesn't show the thing (a parrot and a fish without their heads, a whale's belly): the paper one stands in. */
const DRAWN = ['animals/parrot', 'animals/fish', 'animals/whale'];
/** A clean round print from the photo itself: [middle x, middle y, radius], as shares of its size. */
const ROUND = { 'animals/tiger': [0.5, 0.52, 0.31], 'food/orange': [0.5, 0.41, 0.335] };
const packPhoto = (rel) => load(`/public/assets/packs/${rel}.jpg`).catch(() => load(`/public/assets/packs/${rel}.webp`));
const REDO = {
  /** Cut again from the first photo, where the white chest is whole: only the pale blue disc goes. */
  'animals/cat': async () => {
    const im = await packPhoto('animals/cat'), W = im.width, H = im.height, g = im.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data, edge = [];
    for (let x = 0; x < W; x++) edge.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
    const out = (j) => (d[j + 2] - d[j] > 7 && d[j + 2] > 150) || Math.hypot(((j / 4) % W) - W / 2, Math.floor(j / 4 / W) - H / 2) > W * 0.475;
    flood(d, W, H, edge, out); big(d, W, H); g.putImageData(id, 0, 0); return im;
  },
  /** The torn right side of the fan is the good left side again. */
  'animals/peacock': async () => {
    const im = await load('/public/assets/looks/sticker/animals/peacock.webp'), W = im.width, H = im.height, m = Math.round(W * 0.6), o = canvas(m * 2, H);
    o.drawImage(im, 0, 0, m, H, 0, 0, m, H); o.save(); o.translate(m * 2, 0); o.scale(-1, 1); o.drawImage(im, 0, 0, m, H, 0, 0, m, H); o.restore();
    o.save(); o.beginPath(); o.ellipse(W * 0.62, H * 0.76, W * 0.1, H * 0.31, 0, 0, 7); o.clip(); o.clearRect(W * 0.5, H * 0.8, W * 0.3, H); o.drawImage(im, 0, 0); o.restore(); return o.canvas;
  },
};
/** A photo word: printed on white card and cut out with scissors, or a round print when the photo fills its frame. */
export async function photoWord(rel, { size = 500, pad = 14 } = {}) {
  if (DRAWN.includes(rel)) { const c = (await collage(`/public/assets/packs/${rel}.svg`, { size, tileCard: false })).shots[0]; return c; }
  let im, cutout = true;
  if (ROUND[rel]) { const p = await packPhoto(rel), [u, v, q] = ROUND[rel], R = Math.round(q * p.width), o = canvas(R * 2, R * 2); o.beginPath(); o.arc(R, R, R, 0, 7); o.clip(); o.drawImage(p, R - u * p.width, R - v * p.height); im = o.canvas; }
  else if (REDO[rel]) im = await REDO[rel]();
  else try { im = await load(`/public/assets/looks/sticker/${rel}.webp`); } catch { cutout = false; im = await packPhoto(rel); }
  const ready = Boolean(ROUND[rel] || REDO[rel]);
  let W = im.width, H = im.height, edge = 0; const at = (x, y) => (Math.round(y) * W + Math.round(x)) * 4;
  if (cutout) {
    const g = im.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data, ring = []; let round = Math.abs(W - H) < W * 0.03 && !ready ? 0 : -99;
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832, j = at(W / 2 + Math.cos(a) * W * 0.468, H / 2 + Math.sin(a) * H * 0.468), k = at(Math.max(0, Math.min(W - 1, W / 2 + Math.cos(a) * W * 0.53)), Math.max(0, Math.min(H - 1, H / 2 + Math.sin(a) * H * 0.53))); if (d[j + 3] > 200 && Math.min(d[j], d[j + 1], d[j + 2]) > 226 && (d[k + 3] < 60 || Math.min(d[k], d[k + 1], d[k + 2]) > 225)) round++; }
    if (round > 34) { // the old round frame: keep only the photo inside it, and cut the thing out if it stood on white
      const R = W * 0.425; let pale = 0; for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.2832, j = at(W / 2 + Math.cos(a) * R * 0.97, H / 2 + Math.sin(a) * R * 0.97); if (Math.min(d[j], d[j + 1], d[j + 2]) > 236) { pale++; ring.push(j / 4); } }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - W / 2, y - H / 2) > R) d[(y * W + x) * 4 + 3] = 0;
      if (pale > 24) { const r2 = R * 0.95, from = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = Math.hypot(x - W / 2, y - H / 2); if (q > r2) d[(y * W + x) * 4 + 3] = 0; else if (q > r2 - 2) from.push(y * W + x); } flood(d, W, H, from, (j) => d[j + 3] > 0 && Math.min(d[j], d[j + 1], d[j + 2]) > 229); big(d, W, H); } edge = 0.026; g.putImageData(id, 0, 0);
      // drop crumbs, then smooth the cut
      const s = canvas(W, H); s.filter = 'blur(2.2px)'; s.drawImage(im, 0, 0); const a = s.getImageData(0, 0, W, H).data; for (let i = 3; i < d.length; i += 4) d[i] = Math.max(0, Math.min(255, (a[i] - 118) * 9)); g.putImageData(id, 0, 0);
    } else if (SOLID.includes(rel)) { const m = canvas(W, H); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832; m.drawImage(im, Math.cos(a) * 16, Math.sin(a) * 16); } const md = m.getImageData(0, 0, W, H), keep = new Uint8Array(W * H); const q = md.data; const big = q.map((v) => v); const edgePx = []; for (let x = 0; x < W; x++) edgePx.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) edgePx.push(y * W, y * W + W - 1); const air = new Uint8Array(W * H); const todo = edgePx.filter((i) => big[i * 4 + 3] < 128); while (todo.length) { const i = todo.pop(); if (air[i]) continue; if (big[i * 4 + 3] >= 128) continue; air[i] = 1; const x = i % W; if (x) todo.push(i - 1); if (x < W - 1) todo.push(i + 1); if (i >= W) todo.push(i - W); if (i < W * (H - 1)) todo.push(i + W); }
      // shrink the filled shape back by the same amount, so only the gaps change
      const airC = canvas(W, H), ai = airC.createImageData(W, H); for (let i = 0; i < W * H; i++) ai.data[i * 4 + 3] = air[i] ? 255 : 0; airC.putImageData(ai, 0, 0); const grown = canvas(W, H); for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832; grown.drawImage(airC.canvas, Math.cos(a) * 16, Math.sin(a) * 16); } const out = canvas(W, H); out.fillStyle = '#FBFBF7'; out.fillRect(0, 0, W, H); out.globalCompositeOperation = 'destination-out'; out.drawImage(grown.canvas, 0, 0); out.globalCompositeOperation = 'source-over'; out.drawImage(im, 0, 0); im = out.canvas; }
    if (ready) edge = 0.03;
    im = crop(im, alphaBox(im)); W = im.width; H = im.height;
  } else edge = 0.03;
  const L = Math.max(W, H), k = (size - pad * 2) / (L * (1 + edge * 2)), e = L * edge * k, w = W * k, h = H * k, g = canvas(w + 2 * (e + pad), h + 2 * (e + pad)), x = e + pad, y = e + pad;
  if (!cutout) { piece(g, (t) => { t.beginPath(); t.roundRect(x - e, y - e, w + 2 * e, h + 2 * e, 16); t.fill(); }, '#FBFBF7', { lift: 4 }); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 7); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h); g.restore(); }
  else print(g, im, x, y, w, h, { edge: e, lift: 4 });
  finish(g, { strength: 0.2 }); return crop(g.canvas, alphaBox(g.canvas));
}
