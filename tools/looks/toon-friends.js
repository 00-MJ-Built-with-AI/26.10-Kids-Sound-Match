// The cast of Cartoon World: Bunny, and a friend for each group of games.
import { INK, TOON as T, blob, box, limb, mix, oval, path, poly, star } from './toon.js';

const FUR = ['#FFFFFF', '#F1ECFF'], EAR = '#FF9CC0', SUIT = ['#FF5B47', '#EE3A3A'];
/**
 * Bunny in red dungarees. arms: two lists of [x, y, r] from the shoulder to the hand. mood: 'glad' | 'laugh' | 'sleep' | 'hmm' (thinking).
 * front: draws anything held between the body and the hands.
 */
export const bunny = ({ arms, mood = 'glad', look = [0, 0], tilt = 0, legs = [[93, 312, 86, 336], [147, 312, 154, 336]], front, armsLast = false, lean = 0, ears = 0 } = {}) => ({ w: 330, h: 400, foot: [165, 386], draw(C) { C.group({ x: 45, y: 34 }, (c) => {
  const behind = arms.filter((a) => a.behind), over = arms.filter((a) => !a.behind);
  const arm = (a) => { const p = a.p ?? a, [hx, hy, hr] = p[p.length - 1]; const [ux, uy] = p[p.length - 2], g = Math.atan2(hy - uy, hx - ux), k = a.thumb ?? 1, X = Math.cos(g), Y = Math.sin(g), P = (u, v) => [hx + X * u - Y * v * k, hy + Y * u + X * v * k]; c.shape([limb(...p), oval(...P(3, 0), hr * 1.12, hr * 1.02, g), limb([...P(-3, 6), 6], [...P(5, 19), 5.4])], { fill: FUR, tint: [0.84, 0.8, 0.96], goo: 1.6, cast: [1.6, 3] }); for (const v of [-5, 2]) c.line([P(9, v), P(16, v * 1.2)], 0.7); };
  const F = { fill: FUR, tint: [0.84, 0.8, 0.96] };
  c.shape(oval(170, 266, 16, 15), F); // tail
  for (const [i, [hx, hy, fx, fy]] of legs.entries()) { c.shape(limb([hx, hy - 26, 21], [hx, hy, 19]), { fill: SUIT, cast: null }); c.shape([oval(fx + (i ? 6 : -6), fy, 29, 14.5, i ? 0.08 : -0.08), oval(fx, fy - 7, 19, 13)], { ...F, goo: 3 }); for (const e of [0, 1]) c.line([[fx + (i ? 16 : -25) + e * 9, fy + 3], [fx + (i ? 17 : -26) + e * 9, fy + 12]], 0.7); }
  behind.forEach(arm);
  c.group({ rot: lean, about: [120, 280] }, () => {
    c.shape([oval(120, 216, 40, 34), oval(120, 256, 47, 42)], { ...F, goo: 5 });
    if (!armsLast) over.forEach(arm);
    c.shape([blob([73, 246], [92, 238], [97, 212, 1], [143, 212, 1], [148, 238], [167, 246], [172, 274], [160, 306], [122, 311], [118, 311], [80, 306], [68, 274])], { fill: SUIT, goo: 2, cast: [1, 2], round: 24 });
    for (const e of [-1, 1]) { c.shape(limb([120 + e * 35, 190, 6], [120 + e * 27, 206, 6], [120 + e * 18, 219, 6]), { fill: SUIT, cast: [1, 2] }); c.shape(oval(120 + e * 17, 220, 6), { fill: ['#FFE062', '#FFB52E'], line: 0.8, cast: [0.8, 1.4] }); }
    c.shape(path('M101 244 H139 V262 Q139 278 120 279 Q101 278 101 262 Z'), { fill: ['#FF7D63', '#F54B42'], line: 0.7, cast: [1, 2] }); c.shape(star(120, 260, 11, 6), { fill: ['#FFE062', '#FFB52E'], goo: 0.8, line: 0.6, cast: null });
    if (front) front(c);
    if (armsLast) over.forEach(arm);
  });
  c.group({ rot: tilt, about: [120, 190], y: 8 }, () => {
    // ears: one up, one flopping
    const ear = (outer, inner) => c.shape(outer, { ...F, round: 15, cast: null, paint: (g) => { g.fillStyle = EAR; inner(g); } });
    ear(blob([78, 92], [54, 52], [46, 10], [60, -20], [84, -16], [101, 24], [112, 84]), blob([84, 84], [66, 48], [59, 14], [67, -6], [80, -4], [92, 32], [100, 80]));
    if (ears) ear(blob([128, 84], [139, 24], [156, -16], [180, -20], [194, 10], [186, 52], [162, 92]), blob([140, 80], [148, 32], [160, -4], [173, -6], [181, 14], [174, 48], [156, 84]));
    else { ear(blob([126, 84], [132, 36], [150, -2], [178, -14], [198, 6], [190, 44], [164, 92]), blob([140, 80], [144, 42], [156, 14], [172, 4], [180, 20], [174, 48], [156, 82])); c.shape(blob([162, 0], [184, -18], [212, -8], [233, 24], [238, 56], [222, 68], [204, 52], [188, 34], [166, 30]), { ...F, round: 15, cast: [1, 4] }); }
    c.shape([oval(120, 116, 74, 62), oval(82, 142, 38, 33), oval(158, 142, 38, 33)], { ...F, goo: 6, round: 50, cast: [2, 8] });
    for (const p of [[[111, 62, 5.4], [102, 48, 4.4], [90, 44, 1]], [[119, 61, 6], [117, 42, 5], [124, 28, 1]], [[127, 62, 5.4], [136, 50, 4.4], [148, 48, 1]]]) c.shape(limb(...p), { ...F, line: 0.8, cast: null });
    c.fill(oval(119, 69, 14, 7), '#FFFFFF');
    c.glow(68, 146, 19, '#FF86AE', 0.8, 13); c.glow(172, 146, 19, '#FF86AE', 0.8, 13);
    if (mood === 'laugh') { c.shut(88, 118, 17, true, 2); c.shut(152, 118, 17, true, 2); }
    else if (mood === 'sleep') { c.shut(88, 122, 16, false, 1.8); c.shut(152, 122, 16, false, 1.8); }
    else { c.eye(90, 114, 18, { ry: 24, look, iris: '#7A3FD0', size: 0.84 }); c.eye(150, 114, 18, { ry: 24, look, iris: '#7A3FD0', size: 0.84 }); }
    c.brows(86, 154, 80, 12, 4, 1.6);
    if (mood === 'sleep' || mood === 'hmm') c.smile(120, 163, 13, 1.1); else c.mouth(120, 153, mood === 'laugh' ? 27 : 21, mood === 'laugh' ? 32 : 24, { buck: true });
    c.shape(blob([110, 140], [120, 137], [130, 140], [120, 151]), { fill: ['#FF7FA8', '#F0437E'], line: 0.7, cast: null });
  });
}); } });

