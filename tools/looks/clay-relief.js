// Clay Studio's models for single words: every shape of a drawing is rolled into its own lump of clay, pressed onto the
// ones below it, then photographed with the studio's camera and lamps (clay.js, tracer.js). Nothing here is a filter
// over a flat picture: each model has a real thickness, casts its own shadows and stands on the studio floor.
import { boxOf, hex, LINE, piecesOf } from './svg-pieces.js';
import { LIGHT, INK } from './clay.js';
import { canvas, crop, lab } from './paper2d.js';
import { glsl3, render } from './tracer.js';

/** The box of clay. A drawing's colours are pulled towards the nearest stick. */
export const STICKS = ['#FF7A66', '#F0523D', '#C93F35', '#FF9A3D', '#FFB52E', '#FFD65C', '#FFE9A8', '#7AD3B4', '#3FA97C', '#5DBB63', '#A6D96A', '#2B7A57', '#2F9C95', '#4F6BEB', '#8C9CFF', '#7CC4F2', '#BFE3F7', '#33479E', '#FF9DB0', '#FFC9D2', '#E2588F', '#8A5BD0', '#BFA2EE', '#FFF6EA', '#F3E4D0', '#F2C9A1', '#F8D2B2', '#E0A67C', '#C98A5E', '#9A5B3C', '#6E4230', '#8FA0BC', '#C6CFDD', '#5A6680', INK];
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), sticks = STICKS.map((h) => ({ b: un(h), l: lab(un(h)) })), memo = new Map();
export function stick(c, pull = 0.6) {
  const key = hex(c); if (memo.has(key)) return memo.get(key); if (key === LINE) return un(INK);
  const l = lab(c); let best = sticks[0], d = 9; for (const k of sticks) { const e = Math.hypot((k.l[0] - l[0]) * 0.8, k.l[1] - l[1], k.l[2] - l[2]); if (e < d) { d = e; best = k; } }
  const t = d < 0.11 ? pull : d < 0.17 ? pull * 0.5 : 0.12, out = c.slice(0, 3).map((v, i) => v + (best.b[i] - v) * t); memo.set(key, out); return out;
}
const LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });

/** How far a lump swells over its outline: a round one becomes a ball, a long one a rolled coil. (Solves lap u = -1, h = sqrt 4u.) */
function swell(m, w, h) {
  const levels = [{ m, w, h }]; while (Math.min(levels.at(-1).w, levels.at(-1).h) > 12) { const a = levels.at(-1), W = a.w >> 1, H = a.h >> 1, n = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * a.w + x * 2; n[y * W + x] = (a.m[i] + a.m[i + 1] + a.m[i + a.w] + a.m[i + a.w + 1]) / 4; } levels.push({ m: n, w: W, h: H }); }
  let u = null, pw = 0, ph = 0;
  for (let k = levels.length - 1; k >= 0; k--) {
    const { m: a, w: W, h: H } = levels[k], s = 4 ** k, n = new Float32Array(W * H);
    if (u) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = Math.min(pw - 1.001, Math.max(0, x / 2 - 0.25)), Y = Math.min(ph - 1.001, Math.max(0, y / 2 - 0.25)), i = Math.floor(X), j = Math.floor(Y), f = X - i, g = Y - j, q = j * pw + i; n[y * W + x] = (u[q] * (1 - f) + u[q + 1] * f) * (1 - g) + (u[q + pw] * (1 - f) + u[q + pw + 1] * f) * g; }
    const rounds = k > 2 ? 40 : k > 0 ? 16 : 8, om = k > 2 ? 1.6 : 1.3;
    for (let r = 0; r < rounds; r++) for (let c = 0; c < 2; c++) for (let y = 1; y < H - 1; y++) for (let x = 1 + ((y + c) & 1); x < W - 1; x += 2) { const i = y * W + x; if (a[i] < 0.5) { n[i] = 0; continue; } n[i] += om * ((n[i - 1] + n[i + 1] + n[i - W] + n[i + W] + s) / 4 - n[i]); }
    u = n; pw = W; ph = H;
  }
  for (let i = 0; i < u.length; i++) u[i] = Math.sqrt(4 * Math.max(0, u[i])); return u;
}
/** Blurs heights inside a lump only, so that it lies smoothly over what is under it. */
function settle(b, m, w, h, r) {
  if (r < 1) return b; let v = b.slice(), g = m.slice(); const t = new Float32Array(w * h), run = (a) => { for (const [n, len, st, sk] of [[h, w, 1, w], [w, h, w, 1]]) { for (let j = 0; j < n; j++) { let s = 0, o = j * sk; for (let i = -r; i <= r; i++) if (i >= 0 && i < len) s += a[o + i * st]; for (let i = 0; i < len; i++) { t[o + i * st] = s / (2 * r + 1); const p = i - r, q = i + r + 1; if (p >= 0) s -= a[o + p * st]; if (q < len) s += a[o + q * st]; } } a.set(t); } };
  for (let i = 0; i < v.length; i++) v[i] *= g[i]; for (let k = 0; k < 2; k++) { run(v); run(g); } for (let i = 0; i < v.length; i++) v[i] = g[i] > 0.001 ? v[i] / g[i] : 0; return v;
}
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

