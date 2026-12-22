// The style frames of Cartoon World: Home, a three-picture game and the celebration.
import { INK, Stage, TOON as T, blob, box, limb, mix, oval, path, poly, reseed, rnd, star } from './toon.js';
import { animals } from './toon-animals.js';
import { bunny, friends } from './toon-friends.js';
import { BARK, beams, button, cloud, confetti, disc, flower, glow, halftone, hill, leaves, note, palm, tuft, wash } from './toon-sets.js';
await Promise.all([document.fonts.load("800 60px 'Baloo 2'", 'Start'), document.fonts.load('800 60px Bhaijaan', 'ابدأ')]);
const RES = 4, SH = 'rgba(20,50,70,.42)';
const keyhole = (c, x, y) => { c.shape([oval(x, y - 5, 7.4), poly([x - 4, y - 2], [x + 4, y - 2], [x + 7, y + 13], [x - 7, y + 13])], { fill: '#fff', goo: 0.8, line: 0.8, cast: null, hi: 0 }); };
const speaker = (c, x, y) => { c.shape(path(`M${x - 15} ${y - 6} H${x - 7} L${x + 3} ${y - 15} V${y + 15} L${x - 7} ${y + 6} H${x - 15} Z`), { fill: '#fff', goo: 0.9, line: 0.8, cast: null, hi: 0 }); for (const [r, a] of [[8, 0.8], [15, 0.8]]) c.shape(limb(...[-a, -a / 2, 0, a / 2, a].map((t) => [x + 3 + Math.cos(t) * r, y + Math.sin(t) * r, 2.3])), { fill: '#fff', line: 0.6, cast: null, hi: 0 }); };