/** Learn: an owl in round glasses, reading. */
export const owl = { w: 220, h: 230, foot: [110, 214], draw(c) {
  const B = ['#A678F0', '#7C4FD6'], W = '#6238B8';
  c.shape([poly([54, 74], [44, 22], [84, 46]), poly([166, 74], [176, 22], [136, 46])], { fill: B, goo: 3 });
  c.shape([oval(110, 82, 62, 50), oval(110, 142, 60, 62)], { fill: B, goo: 8, round: 46, paint: (g) => { g.fillStyle = '#F6E3FF'; oval(110, 156, 42, 52)(g); g.strokeStyle = '#C9A2F2'; g.lineWidth = 3; g.lineCap = 'round'; for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const x = 110 + i * 19 + (r % 2) * 9.5, y = 124 + r * 16; g.beginPath(); g.arc(x, y, 7.4, 0.25, 2.9); g.stroke(); } } });
  for (const x of [90, 130]) { c.shape([limb([x - 9, 206, 6], [x - 10, 212, 5]), limb([x, 206, 6], [x, 213, 5]), limb([x + 9, 206, 6], [x + 10, 212, 5])], { fill: ['#FFC23A', '#F39A1E'], line: 0.8, cast: null }); }
  // eye discs, glasses
  c.shape([oval(82, 80, 34, 33), oval(138, 80, 34, 33)], { fill: ['#FFFFFF', '#F3E2FF'], ink: null, hi: 0, rim: 0, goo: 3, cast: null, thr: 0.18 });
  c.eye(84, 82, 17, { ry: 20, look: [0.1, 0.55], iris: '#E07A12' }); c.eye(136, 82, 17, { ry: 20, look: [-0.1, 0.55], iris: '#E07A12' });
  for (const x of [83, 137]) c.shape(oval(x, 82, 28.5), { fill: ['#FF6A4F', '#E8322F'], cut: oval(x, 82, 23), line: 0.7, cast: [1, 2.4], round: 5 });
  c.shape(limb([106, 78, 3.4], [110, 75, 3.4], [114, 78, 3.4]), { fill: '#F0463A', line: 0.7, cast: null });
  c.shape(blob([102, 96], [110, 92], [118, 96], [110, 114, 1]), { fill: ['#FFD04A', '#F49A1C'], line: 0.9 });
  c.brows(80, 140, 45, 13, 4, 1.7);
  // book
  c.shape(path('M34 146 Q74 132 110 146 Q146 132 186 146 L190 198 Q148 186 110 200 Q72 186 30 198 Z'), { fill: ['#2FB3F2', '#1C7FD6'], goo: 1, cast: [2, 5] });
  c.shape(path('M44 140 Q80 126 109 141 L109 190 Q76 177 41 189 Z'), { fill: ['#FFFFFF', '#FFF0D2'], line: 0.7, round: 9, hi: 0, cast: null }); c.shape(path('M176 140 Q140 126 111 141 L111 190 Q144 177 179 189 Z'), { fill: ['#FFFDF5', '#FFE9C0'], line: 0.7, round: 9, hi: 0, cast: null });
  // wings holding it
  for (const e of [-1, 1]) c.shape(blob([110 + e * 58, 112], [110 + e * 80, 132], [110 + e * 84, 164], [110 + e * 70, 180], [110 + e * 58, 172], [110 + e * 54, 146]), { fill: ['#8F61E4', W], cast: [e, 3], round: 12 });
  // pictures on the pages
  c.shape(oval(75, 158, 13), { fill: ['#FF6A5B', '#EA3339'], line: 0.7, cast: null }); c.line([[75, 146], [77, 140]], 0.9); c.shape(star(145, 159, 15, 8), { fill: ['#FFE062', '#FFB52E'], goo: 1, line: 0.7, cast: null });
} };

