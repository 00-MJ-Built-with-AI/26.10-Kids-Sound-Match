// The pencil for new drawings: plain shapes in a 512 square, standing on the line y = 480. No outlines and no shading:
// clay rolls each shape into a lump and cartoon inks it, so one drawing serves both designs.
export const C = { white: '#FFF6EA', cream: '#F3E4D0', ink: '#2A2350', red: '#F0523D', coral: '#FF7A66', orange: '#FF9A3D', amber: '#FFB52E', yellow: '#FFD65C', lemon: '#FFE9A8', mint: '#7AD3B4', green: '#3FA97C', leaf: '#5DBB63', lime: '#A6D96A', forest: '#2B7A57', teal: '#2F9C95', blue: '#4F6BEB', peri: '#8C9CFF', sky: '#7CC4F2', ice: '#BFE3F7', navy: '#33479E', pink: '#FF9DB0', blush: '#FFC9D2', rose: '#E2588F', violet: '#8A5BD0', lilac: '#BFA2EE', sand: '#F2C9A1', tan: '#E0A67C', clay: '#C98A5E', brown: '#9A5B3C', dark: '#6E4230', grey: '#8FA0BC', silver: '#C6CFDD', slate: '#5A6680' };
const f = (n) => +(+n).toFixed(1), turn = (a, x, y) => (a ? ` transform="rotate(${f(a)} ${f(x)} ${f(y)})"` : '');
/** Ellipse, box, filled path, line, polygon. */
export const e = (x, y, rx, ry, c, a = 0) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry ?? rx)}" fill="${c}"${turn(a, x, y)}/>`;
export const b = (x, y, w, h, r, c, a = 0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${c}"${turn(a, x + w / 2, y + h / 2)}/>`;
export const p = (d, c, more = '') => `<path d="${d}" fill="${c}"${more}/>`;
export const l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const g = (t, ...s) => `<g transform="${t}">${s.flat(9).join('')}</g>`;
export const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
/** Eyes with a spark, set `d` either side of x. */
export const eyes = (x, y, d, r = 13, c = C.ink) => [-1, 1].map((s) => e(x + s * d, y, r, r * 1.22, c) + e(x + s * d - r * 0.28, y - r * 0.45, r * 0.34, r * 0.34, '#FFFFFF')).join('');
export const eye = (x, y, r = 12) => e(x, y, r, r * 1.2, C.ink) + e(x - r * 0.3, y - r * 0.45, r * 0.34, r * 0.34, '#FFFFFF');
export const cheeks = (x, y, d, r = 17, c = C.pink) => e(x - d, y, r, r * 0.72, c) + e(x + d, y, r, r * 0.72, c);
export const smile = (x, y, w = 16, c = C.ink, t = 6) => l(`M${f(x - w)} ${f(y)}q${f(w / 2)} ${f(w * 0.8)} ${f(w)} 0q${f(w / 2)} ${f(w * 0.8)} ${f(w)} 0`, c, t);
export const grin = (x, y, w = 14, c = C.ink, t = 6) => l(`M${f(x - w)} ${f(y)}q${f(w)} ${f(w * 0.95)} ${f(2 * w)} 0`, c, t);
export const wheel = (x, y, r, hub = C.silver) => e(x, y, r, r, C.ink) + e(x, y, r * 0.48, r * 0.48, hub);
export const svg = (...s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${s.flat(9).join('')}</svg>`;

const EARS = {
  cat: (o) => [-1, 1].map((s) => g(`translate(256 ${o.y}) scale(${s} 1)`, p('M44 -96Q86 -178 112 -172Q134 -160 124 -46Z', o.ear ?? o.c), p('M74 -98Q96 -142 106 -138Q114 -126 108 -66Z', o.inner ?? C.pink))),
  round: (o) => [-1, 1].map((s) => e(256 + s * 98, o.y - 88, 45, 45, o.ear ?? o.c) + e(256 + s * 98, o.y - 86, 25, 25, o.inner ?? C.pink)),
  flop: (o) => [-1, 1].map((s) => g(`translate(256 ${o.y}) scale(${s} 1)`, p('M76 -106Q132 -122 154 -66Q172 0 150 44Q128 62 112 26Q96 -30 76 -106Z', o.ear ?? o.c))),
  long: (o) => [-1, 1].map((s) => e(256 + s * 56, o.y - 158, 32, 88, o.ear ?? o.c, s * 9) + e(256 + s * 57, o.y - 154, 15, 62, o.inner ?? C.pink, s * 9)),
  side: (o) => [-1, 1].map((s) => e(256 + s * 146, o.y - 42, 52, 27, o.ear ?? o.c, s * 14) + e(256 + s * 148, o.y - 40, 32, 13, o.inner ?? C.pink, s * 14)),
};
/** A sitting animal looking at you. y: height of the head; k: how big the head is beside the body. */
export function sitter(o) {
  o = { y: 192, k: 1, ...o }; const head = `translate(256 ${o.y}) scale(${o.k}) translate(-256 ${-o.y})`, W = o.wide ?? 100;
  return [o.behind ?? '', e(256, 372, W, 106, o.c), o.belly ? e(256, 384, W * 0.62, 78, o.belly) : '', [-1, 1].map((s) => e(256 + s * (W - 8), 446, 46, 34, o.leg ?? o.c) + e(256 + s * (W + 6), 460, 36, 22, o.paw ?? o.c)), [-1, 1].map((s) => b(256 + s * 38 - 24, 352, 48, 122, 24, o.leg ?? o.c) + e(256 + s * 40, 466, 30, 17, o.paw ?? o.c)), o.onBody ?? '',
    g(head, (EARS[o.ears] ?? (() => ''))(o), e(256, o.y, o.hw ?? 136, o.hh ?? 114, o.c), o.onHead ?? '', o.muzzle ? e(256, o.y + 46, o.mw ?? 62, o.mh ?? 44, o.muzzle) : '', eyes(256, o.y - 2 - (o.up ?? 0), o.ed ?? 58, o.er ?? 15), cheeks(256, o.y + 38, 96, 19, o.blush ?? C.pink), o.nose === null ? '' : e(256, o.y + 28, o.nw ?? 18, 12, o.nose ?? C.ink), o.mouth ?? smile(256, o.y + 50, 17), o.over ?? '')];
}
/** A standing animal seen from the side, facing left. */
export function stander(o) {
  o = { x: 0, bw: 122, bh: 74, by: 300, leg: 118, neck: [150, 292, 126, 176], nw: 34, head: [112, 168, 58, 44], hoof: C.ink, ...o }; const legs = [176, 236, 306, 362], [ax, ay, bx, by] = o.neck, [hx, hy, hw, hh] = o.head, foot = 480;
  const leg = (x, c) => b(x - 17, o.by + 20, 34, foot - o.by - 20, 16, c) + b(x - 19, foot - 24, 38, 24, 10, o.hoof);
  return [o.behind ?? '', leg(legs[1] - 10, o.far ?? o.c), leg(legs[3] + 6, o.far ?? o.c), o.tail ?? '', o.hump ? e(o.hump[0], o.hump[1], o.hump[2], o.hump[3], o.c) : '', l(`M${ax + 20} ${ay}L${bx} ${by}`, o.c, o.nw * 2), e(270, o.by, o.bw, o.bh, o.c), leg(legs[0], o.c), leg(legs[2] + 20, o.c), o.belly ? e(270, o.by + 40, o.bw * 0.7, o.bh * 0.4, o.belly) : '', o.onBody ?? '', o.mane ?? '', o.backEar ?? '',
    e(hx, hy, hw, hh, o.c, -8), e(hx - hw * 0.68, hy + hh * 0.36, hw * 0.52, hh * 0.62, o.muzzle ?? o.c, -8), o.onHead ?? '', e(hx - hw * 0.94, hy + hh * 0.2, 6, 5, o.nose ?? C.ink), eye(hx - 4, hy - hh * 0.2, 11), e(hx + 8, hy + hh * 0.42, 14, 10, o.blush ?? C.pink), l(`M${hx - hw * 0.9} ${hy + hh * 0.72}q14 9 26 0`, C.ink, 5), o.over ?? ''];
}
