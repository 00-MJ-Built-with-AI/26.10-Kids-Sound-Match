// node tools/looks/icon-font.mjs <design>: packs icons.js, in that design's material, as a colour font (looks/<design>/icons.woff).
// The interface's icons are characters in its text, so every one of them changes with the design and the words stay as they are.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { launch, ROOT, serve } from './chrome.mjs';
const RECIPES = {
  paper: { eps: 0.9, colours: { t: '#E8452C', m: '#F6A81C', b: '#FFC94A', l: '#2F8F4E', g: '#5DB374', u: '#2B4FBF', s: '#8CCBE8', p: '#F490A8', w: '#FBFBF7', i: '#1D2A44', k: '#C99A66', d: '#6B4527', f: '#F0BE96', y: '#8A93A3', v: '#7A4FB8' }, under: [{ grow: 1.6, colour: '#FFFFFF', first: true }, { dx: 2, dy: 3.4, colour: '#10123042' }] },
  clay: { eps: 0.25, round: 3, colours: { t: '#FF6B57', m: '#F7A93B', b: '#FFD65C', l: '#3FA77F', g: '#7AD3B4', u: '#6C7DF2', s: '#9FD4F5', p: '#FF9DB5', w: '#FFF7EC', i: '#2A2350', k: '#DBA877', d: '#8A5A3C', f: '#F6C6A0', y: '#A9A6BF', v: '#A27BE0' }, under: [{ dx: 1.5, dy: 4, grow: 1, colour: '#2A235038' }], over: 'shine' },
  cartoon: { eps: 0.25, round: 1.5, colours: { t: '#FF5468', m: '#FFB52E', b: '#FFDB4D', l: '#1FB573', g: '#7BE09A', u: '#3D6BFF', s: '#7FD6FF', p: '#FF93C0', w: '#FFFFFF', i: '#2B1440', k: '#E0A264', d: '#8A4B2A', f: '#FFCBA0', y: '#A79FC0', v: '#9458F0' }, under: [{ grow: 4.4, colour: '#2B1440', dx: 0.8, dy: 1 }], over: 'shine' },
};
const design = process.argv[2] ?? 'paper', R = RECIPES[design], sv = await serve(), br = await launch();
// Outlines as polygons, cut as coarsely as the material asks.
const p = await br.page(sv.origin + '/blank');
const icons = await p.run(`const {ICONS}=await import('/tools/looks/icons.js');const el=document.createElementNS('http://www.w3.org/2000/svg','path');
const rdp=(q,e)=>{if(q.length<3)return q;let m=0,k=0;const [a,b]=[q[0],q.at(-1)],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=1;i<q.length-1;i++){const d=L?Math.abs((b[0]-a[0])*(a[1]-q[i][1])-(a[0]-q[i][0])*(b[1]-a[1]))/L:Math.hypot(q[i][0]-a[0],q[i][1]-a[1]);if(d>m){m=d;k=i}}return m>e?[...rdp(q.slice(0,k+1),e).slice(0,-1),...rdp(q.slice(k),e)]:[a,b]};
Object.fromEntries(Object.entries(ICONS).map(([k,v])=>[k,v.map(([col,d,w])=>({col,w,subs:d.match(/M[^M]+/g).map(s=>{el.setAttribute('d',s);const L=el.getTotalLength(),n=Math.max(8,Math.ceil(L));const q=[];for(let i=0;i<=n;i++){const t=el.getPointAtLength(i/n*L);q.push([t.x,t.y])}return rdp(q,${R.eps})})}))]))`);
await br.close(); sv.close();
const area = (q) => q.reduce((s, [x, y], i) => { const [u, v] = q[(i + 1) % q.length]; return s + x * v - u * y; }, 0);
const same = (q) => (area(q) < 0 ? [...q].reverse() : q);
const disc = (x, y, r) => { const n = r > 4 ? 14 : 9; return Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r]); };
/** A line of this width along the points: a plank for each stretch and a disc at each corner. */
const stroke = (q, w, closed) => { const out = [], n = closed ? q.length : q.length - 1; for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const nx = (-(b[1] - a[1]) / L) * (w / 2), ny = ((b[0] - a[0]) / L) * (w / 2); out.push(same([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]])); } for (const [x, y] of q) out.push(same(disc(x, y, w / 2))); return out; };
const shape = (piece, grow = 0) => piece.subs.flatMap((q) => (piece.w ? stroke(q, piece.w + grow * 2, false) : [same(q.slice(0, -1)), ...(grow ? stroke(q.slice(0, -1), grow * 2, true) : [])]));
const move = (cs, dx, dy) => cs.map((c) => c.map(([x, y]) => [x + dx, y + dy]));
const glyphs = [{ contours: [], adv: 500 }], palette = [], base = [], colour = (h) => { let i = palette.indexOf(h); if (i < 0) i = palette.push(h) - 1; return i; };
const add = (contours) => glyphs.push({ contours, adv: 1040 }) - 1, cmap = [];
for (const [code, pieces] of Object.entries(icons)) {
  const text = pieces.every((q) => q.col === 'x'), all = pieces.flatMap((q) => shape(q, R.round ?? 0)), id = add(all), layers = []; cmap.push([parseInt(code, 16), id]);
  if (text) { base.push({ id, layers: [[id, 0xffff]] }); continue; }
  for (const u of R.under.filter((u) => u.first)) layers.push([add(move(pieces.flatMap((q) => shape(q, (R.round ?? 0) + u.grow)), 0, 0)), colour(u.colour)]);
  for (const q of pieces) { const s = shape(q, R.round ?? 0); const pts = q.subs.flat(), side = Math.max(...[0, 1].map((k) => Math.max(...pts.map((a) => a[k])) - Math.min(...pts.map((a) => a[k])))), thin = R.over && side < 30 ? 0.35 : 1; for (const u of R.under.filter((u) => !u.first && !(R.over && q.col === 'i'))) layers.push([add(move(u.grow ? shape(q, (R.round ?? 0) + u.grow * thin) : s, u.dx, u.dy)), colour(u.colour)]); layers.push([add(s), colour(R.colours[q.col])]); if (R.over && !q.w) { const xs = q.subs[0].map((a) => a[0]), ys = q.subs[0].map((a) => a[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0; if (w > 30 && h > 24 && q.col !== 'w' && q.col !== 'i') layers.push([add([same(disc(x0 + w * 0.33, y0 + h * 0.27, 5).map(([a, b]) => [a + (a - x0 - w * 0.33) * 0.6, b]))]), colour('#FFFFFF8C')]); } }
  base.push({ id, layers });
}
// ---------- the font file
const S = 10, UP = 86, u16 = (...v) => Buffer.from(v.flatMap((x) => [(x >> 8) & 255, x & 255])), u32 = (...v) => Buffer.concat(v.map((x) => { const b = Buffer.alloc(4); b.writeUInt32BE(x >>> 0); return b; }));
let xMin = 0, yMin = 0, xMax = 0, yMax = 0, maxPts = 0, maxCont = 0; const loca = [0], glyf = [];
for (const g of glyphs) { let b = Buffer.alloc(0); if (g.contours.length) { const pts = g.contours.map((c) => c.map(([x, y]) => [Math.round(x * S + 20), Math.round((UP - y) * S)])), flat = pts.flat(), X = flat.map((q) => q[0]), Y = flat.map((q) => q[1]), box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; xMin = Math.min(xMin, box[0]); yMin = Math.min(yMin, box[1]); xMax = Math.max(xMax, box[2]); yMax = Math.max(yMax, box[3]); maxPts = Math.max(maxPts, flat.length); maxCont = Math.max(maxCont, pts.length); g.left = box[0]; let end = -1; const ends = pts.map((c) => (end += c.length)); b = Buffer.concat([u16(pts.length, ...box), u16(...ends), u16(0), Buffer.alloc(flat.length, 1), u16(...flat.map((q, i) => q[0] - (i ? flat[i - 1][0] : 0))), u16(...flat.map((q, i) => q[1] - (i ? flat[i - 1][1] : 0)))]); if (b.length % 4) b = Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]); } glyf.push(b); loca.push(loca.at(-1) + b.length); }
const N = glyphs.length, codes = cmap.sort((a, b) => a[0] - b[0]);
const bmp = codes.filter(([c]) => c < 65536), segs = [...bmp, [0xffff, 0]], sc = segs.length, p2 = 2 ** Math.floor(Math.log2(sc));
const f4body = Buffer.concat([u16(sc * 2, p2 * 2, Math.log2(p2), (sc - p2) * 2), u16(...segs.map((s) => s[0])), u16(0), u16(...segs.map((s) => s[0])), u16(...segs.map(([c, g]) => (c === 0xffff ? 1 : g - c))), u16(...segs.map(() => 0))]), f4 = Buffer.concat([u16(4, f4body.length + 6, 0), f4body]);
const f12 = Buffer.concat([u16(12, 0), u32(16 + codes.length * 12, 0, codes.length), ...codes.map(([c, g]) => u32(c, c, g))]);
const name = (() => { const s = ['KSM Icons', 'Regular', `KSM Icons ${design}`, 'KSM Icons', '1.0', `KSMIcons-${design}`], b = s.map((x) => Buffer.from(x, 'utf16le').swap16()); let o = 0; return Buffer.concat([u16(0, s.length, 6 + 12 * s.length), ...b.map((x, i) => { const r = u16(3, 1, 0x409, i + 1, x.length, o); o += x.length; return r; }), ...b]); })();
const layers = base.flatMap((b) => b.layers); let at = 0; const sorted = base.sort((a, b) => a.id - b.id), ordered = sorted.flatMap((b) => b.layers);
const T = {
  'OS/2': Buffer.concat([u16(4, 1040, 400, 5, 0, 650, 700, 0, 140, 650, 700, 0, 480, 50, 260, 0), Buffer.alloc(10), u32(0, 0, 0, 0), Buffer.from('KSM '), u16(0x40, codes[0][0], 0xffff, 900, -160, 0, 960, 200), u32(1, 0), u16(500, 700, 0, 32, 1)]),
  COLR: Buffer.concat([u16(0, sorted.length), u32(14, 14 + sorted.length * 6), u16(layers.length), ...sorted.map((b) => { const r = u16(b.id, at, b.layers.length); at += b.layers.length; return r; }), ...ordered.map((l) => u16(...l))]),
  CPAL: Buffer.concat([u16(0, palette.length, 1, palette.length), u32(14), u16(0), Buffer.from(palette.flatMap((h) => [parseInt(h.slice(5, 7), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(1, 3), 16), h.length > 7 ? parseInt(h.slice(7), 16) : 255]))]),
  cmap: Buffer.concat([u16(0, 2, 3, 1), u32(20), u16(3, 10), u32(20 + f4.length), f4, f12]),
  glyf: Buffer.concat(glyf), head: Buffer.concat([u32(0x10000, 0x10000, 0, 0x5f0f3cf5), u16(3, 1000), u32(0, 0, 0, 0), u16(xMin, yMin, xMax, yMax, 0, 8, 2, 1, 0)]),
  hhea: Buffer.concat([u32(0x10000), u16(900, -160, 0, 1040, 0, 0, xMax, 1, 0, 0, 0, 0, 0, 0, 0, N)]), hmtx: u16(...glyphs.flatMap((g) => [g.adv, g.left ?? 0])), loca: u32(...loca),
  maxp: Buffer.concat([u32(0x10000), u16(N, maxPts, maxCont, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)]), name, post: Buffer.concat([u32(0x30000, 0), u16(-100, 50), u32(0, 0, 0, 0, 0)]),
};
const sum = (b) => { let s = 0; const q = Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]); for (let i = 0; i < q.length; i += 4) s = (s + q.readUInt32BE(i)) >>> 0; return s; };
const tags = Object.keys(T).sort(), n2 = 2 ** Math.floor(Math.log2(tags.length)); let off = 12 + tags.length * 16; const pad = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const dir = Buffer.concat([u32(0x10000), u16(tags.length, n2 * 16, Math.log2(n2), (tags.length - n2) * 16), ...tags.map((t) => { const r = Buffer.concat([Buffer.from(t.padEnd(4)), u32(sum(T[t]), off, T[t].length)]); off += pad(T[t]).length; return r; })]), sfnt = Buffer.concat([dir, ...tags.map((t) => pad(T[t]))]);
T.head.writeUInt32BE((0xb1b0afba - sum(sfnt)) >>> 0, 8);
let o2 = 44 + tags.length * 20; const packed = tags.map((t) => { const z = zlib.deflateSync(T[t], { level: 9 }); return z.length < T[t].length ? z : T[t]; }), headOff = sum(Buffer.concat([T.head.subarray(0, 8), Buffer.alloc(4), T.head.subarray(12)]));
const recs = tags.map((t, i) => { const r = Buffer.concat([Buffer.from(t.padEnd(4)), u32(o2, packed[i].length, T[t].length, t === 'head' ? headOff : sum(T[t]))]); o2 += pad(packed[i]).length; return r; });
const woff = Buffer.concat([Buffer.from('wOFF'), u32(0x10000, o2), u16(tags.length, 0), u32(sfnt.length), u16(1, 0), u32(0, 0, 0, 0, 0), ...recs, ...packed.map(pad)]);
const out = path.join(ROOT, 'public/assets/looks', design, 'icons.woff'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, woff);
const range = codes.map(([c]) => `U+${c.toString(16).toUpperCase()}`).join(','); console.log(`${codes.length} icons, ${N} glyphs, ${(woff.length / 1024).toFixed(0)} KB`); fs.writeFileSync(path.join(ROOT, 'tools/looks/icon-range.txt'), range);