/** Songs and stories: a frog singing with a ukulele. */
export const frog = { w: 240, h: 230, foot: [120, 216], draw(c) {
  const G = ['#8CE04F', '#46B83A'], GD = ['#5CC63F', '#2F9E36'];
  for (const e of [-1, 1]) { c.shape([oval(120 + e * 52, 176, 30, 26, e * 0.5)], { fill: GD, round: 14 }); c.shape([limb([120 + e * 52, 200, 11], [120 + e * 74, 206, 8]), limb([120 + e * 60, 206, 8], [120 + e * 88, 210, 6]), limb([120 + e * 50, 206, 8], [120 + e * 66, 213, 6])], { fill: G, goo: 2, cast: null }); }
  c.shape([oval(120, 168, 50, 44)], { fill: G, round: 34, paint: (g) => { g.fillStyle = '#F4FBB8'; oval(120, 178, 36, 38)(g); } });
  c.shape([oval(120, 98, 74, 50), oval(82, 54, 27, 27), oval(158, 54, 27, 27)], { fill: G, goo: 5, round: 36, cast: [2, 6] });
  c.eye(82, 54, 19, { ry: 21, look: [0.35, -0.3], iris: '#D9560F' }); c.eye(158, 54, 19, { ry: 21, look: [-0.35, -0.3], iris: '#D9560F' });
  c.glow(62, 104, 14, '#FF8E8E', 0.6, 10); c.glow(178, 104, 14, '#FF8E8E', 0.6, 10);
  c.mouth(120, 92, 40, 42, { teeth: false, curveUp: 0.1 }); c.dot(113, 82, 2.2, 3); c.dot(127, 82, 2.2, 3);
  c.brows(80, 160, 22, 12, 4, 1.5);
  // ukulele
  c.group({ rot: -0.42, about: [120, 172] }, () => {
    c.shape(box(142, 164, 78, 13, 3), { fill: ['#C46A2B', '#96481C'], line: 0.9 }); c.shape(box(216, 159, 22, 23, 5), { fill: ['#F2A24A', '#D0742B'], line: 0.9, cast: null });
    c.shape([oval(98, 170, 32, 31), oval(136, 170, 23, 23)], { fill: ['#FFC45A', '#F08A2C'], goo: 3, cast: [2, 5], round: 9 });
    c.shape(oval(128, 170, 10), { fill: '#6B2C18', line: 0.7, shade: 0, hi: 0, rim: 0, cast: null }); c.shape(box(80, 160, 7, 20, 2), { fill: '#8A3F1C', line: 0.6, cast: null }); for (const y of [165.5, 169, 172.5, 176]) c.line([[84, y], [222, y]], 0.28, '#FFF4D8', [1, 1]);
  });
  // arms
  c.shape([limb([164, 146, 11], [190, 156, 10], [186, 130, 9]), oval(186, 128, 11)], { fill: G, goo: 3 });
  c.shape([limb([76, 146, 11], [54, 172, 10], [88, 186, 9]), oval(96, 186, 11, 9)], { fill: G, goo: 3 });
} };

