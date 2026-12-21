import { PAPER as P, arch, circ, cloud, photo, piece, pin, poly, puppet, rect, reseed, rnd, sheet, stack, star, word } from './paper.js';

const bunting = (g, y0, y1, sag, colors, n = 9) => { g.strokeStyle = P.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-40, y0); g.quadraticCurveTo(206, y0 + sag * 2, 452, y1); g.stroke(); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -40 + 492 * t, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (y0 + sag * 2) + t * t * y1; g.save(); g.translate(x, y); g.rotate((t - 0.5) * -0.35 + (rnd() - 0.5) * 0.1); piece(g, 'M-17 -2 L17 -2 L1 31 Z', colors[i % colors.length], { lift: 3 }); g.restore(); } };
const tree = (g, x, y, s, c = P.leaf) => { piece(g, rect(x - 4 * s, y - 34 * s, 8 * s, 36 * s), P.kraft); piece(g, `M${x} ${y - 98 * s} C${x + 34 * s} ${y - 92 * s} ${x + 38 * s} ${y - 24 * s} ${x} ${y - 22 * s} C${x - 38 * s} ${y - 24 * s} ${x - 34 * s} ${y - 92 * s} ${x} ${y - 98 * s} Z`, c, { lift: 5 }); piece(g, `M${x} ${y - 84 * s} C${x + 17 * s} ${y - 78 * s} ${x + 20 * s} ${y - 40 * s} ${x + 2 * s} ${y - 36 * s} Z`, '#48AB65', { lift: 1.5 }); };
const flower = (g, x, y, r, c) => { g.strokeStyle = P.moss; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 2.6); g.stroke(); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + x; piece(g, circ(x + Math.cos(a) * r * 0.62, y - r * 2.7 + Math.sin(a) * r * 0.62, r * 0.55), c, { lift: 1, step: 5, wobble: 0.3 }); } piece(g, circ(x, y - r * 2.7, r * 0.4), P.marigold, { lift: 1, step: 4, wobble: 0.2 }); };

