// Clay Studio's own things: the table and its toys, Bunny's poses (film strips, 6 pictures each), slabs, buttons, tablets, the
// studio's ledges and its props. `node tools/looks/set.mjs clay [name…]` makes them.
import { CLAY, ID, LIGHT, INK, material } from './clay.js';
import { shapes, toys } from './clay-toys.js';
import { model } from './clay-relief.js';
import { glsl3, hex, render } from './tracer.js';
import { canvas } from './paper2d.js';

const F = 'Fredoka', A = 'Bhaijaan', un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dir = (t) => [0, Math.sin(t), Math.cos(t)], HOME = 0.77, FRONT = 0.17;
/** Photographs a model by itself. see: how much of the set's height fits in the picture; at: what the camera looks at. */
const shot = (map, { see = 1.6, at = [0, 0.5, 0], tilt = FRONT, w = 440, h = w, spp = 200, floor = '#F6E7D6', more = {}, extra = '' } = {}) => {
  const d = dir(tilt).map((v, i) => at[i] + v * 24);
  return render({ ...LIGHT, cam: d, target: at, fov: 2 * Math.atan(see / 2 / 24), aperture: 0, glsl: shapes + toys + BUNNY + map + material(floor, extra), ...more }, { width: w, height: h, spp, mode: 2, type: 'canvas' });
};
/** Bunny. hl, hr: where each hand is; head: tilt, turn, nod; ear: how far each one bends; eyes 0 open, 1 happy, 2 asleep. */
const BUNNY = `
void hare(inout vec2 r,vec3 p,vec3 hl,vec3 hr,float lean,vec3 hd,vec2 ear,float eyes,float sq){
 p.y/=sq; p.xz*=sqrt(sq); float bd=length(p-vec3(0,1.1,0))-1.75; if(bd>.4){ U(r,bd*.8,${ID.cream}); return; }
 vec3 q=p; q.xy=rot(lean)*q.xy;
 float body=smin(ell(q-vec3(0,.52,0),vec3(.44,.5,.40)),ell(q-vec3(0,.84,0),vec3(.3,.34,.28)),.18);
 vec3 s=vec3(abs(q.x),q.yz); float feet=ell(s-vec3(.25,.11,.24),vec3(.19,.12,.28)),tail=sph(q-vec3(0,.38,-.44),.15);
 float arms=min(cone(q,vec3(-.29,.86,.06),hl,.105,.13),cone(q,vec3(.29,.86,.06),hr,.105,.13));
 U(r,min(smin(body,arms,.05),min(feet,tail)),${ID.cream}); U(r,ell(q-vec3(0,.52,.24),vec3(.28,.32,.2)),${ID.pink});
 vec3 h=q-vec3(0,1.32,.03); h.xy=rot(hd.x)*h.xy; h.xz=rot(hd.y)*h.xz; h.yz=rot(hd.z)*h.yz; vec3 hs=vec3(abs(h.x),h.yz);
 float head=smin(ell(h,vec3(.5,.43,.42)),ell(hs-vec3(.2,-.13,.2),vec3(.26,.2,.24)),.14);
 float e=h.x<0.?ear.x:ear.y; vec3 eb=vec3(.2,.32,-.03),em=eb+vec3(.06+.1*e,.4,-.02),et=em+vec3(.02+.5*e,.36-.42*e,.02+.1*e);
 U(r,smin(head,smin(cone(hs,eb,em,.1,.155),cone(hs,em,et,.155,.1),.05),.07),${ID.cream});
 U(r,smin(cone(hs-vec3(0,0,.085),eb+vec3(.01,.1,0),em,.05,.09),cone(hs-vec3(0,0,.085),em,et-vec3(0,.05,0),.09,.05),.04),${ID.pink});
 if(eyes<.5||eyes>2.5){ float up=eyes>2.5?.035:0.; U(r,ell(hs-vec3(.19,.035+up,.395),vec3(.066,.086,.04)),91.); U(r,sph(hs-vec3(.19-.02*sign(h.x),.072+up*1.4,.437),.019),${ID.cream}); }
 else { vec3 w=hs-vec3(.19,eyes>1.5?.09:.0,eyes>1.5?.41:.405); float arc=length(vec2(length(w.xy)-.075,w.z*.6))-.021; U(r,max(arc,eyes>1.5?w.y:-w.y),91.); }
 U(r,ell(hs-vec3(.36,-.09,.33),vec3(.085,.06,.045)),${ID.coral}); U(r,ell(h-vec3(0,-.055,.455),vec3(.058,.042,.045)),${ID.coral});
 vec3 mo=hs-vec3(.05,-.115,.455); U(r,max(length(vec2(length(mo.xy)-.05,mo.z))-.014,mo.y),91.);
 if(eyes>.5&&eyes<1.5) U(r,ell(h-vec3(0,-.185,.43),vec3(.055,.05,.03)),${ID.red});
}`;
const v = (...n) => (n.length > 1 ? `vec${n.length}(` : '(') + n.map((x) => x.toFixed(3)).join(',') + ')', mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const REST = { l: [-0.5, 0.44, 0.2], r: [0.5, 0.44, 0.2], lean: 0, head: [0, 0, 0], ear: [0.05, 0.3], eyes: 0, sq: 1, y: 0 };
const pose = (o) => { o = { ...REST, ...o }; return `hare(b,p-vec3(${(o.x ?? 0).toFixed(3)},${o.y.toFixed(3)},0.),${v(...o.l)},${v(...o.r)},${v(o.lean)},${v(...o.head)},${v(...o.ear)},${o.eyes.toFixed(1)},${v(o.sq)});`; };
/** Six pictures side by side, played forwards and back. */
async function strip(frames, o) { const w = o.w, h = o.h, c = canvas(w * frames.length, h); for (const [i, f] of frames.entries()) c.drawImage(await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); ${f} return r; }`, o), i * w, 0); fade(c, w); return { shots: [c.canvas], quality: 0.8 }; }
/** Shadows end softly before the edge of the picture. */
function fade(c, w = c.canvas.width) { const { width: W, height: H } = c.canvas, im = c.getImageData(0, 0, W, H), d = im.data, m = w * 0.07; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4 + 3; if (!d[k] || d[k] > 235) continue; const u = x % w, t = Math.min(1, Math.min(u, w - 1 - u, y, H - 1 - y) / m); d[k] *= t * t * (3 - 2 * t); } c.putImageData(im, 0, 0); return c; }
const six = (fn) => Array.from({ length: 6 }, (_, i) => `PUT(${fn(i / 5, i).replace(/;$/, '')},1.)`), STRIP = { w: 330, h: 450, see: 3.22, at: [0, 1.38, 0], spp: 170 };
const POSES = {
  wave: (t) => pose({ r: mix([0.72, 1.18, 0.24], [0.5, 1.34, 0.26], t), head: [0.05 - 0.05 * t, 0, 0], ear: [0.02, 0.35 - 0.1 * t], lean: 0.02 * t }),
  idle: (t, i) => pose({ sq: 1 - 0.018 * t, head: [0.03 * t, 0.04 * t, 0], ear: [0.05, 0.3 + (i > 3 ? 0.12 : 0)], eyes: 0 }),
  listen: (t) => pose({ r: mix([0.56, 1.5, 0.14], [0.54, 1.47, 0.16], t), head: [-0.16 - 0.05 * t, -0.1, 0], ear: [0.5, 0.02 + 0.08 * t], lean: -0.04 }),
  point: (t) => pose({ r: mix([0.8, 1.0, 0.3], [0.9, 1.03, 0.3], t), l: [-0.42, 0.52, 0.32], head: [0.06, 0.34, 0], ear: [0.05, 0.25 + 0.1 * t], lean: 0.05 * t }),
  think: (t) => pose({ r: [0.17, 1.05, 0.5], l: [-0.1, 0.66, 0.44], head: [0.12 + 0.05 * t, -0.12, -0.06], ear: [0.3, 0.55 - 0.06 * t], eyes: 3 }),
  cheer: (t) => { const u = Math.sin((t * Math.PI) / 2), land = t < 0.1; return pose({ l: mix([-0.6, 1.22, 0.24], [-0.56, 1.46, 0.2], u), r: mix([0.6, 1.22, 0.24], [0.56, 1.46, 0.2], u), y: 0.34 * u, sq: land ? 0.88 : 1 + 0.05 * u, head: [0, 0, -0.05], ear: [0.02 + 0.3 * (1 - u), 0.1 + 0.3 * (1 - u)], eyes: 1 }); },
};
const LYING = (t) => `{ vec3 k=p-vec3(-.66,.13,-.02); U(r,ell(k,vec3(.66,.2,.5))*.8,${ID.peri}); }
 { vec2 b=vec2(1e3,0.); vec3 q=p-vec3(.86,.40,-.02); q.xy=rot(-1.45)*q.xy; hare(b,q,vec3(-.32,.62,.42),vec3(.30,.96,.46),0.,vec3(.05,0.,0.),vec2(.05,.5),2.,1.); U(r,b.x,b.y); }
 { vec3 k=p-vec3(.56,.36,0.); float d=ell(k,vec3(.80,${(0.54 + 0.035 * t).toFixed(3)},.84)); d=smin(d,ell(p-vec3(.6,.02,.05),vec3(.95,.2,.86)),.24); U(r,d*.8,${ID.butter}); U(r,(length(vec2(ell(k,vec3(.81,${(0.55 + 0.035 * t).toFixed(3)},.85)),p.x-.03))-.05)*.7,${ID.cream}); }`;

/* ---------- Slabs and buttons: photographed from above. The middle is exactly the colour the style sheet uses. ---------- */
const TOP = { keyDir: [-0.5, 1.05, -0.62], keySize: 0.42 };
async function level(scene, colour, w, h, spp, view) {
  const c = await render({ ...LIGHT, ...TOP, cam: [0, 40, 0.4], target: [0, 0, 0], fov: 2 * Math.atan(view / 2 / 40), aperture: 0, glsl: scene }, { width: w, height: h, spp, mode: 2, type: 'canvas' });
  const g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, w, h), d = im.data, to = un(colour), mid = [0, 0, 0]; let n = 0;
  for (let y = Math.floor(h * 0.42); y < h * 0.58; y++) for (let x = Math.floor(w * 0.42); x < w * 0.58; x++, n++) for (let k = 0; k < 3; k++) mid[k] += d[(y * w + x) * 4 + k];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, (d[i + k] * to[k]) / (mid[k] / n));
  g.putImageData(im, 0, 0); return c;
}
const only = (colour, map, bump = 0.5) => `${shapes}${map} void material(float id,vec3 p,inout Mat m){ m.rough=.7; m.spec=.35; m.sss=.1; m.bump=${bump}; m.col=${glsl3(colour)}; }`;
/** 1 unit = 100 px of the screen. A slab with thumb-round corners; its shadow falls to the lower right. */
const slab = (colour) => async () => ({ shots: [soften(await level(only(colour, `vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); float d=box(p-vec3(0,.02,0),vec3(.50,.11,.50),.1); vec3 q=abs(p)-vec3(.5,.11,.5)+.2; d=max(d,length(max(q.xz,0.))-.2); U(r,smax(d,-1e3,.01),50.); return r; }`), colour, 264, 264, 200, 1.32))], quality: 0.86 });
const disc = (colour) => async () => ({ shots: [soften(await level(only(colour, `vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); U(r,cyl(p-vec3(0,.04,0),.13,.5,.1)+.02*smoothstep(.38,.30,length(p.xz)),50.); return r; }`), colour, 264, 264, 200, 1.2))], quality: 0.84 });
/** Fades what is left of a shadow at the picture's edge. */
function soften(c) { const g = c.getContext('2d', { willReadFrequently: true }), { width: W, height: H } = c, im = g.getImageData(0, 0, W, H), d = im.data, m = 12; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4 + 3; if (d[k] > 235) continue; const t = Math.min(1, Math.min(x, y, W - 1 - x, H - 1 - y) / m); d[k] *= t; } g.putImageData(im, 0, 0); return c; }
/** What light does to plain clay, as black and white you can lay over any colour. */
function shading(c, base, { gain = 1 } = {}) {
  const { width: W, height: H } = c, d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, r = new Float32Array(W * H), g = canvas(W, H), im = g.createImageData(W, H);
  for (let i = 0; i < r.length; i++) r[i] = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3 / base(i) - 1;
  // Few steps of light and two plain colours: the picture packs small.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H) { v += r[Y * W + X]; n++; } } v = (v / n) * gain; const i = (y * W + x) * 4, dark = v < 0; im.data[i] = im.data[i + 1] = dark ? 24 : 255; im.data[i + 2] = dark ? 60 : 255; im.data[i + 3] = Math.min(255, Math.round((dark ? -v : v * 1.6) * 64) * 4); }
  g.putImageData(im, 0, 0); return g.canvas;
}
const wall = (colour, body) => `${shapes}${body} void material(float id,vec3 p,inout Mat m){ m.rough=.8; m.spec=.2; m.sss=0.; m.bump=.55; m.col=${glsl3(colour)}; }`;

/** Cuts a picture down to its model with room on every side, where the shadow dies away completely. */
function cutAround([c], room = 0.13) {
  const g = c.getContext('2d', { willReadFrequently: true }), { width: W, height: H } = c, im = g.getImageData(0, 0, W, H), d = im.data; let a = W, b = H, r = 0, e = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 235) { if (x < a) a = x; if (x > r) r = x; if (y < b) b = y; if (y > e) e = y; }
  const m = Math.round(Math.min(Math.max(r - a, e - b) * room, a, b, W - 1 - r, H - 1 - e)), x0 = a - m, y0 = b - m, w = r - a + 1 + 2 * m, h = e - b + 1 + 2 * m, o = canvas(w, h), out = o.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y + y0) * W + x + x0) * 4, q = (y * w + x) * 4; for (let i = 0; i < 4; i++) out.data[q + i] = d[k + i]; if (d[k + 3] <= 235) { const t = Math.min(1, Math.min(x, y, w - 1 - x, h - 1 - y) / m); out.data[q + 3] = d[k + 3] * t * t * (3 - 2 * t); } }
  o.putImageData(out, 0, 0); return [o.canvas];
}

export const art = {
  // Home: seen from above, as you would lean over the table.
  'home/table': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y+.5,0.); vec3 t=p/vec3(1.,1.,1.18); U(r,cyl(t-vec3(0,-.22,0),.24,2.2,.16)*.85,${ID.cream}); return r; }`, { see: 4.7, at: [0, -0.16, 0], tilt: 0.7, w: 1180, h: 1000 })]), quality: 0.82 }),
  ...Object.fromEntries(Object.entries({ blocks: [2, 0.5], drum: [1.75, 0.42], ball: [1.6, 0.42], rings: [1.85, 0.5], night: [1.8, 0.5] }).map(([n, [see, y]]) => [`home/${n}`, async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); PUT(${n}(b,p),1.) return r; }`, { see, at: [0, y, 0], tilt: HOME, w: 380, spp: 260, more: { textures: [{ text: 'ب', font: A, weight: 800, rtl: true }, { text: 'B', font: F }, { text: '3', font: F }] } })]), quality: 0.84 })])),
  'home/bunny': () => strip(six(POSES.wave), { ...STRIP, w: 300, h: 460, tilt: HOME - 0.12, see: 2.9, at: [0.04, 1.02, 0] }),
  'home/start': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y+.3,0.); p.yz=rot(.3)*p.yz; U(r,box(p,vec3(1.86,.27,.62),.26),${ID.red}); return r; }`, { see: 2.1, at: [0, 0, 0], tilt: HOME, w: 1180, h: 520 })]), quality: 0.82 }),
  ...Object.fromEntries(['butter', 'mint'].map((c) => [`home/card-${c}`, async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y+.2,0.); p.yz=rot(.3)*p.yz; U(r,box(p,vec3(.92,.17,1.),.16),${ID[c]}); return r; }`, { see: 2.4, at: [0, 0, 0], tilt: HOME, w: 720, h: 640 })]), quality: 0.82 })])),
  'home/picks': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y+.1,0.); float k=clamp(floor(p.x/.38+1.),-1.,2.)-.5; vec3 q=p-vec3(k*.38,0,0); U(r,box(q,vec3(.155,.1,.2),.09)*.8,k<-1.?${ID.coral}:(k<0.?${ID.cream}:(k<1.?${ID.blue}:${ID.pink}))); return r; }`, { see: 0.84, at: [0, 0, 0], tilt: HOME, w: 520, h: 230 })]), quality: 0.84 }),
  'home/key': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); float d=min(length(p.xz-vec2(0,-.12))-.13,max(abs(p.x)-.05-.1*smoothstep(-.1,.4,p.z),abs(p.z-.14)-.2)); float h=max(d,abs(p.y)-.06); U(r,h*.7,${ID.cream}); return r; }`, { see: 0.8, at: [0, 0, 0], tilt: 1.2, w: 160 })]), quality: 0.84 }),

  // Bunny: real poses, six pictures each.
  ...Object.fromEntries(Object.entries(POSES).map(([n, fn]) => [`bunny/${n}`, () => strip(six(fn), STRIP)])),
  'bunny/sleep': () => strip(Array.from({ length: 6 }, (_, i) => LYING(i / 5)), { w: 460, h: 250, see: 1.75, at: [-0.02, 0.58, 0], spp: 200 }),

  // Cards, buttons and labels.
  ...Object.fromEntries(Object.entries({ white: '#FFFAF2', coral: '#D8412F', butter: '#FFD65C', mint: '#7AD3B4', peri: '#8C9CFF', blue: '#4A5FD8', pink: '#FF9DB0', sand: '#F2C9A1', pale: '#DDE3FF', night: '#33479E' }).map(([n, c]) => [`ui/slab-${n}`, slab(c)])),
  ...Object.fromEntries(Object.entries({ white: '#FFF6EA', coral: '#F0523D', butter: '#FFD65C', mint: '#7AD3B4', blue: '#4F6BEB', pink: '#FF9DB0', green: '#2F8F68' }).map(([n, c]) => [`ui/disc-${n}`, disc(c)])),
  'ui/tablet': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); p.yz=rot(.2)*p.yz; U(r,box(p-vec3(0,.42,0),vec3(.58,.42,.09),.085),${ID.cream}); return r; }`, { see: 1.3, at: [0, 0.4, 0], w: 560, h: 440 })]), quality: 0.84 }),
  'ui/podium': async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y,0.); U(r,cyl(p-vec3(0,.42,0),.4,1.2,.14),${ID.peri}); U(r,tor(p-vec3(0,.13,0),1.2,.12),${ID.cream}); return r; }`, { see: 1.9, at: [0, 0.4, 0], w: 960, h: 560 })]), quality: 0.82 }),
  ...Object.fromEntries([['starC(q,.3)', 'red'], ['sph(q,.2)', 'blue'], ['box(q,vec3(.26,.12,.1),.09)', 'green'], ['starC(q,.3)', 'pink'], ['sph(q,.2)', 'orange'], ['box(q,vec3(.24,.13,.1),.09)', 'cream']].map(([d, c], i) => [`ui/bit-${i + 1}`, async () => ({ shots: cutAround([await shot(`vec2 map(vec3 p){ vec2 r=vec2(p.y+9.,0.); vec3 q=p; q.xy=rot(${(i * 0.5 - 0.8).toFixed(2)})*q.xy; q.xz=rot(.35)*q.xz; U(r,${d},${ID[c]}); return r; }`, { see: 0.72, at: [0, 0, 0], w: 110, spp: 200 })]), quality: 0.84 })])),
  // Thumb-marks and small dents, for any flat colour; it repeats without a seam.
  'ui/grain': async () => { const n = 420, over = 60, m = n + over, c = await render({ ...LIGHT, ...TOP, cam: [0, 40, 0.4], target: [0, 0, 0], fov: 2 * Math.atan(2.4 / 40), aperture: 0, glsl: wall('#B9B2AC', 'vec2 map(vec3 p){ return vec2(p.y,1.); }') }, { width: m, height: m, spp: 420, mode: 0, type: 'canvas' }), s = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, m, m), o = canvas(n, n), im = o.createImageData(n, n), at = (x, y, k) => s.data[(y * m + x) * 4 + k];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let k = 0; k < 4; k++) { const fx = x < over ? x / over : 1, fy = y < over ? y / over : 1, X = x < over ? x + n : x, Y = y < over ? y + n : y; im.data[(y * n + x) * 4 + k] = (at(x, y, k) * fx + at(X, y, k) * (1 - fx)) * fy + (at(x, Y, k) * fx + at(X, Y, k) * (1 - fx)) * (1 - fy); }
    o.putImageData(im, 0, 0); let sum = 0; for (let i = 0; i < im.data.length; i += 4) sum += (im.data[i] + im.data[i + 1] + im.data[i + 2]) / 3; const avg = sum / (n * n); return { shots: [shading(o.canvas, () => avg, { gain: 1.5 })], quality: 0.7 }; },
  // A ledge of the studio: floor, rounded edge, and the wall below it. Light only, so it takes any colour.
  'ui/ledge': async () => { const w = 1200, h = 260, c = await render({ ...LIGHT, cam: [0, Math.sin(FRONT) * 24, Math.cos(FRONT) * 24], target: [0, 0, 0], fov: 2 * Math.atan(0.8 / 24), aperture: 0, glsl: wall('#8FA8A0', 'vec2 map(vec3 p){ float shelf=box(p-vec3(0,-5.,-4.2),vec3(40,5.,5.),.2),back=p.z+3.4,low=max(p.z-.62,p.y+.2); return vec2(smin(smin(shelf,back,2.6),low,.12),1.); }') }, { width: w, height: h, spp: 700, mode: 0, type: 'canvas' });
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, row = (y) => { let s = 0; for (let x = 0; x < w; x++) s += (d[(y * w + x) * 4] + d[(y * w + x) * 4 + 1] + d[(y * w + x) * 4 + 2]) / 3; return s / w; }, top = row(2), low = row(h - 3); return { shots: [shading(c, (i) => { const t = Math.floor(i / w) / h; return top + (low - top) * t; })], quality: 0.8, rows: Array.from({ length: h }, (_, y) => Math.round(row(y))) }; },
  // Props, modelled like the words.
  ...Object.fromEntries(['cloud1', 'cloud2', 'sun', 'moon', 'star', 'star2', 'planet', 'planet2', 'rocket', 'tree1', 'tree2', 'bush', 'flower1', 'flower2', 'flower3', 'barn', 'fence', 'boat', 'city', 'light', 'tent', 'lamp', 'window', 'shelf', 'pan', 'door', 'balloon1', 'balloon2', 'balloon3', 'gull', 'lock', 'bunting'].map((n) => [`prop/${n}`, async () => ({ ...(await model(`/tools/looks/drawings/set/${n}.svg`, { spp: n === 'bunting' ? 220 : 160, size: n === 'bunting' ? 1000 : 360, K: n === 'bunting' ? 2 : 1.25, stand: !/cloud|sun|moon|star|planet|lamp|pan|window|shelf|balloon|gull|bunt/.test(n) })), quality: 0.74 })])),
};
void hex; void INK; void CLAY;