/** Bedtime: a bear cub asleep in a hammock. The hammock hangs from x = 6 and x = 294. */
export const bear = { w: 300, h: 190, foot: [150, 170], draw(c) {
  const B = ['#D08A52', '#A9623A'];
  c.line([[8, 24], [30, 66], [58, 100]], 1.5, '#8A4B22', [1, 1]); c.line([[292, 24], [270, 66], [242, 100]], 1.5, '#8A4B22', [1, 1]);
  // back edge
  c.shape(path('M40 84 Q150 128 260 84 L252 104 Q150 150 48 104 Z'), { fill: ['#2A6FD6', '#1D4FA8'], line: 0.9, shade: 0.6 });
  c.shape(blob([60, 86], [84, 70], [118, 78], [128, 104], [104, 124], [68, 116]), { fill: ['#FFFFFF', '#E7E3FF'], round: 14 });
  c.shape([oval(178, 104, 58, 34)], { fill: B, round: 24 });
  c.shape(limb([214, 92, 14], [236, 72, 14]), { fill: B }); c.shape(oval(240, 66, 17, 18, 0.3), { fill: B, paint: (g) => { g.fillStyle = '#F6C99A'; oval(242, 66, 9, 10, 0.3)(g); } });
  // head
  for (const [x, y] of [[74, 48], [134, 44]]) c.shape(oval(x, y, 15), { fill: B, paint: (g) => { g.fillStyle = '#F2B58A'; oval(x + 1, y + 2, 8)(g); } });
  c.shape(oval(104, 78, 46, 40), { fill: B, round: 30, cast: [3, 5] });
  c.shape(oval(103, 92, 22, 16.5), { fill: ['#FFE6C4', '#F6C99A'], line: 0.7, cast: null, hi: 0 });
  c.shape(blob([95, 83], [104, 80], [113, 83], [104, 91]), { fill: '#5A2A26', line: 0.6, cast: null, ink: INK }); c.shape(oval(104, 99, 6, 5), { fill: '#8E1B3A', line: 0.7, shade: 0, hi: 0, rim: 0, cast: null });
  c.shut(82, 76, 11, false, 1.8); c.shut(126, 76, 11, false, 1.8); c.glow(70, 90, 11, '#FF8A8A', 0.6, 8); c.glow(138, 90, 11, '#FF8A8A', 0.6, 8);
  // nightcap
  c.shape(blob([66, 52], [84, 22], [116, 10], [150, 22], [172, 48], [166, 58], [150, 46], [142, 52]), { fill: ['#6F7DFF', '#4149D6'], round: 14, paint: (g) => { g.fillStyle = '#FFE062'; star(98, 36, 8, 4)(g); star(126, 30, 7, 3.6)(g); star(148, 40, 6, 3)(g); } }); c.shape(limb([64, 54, 8], [102, 42, 8.6], [142, 53, 8]), { fill: ['#FFFFFF', '#E7E3FF'], round: 8 }); c.shape(oval(168, 60, 10), { fill: ['#FFFFFF', '#E7E3FF'] });
  // hammock front: stripes
  c.shape(path('M42 88 Q60 112 112 120 Q190 128 258 88 Q246 142 196 160 Q150 172 104 160 Q54 142 42 88 Z'), { fill: '#FF6A5B', goo: 1.4, cast: [0, -2], castA: 0.2, round: 26, paint: (g) => { g.fillStyle = '#FFF1CF'; for (let i = 0; i < 6; i++) { const u = 60 + i * 34; g.beginPath(); g.moveTo(u, 70); g.quadraticCurveTo(u + 4 + (i - 2.5) * -6, 130, 96 + i * 20, 180); g.lineTo(106 + i * 20, 180); g.quadraticCurveTo(u + 20 + (i - 2.5) * -6, 130, u + 16, 70); g.fill(); } } });
  c.shape([limb([146, 108, 12], [150, 122, 13]), oval(150, 126, 14, 12)], { fill: B, goo: 2 }); for (const e of [-1, 0, 1]) c.line([[150 + e * 7, 130], [150 + e * 7.6, 137]], 0.6);
} };