const home = ({ t, rtl }) => () => {
  reseed(41); const st = new Stage(412, 892, RES), g = st.g, X = (x) => (rtl ? 412 - x : x);
  // sky
  wash(g, 0, 0, 412, 420, [[0, '#1FA9F0'], [0.45, '#6FD6F7'], [0.8, '#D6F6EE'], [1, '#FFF6CF']]); beams(g, 330, 70, 620, 13, '#FFFFFF', 0.3, 0.1);
  st.cel((c) => { cloud(c, 60, 312, 0.95); cloud(c, 360, 300, 1.15); cloud(c, 214, 330, 0.8); }, 2.7);
  st.cel((c) => { hill(c, [[0, 352], [90, 318], [190, 346], [300, 312], [412, 344]], ['#8FE0B8', '#5FC9A0'], { light: '#C2F3CF' }); }, 2.7);
  st.cel((c) => { leaves(c, [[20, 352, 24], [398, 346, 26], [366, 358, 17], [52, 362, 16]], { deep: ['#3DB873', '#2A9B69'], mid: ['#67D680', '#43B976'], line: null, light: '#A6F09A' }); hill(c, [[0, 372], [110, 352], [240, 364], [412, 348]], ['#8BE05A', '#4DBE4C'], { light: '#D0F77E', dark: '#3FA947', tufts: 26 }); }, 2.7);
  // the big tree
  st.cel((c) => {
    c.shape([limb([206, 452, 46], [205, 392, 27], [206, 300, 23], [204, 200, 24], [206, 120, 30]), limb([206, 262, 15], [150, 248, 13], [90, 244, 12], [18, 236, 10]), limb([206, 214, 14], [270, 172, 13], [352, 118, 12], [400, 84, 11]), limb([192, 448, 18], [160, 462, 8], [138, 466, 3]), limb([220, 448, 18], [254, 462, 8], [276, 466, 3])], { ...BARK, goo: 4, round: 18, cut: box(0, 458, 412, 60, 0) });
    for (const p of [[[198, 210], [194, 250], [199, 290]], [[214, 280], [218, 330], [212, 376]], [[196, 320], [192, 356], [197, 392]], [[120, 243], [90, 240], [62, 240]]]) c.line(p, 0.8, '#5E2F1C');
    c.shape(oval(207, 330, 9, 12), { fill: '#5E2F1C', ink: '#4A2418', line: 0.7, shade: 0, hi: 0, rim: 0, cast: null });
  });
  st.cel((c) => leaves(c, [[40, 66, 52], [112, 40, 58], [206, 34, 66], [300, 36, 60], [380, 62, 54], [250, 86, 36], [160, 88, 36], [8, 118, 30], [408, 118, 28]]));
  // foreground with a path
  st.cel((c) => { hill(c, [[0, 460], [120, 448], [260, 454], [412, 446]], ['#74D652', '#2A9C4B'], { light: '#C6F56F', dark: '#2C9A48', tufts: 34 }); }, 2.7);
  st.cel((c) => { c.shape(blob([178, 456, 1], [168, 500], [116, 590], [52, 720], [20, 892, 1], [400, 892, 1], [392, 760], [350, 630], [262, 520], [238, 456, 1]), { ink: null, hi: 0, rim: 0, shade: 0, cast: null, fill: ['#FFE9AE', '#F7C46C'], paint: (q) => { q.fillStyle = '#EDB45A'; for (let i = 0; i < 26; i++) oval(rnd() * 412, 500 + rnd() * 390, 3 + rnd() * 6, 1.6 + rnd() * 2)(q); } }); });
  // friends in the tree
  st.put(friends.bear, 304, 253, 0.68, { flip: false }); st.put(friends.owl, 92, 243, 0.62);
  st.cel((c) => { for (const [x, y, s] of [[352, 140, 13], [372, 122, 17]]) c.group({ x, y, s: s / 14 }, () => c.shape(path('M-7 -7 H7 V-3 L-1 4 H7 V8 H-8 V4 L0 -3 H-7 Z'), { fill: ['#FFFFFF', '#D9E6FF'], goo: 0.5, line: 0.8, cast: null, hi: 0 })); });
  st.text(t.learn, 92, 268, 25, { depth: 2.6 }); st.text(t.bed, 306, 268, 25, { depth: 2.6 });
  // meadow row
  st.put(friends.toybox, 72, 440, 0.53, { shadow: { r: 66, color: SH } });
  st.put(friends.pals, 206, 442, 0.56, { shadow: { r: 78, color: SH } });
  st.cel((c) => { c.shape([limb([340, 446, 15], [340, 424, 13])], { fill: ['#FFF6E0', '#E9D2B0'], ink: '#6B3B2A', line: 0.8 }); c.shape(blob([286, 424], [296, 398], [340, 388], [384, 398], [394, 424], [340, 432]), { fill: ['#FF6A5B', '#DB3340'], round: 14, paint: (q) => { q.fillStyle = '#FFF1DA'; for (const [x, y, r] of [[308, 412, 7], [334, 400, 6], [366, 408, 8], [348, 424, 6]]) oval(x, y, r, r * 0.7)(q); } }); });
  st.put(friends.frog, 340, 407, 0.5);
  st.cel((c) => { note(c, 392, 306, 0.8, ['#FFD02E', '#FF9326'], 0.2); note(c, 292, 300, 0.62, ['#FF7FB0', '#E84C8A'], -0.2); });
  st.text(t.games, 72, 464, 25, { depth: 2.6, max: 110 }); st.text(t.together, 200, 466, 25, { depth: 2.6, max: 104 }); st.text(t.songs, 340, 464, 25, { depth: 2.6, max: 116 });
  st.cel((c) => { for (const [x, y, s, k] of [[22, 560, 1, T.pink], [390, 548, 1, '#FFFFFF'], [398, 740, 1, T.pink]]) flower(c, x, y, s, k); });
  // Start, and Bunny showing it
  st.cel((c) => { const x = rtl ? 24 : 138; c.fill(oval(x + 125, 724, 128, 12), '#7A4A10', 0.35); button(c, x, 596, 250, 108, { face: ['#FFE34D', '#FFB01F'], side: ['#F07A1A', '#D9560F'], depth: 14, lw: 1.5, r: 44 }); });
  st.text(t.start, rtl ? 141 : 263, rtl ? 657 : 652, rtl ? 76 : 76, { depth: 5, side: '#C2410C', lw: 3.6, bounce: rtl ? 0 : 2 });
  st.put(bunny({ look: [0.55, 0.25], tilt: 0.08, lean: 0.05, arms: [[[92, 214, 15], [54, 214, 13], [30, 178, 13], [28, 142, 16]], Object.assign([[148, 216, 15], [184, 236, 13], [226, 232, 15]], { thumb: -1 })] }), rtl ? 330 : 82, 734, 0.66, { flip: rtl, shadow: { r: 62, color: 'rgba(110,60,10,.42)' } });
  // today and her menu
  st.cel((c) => { button(c, X(136) - 122, 766, 244, 100, { face: ['#FFFFFF', '#FFF4DC'], side: ['#FF7FB0', '#E84C8A'], r: 26, depth: 8 }); button(c, X(334) - 64, 766, 128, 100, { face: ['#A98BFF', '#7C55F0'], side: ['#5B35C9', '#4A27AE'], r: 26, depth: 8 }); });
  st.put(friends.duck, X(66), 826, 0.52, { lw: 2.2 }); st.put(friends.teddy, X(136), 828, 0.52, { lw: 2.2 }); st.put(friends.cup, X(204) - 2, 826, 0.48, { lw: 2.2 });
  st.cel((c) => { const cs = [T.red, T.sun, T.leaf, T.sky]; cs.forEach((k, i) => { const x = X(334) - 44 + i * 29.3, y = 784; c.shape(box(x - 13, y, 26, 34, 8), { fill: [mix(k, '#ffffff', 0.18), k], line: 0.85, round: 6, cast: [1, 2.4] }); c.shape([star(x, y + 17, 8, 4.4), oval(x, y + 17, 6.6), at2(x, y + 17), poly([x - 7, y + 23], [x, y + 9], [x + 7, y + 23])][i], { fill: '#fff', ink: null, goo: 0.6, hi: 0, rim: 0, shade: 0.3, cast: null }); }); });
  st.text(t.today, X(136), 846, 25, { depth: 2, max: 214 }); st.text(t.pick, X(334), 844, 25, { depth: 2, max: 112 });
  // who is playing, and the parent's door
  st.cel((c) => { disc(c, X(43), 42, 28, ['#FFFFFF', '#FFF0D2'], '#FF9326'); disc(c, X(369), 42, 28, ['#FF7D63', '#EE3A3A'], '#A81E33'); keyhole(c, X(369), 41); });
  st.put(friends.foxFace, X(43), 65, 0.335, { lw: 1.7 });
  return st;
};
const at2 = (x, y) => (g) => { g.beginPath(); g.moveTo(x, y + 7); g.bezierCurveTo(x - 13, y - 2, x - 6, y - 10, x, y - 3.4); g.bezierCurveTo(x + 6, y - 10, x + 13, y - 2, x, y + 7); g.fill(); };
const AR = { learn: 'نتعلّم', together: 'نلعب معًا', games: 'ألعابها', songs: 'أغاني وقصص', bed: 'وقت النوم', start: 'ابدأ', today: 'كلمات اليوم', pick: 'خلّيها تختار' };
const EN = { learn: 'Learn', together: 'Together', games: 'Her games', songs: 'Songs', bed: 'Bedtime', start: 'Start', today: "Today's 3 words", pick: 'Let her pick' };

