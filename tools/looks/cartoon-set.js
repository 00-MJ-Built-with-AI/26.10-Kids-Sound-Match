// Cartoon World's own things: Home's tree in layers that repeat to any width, its friends, Bunny's poses (film strips, six
// pictures each), the painted places cut tall and as comic panels, the burst and the confetti. `node tools/looks/set.mjs cartoon [name…]`.
import { Cel, INK, Stage, TOON as T, blob, box, limb, mix, oval, path, poly, reseed, rnd, star } from './toon.js';
import { bunny, friends } from './toon-friends.js';
import { BARK, cloud, flower, halftone, leaves, note, tuft } from './toon-sets.js';
import { goldstar, lantern, tree, twinkle } from './toon-props.js';
import { place, PLACES } from './cartoon-worlds.js';
import { canvas } from './paper2d.js';
import { trim } from './cartoon-ink.js';

const off = (c) => { const g = canvas(c.width, c.height); g.drawImage(c, 0, 0); return g.canvas; };
const done = (c, quality = 0.8) => ({ shots: [c instanceof OffscreenCanvas ? c : off(c)], quality });
/** A drawing {w,h,draw} by itself. line: how wide its ink is, in its own units. */
const solo = (d, res, line, cut = true) => { const c = new Cel(d.w, d.h, res, line); d.draw(c); return done(cut ? trim([c.canvas])[0] : c.canvas); };
const thing = (w, h, res, line, draw, cut = true) => solo({ w, h, draw }, res, line, cut);