/** A building: a wall, a roof, a big open window with a photo in it, a sign with cut letters. */
async function building(g, { x, base, w, h, wall, trim, roof, sign, thing, tw, th, inside = P.ink, top = 0, drop = 0 }) {
  const y = base - h; roof(g, x, y, w);
  piece(g, rect(x, y, w, h + 12), wall, { lift: 6 });
  const ww = w * 0.72, wx = x + (w - ww) / 2, wy = y + 14 + top, wh = h - 62 - top;
  piece(g, arch(wx - 6, wy - 6, ww + 12, wh + 8), trim, { lift: 2 });
  piece(g, arch(wx, wy, ww, wh), inside, { lift: 0 });
  g.save(); g.clip(new Path2D(arch(wx, wy, ww, wh))); const sh = g.createLinearGradient(wx, wy, wx + ww * 0.7, wy + wh); sh.addColorStop(0, 'rgba(8,10,34,.6)'); sh.addColorStop(0.6, 'rgba(8,10,34,0)'); g.fillStyle = sh; g.fillRect(wx, wy, ww, wh); g.restore();
  for (const e of [-1, 1]) { const ex = e < 0 ? wx - 3 : wx + ww + 3; piece(g, poly([ex, wy + ww * 0.42], [ex + e * 13, wy + ww * 0.42 + 9], [ex + e * 13, wy + wh + 9], [ex, wy + wh]), trim, { lift: 5 }); }
  piece(g, rect(wx - 9, wy + wh - 2, ww + 18, 8), P.white, { lift: 3 });
  await photo(g, thing, x + w / 2, wy + wh + 1 + drop, tw ?? ww * 0.98, th ?? wh * 0.86, { lift: 6 });
  piece(g, rect(x - 5, base - 40, w + 10, 32, 5), P.white, { lift: 4 });
  await word(g, sign, x + w / 2, base - 17, 19.5, P.ink, { lift: 0, max: w - 6 });
}
const gable = (c, h = 46) => (g, x, y, w) => piece(g, poly([x - 13, y + 8], [x + w / 2, y - h], [x + w + 13, y + 8]), c, { lift: 5 });
const scallops = (c1, c2) => (g, x, y, w) => { piece(g, `M${x} ${y + 6} V${y - 20} Q${x + w / 2} ${y - 74} ${x + w} ${y - 20} V${y + 6} Z`, c1, { lift: 5 }); piece(g, star(x + w / 2, y - 24, 15), c2, { lift: 2, step: 7, wobble: 0.3 }); };
const steps = (c) => (g, x, y, w) => { const s = w / 7; piece(g, `M${x} ${y + 6} V${y - 10} H${x + s} V${y - 26} H${x + 2 * s} V${y - 42} H${x + 5 * s} V${y - 26} H${x + 6 * s} V${y - 10} H${x + 7 * s} V${y + 6} Z`, c, { lift: 5 }); piece(g, circ(x + w / 2, y - 18, 10), P.white, { lift: 2, step: 6, wobble: 0.3 }); };
const moonroof = (g, x, y, w) => { piece(g, `M${x - 8} ${y + 8} Q${x + w * 0.2} ${y - 22} ${x + w / 2} ${y - 76} Q${x + w * 0.8} ${y - 22} ${x + w + 8} ${y + 8} Z`, P.night, { lift: 5 }); piece(g, `M${x + w / 2 - 4} ${y - 38} a14 14 0 1 0 14 19 a11 11 0 1 1 -14 -19 Z`, P.marigold, { lift: 2, step: 5, wobble: 0.3 }); };
const flags = (c) => (g, x, y, w) => { for (const fx of [x + 14, x + w - 14]) { g.strokeStyle = P.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(fx, y + 4); g.lineTo(fx, y - 44); g.stroke(); piece(g, poly([fx, y - 44], [fx + 25, y - 35], [fx, y - 25]), P.marigold, { lift: 2 }); } piece(g, `M${x - 6} ${y + 8} L${x + 8} ${y - 18} H${x + w - 8} L${x + w + 6} ${y + 8} Z`, c, { lift: 5 }); };