/** The model on its board: colours and heights. K dots to one unit of the drawing. */
export class Board {
  constructor(w = 560, h = 560, K = 1.25, pad = 24) { this.W = Math.round(w * K); this.H = Math.round(h * K); this.K = K; this.pad = pad; this.z = new Float32Array(this.W * this.H); this.c = new Float32Array(this.W * this.H * 4); this.g = canvas(this.W, this.H); }
  /** draw(g) paints the outline in any solid colour, in drawing units. fat: how much it swells; most: its greatest height; flat: a rolled-out sheet. */
  add(draw, color, { fat = 0.92, most = 150, flat = 0, press = true, id = 1 } = {}) {
    const { W, H, K, g } = this; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(K, 0, 0, K, this.pad * K, this.pad * K); g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = g.lineCap = 'round'; draw(g);
    const d = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return; x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2); const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Float32Array(w * h), under = new Float32Array(w * h); let area = 0, on = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y + y0) * W + x + x0, a = d[i * 4 + 3] / 255; m[y * w + x] = a; under[y * w + x] = this.z[i]; area += a; if (this.z[i] > 0) on += a; }
    const s = swell(m, w, h); let top = 0; for (const v of s) if (v > top) top = v; const patch = on / area > 0.86 && press, size = Math.sqrt(area) / K;
    const up = (patch ? 0.42 : fat) / K, cap = flat || Math.min(most, patch ? 5 + size * 0.1 : most), base = settle(under, m, w, h, Math.round(Math.min(26, size * (patch ? 0.05 : 0.16)) * K));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x, a = m[j]; if (a < 0.5) continue; const i = (y + y0) * W + x + x0; let v = s[j] * up; v = flat ? flat * Math.min(1, 1 - (1 - Math.min(1, v / (flat * 0.9))) ** 2) : cap * Math.tanh(v / cap); const e = Math.min(1, s[j] / K / 3);
      this.z[i] = smax(base[j] + v, under[j] + Math.min(1.2, v), 2) ; const f = this.c, k = i * 4; f[k] = color[0]; f[k + 1] = color[1]; f[k + 2] = color[2]; f[k + 3] = id * e; }
  }
  /** Heights as one smooth field: above 0 the thickness, below 0 the distance to the edge. World: 1 unit = 200 of the drawing. */
  texture() {
    const { W, H, z, c, K } = this, n = W * H, out = new Float32Array(n * 4), far = new Float32Array(n).fill(1e9);
    for (let i = 0; i < n; i++) if (z[i] > 0) far[i] = 0;
    const s2 = Math.SQRT2; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!far[i]) continue; let v = far[i]; if (x) v = Math.min(v, far[i - 1] + 1); if (y) { v = Math.min(v, far[i - W] + 1); if (x) v = Math.min(v, far[i - W - 1] + s2); if (x < W - 1) v = Math.min(v, far[i - W + 1] + s2); } far[i] = v; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (!far[i]) continue; let v = far[i]; if (x < W - 1) v = Math.min(v, far[i + 1] + 1); if (y < H - 1) { v = Math.min(v, far[i + W] + 1); if (x < W - 1) v = Math.min(v, far[i + W + 1] + s2); if (x) v = Math.min(v, far[i + W - 1] + s2); } far[i] = v; }
    // The clay's own softness: heights are smoothed a little, so no edge is sharper than a thumb would leave it.
    const soft = z.slice(); for (let p = 0; p < 2; p++) { const t = soft.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!z[i]) continue; let v = 0, w = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = i + b * W + a; if (z[j]) { v += t[j]; w++; } } soft[i] = v / w; } }
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const v = Math.max(0, Math.min(255, c[i * 4 + k])); out[i * 4 + k] = LIN[Math.round(v)]; } out[i * 4 + 3] = z[i] > 0 ? soft[i] / 200 : (-far[i] + 0.5) / K / 200 * 0.93; }
    const done = new Uint8Array(n); for (let i = 0; i < n; i++) done[i] = z[i] > 0 ? 1 : 0;
    for (let p = 0; p < 3; p++) { const add = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (done[i]) continue; for (const j of [i - 1, i + 1, i - W, i + W]) if (done[j]) { for (let k = 0; k < 3; k++) out[i * 4 + k] = out[j * 4 + k]; add.push(i); break; } } for (const i of add) done[i] = 1; }
    return { w: W, h: H, data: out };
  }
  /** The thickness map again, spread outwards: see GLSL above. */
  textures() {
    const t = this.texture(), { w: W, h: H, data } = t, n = W * H; let a = new Float32Array(n), at = 0; for (let i = 0; i < n; i++) a[i] = data[i * 4 + 3] > 0 ? data[i * 4 + 3] : -9;
    const grow = (v, r) => { const o = new Float32Array(n), q = new Int32Array(Math.max(W, H) + 1); for (const [cnt, len, st, sk] of [[H, W, 1, W], [W, H, W, 1]]) { for (let j = 0; j < cnt; j++) { const b = j * sk; let h = 0, e = 0; for (let i = 0; i < len + r; i++) { if (i < len) { const x = v[b + i * st]; while (e > h && v[b + q[e - 1] * st] <= x) e--; q[e++] = i; } const m = i - r; if (m >= 0) { while (q[h] < m - r) h++; o[b + m * st] = v[b + q[h] * st]; } } } v = o.slice(); } return v; };
    const near = new Float32Array(n * 4), wide = new Float32Array(n * 4); [2, 5, 11, 23, 47, 95].forEach((r, i) => { a = grow(a, r - at); at = r; const out = i < 4 ? near : wide; for (let j = 0; j < n; j++) out[j * 4 + (i % 4)] = a[j]; });
    return [t, { w: W, h: H, data: near }, { w: W, h: H, data: wide }];
  }
  /** The lowest and highest rows with clay on them, in drawing units. */
  span() { let a = this.H, b = 0; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x += 2) if (this.z[y * this.W + x] > 0) { if (y < a) a = y; if (y > b) b = y; } return [a / this.K - this.pad, b / this.K - this.pad]; }
}
const GLSL = `
#define STEPS 420
#define NEAR .0045
uniform float uFloor; uniform vec2 uHalf; uniform vec2 uDot;
// uT0: colour, and the thickness here (below 0: how far outside). uT1, uT2: the greatest thickness within 2, 5, 11, 23 and 47, 95 dots:
// where the ray is above all of it, it can safely jump that far.
vec2 map(vec3 p){ vec2 r=vec2(p.y-uFloor,0.); vec2 u=p.xy/(uHalf*2.)+.5; vec2 c=clamp(u,.002,.998); float o=length((u-c)*uHalf*2.);
 if(o>.05){ U(r,o+.02,50.); return r; }
 vec2 t=vec2(c.x,1.-c.y); float z=abs(p.z),a=textureLod(uT0,t,0.).a; vec4 m=z-textureLod(uT1,t,0.); vec2 n=z-textureLod(uT2,t,0.).xy; float k=uDot.x;
 float far=max(max(max(min(m.x,k),min(m.y,4.*k)),max(min(m.z,10.*k),min(m.w,22.*k))),max(min(n.x,46.*k),min(n.y,94.*k)));
 float d=a>0.?max(far,min((z-a)*.36,k)):max(far,-a); U(r,d,50.); return r; }
void material(float id,vec3 p,inout Mat m){ m.rough=.66; m.spec=.5; m.sss=.15; m.bump=1.;
 if(id<.5){ m.col=${glsl3('#F6E7D6')}; m.bump=0.; m.sss=0.; m.spec=.0; m.rough=1.; return; }
 vec2 u=p.xy/(uHalf*2.)+.5; m.col=texture(uT0,vec2(u.x,1.-u.y)).rgb; float l=dot(m.col,vec3(.3,.6,.1)); if(l<.05){ m.rough=.5; m.spec=.7; m.sss=0.; m.bump=.5; }
 m.col*=.93+.14*fbm(p*2.2); }`;