/* ---------- Home ---------- */
const W = 824;
/** The top of a hill that meets itself at both ends of the strip. */
const rolling = (y, d, n, turn = 0) => (x) => y + Math.sin((x / W) * 6.2832 * n + turn) * d + Math.sin((x / W) * 6.2832 * (n + 1) + turn * 2) * d * 0.45;
const ground = (c, top, fill, light, more, down = 170) => { const p = []; for (let x = -103; x <= W + 103; x += 51.5) p.push([x, top(x)]); c.shape(blob([-160, 1200, 1], [-160, top(-160), 1], ...p, [W + 160, top(W + 160), 1], [W + 160, 1200, 1]), { fill, span: [top(0), down], ink: null, shade: 0, hi: 0, rim: 0, cast: null, paint: (g) => { g.strokeStyle = light; g.lineWidth = 7; g.globalAlpha = 0.75; g.beginPath(); for (let x = -20; x <= W + 20; x += 8) g[x > -20 ? 'lineTo' : 'moveTo'](x, top(x) + 2); g.stroke(); g.globalAlpha = 1; more?.(g); } }); };
const twice = (x, f) => { f(x); if (x < 90) f(x + W); if (x > W - 90) f(x - W); };
const BIG = { w: 330, h: 440, foot: [165, 426] };
/** Bunny with room to jump: `y` lifts him off the ground. */
const hop = (o, y = 0) => ({ ...BIG, draw: (c) => { const b = bunny(o); c.group({ y: 40 - y }, () => b.draw(c)); } });
const mixp = (a, b, t) => a.map((p, i) => p.map((v, k) => v + (b[i][k] - v) * t));
const HIP = [[148, 216, 15], [184, 240, 13], [168, 268, 15]], REST = [[92, 216, 15], [56, 240, 13], [72, 268, 15]];
const thumb = (a, t) => Object.assign(a, { thumb: t });
const POSES = {
  wave: (t) => hop({ look: [0.3, 0.1], tilt: 0.06 - 0.07 * t, lean: 0.02 * t, arms: [mixp([[92, 214, 15], [56, 212, 13], [30, 176, 13], [12, 142, 16]], [[92, 214, 15], [54, 214, 13], [34, 176, 13], [44, 134, 16]], t), thumb([...HIP], -1)] }),
  idle: (t) => hop({ look: [0.2 - 0.4 * t, 0.05], tilt: -0.03 + 0.06 * t, lean: 0.012 * t, arms: [REST, thumb([...HIP], -1)] }),
  point: (t) => hop({ look: [0.6, 0.15], tilt: 0.08, lean: 0.05, arms: [REST, thumb(mixp([[148, 216, 15], [186, 230, 13], [222, 214, 15]], [[148, 216, 15], [190, 226, 13], [238, 206, 15]], t), -1)] }),
  listen: (t) => hop({ look: [0.5, -0.4], tilt: -0.1 - 0.05 * t, lean: -0.03, ears: 1, armsLast: true, arms: [REST, thumb(mixp([[148, 214, 15], [196, 216, 13], [214, 170, 13], [200, 132, 15]], [[148, 214, 15], [198, 214, 13], [212, 166, 13], [194, 128, 15]], t), 1)] }),
  think: (t) => hop({ mood: 'hmm', look: [-0.5, -0.75], tilt: 0.07 + 0.05 * t, armsLast: true, arms: [REST, thumb([[150, 216, 15], [196, 228, 13], [186, 192, 13], [158, 176 - 3 * t, 15]], 1)] }),
  cheer: (t) => { const u = Math.sin((t * Math.PI) / 2); return hop({ mood: 'laugh', ears: 1, tilt: -0.04 + 0.08 * t, legs: [[92, 308, 74 - 8 * u, 330 - 6 * u], [148, 308, 166 + 8 * u, 330 - 6 * u]], arms: [thumb(mixp([[92, 214, 15], [54, 212, 13], [30, 186, 13], [16, 156, 16]], [[92, 214, 15], [58, 190, 13], [34, 156, 13], [26, 122, 16]], u), 1), thumb(mixp([[148, 214, 15], [186, 212, 13], [210, 186, 13], [224, 156, 16]], [[148, 214, 15], [182, 190, 13], [206, 156, 13], [214, 122, 16]], u), -1)] }, 34 * u); },
};
const strip = (pose) => { const res = 1.1, w = Math.round(BIG.w * res), h = Math.round(BIG.h * res), g = canvas(w * 6, h); for (let i = 0; i < 6; i++) { const d = pose(i / 5), c = new Cel(d.w, d.h, res, 4); d.draw(c); g.drawImage(c.canvas, i * w, 0); } return done(g.canvas); };
/** Tucked up in bed with his head on a pillow; the blanket goes up and down with his breath. */
const asleep = (t) => ({ w: 380, h: 400, draw: (c) => {
  const up = 7 * t, tuck = (y) => blob([36, 392, 1], [28, y + 34], [74, y + 4], [190, y - 8], [306, y + 4], [352, y + 34], [344, 392, 1]);
  c.shape(blob([44, 272], [18, 254], [34, 190], [22, 130], [54, 108], [190, 120], [326, 108], [358, 130], [346, 190], [362, 254], [336, 272], [190, 262]), { fill: ['#FFF0A8', '#FFC94A'], round: 30 });
  const b = bunny({ mood: 'sleep', tilt: 0.1 + 0.015 * t, legs: [[93, 290, 92, 300], [147, 290, 148, 300]], arms: [REST, HIP] }); c.group({ x: 62, y: 18 }, () => b.draw(c));
  c.shape(tuck(262 - up), { fill: ['#7C94FF', '#3D5BEB'], round: 40, paint: (g) => { g.fillStyle = '#FFE062'; for (const [x, y, r] of [[80, 340, 12], [136, 312, 13], [196, 344, 13], [252, 312, 12], [306, 340, 13], [146, 372, 8], [262, 374, 8]]) star(x, y - up * 0.6, r, r * 0.5)(g); } });
  c.shape(limb([44, 288 - up, 13], [110, 266 - up, 14], [190, 260 - up, 14], [270, 266 - up, 14], [336, 288 - up, 13]), { fill: ['#FFFFFF', '#DCE4FF'], cast: [0, 4] });
  for (const x of [146, 234]) c.shape(oval(x, 256 - up, 17, 14), { fill: ['#FFFFFF', '#DCD6F4'], cast: [0, 2], round: 8 });
} });
const sleepStrip = () => { const res = 1.15, w = Math.round(380 * res), h = Math.round(400 * res), g = canvas(w * 6, h); for (let i = 0; i < 6; i++) { const d = asleep(i / 5), c = new Cel(d.w, d.h, res, 4); d.draw(c); g.drawImage(c.canvas, i * w, 0); } return done(g.canvas); };
const cards = (c) => { [T.red, T.sun, T.leaf, T.sky].forEach((k, i) => { const x = 17 + i * 30, y = 6; c.shape(box(x - 13, y, 26, 34, 8), { fill: [mix(k, '#ffffff', 0.18), k], line: 0.85, round: 6, cast: [1, 2.4] }); c.shape([star(x, y + 17, 8, 4.4), oval(x, y + 17, 6.6), heart(x, y + 17), poly([x - 7, y + 23], [x, y + 9], [x + 7, y + 23])][i], { fill: '#fff', ink: null, goo: 0.6, hi: 0, rim: 0, shade: 0.3, cast: null }); }); };
const heart = (x, y, s = 1) => (g) => { g.beginPath(); g.moveTo(x, y + 7 * s); g.bezierCurveTo(x - 13 * s, y - 2 * s, x - 6 * s, y - 10 * s, x, y - 3.4 * s); g.bezierCurveTo(x + 6 * s, y - 10 * s, x + 13 * s, y - 2 * s, x, y + 7 * s); g.fill(); };
const treeAt = (w, h, limbs, marks, foot) => () => thing(w, h, 2, 2.7, (c) => { c.shape(limbs, { ...BARK, goo: 4, round: 18, cut: box(-20, foot, w + 40, 60, 0) }); for (const p of marks) c.line(p, 0.8, '#5E2F1C'); }, false);
const home = {
  'home/far': () => { reseed(41); return thing(W, 170, 1.7, 2.7, (c) => { for (const [x, y, s] of [[60, 92, 0.95], [214, 108, 0.8], [360, 80, 1.15], [520, 100, 0.9], [700, 84, 1.05]]) twice(x, (q) => cloud(c, q, y, s)); ground(c, rolling(122, 15, 3), ['#8FE0B8', '#5FC9A0'], '#C2F3CF'); }, false); },
  'home/meadow': () => { reseed(12); return thing(W, 560, 1.5, 2.7, (c) => {
    const back = rolling(34, 7, 3, 1), front = rolling(118, 6, 3, 2.4); for (const [x, r] of [[30, 26], [250, 20], [440, 28], [640, 22]]) twice(x, (q) => leaves(c, [[q, back(x) + 2, r], [q + r, back(x) + 8, r * 0.7], [q - r, back(x) + 8, r * 0.7]], { deep: ['#3DB873', '#2A9B69'], mid: ['#67D680', '#43B976'], line: null, light: '#A6F09A' }));
    ground(c, back, ['#8BE05A', '#4DBE4C'], '#D0F77E', (g) => { for (let i = 0; i < 40; i++) tuft(g, 12 + rnd() * (W - 24), 56 + rnd() * 50, 0.7 + rnd() * 0.4, i % 3 ? '#3FA947' : '#D0F77E'); }, 200);
    ground(c, front, ['#74D652', '#2A9C4B'], '#C6F56F', (g) => { for (let i = 0; i < 90; i++) tuft(g, 12 + rnd() * (W - 24), 146 + rnd() * 400, 0.8 + rnd() * 0.6, i % 3 ? '#2C9A48' : '#C6F56F'); }, 540);
    for (const [x, y, s, k] of [[40, 222, 1, T.pink], [392, 214, 1, '#FFFFFF'], [398, 404, 1, T.pink], [450, 250, 1, T.sun], [590, 190, 1, '#FFFFFF'], [700, 330, 1.1, T.pink], [540, 420, 1, T.violet], [770, 460, 1, '#FFFFFF'], [60, 500, 1, '#FFFFFF'], [640, 520, 1, T.sun]]) flower(c, x, y, s, k, k === T.sun ? '#FF9326' : '#FFD02E');
  }, false); },
  'home/path': () => { reseed(5); return thing(412, 450, 1.8, 2.7, (c) => c.shape(blob([178, 4, 1], [168, 50], [116, 140], [52, 270], [16, 450, 1], [404, 450, 1], [392, 310], [350, 180], [262, 70], [238, 4, 1]), { ink: null, hi: 0, rim: 0, shade: 0, cast: null, fill: ['#FFE9AE', '#F7C46C'], paint: (q) => { q.fillStyle = '#EDB45A'; for (let i = 0; i < 26; i++) oval(rnd() * 412, 50 + rnd() * 390, 3 + rnd() * 6, 1.6 + rnd() * 2)(q); } }), false); },
  'home/tree': treeAt(412, 476, [limb([206, 452, 46], [205, 392, 27], [206, 300, 23], [204, 200, 24], [206, 60, 30]), limb([206, 262, 15], [150, 248, 13], [90, 244, 12], [18, 236, 10]), limb([206, 214, 14], [270, 172, 13], [352, 118, 12], [406, 80, 11]), limb([192, 448, 18], [160, 462, 8], [138, 466, 3]), limb([220, 448, 18], [254, 462, 8], [276, 466, 3])], [[[198, 210], [194, 250], [199, 290]], [[214, 280], [218, 330], [212, 376]], [[196, 320], [192, 356], [197, 392]], [[120, 243], [90, 240], [62, 240]]], 458),
  'home/tree-wide': treeAt(560, 336, [limb([280, 316, 46], [279, 262, 28], [280, 180, 25], [280, 40, 30]), limb([280, 196, 15], [200, 192, 13], [110, 190, 12], [16, 180, 10]), limb([280, 150, 14], [360, 112, 13], [470, 76, 12], [548, 44, 11]), limb([264, 312, 18], [228, 322, 8], [204, 325, 3]), limb([296, 312, 18], [332, 322, 8], [356, 325, 3])], [[[272, 90], [268, 120], [273, 150]], [[288, 200], [292, 230], [286, 262]], [[150, 189], [116, 186], [80, 185]]], 318),
  // drawn three times as wide and cut from the middle, so that no edge of the strip is shaded as an edge of the leaves
  'home/canopy': () => { reseed(9); const w = 412, c = new Cel(w * 3, 164, 2, 2.7), one = [[40, 60, 52], [112, 34, 58], [206, 28, 66], [300, 30, 60], [366, 58, 54], [250, 80, 36], [160, 82, 36], [2, 92, 40]], all = [-1, 0, 1, 2, 3].flatMap((i) => one.map(([x, y, r]) => [x + i * w, y, r])).filter(([x, , r]) => x > -r && x < w * 3 + r); c.shape(box(-20, -40, w * 3 + 40, 60, 0), { fill: '#2FA24E', ink: null, shade: 0, hi: 0, rim: 0, cast: null }); leaves(c, all, { span: [0, 150], lights: w }); const g = canvas(w * 2, 328); g.drawImage(c.canvas, -w * 2, 0); return done(g.canvas); },
  'home/owl': () => solo(friends.owl, 1.9, 4.3), 'home/bear': () => solo(friends.bear, 1.9, 4, false), 'home/pals': () => solo(friends.pals, 1.8, 4.8), 'home/toybox': () => solo(friends.toybox, 1.75, 5),
  'home/frog': () => thing(264, 330, 1.6, 5.2, (c) => { c.shape([limb([132, 312, 30], [132, 268, 26])], { fill: ['#FFF6E0', '#E9D2B0'], ink: '#6B3B2A', line: 0.8 }); c.shape(blob([24, 268], [44, 216], [132, 196], [220, 216], [240, 268], [132, 284]), { fill: ['#FF6A5B', '#DB3340'], round: 28, paint: (q) => { q.fillStyle = '#FFF1DA'; for (const [x, y, r] of [[68, 244, 14], [120, 220, 12], [184, 236, 16], [148, 268, 12]]) oval(x, y, r, r * 0.7)(q); } }); c.group({ x: 12, y: 18 }, () => friends.frog.draw(c)); }),
  'home/picks': () => thing(126, 48, 4, 2.4, cards),
  'home/zz': () => thing(64, 60, 3, 2.7, (c) => { for (const [x, y, s] of [[18, 42, 15], [44, 20, 20]]) c.group({ x, y, s: s / 14 }, () => c.shape(path('M-7 -7 H7 V-3 L-1 4 H7 V8 H-8 V4 L0 -3 H-7 Z'), { fill: ['#FFFFFF', '#D9E6FF'], goo: 0.5, line: 0.8, cast: null, hi: 0 })); }),
};
/* ---------- the rest of the set ---------- */
const BITS = [['#FF4B3E', 'star'], ['#36B6F5', 'curl'], ['#FFD02E', 'star'], ['#54C242', 'dot'], ['#FF7FB0', 'curl'], ['#8C5BF0', 'star']];
const bit = ([k, kind]) => () => thing(66, 60, 2, 4, (c) => { const F = { fill: [mix(k, '#ffffff', 0.28), k], cast: null, hi: 0.5 }; if (kind === 'star') c.shape(star(30, 31, 25, 13), { ...F, goo: 2 }); else if (kind === 'dot') c.shape(oval(30, 30, 18), F); else c.shape(limb([10, 40, 6.5], [22, 18, 6.5], [38, 42, 6.5], [51, 20, 6.5]), F); });
const burst = () => { const cx = 260, cy = 300, ray = (k) => { const n = 18, p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832 - 1.5, r = (i % 2 ? 188 : 236 + (i % 4 ? 16 : 0)) * k; p.push([cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 1.1]); } return poly(...p); }; return thing(520, 600, 1.7, 3.2, (c) => { c.shape(ray(1.04), { fill: '#FFFFFF', line: 1.5, shade: 0, hi: 0, rim: 0, goo: 1.2, cast: null }); c.shape(ray(0.94), { fill: ['#FFE94F', '#FFB21F'], line: 1, shade: 0, hi: 0, rim: 0, goo: 1.2, cast: null, paint: (q) => halftone(q, 0, 40, 520, 600, 12, '#FF9326', (x, y) => Math.max(0, (y - 310) / 48)) }); }); };
const dance = () => { reseed(77); const p = 824, top = (x) => 34 + Math.cos(((x - p / 2) / p) * 6.2832) * -26; return thing(p, 330, 1.5, 3, (c) => { ground(c, top, ['#8BE05A', '#2FA24E'], '#D0F77E', (g) => { for (let i = 0; i < 70; i++) tuft(g, 12 + rnd() * (p - 24), 70 + rnd() * 250, 0.8 + rnd() * 0.6, i % 3 ? '#2C9A48' : '#D0F77E'); }, 330); for (const [x, y, k] of [[250, 128, T.pink], [570, 150, '#FFFFFF'], [120, 220, T.sun], [690, 240, T.pink], [400, 290, '#FFFFFF']]) flower(c, x, y, 1.1, k, k === T.sun ? '#FF9326' : '#FFD02E'); }, false); };
const lock = (c) => { c.shape(limb([46, 80, 9], [46, 50, 9], [57, 27, 9], [80, 18, 9], [103, 27, 9], [114, 50, 9], [114, 80, 9]), { fill: ['#E4ECFF', '#9AA6D8'] }); c.shape(box(22, 68, 116, 92, 24), { fill: ['#FFE34D', '#FFA91F'], round: 16 }); c.shape([oval(80, 104, 13), poly([73, 108], [87, 108], [92, 138], [68, 138])], { fill: '#7A3A10', goo: 1, cast: null, hi: 0, rim: 0, shade: 0 }); };
const TALL = ['farm', 'garden', 'park', 'road', 'sea', 'space', 'stage', 'kitchen', 'playroom', 'bedroom', 'night'];
export const art = {
  ...home,
  ...Object.fromEntries(Object.entries(POSES).map(([k, f]) => [`bunny/${k}`, () => strip(f)])), 'bunny/sleep': sleepStrip,
  ...Object.fromEntries(TALL.map((k) => [`place/${k}`, () => done(place(k, 'tall'), 0.74)])), 'wide/bedroom': () => done(place('bedroom', 'wide'), 0.76), 'wide/night': () => done(place('night', 'wide'), 0.76),
  ...Object.fromEntries(Object.keys(PLACES).filter((k) => k !== 'night').map((k) => [`panel/${k}`, () => done(place(k, 'panel'), 0.78)])),
  ...Object.fromEntries(BITS.map((b, i) => [`ui/bit-${i + 1}`, bit(b)])),
  'ui/burst': burst, 'ui/hill': dance, 'ui/lock': () => thing(160, 172, 2.4, 5, lock), 'ui/note': () => thing(40, 44, 4, 2.6, (c) => note(c, 16, 24, 1, ['#FFD02E', '#FF9326'], 0.1)),
  'ui/cloud': () => thing(200, 110, 2, 2.7, (c) => cloud(c, 100, 74, 1.1)), 'ui/keyhole': () => thing(40, 44, 4, 2.6, (c) => c.shape([oval(20, 15, 9), poly([15.4, 18], [24.6, 18], [28.5, 37], [11.5, 37])], { fill: ['#FFFFFF', '#FFE9E4'], goo: 0.8, cast: null, hi: 0 })),
};