/** A comic panel: a painted set inside slanted edges, with an ink border. */
const panel = (st, pts, paint) => { const p = new Stage(412, 892, RES); p.g.save(); p.g.beginPath(); pts.forEach(([x, y], i) => (i ? p.g.lineTo(x, y) : p.g.moveTo(x, y))); p.g.closePath(); p.g.clip(); paint(p); p.g.restore(); const g = st.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(p.canvas, 0, 0); g.restore(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = 4.6; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); };
const CHOICES = [['camel', 140, 283, 0.87, 110], ['rooster', 259, 582, 0.93, 88], ['elephant', 158, 878, 0.95, 138]];
/** How much of the game screen the three animals cover, from their own pixels. */
export const coverage = () => { const st = new Stage(412, 892, 1); for (const [n, x, y, k] of CHOICES) st.put(animals[n], x, y, k); const d = st.g.getImageData(0, 0, 412, 892).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 127) n++; return n / (412 * 892); };
const game = () => {
  reseed(9); const st = new Stage(412, 892, RES), g = st.g; g.fillStyle = '#fff'; g.fillRect(0, 0, 412, 892);
  panel(st, [[-8, -8], [420, -8], [420, 268], [-8, 308]], (p) => {
    wash(p.g, 0, 0, 412, 310, [[0, '#0FA8B8'], [0.45, '#4FD3C8'], [0.85, '#D3F7DC'], [1, '#FFF6D0']]); glow(p.g, 96, 96, 150, '#FFFBE0', 0.9); beams(p.g, 96, 96, 520, 14, '#FFFFFF', 0.3, 0.11);
    p.cel((c) => { c.shape(oval(96, 96, 34), { fill: '#FFFBE6', ink: null, shade: 0, hi: 0, rim: 0 }); cloud(c, 262, 52, 0.55); hill(c, [[0, 214], [80, 188], [180, 214], [300, 182], [412, 206]], ['#FFC56B', '#F2A24A'], { light: '#FFE3A0' }); palm(c, 392, 246, 0.6); palm(c, 370, 240, 0.42); hill(c, [[0, 246], [130, 232], [270, 250], [412, 228]], ['#FFD98A', '#F0A94C'], { light: '#FFF0BC' }); });
  });
  panel(st, [[-8, 320], [420, 280], [420, 614], [-8, 574]], (p) => {
    wash(p.g, 0, 280, 412, 320, [[0, '#5B4BEA'], [0.45, '#A48CFF'], [0.8, '#FFD3EE'], [1, '#FFEFF2']]); beams(p.g, 60, 300, 560, 14, '#FFFFFF', 0.24, 0.11);
    p.cel((c) => { cloud(c, 176, 452, 0.5, { fill: ['#FFFFFF', '#FFE9F6'], tint: [0.94, 0.82, 1] }); hill(c, [[0, 500], [120, 470], [260, 494], [412, 466]], ['#A6E86A', '#6BCB56'], { light: '#D8F98E' });
      c.group({ s: 0.8, about: [30, 524] }, () => { c.shape(poly([22, 520], [22, 446], [64, 410], [106, 446], [106, 520]), { fill: ['#FF6A5B', '#D63A44'], ink: '#7A1E33', line: 0.8, goo: 0.6, cast: null }); c.shape(path('M12 450 L64 404 L116 450 L108 458 L64 420 L20 458 Z'), { fill: '#FFF6E6', ink: '#7A1E33', line: 0.7, goo: 0.5, cast: [1, 3] }); c.shape(box(46, 472, 36, 50, 2), { fill: ['#FFF6E6', '#F0D8C0'], ink: '#7A1E33', line: 0.7, cast: null }); c.line([[48, 474], [80, 520]], 1, '#D63A44', [1, 1]); c.line([[80, 474], [48, 520]], 1, '#D63A44', [1, 1]); c.shape(oval(64, 446, 8), { fill: '#7A1E33', ink: '#FFF6E6', line: 0.9, cast: null }); });
      for (let i = 0; i < 9; i++) c.shape(path(`M${128 + i * 34} 540 V506 l7 -8 l7 8 V540 Z`), { fill: ['#FFFFFF', '#EADFF2'], ink: '#8B7AA8', line: 0.5, goo: 0.4, cast: null }); c.shape([box(118, 514, 310, 6, 2), box(118, 528, 310, 6, 2)], { fill: '#FFFFFF', ink: '#8B7AA8', line: 0.5, cast: [0, 1.5] });
      hill(c, [[0, 536], [150, 524], [290, 540], [412, 530]], ['#7FD94F', '#37A74A'], { light: '#CFF77A', dark: '#319C46', tufts: 26 }); flower(c, 20, 568, 0.8, T.pink); flower(c, 160, 580, 0.7, '#FFFFFF'); });
  });
  panel(st, [[-8, 586], [420, 626], [420, 900], [-8, 900]], (p) => {
    wash(p.g, 0, 586, 412, 306, [[0, '#FF7A3D'], [0.4, '#FFB347'], [0.75, '#FFE27A'], [1, '#FFF4C4']]); beams(p.g, 330, 660, 560, 14, '#FFFFFF', 0.3, 0.11);
    p.cel((c) => { cloud(c, 262, 668, 0.42, { fill: ['#FFFFFF', '#FFF0D8'], tint: [1, 0.86, 0.72] }); hill(c, [[0, 792], [110, 772], [250, 790], [412, 768]], ['#57C9A6', '#35A995'], { light: '#A5EFC8' }); hill(c, [[0, 824], [150, 812], [290, 828], [412, 816]], ['#8BE05A', '#3DAE4C'], { light: '#D0F77E', dark: '#319C46', tufts: 26 }); flower(c, 392, 866, 0.9, '#FFFFFF'); flower(c, 270, 878, 0.7, T.sun, '#FF9326'); });
  });
  for (const [n, x, y, k, r] of CHOICES) st.put(animals[n], x, y, k, { shadow: { r, color: 'rgba(40,20,70,.4)' } });
  const name = (en, ar, x, y) => { st.text(ar, x, y, 62, { fill: ['#FFF07A', '#FFC61F'], tint: [1, 0.72, 0.3], depth: 4, lw: 3.4 }); st.text(en, x, y + 50, 33, { depth: 3, lw: 3, max: 122 }); };
  name('Camel', 'جَمَل', 326, 128); name('Rooster', 'ديك', 78, 372); name('Elephant', 'فيل', 344, 700);
  st.cel((c) => { disc(c, 369, 42, 28, ['#FF7D63', '#EE3A3A'], '#A81E33'); speaker(c, 366, 42); });
  return st;
};