/** Together: a puppy and a kitten sharing one ball. */
export const pals = { w: 270, h: 210, foot: [135, 198], draw(c) {
  const P = ['#FFFDF6', '#F6E2C6'], BR = ['#C27A42', '#97552B'], K = ['#FFB45C', '#F08A34'];
  // tails, bodies
  c.shape(limb([24, 164, 7], [10, 142, 7], [14, 122, 5]), { fill: BR }); c.shape(limb([246, 172, 8], [262, 148, 7], [252, 126, 6]), { fill: K, paint: (g) => { g.fillStyle = '#D9651E'; oval(256, 128, 14, 11)(g); } });
  c.shape([oval(62, 158, 42, 38), oval(40, 186, 24, 11)], { fill: P, goo: 4, round: 26 }); c.shape([oval(208, 160, 40, 36), oval(230, 187, 22, 10)], { fill: K, goo: 4, round: 26, paint: (g) => { g.fillStyle = '#D9651E'; for (const y of [142, 156, 170]) blob([256, y - 5], [228, y], [256, y + 5])(g); } });
  // puppy
  c.group({ rot: 0.1, about: [70, 90] }, () => {
    c.shape([oval(70, 80, 47, 42), oval(74, 100, 33, 24)], { fill: P, goo: 5, round: 30, paint: (g) => { g.fillStyle = '#C98450'; blob([92, 34], [120, 50], [124, 92], [100, 104], [84, 84], [82, 52])(g); } });
    c.shape(blob([32, 48], [14, 56], [6, 88], [14, 114], [28, 112], [38, 84], [44, 56]), { fill: BR, round: 12 }); c.shape(blob([100, 42], [120, 42], [134, 70], [132, 98], [118, 100], [108, 78]), { fill: BR, round: 12 });
    c.eye(56, 76, 12, { ry: 15, look: [0.4, 0.15], iris: '#7A4A1E', size: 0.84 }); c.eye(92, 76, 12, { ry: 15, look: [0.3, 0.15], iris: '#7A4A1E', size: 0.84 });
    c.brows(54, 94, 52, 9, 3.4); c.glow(42, 96, 10, '#FF9D9D', 0.6, 8);
    c.mouth(76, 104, 16, 21, { teeth: false }); c.shape(blob([64, 91], [76, 88], [88, 91], [76, 104]), { fill: '#40223A', line: 0.6, cast: null });
  });
  // kitten
  c.group({ rot: -0.1, about: [200, 90] }, () => {
    for (const p of [[[164, 72, 1], [160, 30, 1], [192, 50, 1]], [[242, 72, 1], [246, 30, 1], [214, 50, 1]]]) c.shape(poly(...p), { fill: K, goo: 2, paint: (g) => { g.fillStyle = '#FFA7B8'; const [a, b, d] = p, m = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3]; poly(...p.map(([x, y]) => [m[0] + (x - m[0]) * 0.56, m[1] + (y - m[1]) * 0.56]))(g); } });
    c.shape([oval(203, 84, 46, 39), oval(203, 98, 38, 26)], { fill: K, goo: 4, round: 28, paint: (g) => { g.fillStyle = '#D9651E'; for (const [x, w] of [[190, 5], [203, 6], [216, 5]]) blob([x - w, 40], [x, 62], [x + w, 40])(g); for (const y of [84, 96]) { blob([154, y - 4], [172, y], [154, y + 4])(g); blob([252, y - 4], [234, y], [252, y + 4])(g); } g.fillStyle = '#FFF1DA'; oval(203, 108, 22, 16)(g); } });
    c.eye(185, 82, 12.5, { ry: 15, look: [-0.4, 0.15], iris: '#2E9C4A', size: 0.84, lashes: 0 }); c.eye(222, 82, 12.5, { ry: 15, look: [-0.4, 0.15], iris: '#2E9C4A', size: 0.84 });
    c.brows(183, 224, 59, 9, 3.2); c.glow(168, 102, 9, '#FF6E7E', 0.6, 7); c.glow(238, 102, 9, '#FF6E7E', 0.6, 7);
    c.mouth(203, 104, 12, 16, { teeth: false }); c.shape(blob([197, 97], [203, 95], [209, 97], [203, 103]), { fill: '#FF6E92', line: 0.6, cast: null });
    for (const e of [-1, 1]) for (const k of [0, 1]) c.line([[203 + e * 28, 104 + k * 7], [203 + e * 52, 100 + k * 13]], 0.6, INK, [0.8, 0.2]);
  });
  // ball
  c.shape(oval(134, 156, 41), { fill: '#FFFFFF', round: 30, cast: [0, -3], castA: 0.22, paint: (g) => { const w = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(126, 134); g.quadraticCurveTo(126 + Math.cos(a) * 34 + 6, 134 + Math.sin(a) * 34, 134 + Math.cos(a) * 48, 156 + Math.sin(a) * 48); g.arc(134, 156, 48, a, b); g.quadraticCurveTo(126 + Math.cos(b) * 34 + 6, 134 + Math.sin(b) * 34, 126, 134); g.fill(); }; w(-1.4, -0.3, '#FF4B3E'); w(0.7, 1.75, '#2FA8F5'); w(2.8, 3.85, '#FFD02E'); } }); c.shape(oval(126, 134, 6), { fill: '#FFFFFF', line: 0.6, cast: null });
  // paws on the ball
  c.shape([limb([74, 140, 12], [98, 140, 12]), oval(103, 141, 14, 12)], { fill: P, goo: 2 }); c.shape([limb([194, 142, 11], [172, 142, 11]), oval(167, 143, 13, 11)], { fill: K, goo: 2 });
  for (const x of [99, 106]) c.line([[x + 2, 146], [x + 3, 152]], 0.6); for (const x of [163, 170]) c.line([[x - 2, 147], [x - 2, 153]], 0.6);
} };

