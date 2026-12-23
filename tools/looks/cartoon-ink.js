// Cartoon World's words: every shared drawing inked and painted with the recipe of the approved frames (toon.js).
// The pieces come from svg-pieces.js as plain coloured outlines. Here each one gets its line, its one crisp shadow and its
// light; parts of one body share a line; markings have none; and eyes become the big shining eyes of the cast.
import { Cel, INK, mix } from './toon.js';
import { boxOf, hex, LINE } from './svg-pieces.js';
import { canvas, crop, lab } from './paper2d.js';

const lum = (c) => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
const sat = (c) => { const a = Math.max(...c.slice(0, 3)), b = Math.min(...c.slice(0, 3)); return a ? (a - b) / a : 0; };
/** The paint pots. A drawing's colours are pulled towards the nearest one, so every picture is painted from the same box. */
export const POTS = ['#FF4B3E', '#E0322F', '#FF7A5C', '#FF9326', '#F2761B', '#FFB52E', '#FFD02E', '#FFE874', '#FFF3B8', '#8FDB4A', '#54C242', '#2FA24E', '#1F7A4A', '#13B5B1', '#0E8C8F', '#7FE0CF', '#36B6F5', '#8FDCFA', '#D3F3FF', '#3D6BFF', '#2A46C8', '#7C94FF', '#8C5BF0', '#6238C4', '#C3A4FF', '#FF7FB0', '#F0437E', '#FFC2D8', '#B9693A', '#8E4A26', '#69331C', '#DB9A5C', '#F6C28E', '#FFDDB8', '#FFFFFF', '#FFF6DF', '#C7CFE6', '#8E9BC0', '#5C6690', '#3B2A63'];
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), pots = POTS.map((h) => ({ b: un(h), l: lab(un(h)) })), memo = new Map();
export function paint(c, k = 1.16) {
  const key = hex(c) + k; if (memo.has(key)) return memo.get(key);
  const y = lum(c) * 255, pure = c.slice(0, 3).map((v) => Math.max(0, Math.min(255, y + (v - y) * (sat(c) < 0.1 ? 1 : k) + (sat(c) < 0.1 ? 0 : 4)))), l = lab(pure); let best = pots[0], d = 9;
  for (const q of pots) { const e = Math.hypot((q.l[0] - l[0]) * 0.75, q.l[1] - l[1], q.l[2] - l[2]); if (e < d) { d = e; best = q; } }
  const t = d < 0.12 ? 0.68 : d < 0.18 ? 0.4 : 0.15, out = pure.map((v, i) => v + (best.b[i] - v) * t); memo.set(key, out); return out;
}
/** The pot's two tones: warm light above; below, yellows turn to orange, reds to crimson, browns redder, cool colours bluer. */
const tones = (c) => { if (skin(c)) { const k = hex(c); return [mix(k, '#FFF3D6', 0.16), mix(k, '#E8643C', 0.1)]; } const h = hex(c), l = lum(c), [r, , b] = c, warm = r > b + 26 && sat(c) > 0.22; return [mix(h, warm ? '#FFF08A' : '#FFFFFF', l > 0.9 ? 0.2 : 0.2), mix(h, warm ? (l > 0.62 ? '#F2701C' : '#A3122E') : l > 0.8 ? '#A98BFF' : '#3A2BB8', warm ? (l > 0.86 ? 0.14 : 0.24) : l > 0.8 ? 0.13 : 0.18)]; };
const skin = (c) => { const [r, g, b] = c, h = r > g && g >= b ? (60 * (g - b)) / Math.max(1, r - b) : -1; return h > 16 && h < 42 && sat(c) > 0.22 && sat(c) < 0.62 && r > 120; };
const shadow = (c) => (skin(c) ? [0.93, 0.77, 0.74] : c[0] > c[2] + 26 && sat(c) > 0.22 ? [0.84, 0.64, 0.72] : [0.74, 0.68, 0.92]);
const trace = (g, subs) => { g.beginPath(); for (const s of subs) { s.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (s.closed) g.closePath(); } };
const inside = (a, b, k = 0) => a.x >= b.x - k && a.y >= b.y - k && a.x + a.w <= b.x + b.w + k && a.y + a.h <= b.y + b.h + k;
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
const isRound = (p, lo = 0.62, hi = 1.6) => p.subs?.length === 1 && p.fill && p.box.w / p.box.h > lo && p.box.w / p.box.h < hi && Math.abs(area(p.subs[0].p) / (p.box.w * p.box.h) - Math.PI / 4) < 0.05;
const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s) / 2; };