const celebrate = () => {
  reseed(77); const st = new Stage(412, 892, RES), g = st.g, cx = 206, cy = 380;
  const l = g.createRadialGradient(cx, cy, 40, cx, cy, 640); l.addColorStop(0, '#FF8AD0'); l.addColorStop(0.45, '#D94BE0'); l.addColorStop(1, '#5A2BD0'); g.fillStyle = l; g.fillRect(0, 0, 412, 892); beams(g, cx, cy, 760, 20, '#FFFFFF', 0.3, 0.08);
  halftone(g, -10, -10, 430, 902, 15, '#4A1FC0', (x, y) => Math.max(0, (Math.hypot(x - cx, (y - cy) * 0.82) - 250) / 60)); 
  // the burst
  const burst = (k) => { const n = 18, p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * 6.2832 - 1.5, r = (i % 2 ? 172 : 222 + (i % 4 ? 18 : 0)) * k; p.push([cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 1.2]); } return poly(...p); };
  st.cel((c) => { c.shape(burst(1.04), { fill: '#FFFFFF', line: 1.5, shade: 0, hi: 0, rim: 0, goo: 1.2, cast: null }); c.shape(burst(0.94), { fill: ['#FFE94F', '#FFB21F'], line: 1, shade: 0, hi: 0, rim: 0, goo: 1.2, cast: null, paint: (q) => halftone(q, 0, 80, 412, 680, 11, '#FF9326', (x, y) => Math.max(0, (y - 400) / 52)) }); });
  // hill to dance on
  st.cel((c) => { hill(c, [[0, 640], [110, 602], [240, 596], [412, 628]], ['#8BE05A', '#2FA24E'], { light: '#D0F77E', dark: '#2C9A48', tufts: 46, line: '#0F5A3C' }); for (const [x, y, k] of [[22, 700, T.pink], [28, 884, '#FFFFFF'], [214, 880, T.sun]]) flower(c, x, y, 1.1, k, k === T.sun ? '#FF9326' : '#FFD02E'); });
  st.cel((c) => confetti(c, 120, [T.red, T.sky, T.sun, T.leaf, '#FFFFFF', T.pink], (x, y) => y < 600 && (x > 230 || y > 300) && Math.hypot((x - cx) / 190, (y - cy - 20) / 190) > 1));
  st.put(animals.elephantDance, 200, 634, 1.1, { rot: -0.03, shadow: { r: 144, color: 'rgba(10,60,40,.5)' } });
  st.cel((c) => { for (const [x, y, s, k] of [[86, 246, 0.8, '#FFFFFF'], [62, 214, 1.1, T.sun], [94, 196, 1, T.sky], [48, 160, 1.2, T.pink], [92, 146, 1.5, T.sun], [136, 168, 1, T.leaf], [140, 116, 1.3, T.red], [76, 100, 1.2, T.sky], [184, 128, 1.1, T.pink], [118, 70, 1.4, T.sun], [212, 84, 1.4, T.sky], [170, 56, 1.1, '#FFFFFF']]) c.group({ x, y, s, rot: rnd() }, () => c.shape(star(0, 0, 13, 6.8), { fill: [mix(k, '#ffffff', 0.25), k], goo: 1.2 * s, line: 1, cast: null })); });
  st.text('فيل', 122, 718, 104, { fill: ['#FFF07A', '#FFC61F'], tint: [1, 0.72, 0.3], depth: 7, side: '#E0355F', lw: 4, rot: -0.04 }); st.text('Elephant', 132, 812, 53, { depth: 6, side: '#3D6BFF', lw: 3.8, bounce: 1.6, rot: -0.04 });
  st.put(bunny({ mood: 'laugh', tilt: 0.12, lean: -0.04, ears: 1, legs: [[92, 308, 66, 322], [150, 306, 178, 318]], arms: [Object.assign([[92, 214, 15], [58, 190, 13], [34, 156, 13], [26, 122, 16]], { thumb: 1 }), Object.assign([[148, 214, 15], [184, 190, 13], [206, 154, 13], [214, 120, 16]], { thumb: -1 })] }), 312, 854, 0.74, { rot: 0.08, shadow: { r: 70, dy: 22, color: 'rgba(10,60,40,.5)' } });
  return st;
};