const bearHead = (c, x, y, s, { sleepy = false } = {}) => c.group({ x, y, s, about: [0, 0] }, () => {
  const B = ['#E3A05F', '#BD7440']; for (const e of [-1, 1]) c.shape(oval(e * 30, -27, 14), { fill: B, paint: (g) => { g.fillStyle = '#FFD9AE'; oval(e * 30, -25, 7.5)(g); } });
  c.shape(oval(0, 0, 42, 37), { fill: B, round: 26, cast: [1.5, 4] }); c.shape(oval(0, 12, 19, 14.5), { fill: ['#FFEBCB', '#F8CF9E'], line: 0.7, cast: null, hi: 0 });
  c.eye(-17, -5, 7.4, { ry: 9.4, iris: '#5B3213', size: 0.86, look: [0.2, 0] }); c.eye(17, -5, 7.4, { ry: 9.4, iris: '#5B3213', size: 0.86, look: [-0.2, 0] });
  c.shape(blob([-7, 5], [0, 2], [7, 5], [0, 12]), { fill: '#4A2230', line: 0.6, cast: null }); c.smile(0, 17, 8); c.glow(-28, 10, 8, '#FF8A8A', 0.6, 6); c.glow(28, 10, 8, '#FF8A8A', 0.6, 6);
});
/** Her games: a toy box bursting open. */
export const toybox = { w: 240, h: 230, foot: [120, 218], draw(c) {
  // lid
  c.shape(path('M34 122 L46 66 H194 L206 122 Z'), { fill: ['#1FA79F', '#0C7F86'], goo: 1.6, round: 16, shade: 0.7 });
  // rocket
  c.group({ rot: 0.28, about: [176, 110] }, () => { for (const e of [-1, 1]) c.shape(blob([176 + e * 14, 82], [176 + e * 32, 104], [176 + e * 30, 122], [176 + e * 14, 110]), { fill: ['#FF6A4F', '#E8322F'] }); c.shape(blob([176, 4, 1], [198, 40], [198, 84], [188, 112], [164, 112], [154, 84], [154, 40]), { fill: ['#FFFFFF', '#E4E9FF'], round: 14, paint: (g) => { g.fillStyle = '#FF5B47'; g.fillRect(140, 0, 80, 34); } }); c.shape(oval(176, 60, 11), { fill: ['#8FE3FF', '#2FA0EE'], cast: null }); });
  // star wand
  c.group({ rot: -0.34, about: [66, 100] }, () => { c.shape(box(62, 44, 8, 70, 3), { fill: ['#FF9CC0', '#F0558E'] }); c.shape(star(66, 32, 27, 15), { fill: ['#FFE765', '#FFB52E'], goo: 2.2 }); c.dot(59, 31, 2.4, 3.4); c.dot(73, 31, 2.4, 3.4); c.line([[61, 38], [66, 42], [71, 38]], 0.9); });
  // teddy
  c.shape(oval(118, 124, 32, 26), { fill: ['#E3A05F', '#BD7440'] }); bearHead(c, 118, 78, 1);
  // box
  c.shape(path('M24 118 H216 L206 206 Q205 216 194 216 H46 Q35 216 34 206 Z'), { fill: ['#22BDB4', '#0E958F'], goo: 1.6, round: 22, cast: [0, -3], castA: 0.24 });
  c.shape(box(16, 110, 208, 24, 9), { fill: ['#FFD94D', '#FFAE27'], cast: [0, 5] });
  c.shape(star(120, 174, 27, 14.5), { fill: ['#FFFFFF', '#FFE9B8'], goo: 2, cast: [2, 4] }); for (const x of [54, 186]) c.shape(oval(x, 174, 13), { fill: ['#FF7D63', '#EE3A3A'], cast: [1.5, 3] });
  for (const [x, y] of [[88, 118], [150, 118]]) c.shape([oval(x, y - 6, 12, 11)], { fill: ['#E3A05F', '#BD7440'], cast: [1, 2] });
} };