/** Finds the eyes: a dark round with a spark on it, with or without a white round behind. Marks the pieces that made them. */
function findEyes(list, dots) {
  const eyes = [];
  for (let i = list.length - 1; i >= 0; i--) { const p = list[i];
    if (p.used || !isRound(p) || lum(p.fill) > 0.32 || p.fill[3] < 0.8 || p.box.w < 7 || p.box.w > 64) continue;
    const sparks = list.slice(i + 1, i + 12).filter((q) => q.fill && !q.used && lum(q.fill) > 0.85 && q.box.w < p.box.w * 0.62 && inside(q.box, p.box, 1.5));
    const [x, y] = mid(p.box), white = list.slice(Math.max(0, i - 6), i).find((q) => isRound(q) && lum(q.fill) > 0.86 && !q.used && q.box.w > p.box.w * 1.08 && q.box.w < p.box.w * 3 && Math.hypot(mid(q.box)[0] - x, mid(q.box)[1] - y) < q.box.w * 0.4);
    if (!sparks.length && !white && !(dots && p.box.w < 17)) continue; for (const q of [p, ...sparks, ...(white ? [white] : [])]) q.used = true;
    p.eye = { x: white ? mid(white.box)[0] : x, y: white ? mid(white.box)[1] : y, r: (white ? white.box.w * 0.56 : p.box.w * (sparks.length ? 0.74 : 1.05)), look: white ? [(x - mid(white.box)[0]) / white.box.w * 2, (y - mid(white.box)[1]) / white.box.h * 2] : [0, 0] }; eyes.push(p);
  }
  for (const a of [...eyes]) if (eyes.some((b) => b !== a && b.eye && b.box.w < a.box.w && Math.hypot(a.eye.x - b.eye.x, a.eye.y - b.eye.y) < a.box.w * 0.5)) { a.eye = null; a.used = false; eyes.splice(eyes.indexOf(a), 1); }
  // Two eyes on one face are the same size and leave room between them.
  for (const a of eyes) for (const b of eyes) if (a !== b && Math.abs(a.eye.y - b.eye.y) < 14) { const d = Math.abs(a.eye.x - b.eye.x), r = Math.min(Math.max(a.eye.r, b.eye.r), d * 0.42); if (d < 190) { a.eye.r = Math.min(a.eye.r, r); b.eye.r = Math.min(b.eye.r, r); } }
  return eyes;
}
/** A plump shape, not a thin or bent one: it takes a wide soft-edged shadow. */
const solid = (p) => p.subs && !p.subs.some((s) => !s.closed) && p.subs.reduce((t, s) => t + area(s.p), 0) / (p.box.w * p.box.h) > 0.6;
/** Things have no faces in this world, only animals and people: takes the two dots, the smile and the blush off a cup or a star. */
function noFace(list) {
  const dots = list.filter((p) => isRound(p, 0.5, 1.7) && lum(p.fill) < 0.34 && p.box.w < 34);
  for (const a of dots) for (const b of dots) {
    const d = mid(b.box)[0] - mid(a.box)[0]; if (d < 12 || d > 130 || Math.abs(mid(a.box)[1] - mid(b.box)[1]) > 5 || Math.abs(a.box.w - b.box.w) > 2 || d > a.box.w * 9) continue; const x = mid(a.box)[0], y = mid(a.box)[1], smile = list.find((p) => !p.used && p.subs && p.box.w < d * 1.3 && p.box.h < d && Math.abs(mid(p.box)[0] - x - d / 2) < d * 0.25 && p.box.y > y - 4 && p.box.y < y + d && p.line); if (!smile) continue;
    for (const p of list) { if (!p.subs) continue; const [u, v] = mid(p.box); if (p === smile || (Math.max(p.box.w, p.box.h) < d * 0.95 && u > x - d * 0.75 && u < x + d * 1.75 && v > y - a.box.h && v < y + d * 0.8)) p.used = true; }
  }
}
const isCheek = (p) => isRound(p, 1, 2.2) && p.box.w < 60 && p.box.w > 9 && p.fill[0] > 200 && p.fill[0] - p.fill[1] > 40 && Math.abs(p.fill[1] - p.fill[2]) < 46 && lum(p.fill) > 0.55;