/** One drawing alone on a plain colour, to work on it. */
const solo = (d, bg = '#9BE3F7') => () => { const k = Math.min(400 / d.w, 400 / d.h), st = new Stage(412, 412, 4); st.g.fillStyle = bg; st.g.fillRect(0, 0, 412, 412); st.put(d, 206 + (d.foot[0] - d.w / 2) * k, 206 + (d.foot[1] - d.h / 2) * k, k); return st; };
/** Everything drawn so far on one sheet. */
const sheet = (list, cols = 4, size = 250) => () => { const ds = Object.values(list), rows = Math.ceil(ds.length / cols), st = new Stage(cols * size, rows * size, 2.5); st.g.fillStyle = '#9BE3F7'; st.g.fillRect(0, 0, st.w, st.h); ds.forEach((d, i) => { const k = Math.min(1.35, (size - 14) / d.w, (size - 14) / d.h), x = ((i % cols) + 0.5) * size, y = (((i / cols) | 0) + 0.5) * size; st.put(d, x + (d.foot[0] - d.w / 2) * k, y + (d.foot[1] - d.h / 2) * k, k); }); return st; };
export const scenes = { homeAr: home({ t: AR, rtl: true }), homeEn: home({ t: EN, rtl: false }), game, celebrate, sheet: sheet({ ...animals, ...friends }) };
for (const [n, d] of Object.entries({ ...animals, ...friends })) scenes['solo-' + n] = solo(d);