/** Photographs a board. Returns a see-through picture with its shadow on the floor. */
export async function shoot(board, { size = 440, spp = 96, stand = true, floor, tilt = 0.17, width = size, height = size, view } = {}) {
  const w = board.W / board.K, h = board.H / board.K, hw = w / 400, hh = h / 400, low = floor ?? (stand ? hh - (board.span()[1] + board.pad) / 200 : -9), dist = 24;
  const scene = { ...LIGHT, cam: [0, Math.sin(tilt) * dist, Math.cos(tilt) * dist], target: [0, 0, 0], fov: 2 * Math.atan((view ?? Math.max(hw, hh) * 1.06) / dist), aperture: 0, glsl: GLSL, textures: board.textures(), values: { uFloor: low, uHalf: [hw, hh], uDot: [1 / board.K / 200, 0] } };
  return render(scene, { width, height, spp, mode: 2, type: 'canvas' });
}
const path = (t, subs) => { t.beginPath(); for (const s of subs) { s.p.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); if (s.closed) t.closePath(); } };
/** Rolls a drawing's shapes onto a board, back to front. */
export function build(s, f = 0, { K = 1.25, plaque = true, own, board } = {}) {
  const b = new Board(560, 560, K), full = s.tile?.full && plaque, slab = (t) => { t.beginPath(); t.roundRect(4, 4, 504, 504, 54); t.fill(); }; if (full || board) b.add(slab, board ? un(board) : stick(s.tile.color), { flat: 26 });
  for (const p of s.pieces) {
    if (p.frame !== null && p.frame !== f) continue;
    const cut = (draw) => (t) => { t.save(); if (full) { t.beginPath(); t.roundRect(10, 10, 492, 492, 50); t.clip(); } if (p.clip) { path(t, p.clip); t.clip(); } draw(t); if (p.bite) { t.globalCompositeOperation = 'destination-out'; path(t, p.bite); t.fill(); } t.restore(); };
    if (p.glyph) { b.add((t) => { t.font = p.font; t.direction = 'rtl'; t.textAlign = 'left'; t.fillText(p.glyph, p.at[0], p.at[1]); }, p.fill, { fat: 0.95 }); continue; }
    if (p.text !== undefined) { b.add(cut((t) => { const ar = /[\u0600-\u06ff]/.test(p.text); t.font = `${ar ? 800 : 700} ${p.size}px ${ar ? 'Bhaijaan' : 'Fredoka'}`; t.textAlign = p.anchor === 'middle' ? 'center' : p.anchor === 'end' ? 'right' : 'left'; t.fillText(p.text, p.at[0], p.at[1]); }), stick(p.fill), { fat: 0.9 }); continue; }
    if (!p.subs) continue; const big = Math.max(p.box.w, p.box.h), inked = p.line && (hex(p.line.c) === LINE || (p.fill && hex(p.line.c) === hex(p.fill)));
    if (p.fill && p.fill[3] > 0.55) { const grow = inked ? p.line.w : (p.inked ?? 0); b.add(cut((t) => { path(t, p.subs); t.fill(p.even ? 'evenodd' : 'nonzero'); if (grow) { t.lineWidth = grow; t.stroke(); } }), own?.(p) ?? stick(p.fill), { fat: full ? 0.5 : 0.92, most: full ? 40 : 150 }); }
    if (p.line && p.line.c[3] > 0.5 && !(p.fill && inked)) { const w = Math.max(p.line.w + (p.inked ? p.inked - p.line.w : 0), 4.5); b.add(cut((t) => { path(t, p.subs); t.lineWidth = w; t.stroke(); }), stick(p.line.c), { fat: 0.8 }); }
  }
  return b;
}
/** Trims a picture to its model, with a little room for the shadow, which fades out before the edge. */
export function trim(shots) {
  let a = null; const im = shots.map((c) => c.getContext('2d').getImageData(0, 0, c.width, c.height)), { width: W, height: H } = shots[0];
  for (const { data: d } of im) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 200) { a ??= { x, y, r: x, b: y }; if (x < a.x) a.x = x; if (x > a.r) a.r = x; if (y < a.y) a.y = y; if (y > a.b) a.b = y; }
  if (!a) return shots; const m = Math.round(Math.max(a.r - a.x, a.b - a.y) * 0.07), box = { x: Math.max(0, a.x - m), y: Math.max(0, a.y - 2), r: Math.min(W - 1, a.r + m), b: Math.min(H - 1, a.b + m) };
  return shots.map((c, i) => { const d = im[i].data, f = (v, e) => Math.min(1, Math.max(0, v / e)); for (let y = box.y; y <= box.b; y++) for (let x = box.x; x <= box.r; x++) { const k = (y * W + x) * 4 + 3; if (d[k] > 200 || (x >= a.x && x <= a.r && y <= a.b)) continue; const t = Math.min(f(x - box.x, m), f(box.r - x, m), f(box.b - y, m)); d[k] *= t * t * (3 - 2 * t); } c.getContext('2d').putImageData(im[i], 0, 0); return crop(c, box); });
}
/** The old landscapes were washes of pale colour: here each big sheet, back to front, is a rolled-out slab of clay. */
const SHEETS = { farm: ['#7CC4F2', '#FFD65C', '#5DBB63'], garden: ['#BFE3F7', '#A6D96A', '#5DBB63'], park: ['#7CC4F2', '#FFB52E', '#5DBB63'], road: ['#BFE3F7', '#7D8AA8'], kitchen: ['#FFE9A8', '#7AD3B4', '#F2C9A1'], playroom: ['#FFC9D2', '#8C9CFF'], space: ['#33479E'], stage: ['#FFE9A8', '#F0523D', '#C98A5E'], sea: ['#4F6BEB', '#BFE3F7', '#FFD65C'] };
/** A whole landscape, seen straight on, filling its picture. */
export async function landscape(url, { width = 1000, spp = 160 } = {}) {
  const s = await piecesOf(url, { smooth: true }), b = new Board(s.w + 48, s.h + 48, 1.7), sheets = SHEETS[/([\w-]+)\.svg/.exec(url)[1]] ?? []; let nth = 0;
  b.add((t) => t.fillRect(-24, -24, s.w + 48, s.h + 48), un(sheets[0] ?? '#FFE9A8'), { flat: 12 });
  for (const p of s.pieces) {
    if (!p.subs || (p.frame !== null && p.frame !== 0)) continue; const open = p.line && p.subs.every((q) => !q.closed), c = open || !p.fill ? p.line?.c : p.fill, wide = p.fill && p.box.w > 490 && p.box.h > 14; if (!c || c[3] < 0.3) continue;
    const colour = wide && sheets[nth] ? un(sheets[nth++]) : stick(c, 0.75), low = wide && p.box.x <= 1 && p.box.y + p.box.h > s.h - 4;
    b.add((t) => { t.save(); if (p.clip) { path(t, p.clip); t.clip(); } path(t, p.subs); if (p.fill && !open) t.fill(p.even ? 'evenodd' : 'nonzero'); if (p.line) { t.lineWidth = Math.max(3, p.line.w); t.stroke(); } if (low) { t.fillRect(-24, s.h - 12, s.w + 48, 40); } t.restore(); }, colour, wide ? { flat: 9 } : { fat: 0.6, most: 26 });
  }
  const crop_ = 7, height = Math.round((width * s.h) / s.w); return { shots: [await shoot(b, { width, height, spp, stand: false, tilt: 0, view: (s.h / 2 - crop_) / 200 })], sec: 0 };
}
export async function model(url, opts = {}) {
  const s = typeof url === 'string' ? await piecesOf(url, { smooth: true }) : url, shots = [];
  for (let f = 0; f < s.frames; f++) shots.push(await shoot(build(s, f, opts), opts));
  return { shots: trim(shots), sec: s.sec };
}
export { boxOf };