function drawEye(c, { x, y, r, look = [0, 0], k = 1.2, iris = '#5B3213', tilt = 0 }) { const was = c.lw; c.lw = was * Math.max(0.35, Math.min(1, r / 17)); c.eye(x, y, r, { ry: r * k, look, iris, size: 0.86, tilt }); c.lw = was; }
/** Eyes that belong to one face, left one first. */
const pairs = (eyes) => { const out = [], left = [...eyes].sort((a, b) => a.x - b.x); while (left.length > 1) { const a = left.shift(), i = left.findIndex((b) => Math.abs(a.y - b.y) < a.r * 0.6 && Math.abs(a.r - b.r) < a.r * 0.35 && b.x - a.x < a.r * 9 && b.x - a.x > a.r * 1.5); if (i >= 0) out.push([a, left.splice(i, 1)[0]]); } return out; };
/** The whole figure gets a heavier line round it than its parts have inside. */
function outline(c, w) { const g = c.g, { width: W, height: H } = c.canvas, was = canvas(W, H); was.drawImage(c.canvas, 0, 0); const d = was.getImageData(0, 0, W, H).data, m = canvas(W, H), r = w * c.res, im = m.getImageData(0, 0, W, H); for (let i = 0; i < d.length; i += 4) { im.data[i] = 43; im.data[i + 1] = 20; im.data[i + 2] = 64; im.data[i + 3] = d[i + 3]; } m.putImageData(im, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; g.drawImage(m.canvas, Math.cos(a) * r + r * 0.25, Math.sin(a) * r + r * 0.4); } g.restore(); }
/** One picture (frame f) as a cel. s is what piecesOf gives. */
export function ink(s, f = 0, { size = 460, lw = 9, pad = 26, panel = true, own, face, brows = false, plain = false, dots = false } = {}) {
  const full = s.tile?.full && panel, U = 512 + pad * 2, c = new Cel(U, U, size / 512, lw), list = s.pieces.filter((p) => p.frame === null || p.frame === undefined || p.frame === f).map((p) => ({ ...p, used: false })), res = c.res, ids = new Map(), W = c.canvas.width, H = c.canvas.height;
  if (plain) noFace(list);
  const near = ([x, y, r]) => (p) => p.box && Math.max(p.box.w, p.box.h) < Math.max(26, r * 1.9) && Math.hypot(mid(p.box)[0] - x, mid(p.box)[1] - y) < r * 0.95;
  for (const e of face?.eyes ?? []) for (const p of list) if (near(e)(p)) p.used = true; for (const e of face?.drop ?? []) for (const p of list) if (Math.hypot(mid(p.box ?? { x: -99, y: 0, w: 0, h: 0 })[0] - e[0], mid(p.box ?? { x: 0, y: -99, w: 0, h: 0 })[1] - e[1]) < e[2]) p.used = true;
  const faces = face?.eyes ? [] : findEyes(list, dots), hasFace = faces.length > 0 || !!face?.eyes, id = (h) => ids.get(h) ?? (ids.set(h, (ids.size % 250) + 1), ids.get(h));
  const covered = new Uint8Array(W * H), note = () => { const d = c.g.getImageData(0, 0, W, H).data; for (let i = 0; i < covered.length; i++) covered[i] = d[i * 4 + 3] > 200 ? 1 : 0; };
  const probe = canvas(W, H), over = (draw) => { probe.setTransform(1, 0, 0, 1, 0, 0); probe.clearRect(0, 0, W, H); probe.setTransform(res, 0, 0, res, pad * res, pad * res); probe.fillStyle = probe.strokeStyle = '#000'; draw(probe); const d = probe.getImageData(0, 0, W, H).data; let n = 0, on = 0; for (let i = 0; i < covered.length; i++) if (d[i * 4 + 3] > 127) { n++; on += covered[i]; } return n ? on / n : 0; };
  c.group({ x: pad, y: pad }, () => {
    if (full) { c.shape((g) => { g.beginPath(); g.roundRect(5, 5, 502, 502, 58); g.fill(); }, { fill: tones(paint(s.tile.color)), shade: 0, hi: 0, rim: 0, cast: null, line: 1.25 }); note(); }
    list.forEach((p, i) => {
      if (p.eye) { const g = c.g; g.save(); if (p.clip) { trace(g, p.clip); g.clip(); } drawEye(c, p.eye); g.restore(); return; }
      if (p.used) return;
      const clipped = (draw) => (g) => { g.save(); g.lineJoin = g.lineCap = 'round'; if (full) { g.beginPath(); g.roundRect(5, 5, 502, 502, 58); g.clip(); } else { g.beginPath(); g.rect(-9, -9, 530, 530); g.clip(); } if (p.clip) { trace(g, p.clip); g.clip(); } draw(g); if (p.bite) { g.globalCompositeOperation = 'destination-out'; trace(g, p.bite); g.fill(); } g.restore(); };
      const put = (draw, colour, box, o = {}) => {
        const least = Math.min(box.w, box.h), most = Math.max(box.w, box.h), form = clipped(draw), on = over(form), patch = on > 0.9, k = Math.max(0.42, Math.min(1, Math.sqrt(least * most) / 74)), key = hex(colour);
        c.shape(form, { fill: tones(colour), tint: shadow(colour), id: id(key), fit: solid(p) ? [30, 0.6] : [15, 0.42], line: patch ? k * 0.62 : k, ink: patch && (most < 15 || o.mark) ? null : patch ? mix(key, INK, 0.72) : INK, hi: least > 26 && !patch ? 0.5 : least > 40 ? 0.3 : 0, rim: patch ? 0 : 0.5, shade: patch && most < 30 ? 0 : patch ? 0.6 : 1, cast: patch ? null : [1.2 * k * 3, 2.6 * k * 3], castA: 0.24, ...o.shape }); note();
      };
      if (p.glyph || p.text !== undefined) {
        const ar = /[\u0600-\u06ff]/.test(p.glyph ?? p.text), size_ = p.glyph ? null : p.size; const draw = (g) => { if (p.glyph) { g.font = p.font; g.direction = 'rtl'; g.textAlign = 'left'; g.fillText(p.glyph, p.at[0], p.at[1]); } else { g.font = ar ? `800 ${size_}px Bhaijaan` : `800 ${size_}px 'Baloo 2'`; g.textAlign = p.anchor === 'middle' ? 'center' : p.anchor === 'end' ? 'right' : 'left'; g.fillText(p.text, p.at[0], p.at[1]); } };
        const col = own?.(p) ?? paint(p.fill), big = !size_ || size_ > 90; if (big) c.shape(Array.from({ length: 12 }, (_, k) => clipped((g) => { g.translate(0, k * 1.6); draw(g); })), { fill: mix(hex(col), INK, 0.35), shade: 0, hi: 0, rim: 0, line: 1.1, cast: null }); c.shape(clipped(draw), { fill: tones(col), tint: shadow(col), line: big ? 1 : 0.5, ink: big ? INK : null, hi: big ? 0.5 : 0, rim: 0, shade: big ? 1 : 0, cast: null, thr: 0.13 }); note(); return;
      }
      if (!p.subs) return; const inked = p.line && (hex(p.line.c) === LINE || (p.fill && hex(p.line.c) === hex(p.fill)));
      if (p.fill && p.fill[3] > 0.55) {
        const grow = p.line && inked && hex(p.line.c) !== LINE ? p.line.w : 0, col = own?.(p) ?? (hex(p.fill) === LINE ? [43, 20, 64] : paint(p.fill));
        if (hasFace && isCheek(p) && !p.clip) { const [x, y] = mid(p.box); c.glow(x, y, p.box.w * 0.62, hex(paint(p.fill, 1.5)), 0.85, p.box.h * 0.62); return; }
        put((g) => { trace(g, p.subs); g.fill(p.even ? 'evenodd' : 'nonzero'); if (grow) { g.lineWidth = grow; g.stroke(); } }, col, p.box);
      }
      if (p.line && p.line.c[3] > 0.5 && !(p.fill && inked)) {
        const dark = lum(p.line.c) < 0.3 || hex(p.line.c) === LINE, w = Math.max(p.line.w, p.inked ?? 0, 4);
        if (dark && w < 15) { const g = c.g; g.save(); g.fillStyle = g.strokeStyle = INK; clipped((q) => { trace(q, p.subs); q.lineWidth = Math.max(w * 0.95, 5); q.stroke(); })(g); g.restore(); note(); return; }
        put((g) => { trace(g, p.subs); g.lineWidth = w; g.stroke(); }, dark ? [60, 40, 90] : paint(p.line.c), { w: Math.min(p.box.w + w, w * 3), h: Math.min(p.box.h + w, 999) });
      }
    });
    if (face) {
      for (const [x, y, r] of face.cheeks ?? []) c.glow(x, y, r, '#FF6F91', 0.75, r * 0.72); for (const [x, y, r, o] of face.eyes ?? []) drawEye(c, { x, y, r, ...o });
      if (face.mouth) { const [x, y, w, h, o] = face.mouth, was = c.lw; c.lw = was * 0.62; c.mouth(x, y, w, h, o); c.lw = was; } if (face.grin) { const [x, y, w] = face.grin; c.line([[x - w, y - w * 0.2], [x, y + w * 0.35], [x + w, y - w * 0.2]], 0.8); }
      if (face.brow) for (const [x, y, r] of face.eyes) c.line([[x - r * 1.1, y - r * 1.35], [x + r * 0.9, y - r * 1.75]], 1.3);
    }
    if (brows) pairs(face?.eyes ? face.eyes.map(([x, y, r]) => ({ x, y, r })) : faces.map((p) => p.eye)).forEach(([a, b]) => { const r = Math.min(a.r, b.r), was = c.lw; if (r < 11) return; const Y = Math.min(a.y, b.y) - r * 1.86, on = (x) => c.g.getImageData(Math.round((x + pad) * res), Math.round((Y - r * 0.3 + pad) * res), 1, 1).data; if ([a, b].some((e) => { const d = on(e.x); return d[3] < 250 || lum(d) < 0.2; })) return; c.lw = was * Math.min(1, r / 20); c.brows(a.x - r * 0.1, b.x + r * 0.1, Math.min(a.y, b.y) - r * 1.86, r * 0.52, r * 0.16, 1.15); c.lw = was; });
  });
  outline(c, lw * 0.42); return c.canvas;
}
/** Trims a picture (or all the frames of a moving one, together) to what is drawn. */
export function trim(shots, m = 3) {
  let a = null; const cs = shots.map((c) => { const o = canvas(c.width, c.height); o.drawImage(c, 0, 0); return o; }), { width: W, height: H } = shots[0];
  for (const g of cs) { const d = g.getImageData(0, 0, W, H).data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { a ??= { x, y, r: x, b: y }; if (x < a.x) a.x = x; if (x > a.r) a.r = x; if (y < a.y) a.y = y; if (y > a.b) a.b = y; } }
  if (!a) return cs.map((g) => g.canvas); const box = { x: Math.max(0, a.x - m), y: Math.max(0, a.y - m), r: Math.min(W - 1, a.r + m), b: Math.min(H - 1, a.b + m) }; return cs.map((g) => crop(g.canvas, box));
}