export const teddy = { w: 130, h: 150, foot: [65, 144], draw(c) {
  const B = ['#E3A05F', '#BD7440'], sole = (x) => (g) => { g.fillStyle = '#FFD9AE'; oval(x, 128, 9, 10)(g); };
  c.shape(oval(65, 104, 34, 34), { fill: B, paint: (g) => { g.fillStyle = '#FFD9AE'; oval(65, 110, 20, 21)(g); } });
  for (const e of [-1, 1]) { c.shape(limb([65 + e * 26, 88, 10], [65 + e * 42, 104, 11]), { fill: B }); c.shape(oval(65 + e * 28, 127, 18, 17), { fill: B, paint: sole(65 + e * 28) }); }
  bearHead(c, 65, 50, 1.02); c.shape([blob([65, 88], [44, 78], [44, 100]), blob([65, 88], [86, 78], [86, 100])], { fill: ['#FF6A5B', '#E8322F'], goo: 1, line: 0.8 }); c.shape(oval(65, 89, 6), { fill: '#FF6A5B', line: 0.8, cast: null });
} };
export const duck = { w: 150, h: 140, foot: [76, 134], draw(c) {
  const Y = ['#FFE35A', '#FFBE26']; c.shape([blob([26, 92], [50, 80], [96, 88], [122, 74], [140, 62], [142, 92], [126, 124], [84, 134], [46, 128])], { fill: Y, round: 26 });
  c.shape(blob([74, 96], [98, 90], [122, 92], [114, 112], [90, 116]), { fill: ['#FFD640', '#F7A81C'], line: 0.9, cast: [1, 2] });
  c.shape(oval(56, 52, 38, 36), { fill: Y, round: 24, cast: [2, 5] }); c.shape([blob([26, 56], [8, 54], [2, 64], [12, 70], [30, 70]), blob([26, 66], [14, 72], [16, 80], [30, 78])], { fill: ['#FF9A3A', '#EE6A1C'], goo: 1, round: 7 }); c.line([[4, 64], [16, 68], [30, 66]], 0.8);
  c.eye(50, 46, 9, { ry: 12, iris: '#2A6FD6', size: 0.8, look: [-0.3, 0] }); c.glow(50, 70, 8, '#FF8E4E', 0.7, 6); c.shape(limb([56, 18, 4], [62, 8, 3], [72, 8, 1]), { fill: Y, line: 0.8, cast: null }); c.line([[42, 26], [50, 23], [58, 27]], 1.2);
} };
export const cup = { w: 150, h: 130, foot: [64, 122], draw(c) {
  c.shape(oval(112, 66, 28, 28), { fill: ['#FF86B4', '#E84C8A'], cut: oval(112, 66, 14, 14), round: 7 });
  c.shape(path('M14 28 H114 L106 104 Q104 120 88 120 H40 Q24 120 22 104 Z'), { fill: ['#FF9DC2', '#F0558E'], goo: 2, round: 26 }); c.shape(oval(64, 28, 51, 12), { fill: '#FFE3EE', line: 0.9, cast: null, shade: 0, hi: 0, rim: 0 }); c.shape(oval(64, 31, 41, 7.6), { fill: '#8A4B2A', line: 0.6, shade: 0, hi: 0, rim: 0, cast: null });
  c.dot(48, 68, 5, 7); c.dot(80, 68, 5, 7); c.dot(46.4, 65, 1.8, 2.4, '#fff'); c.dot(78.4, 65, 1.8, 2.4, '#fff'); c.mouth(64, 80, 11, 13, { teeth: false }); c.glow(36, 82, 8, '#D91E68', 0.4, 6); c.glow(92, 82, 8, '#D91E68', 0.4, 6);
} };
export const foxFace = { w: 160, h: 150, foot: [80, 146], draw(c) {
  const O = ['#FF9A45', '#EE6420']; for (const e of [-1, 1]) c.shape(poly([80 + e * 60, 74], [80 + e * 58, 10], [80 + e * 18, 42]), { fill: O, goo: 2.4, paint: (g) => { g.fillStyle = '#4A2036'; poly([80 + e * 64, 20], [80 + e * 58, 4], [80 + e * 38, 26])(g); g.fillStyle = '#FFD9C2'; poly([80 + e * 50, 62], [80 + e * 50, 30], [80 + e * 30, 44])(g); } });
  c.shape(blob([80, 30], [116, 38], [142, 74], [132, 104], [104, 126], [80, 138], [56, 126], [28, 104], [18, 74], [44, 38]), { fill: O, round: 32, paint: (g) => { g.fillStyle = '#FFF7EC'; blob([10, 92], [40, 84], [66, 96], [80, 104], [94, 96], [120, 84], [150, 92], [120, 140], [80, 150], [40, 140])(g); } });
  c.eye(54, 76, 11.5, { ry: 14.5, iris: '#8A4A12', size: 0.84, look: [0.2, 0] }); c.eye(106, 76, 11.5, { ry: 14.5, iris: '#8A4A12', size: 0.84, look: [-0.2, 0] }); c.brows(52, 108, 53, 10, 4);
  c.mouth(80, 116, 11, 11, { teeth: false }); c.shape(blob([70, 105], [80, 101], [90, 105], [80, 115]), { fill: '#40223A', line: 0.6, cast: null }); c.glow(36, 100, 10, '#FF8A5E', 0.6, 7); c.glow(124, 100, 10, '#FF8A5E', 0.6, 7);
} };
export const friends = { owl, frog, bear, pals, toybox, teddy, duck, cup, foxFace, bunny: bunny({ arms: [[[92, 214, 15], [56, 222, 13], [26, 198, 13], [14, 170, 16]], [[148, 214, 15], [184, 230, 13], [170, 262, 15]]] }) };