export async function home({ names, start, sub, lesson, menu }) {
  reseed(11); const L = [];
  { const g = sheet(); piece(g, rect(-44, -44, 500, 980), P.sky, { lift: 0 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283, a2 = a + 0.2; piece(g, poly([300 + Math.cos(a) * 46, 116 + Math.sin(a) * 46], [300 + Math.cos(a + 0.1) * 82, 116 + Math.sin(a + 0.1) * 82], [300 + Math.cos(a2) * 46, 116 + Math.sin(a2) * 46]), P.marigold, { lift: 2 }); } piece(g, circ(300, 116, 42), P.marigold, { lift: 4 }); L.push({ g, z: 0.02 }); }
  { const g = sheet(); g.strokeStyle = 'rgba(29,42,68,.75)'; g.lineWidth = 1.2; for (const [x, y] of [[104, 92], [352, 150], [206, 60]]) { g.beginPath(); g.moveTo(x, -44); g.lineTo(x, y); g.stroke(); } piece(g, cloud(104, 102, 0.92), P.white, { lift: 0 }); piece(g, cloud(352, 160, 0.72), P.white, { lift: 0 }); piece(g, cloud(206, 66, 0.5), P.white, { lift: 0 }); L.push({ g, z: 0.5 }); }
  { const g = sheet(); piece(g, 'M-44 286 Q60 206 170 254 T330 226 T456 256 V940 H-44 Z', '#57B374', { lift: 0 }); tree(g, 206, 286, 0.85); L.push({ g, z: 0.8 }); }
  { const g = sheet();
    await building(g, { x: 34, base: 340, w: 138, h: 160, wall: P.pink, trim: P.white, roof: scallops(P.tomato, P.white), sign: names.songs, thing: 'instruments/xylophone', drop: 2 });
    await building(g, { x: 240, base: 340, w: 138, h: 160, wall: P.ultra, trim: P.marigold, roof: moonroof, sign: names.bed, thing: 'first-words/bed', inside: P.night, drop: 2 });
    piece(g, 'M-44 336 Q100 320 206 334 T456 328 V940 H-44 Z', P.leaf, { lift: 0 }); L.push({ g, z: 1.2 }); }
  { const g = sheet();
    await building(g, { x: 12, base: 528, w: 118, h: 146, wall: P.marigold, trim: P.white, roof: flags(P.leaf), sign: names.learn, thing: 'first-words/book', drop: 1 });
    await building(g, { x: 147, base: 528, w: 118, h: 146, wall: P.white, trim: P.tomato, roof: steps(P.tomato), sign: names.games, thing: 'first-words/teddy', inside: '#7A2B4A', drop: 3 });
    await building(g, { x: 282, base: 528, w: 118, h: 146, wall: P.sky, trim: P.white, roof: gable(P.ultra), sign: names.together, thing: 'toys/rubber_duck', drop: 1, th: 62 });
    piece(g, 'M-44 522 Q110 510 220 523 T456 516 V940 H-44 Z', '#3FA25F', { lift: 0 }); L.push({ g, z: 1.7 }); }
  { const g = sheet(); piece(g, 'M-44 596 Q120 578 260 592 T456 584 V940 H-44 Z', P.kraft, { lift: 0 }); for (let i = 0; i < 9; i++) piece(g, rect(-30 + i * 56, 712 + Math.sin(i) * 2, 30, 6, 1), P.cream, { lift: 1 }); L.push({ g, z: 2.0 }); }
  { const g = sheet(); // Bunny's bus is the Start button.
    puppet(g, 340, 708, 160, { left: 24, right: 142, tilt: 5, legs: false });
    piece(g, 'M22 612 Q22 588 46 588 H262 Q284 588 288 606 L290 640 H366 Q392 640 392 664 V700 H22 Z', P.tomato, { lift: 7 });
    piece(g, rect(16, 674, 382, 17, 6), P.marigold, { lift: 3 });
    await word(g, start, 154, 660, 66, P.white, { lift: 4 });
    piece(g, circ(377, 662, 10), P.cream, { lift: 2, step: 6, wobble: 0.3 });
    for (const wx of [88, 322]) { piece(g, circ(wx, 700, 27), P.ink, { lift: 5 }); piece(g, circ(wx, 700, 14), P.white, { lift: 2, step: 7, wobble: 0.4 }); pin(g, wx, 700, 5.5); } L.push({ g, z: 2.45, curl: 0.02 }); }
  { const g = sheet(); piece(g, 'M-44 850 Q90 832 206 846 T456 838 V940 H-44 Z', P.leaf, { lift: 0 }); for (const [x, c, r] of [[14, P.pink, 13], [40, P.white, 10], [396, P.marigold, 13], [374, P.pink, 10]]) flower(g, x, 852, r, c); L.push({ g, z: 2.7 }); }
  { const g = sheet(); piece(g, rect(16, 748, 214, 104, 8), P.white, { lift: 0 }); piece(g, rect(242, 748, 154, 104, 8), P.marigold, { lift: 0 });
    await photo(g, 'toys/rubber_duck', 52, 804, 44, 44, { lift: 3 }); await photo(g, 'first-words/teddy', 122, 805, 54, 54, { lift: 3 }); await photo(g, 'first-words/cup', 192, 804, 56, 42, { lift: 3 });
    await word(g, lesson, 123, 838, 21, P.ink, { lift: 0, max: 196 });
    for (const [i, c] of [P.tomato, P.ultra, P.leaf, P.pink].entries()) piece(g, rect(262 + i * 30, 764, 25, 34, 4), c, { lift: 2.5 }); await word(g, menu, 319, 838, 21, P.ink, { lift: 0, max: 140 });
    piece(g, circ(43, 42, 29), P.white, { lift: 0 }); await photo(g, 'animals/fox', 43, 64, 48, 48, { lift: 3 });
    piece(g, arch(350, 14, 42, 56), P.ultra, { lift: 0 }); piece(g, circ(371, 38, 7), P.white, { lift: 1, step: 5, wobble: 0.2 }); piece(g, poly([368, 41], [374, 41], [377, 57], [365, 57]), P.white, { lift: 1, step: 6, wobble: 0.2 }); L.push({ g, z: 2.95, curl: 0.015 }); }
  return stack(L);
}
const sign = async (g, x, y, ar, en, color, first = 'ar') => { const w = 126; piece(g, rect(x - 5, y, 10, 74, 2), P.kraft, { lift: 0 }); piece(g, `M${x - w / 2} ${y - 34} H${x + w / 2 - 8} L${x + w / 2 + 6} ${y + 4} L${x + w / 2 - 8} ${y + 40} H${x - w / 2} Z`, P.white, { lift: 4 }); await word(g, first === 'ar' ? ar : en, x - 2, y + 6, first === 'ar' ? 40 : 32, color, { lift: 1.2, max: w - 18 }); await word(g, first === 'ar' ? en : ar, x - 2, y + 30, 19, P.ink, { lift: 0, max: w - 18 }); };

export async function game() {
  reseed(5); const L = [];
  { const g = sheet(); piece(g, rect(-44, -44, 500, 980), P.sky, { lift: 0 }); piece(g, circ(206, 150, 118), '#A9DAF0', { lift: 1 }); piece(g, circ(206, 150, 74), '#C9E9F6', { lift: 1 }); L.push({ g, z: 0.02 }); }
  { const g = sheet(); g.strokeStyle = 'rgba(29,42,68,.75)'; g.lineWidth = 1.2; for (const [x, y] of [[330, 78], [150, 44]]) { g.beginPath(); g.moveTo(x, -44); g.lineTo(x, y); g.stroke(); } piece(g, cloud(330, 88, 0.8), P.white, { lift: 0 }); piece(g, cloud(150, 52, 0.55), P.white, { lift: 0 }); L.push({ g, z: 0.45 }); }
  { const g = sheet(); piece(g, 'M-44 262 Q80 226 206 250 T456 238 V940 H-44 Z', '#F9C25B', { lift: 0 }); L.push({ g, z: 0.75 }); }
  { const g = sheet(); await sign(g, 312, 196, 'جَمَل', 'Camel', P.tomato); await photo(g, 'animals/camel', 132, 298, 236, 236, { lift: 0 }); L.push({ g, z: 1.05, curl: 0.02 }); }
  { const g = sheet(); piece(g, 'M-44 290 Q90 276 220 292 T456 280 V940 H-44 Z', P.marigold, { lift: 0 }); piece(g, 'M-44 372 Q70 322 190 352 T456 330 V940 H-44 Z', '#F9B63C', { lift: 3 }); L.push({ g, z: 1.2 }); }
  { const g = sheet(); await sign(g, 96, 478, 'ديك', 'Rooster', P.tomato); await photo(g, 'animals/rooster', 288, 578, 224, 240, { lift: 0 }); L.push({ g, z: 1.6, curl: 0.02 }); }
  { const g = sheet(); piece(g, 'M-44 562 Q120 582 230 566 T456 574 V940 H-44 Z', '#3F9F5D', { lift: 0 }); piece(g, 'M-44 650 Q110 608 230 634 T456 604 V940 H-44 Z', '#55B874', { lift: 3 }); L.push({ g, z: 1.75 }); }
  { const g = sheet(); await sign(g, 330, 762, 'فيل', 'Elephant', P.tomato); await photo(g, 'animals/elephant', 138, 856, 252, 236, { lift: 0 }); L.push({ g, z: 2.15, curl: 0.02 }); }
  { const g = sheet(); piece(g, 'M-44 842 Q100 828 240 844 T456 836 V940 H-44 Z', P.leaf, { lift: 0 }); L.push({ g, z: 2.3 }); }
  { const g = sheet(); piece(g, circ(369, 43, 29), P.white, { lift: 0 }); piece(g, poly([355, 37], [363, 37], [373, 28], [373, 58], [363, 49], [355, 49]), P.tomato, { lift: 1.5, step: 9, wobble: 0.2 }); g.strokeStyle = P.tomato; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(373, 43, 9, -0.8, 0.8); g.stroke(); L.push({ g, z: 2.7, curl: 0.01 }); }
  return stack(L);
}
export async function celebrate() {
  reseed(23); const L = [];
  { const g = sheet(); piece(g, rect(-44, -44, 500, 980), P.marigold, { lift: 0 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; piece(g, poly([206, 420], [206 + Math.cos(a) * 800, 420 + Math.sin(a) * 800], [206 + Math.cos(a + 0.196) * 800, 420 + Math.sin(a + 0.196) * 800]), '#FBC451', { lift: 2, step: 40 }); } L.push({ g, z: 0.02 }); }
  { const g = sheet(); piece(g, star(206, 392, 214, 172, 18), P.white, { lift: 0 }); piece(g, circ(206, 392, 160), P.sky, { lift: 3 }); L.push({ g, z: 0.5 }); }
  { const g = sheet(); bunting(g, 34, 20, 34, [P.tomato, P.white, P.ultra, P.pink, P.leaf]); L.push({ g, z: 0.9 }); }
  { const g = sheet(); piece(g, 'M-44 610 Q80 520 206 560 Q330 520 456 610 V940 H-44 Z', P.leaf, { lift: 0 }); L.push({ g, z: 1.1 }); }
  { const g = sheet(); await photo(g, 'animals/elephant', 206, 578, 372, 372, { lift: 0 }); L.push({ g, z: 1.65, curl: 0.05 }); }
  { const g = sheet(); piece(g, 'M-44 566 Q100 552 206 572 Q312 552 456 566 V940 H-44 Z', '#4FB06C', { lift: 0 }); L.push({ g, z: 1.85 }); }
  { const g = sheet(); piece(g, poly([14, 640], [206, 662], [398, 640], [412, 800], [206, 824], [0, 800]), P.white, { lift: 0 }); piece(g, poly([205, 663], [208, 663], [208, 822], [205, 822]), '#D9D9D2', { lift: 0, step: 60, wobble: 0.2 }); await word(g, 'Elephant', 142, 756, 66, P.tomato, { lift: 5, max: 226, rot: 0.03 }); L.push({ g, z: 2.25, curl: 0.02 }); }
  { const g = sheet(); puppet(g, 336, 806, 208, { left: 148, right: 148, tilt: -5, happy: true }); L.push({ g, z: 2.7, curl: 0.02 }); }
  { const g = sheet(); const cs = [P.tomato, P.ultra, P.pink, P.white, P.leaf]; for (let i = 0; i < 46; i++) { const x = rnd() * 440 - 14, y = rnd() * 560 + 50, dx = (x - 206) / 176, dy = (y - 392) / 176; if (dx * dx + dy * dy < 1) continue; g.save(); g.translate(x, y); g.rotate(rnd() * 6); const k = rnd(), c = cs[i % 5]; piece(g, k < 0.4 ? star(0, 0, 14) : k < 0.7 ? circ(0, 0, 7) : 'M-15 -4 Q-7 -11 0 -4 T15 -4 V4 Q7 11 0 4 T-15 4 Z', c, { lift: 0, step: 6, wobble: 0.4 }); g.restore(); } L.push({ g, z: 2.95, curl: 0.12 }); }
  return stack(L);
}
export const scenes = {
  homeEn: () => home({ names: { learn: 'Learn', together: 'Together', games: 'Her games', songs: 'Songs & stories', bed: 'Bedtime' }, start: 'Start', lesson: "Today's 3 words", menu: 'Let her pick' }),
  game, celebrate,
};
