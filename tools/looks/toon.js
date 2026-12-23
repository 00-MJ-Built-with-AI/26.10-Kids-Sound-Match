// Cartoon World: ink-and-paint drawing. A drawing is made on a "cel" out of shapes. Each shape is a
// union of simple forms that melt together; the tool then measures the distance to its edge and gives
// it an ink line that swells on the shaded side, one crisp cel shadow, a highlight and a bounce light.
// Every picture in the design goes through `Cel.shape`, so they all share one line, one light, one finish.
export const INK = '#2B1440';
export const TOON = { red: '#FF4B3E', orange: '#FF9326', sun: '#FFD02E', leaf: '#54C242', teal: '#13B5B1', sky: '#36B6F5', blue: '#3D6BFF', violet: '#8C5BF0', pink: '#FF7FB0', cream: '#FFF6DF', white: '#FFFFFF' };
const LIGHT = [-0.46, -0.62, 0.635], DOWN = [0.55, 0.835];
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
let seed = 7; export const reseed = (s) => (seed = s); export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- forms ---------- */
/** A smooth curve through points. A point with a third value of 1 is a sharp corner. */
export function curve(g, p, closed = false, k = 0.355) {
  const n = p.length, at = (i) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  g.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), len = Math.hypot(c[0] - b[0], c[1] - b[1]) * k;
    const tan = (u, v) => { const x = v[0] - u[0], y = v[1] - u[1], m = Math.hypot(x, y) || 1; return [(x / m) * len, (y / m) * len]; };
    const m1 = b[2] ? [0, 0] : tan(a, c), m2 = c[2] ? [0, 0] : tan(b, d);
    g.bezierCurveTo(b[0] + m1[0], b[1] + m1[1], c[0] - m2[0], c[1] - m2[1], c[0], c[1]);
  }
  if (closed) g.closePath();
}
const samples = (p, per = 26) => { // points along the curve with a smoothly changing third value (radius)
  const out = [], n = p.length, at = (i) => p[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < per; s++) { const t = s / per, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); }
  out.push(p[n - 1]); return out;
};
export const blob = (...p) => (g) => { g.beginPath(); curve(g, p, true); g.fill(); };
export const oval = (x, y, rx, ry = rx, a = 0) => (g) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 6.2832); g.fill(); };
export const limb = (...p) => (g) => { const s = samples(p); for (let i = 0; i < s.length; i++) { const [x, y, r] = s[i]; g.beginPath(); g.arc(x, y, Math.max(0.05, r), 0, 6.2832); g.fill(); if (i) { const [u, v, q] = s[i - 1], a = Math.atan2(y - v, x - u) + Math.PI / 2, c = Math.cos(a), d = Math.sin(a); g.beginPath(); g.moveTo(u + c * q, v + d * q); g.lineTo(x + c * r, y + d * r); g.lineTo(x - c * r, y - d * r); g.lineTo(u - c * q, v - d * q); g.fill(); } } };
export const path = (d) => (g) => g.fill(new Path2D(d));
export const poly = (...p) => (g) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
export const box = (x, y, w, h, r = 6) => (g) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const star = (x, y, R, r = R * 0.52, n = 5, a0 = -Math.PI / 2) => poly(...Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i * Math.PI) / n, q = i % 2 ? r : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }));
export const at = (f, x, y, s = 1, a = 0, sy = s) => (g) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, sy); f(g); g.restore(); };

/* ---------- distance to the edge ---------- */
function edt(d, w, h) {
  const m = Math.max(w, h), f = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint32Array(m);
  const line = (o, st, n) => { for (let q = 0; q < n; q++) f[q] = d[o + q * st]; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1, k = 0, s = 0; q < n; q++) { const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k], t = q - r; d[o + q * st] = f[r] + t * t; } };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w);
}
function distance(a, w, h) {
  const n = w * h, o = new Float64Array(n), i = new Float64Array(n), out = new Float32Array(n);
  for (let k = 0; k < n; k++) { const v = a[k]; if (v >= 1) i[k] = 1e20; else if (v <= 0) o[k] = 1e20; else { const d = 0.5 - v; o[k] = d > 0 ? d * d : 0; i[k] = d < 0 ? d * d : 0; } }
  edt(o, w, h); edt(i, w, h); for (let k = 0; k < n; k++) out[k] = Math.sqrt(o[k]) - Math.sqrt(i[k]); return out;
}
function blur(a, w, h, sigma) {
  let s = Float32Array.from(a), t = new Float32Array(a.length); const r = Math.max(1, Math.round(Math.sqrt(sigma * sigma + 0.25) - 0.5)), k = 1 / (2 * r + 1);
  const pass = (src, dst, o, st, n) => { let sum = 0; for (let q = -r; q <= r; q++) sum += q >= 0 && q < n ? src[o + q * st] : 0; for (let q = 0; q < n; q++) { dst[o + q * st] = sum * k; sum += (q + r + 1 < n ? src[o + (q + r + 1) * st] : 0) - (q - r >= 0 ? src[o + (q - r) * st] : 0); } };
  for (let i = 0; i < 3; i++) { for (let y = 0; y < h; y++) pass(s, t, y * w, 1, w); for (let x = 0; x < w; x++) pass(t, s, x, w, h); } return s;
}

/** The same blur for big radii: worked out on a coarser grid with room around it, then read back smoothly. */
function wideBlur(a, w, h, sigma) {
  const f = Math.max(1, Math.floor(sigma / 5)), P = Math.ceil((3.2 * sigma) / f) + 1, W = Math.ceil(w / f) + 2 * P, H = Math.ceil(h / f) + 2 * P, s = new Float32Array(W * H);
  for (let y = 0; y < h; y++) { const o = (((y / f) | 0) + P) * W + P; for (let x = 0; x < w; x++) s[o + ((x / f) | 0)] += a[y * w + x]; }
  for (let i = 0; i < s.length; i++) s[i] /= f * f;
  const b = blur(s, W, H, sigma / f), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const v = (y + 0.5) / f - 0.5 + P, y0 = v | 0, ty = v - y0; for (let x = 0; x < w; x++) { const u = (x + 0.5) / f - 0.5 + P, x0 = u | 0, tx = u - x0, o = y0 * W + x0; out[y * w + x] = (b[o] * (1 - tx) + b[o + 1] * tx) * (1 - ty) + (b[o + W] * (1 - tx) + b[o + W + 1] * tx) * ty; } }
  return f > 1 ? blur(out, w, h, f * 0.9) : out;
}

/* ---------- the cel ---------- */
export class Cel {
  /** w, h in the drawing's own units; res = pixels per unit; lw = ink width in units. */
  constructor(w, h, res, lw = 2.6) { this.w = w; this.h = h; this.res = res; this.lw = lw; this.canvas = canvas(w * res, h * res); this.g = this.canvas.getContext('2d', { willReadFrequently: true }); this.g.scale(res, res); this.M = new DOMMatrix(); this.own = null; }
  /** Draws a group moved, turned or scaled about a point: {x, y, rot, s, about: [x, y]}. */
  group({ x = 0, y = 0, rot = 0, s = 1, sx = s, sy = s, about: [ox, oy] = [0, 0] }, f) { const was = this.M, T = new DOMMatrix().translate(ox + x, oy + y).rotate((rot * 180) / Math.PI).scale(sx, sy).translate(-ox, -oy); this.M = was.multiply(T); this.g.save(); this.g.transform(T.a, T.b, T.c, T.d, T.e, T.f); f(this); this.g.restore(); this.M = was; return this; }
  map(x, y) { const M = this.M; return [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]; }
  mask(forms, { goo = 0, cut, within } = {}) {
    const { res, canvas: { width: W, height: H } } = this, c = canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.scale(res, res); { const M = this.M; g.transform(M.a, M.b, M.c, M.d, M.e, M.f); } g.fillStyle = '#fff';
    for (const f of [forms].flat()) f(g);
    if (cut) { g.globalCompositeOperation = 'destination-out'; for (const f of [cut].flat()) f(g); }
    let src = c, k = 1;
    if (goo) { src = canvas(W, H); const q = src.getContext('2d', { willReadFrequently: true }); q.filter = `blur(${goo * res}px)`; q.drawImage(c, 0, 0); k = Math.max(1, goo * res * 2.5); }
    if (within) { const q = src.getContext('2d'); q.filter = 'none'; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(within, 0, 0); }
    const px = src.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (px[i] > (goo ? 127 - 127 / k : 0)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < x0) return null;
    const pad = Math.ceil(this.lw * res * 2.2) + 3; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const w = x1 - x0 + 1, h = y1 - y0 + 1, a = new Float32Array(w * h);
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) a[(y - y0) * w + x - x0] = clamp((px[(y * W + x) * 4 + 3] / 255 - 0.5) * k + 0.5);
    return { a, w, h, x0, y0 };
  }
  /**
   * fill: colour or [top, bottom]. paint(g): markings, clipped to the shape. ink: colour or null for none.
   * span: [y0, y1] for the gradient, so joined parts match. melt: [x, y, r] fades the part into what it grows from.
   * fit: [most, k] takes the curve from the form's own thickness instead.
   * id: the group (colour) a part belongs to. Over its own group its line is thin and in the group's own deep colour.
   * round: how far the form curves in from its edge (units). shade 0..1, hi 0..1, rim 0..1, cast: shadow thrown on what is already drawn.
   */
  shape(forms, o = {}) {
    const { res } = this, m = this.mask(forms, o); if (!m) return this;
    const { a, w, h, x0, y0 } = m, d = blur(distance(a, w, h), w, h, 1.3), { fill = '#fff', paint, ink = INK, line = 1, shade = 1, hi = 0.5, rim = 0.5, thr = 0.3, soft = 0.022, tint = [0.77, 0.65, 0.9], span, melt, cast = [1.6, 3.2], castA = 0.3, alpha = 1 } = o;
    let deep = 0; for (let i = 0; i < d.length; i++) if (-d[i] > deep) deep = -d[i];
    const mp = melt && [...this.map(melt[0], melt[1]), melt[2], melt[3] ?? melt[2] * 1.4]; const sg = Math.max(1.2, o.fit ? Math.min(o.fit[0] * res, deep * o.fit[1]) : o.round ? o.round * res * 0.5 : deep * 0.62), b = wideBlur(a, w, h, sg), K = sg * 2.5066, e2 = wideBlur(a, w, h, Math.max(2, this.lw * res * 0.55)), K2 = Math.max(2, this.lw * res * 0.55) * 2.5066;
    const pc = canvas(w, h), p = pc.getContext('2d', { willReadFrequently: true });
    if (Array.isArray(fill)) { const l = span ? ((A, B) => p.createLinearGradient(A[0] * res - x0, A[1] * res - y0, B[0] * res - x0, B[1] * res - y0))(this.map(0, span[0]), this.map(0, span[1])) : p.createLinearGradient(0, 0, w * 0.25, h); fill.forEach((c, i) => l.addColorStop(i / (fill.length - 1), c)); p.fillStyle = l; } else p.fillStyle = fill;
    p.fillRect(0, 0, w, h); if (paint) { p.setTransform(res, 0, 0, res, -x0, -y0); { const M = this.M; p.transform(M.a, M.b, M.c, M.d, M.e, M.f); } paint(p); }
    const src = p.getImageData(0, 0, w, h), q = src.data, L = this.lw * line * res, [ir, ig, ib] = rgb(ink ?? INK), S = smooth(soft), W = this.canvas.width, H = this.canvas.height, own = o.id ? (this.own ??= new Uint8Array(W * H)) : null, near = own && rgb(mix(Array.isArray(fill) ? fill[fill.length - 1] : fill, INK, o.inner ?? 0.55));
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const di = d[i], j = i * 4; if (di > L * 1.4 + 1) { q[j + 3] = 0; continue; }
      const xa = x ? i - 1 : i, xb = x < w - 1 ? i + 1 : i, ya = y ? i - w : i, yb = y < h - 1 ? i + w : i;
      const nx = (e2[xa] - e2[xb]) * 0.5 * K2, ny = (e2[ya] - e2[yb]) * 0.5 * K2, t = ink ? L * Math.max(0.42, 0.74 + 0.5 * (nx * DOWN[0] + ny * DOWN[1])) : 0; const X = x + x0, Y = y + y0, at_ = own && X >= 0 && Y >= 0 && X < W && Y < H ? Y * W + X : -1, kin = at_ >= 0 && own[at_] === o.id;
      const cf = clamp(0.5 - di), ci = ink ? clamp(t * (kin ? 0.6 : 1) - di + 0.5) : cf; if (at_ >= 0) { if (cf > 0.5) own[at_] = o.id; else if (ci > 0.5 && !kin) own[at_] = 255; } let r = q[j], gg = q[j + 1], bb = q[j + 2];
      if (cf > 0) {
        let sx = (b[xa] - b[xb]) * 0.5 * K, sy = (b[ya] - b[yb]) * 0.5 * K, len = Math.hypot(sx, sy); if (len > 0.985) { sx *= 0.985 / len; sy *= 0.985 / len; len = 0.985; }
        const lam = sx * LIGHT[0] + sy * LIGHT[1] + Math.sqrt(1 - len * len) * LIGHT[2], sh = (1 - S(thr, lam)) * shade, v = shade ? 1 + 0.1 * (lam - 0.635) : 1, e = -di / (this.lw * res);
        r *= v * (1 + (tint[0] - 1) * sh); gg *= v * (1 + (tint[1] - 1) * sh); bb *= v * (1 + (tint[2] - 1) * sh);
        const H = step(0.955, 0.972, lam) * hi * 0.62 * step(0.5, 1.1, e); r += (255 - r) * H; gg += (255 - gg) * H; bb += (255 - bb) * H;
        const R = rim * 0.4 * step(0.84, 0.88, len) * sh * step(0.15, 0.45, (sx * DOWN[0] + sy * DOWN[1])) * step(0, 0.5, e); r += (255 - r) * R * 0.85; gg += (225 - gg) * R * 0.9; bb += (255 - bb) * R;
      }
      if (ink && cf < 1) { const [lr, lg, lb] = kin ? near : [ir, ig, ib]; r = lr + (r - lr) * cf; gg = lg + (gg - lg) * cf; bb = lb + (bb - lb) * cf; }
      q[j] = r; q[j + 1] = gg; q[j + 2] = bb; q[j + 3] = 255 * Math.max(cf, ci) * alpha * (mp ? step(mp[2] * res, mp[3] * res, Math.hypot(x + x0 - mp[0] * res, y + y0 - mp[1] * res)) : 1);
    }
    p.setTransform(1, 0, 0, 1, 0, 0); p.putImageData(src, 0, 0);
    const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (cast && castA) { const sc = canvas(w, h), s = sc.getContext('2d'); s.drawImage(pc, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#3A1466'; s.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = castA; g.drawImage(sc, x0 + cast[0] * res, y0 + cast[1] * res); g.globalAlpha = 1; }
    g.globalCompositeOperation = o.behind ? 'destination-over' : o.atop ? 'source-atop' : 'source-over'; g.drawImage(pc, x0, y0); g.restore(); return this;
  }
  /** An ink stroke that starts and ends thin. w in ink widths. */
  line(pts, w = 0.8, color = INK, ends = [0.25, 0.25]) { const n = pts.length - 1, r = (this.lw * w) / 2; const p = n === 1 ? [pts[0], pts[0].map((v, i) => (v + pts[1][i]) / 2), pts[1]] : pts, m = p.length - 1; this.g.fillStyle = color; limb(...p.map(([x, y], i) => [x, y, i === 0 ? r * ends[0] : i === m ? r * ends[1] : r]))(this.g); return this; }
  dot(x, y, rx, ry = rx, color = INK, a = 0) { this.g.fillStyle = color; oval(x, y, rx, ry, a)(this.g); return this; }
  fill(f, color, alpha = 1) { const g = this.g; g.save(); g.globalAlpha = alpha; g.fillStyle = color; f(g); g.restore(); return this; }
  /** Soft round colour, such as a blush. */
  glow(x, y, r, color, alpha = 0.6, ry = r) { const g = this.g; g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(x, y); g.scale(1, ry / r); const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, color); l.addColorStop(0.55, color); l.addColorStop(1, color + '00'); g.globalAlpha = alpha; g.fillStyle = l; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); return this; }

  /** A big round cartoon eye. look = [-1..1, -1..1]; lid 0..1 closes from the top. */
  eye(x, y, r, { ry = r * 1.18, look = [0, 0], iris = '#5B3213', size = 0.8, tilt = 0, lid = 0, skin = '#fff', lashes = 0, side = 1 } = {}) {
    const g = this.g, l = this.lw; g.save(); g.translate(x, y); g.rotate(tilt); const e = () => { g.beginPath(); g.ellipse(0, 0, r, ry, 0, 0, 6.2832); };
    e(); g.fillStyle = INK; g.fill(); g.lineWidth = l * 0.7; g.strokeStyle = INK; g.stroke();
    g.save(); e(); g.clip(); g.fillStyle = '#fff'; g.fill(); g.fillStyle = 'rgba(110,90,190,.3)'; g.beginPath(); g.ellipse(0, -ry * 1.06, r * 1.25, ry * 0.62, 0, 0, 6.2832); g.fill();
    const ir = r * size * 1.05, jr = ry * size * 1.05, ix = look[0] * (r - ir * 0.8), iy = look[1] * (ry - jr * 0.8) + ry * 0.04, ig = g.createLinearGradient(0, iy - jr, 0, iy + jr); ig.addColorStop(0, mix(iris, '#160824', 0.55)); ig.addColorStop(0.55, iris); ig.addColorStop(1, mix(iris, '#FFE9A8', 0.5));
    g.fillStyle = mix(iris, '#160824', 0.72); g.beginPath(); g.ellipse(ix, iy, ir, jr, 0, 0, 6.2832); g.fill(); g.fillStyle = ig; g.beginPath(); g.ellipse(ix, iy, ir * 0.9, jr * 0.9, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#160824'; g.beginPath(); g.ellipse(ix, iy, ir * 0.6, jr * 0.62, 0, 0, 6.2832); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - ir * 0.34, iy - jr * 0.4, ir * 0.36, jr * 0.34, -0.4, 0, 6.2832); g.fill(); g.beginPath(); g.ellipse(ix + ir * 0.4, iy + jr * 0.42, ir * 0.17, jr * 0.17, 0, 0, 6.2832); g.fill();
    if (lid) { g.fillStyle = skin; g.fillRect(-r * 2, -ry * 1.2, r * 4, ry * 2.4 * lid); g.fillStyle = INK; g.fillRect(-r * 2, -ry * 1.2 + ry * 2.4 * lid, r * 4, l * 1.1); }
    g.restore(); g.restore();
    if (!lid) { const c = Math.cos(tilt), s = Math.sin(tilt), q = (a, k = 1.04) => { const u = Math.cos(a) * r * k, v = Math.sin(a) * ry * k; return [x + u * c - v * s, y + u * s + v * c]; }; this.line([q(3.45), q(4.05), q(4.71), q(5.37), q(5.97)], 1.35);
      for (let i = 0; i < lashes; i++) { const a = side > 0 ? 5.55 + i * 0.32 : 3.87 - i * 0.32, u = q(a, 1.02), v = q(a + side * 0.16, 1.42 - i * 0.05); this.line([u, v], 1.2, INK, [1, 0.2]); } }
    return this;
  }
  /** A closed, laughing or sleeping eye. up: curve upward (happy) or down (asleep). */
  shut(x, y, r, up = true, w = 1.5) { const k = up ? -1 : 1; return this.line([[x - r, y - k * r * 0.25], [x - r * 0.55, y + k * r * 0.4], [x, y + k * r * 0.62], [x + r * 0.55, y + k * r * 0.4], [x + r, y - k * r * 0.25]], w, INK, [0.5, 0.5]); }
  /** Kind eyebrows: a pair, each higher towards the middle. */
  brows(x1, x2, y, w, lift = 3, t = 1.4) { this.line([[x1 - w, y + lift], [x1 - w * 0.1, y - lift * 0.9], [x1 + w, y - lift * 0.5]], t); return this.line([[x2 - w, y - lift * 0.5], [x2 + w * 0.1, y - lift * 0.9], [x2 + w, y + lift]], t); }
  /** A small closed smile under a nose. */
  smile(x, y, w, t = 1) { this.line([[x, y - w * 0.35], [x, y]], t * 0.9, INK, [0.8, 0.8]); this.line([[x - w, y - w * 0.12], [x - w * 0.55, y + w * 0.34], [x, y]], t, INK, [0.4, 0.8]); return this.line([[x, y], [x + w * 0.55, y + w * 0.34], [x + w, y - w * 0.12]], t, INK, [0.8, 0.4]); }
  /** An open, laughing mouth: a smile line across the top, tongue and optional teeth. */
  mouth(x, y, w, h, { tilt = 0, teeth = true, tongue = '#FF7D8E', curveUp = 0.16, buck = false } = {}) {
    const g = this.g; g.save(); g.translate(x, y); g.rotate(tilt); const P = () => { g.beginPath(); curve(g, [[-w, 0, 1], [-w * 0.5, h * curveUp], [0, h * curveUp * 1.35], [w * 0.5, h * curveUp], [w, 0, 1], [w * 0.72, h * 0.66], [0, h * 1.05], [-w * 0.72, h * 0.66]], true); };
    P(); g.lineWidth = this.lw * 1.7; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.save(); P(); g.clip(); g.fillStyle = '#8E1B3A'; g.fillRect(-w * 2, -h, w * 4, h * 3); g.fillStyle = tongue; g.beginPath(); g.ellipse(0, h * 1.02, w * 0.62, h * 0.46, 0, 0, 6.2832); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-w * 0.16, h * 0.72, w * 0.2, h * 0.07, 0, 0, 6.2832); g.fill();
    if (teeth) { g.fillStyle = '#fff'; g.beginPath(); curve(g, buck ? [[-w * 0.24, 0, 1], [w * 0.24, 0, 1], [w * 0.25, h * 0.42], [0, h * 0.46], [-w * 0.25, h * 0.42]] : [[-w, -h * 0.2, 1], [w, -h * 0.2, 1], [w * 0.7, h * 0.26], [0, h * 0.42], [-w * 0.7, h * 0.26]], true); g.fill(); if (buck) { g.lineWidth = this.lw * 0.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h * 0.42); g.stroke(); } }
    g.restore(); g.restore(); const c = Math.cos(tilt), s = Math.sin(tilt); for (const e of [-1, 1]) { const u = e * w, a = [u - e * w * 0.04, h * 0.1], b = [u + e * w * 0.16, -h * 0.12]; this.line([a, b].map(([m, n]) => [x + m * c - n * s, y + m * s + n * c]), 1.3, INK, [0.8, 0.3]); } return this;
  }
}
const smooth = (s) => (t, x) => step(t - s, t + s, x);

/* ---------- lettering ---------- */
export const FONT = { ar: "800 100px Bhaijaan", en: "800 100px 'Baloo 2'" };
const isAr = (t) => /[\u0600-\u06ff]/.test(t);
/** Fat inked letters with a block side, drawn through the same cel recipe. English letters bounce; Arabic stays joined. */
export function lettering(text, size, res, { fill = ['#FFFFFF', '#FFF9EC'], tint = [0.8, 0.84, 1], side = null, depth = 0, lw = 3, bounce = 0, arc = 0, ink = INK, hi = 0.5, shade = 1 } = {}) {
  const ar = isAr(text), t = canvas(4, 4).getContext('2d'); t.font = ar ? FONT.ar : FONT.en; const k = size / 100, chars = ar || (!bounce && !arc) ? [text] : [...text], ws = chars.map((c) => t.measureText(c).width * k * (chars.length > 1 ? 1.03 : 1)), W = ws.reduce((a, b) => a + b, 0), pad = size * 0.5 + depth + lw * 2, c = new Cel(W + pad * 2, size * 1.9 + pad, res, lw);
  const forms = []; let x = pad; chars.forEach((ch, i) => { const cx = x + ws[i] / 2, u = (cx - pad) / W - 0.5, dy = bounce * (i % 2 ? 1 : -1) + arc * u * u * 4, a = (bounce ? (i % 2 ? 0.05 : -0.05) : 0) + (arc / W) * u * 6; x += ws[i]; forms.push((g) => { g.save(); g.translate(cx, pad * 0.5 + size * 1.12 + dy); g.rotate(a); g.scale(k, k); g.font = ar ? FONT.ar : FONT.en; g.textAlign = 'center'; if (ar) g.direction = 'rtl'; g.fillText(ch, 0, 0); g.restore(); }); });
  if (depth) c.shape(Array.from({ length: Math.ceil(depth * 2) + 1 }, (_, i) => (g) => { g.save(); g.translate(0, i / 2); forms.forEach((f) => f(g)); g.restore(); }), { fill: side ?? INK, ink, shade: 0, hi: 0, rim: 0, line: 1.25, cast: null });
  c.shape(forms, { fill, ink, hi, shade, tint, rim: 0, cast: null, thr: 0.13 });
  return { canvas: c.canvas, w: c.w, h: c.h, tw: W, base: pad * 0.5 + size * 1.12, mid: pad * 0.5 + size * (ar ? 0.86 : 0.8) };
}

/* ---------- the stage: everything is placed in phone units ---------- */
export class Stage {
  constructor(w, h, res) { this.w = w; this.h = h; this.res = res; this.canvas = canvas(w * res, h * res); this.g = this.canvas.getContext('2d'); this.g.scale(res, res); this.g.imageSmoothingQuality = 'high'; }
  /** Draws one drawing {w,h,foot:[x,y],draw(cel)} with its foot at x,y. Ink stays the same width on screen at any scale. */
  put(d, x, y, s = 1, { flip = false, rot = 0, lw = 2.7, shadow = null, alpha = 1 } = {}) {
    const c = new Cel(d.w, d.h, this.res * s, lw / s); d.draw(c); const g = this.g, [fx, fy] = d.foot;
    if (shadow) { g.save(); g.translate(x + (shadow.dx ?? 0), y + (shadow.dy ?? 0)); g.scale(1, shadow.flat ?? 0.2); const r = shadow.r, l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, shadow.color ?? 'rgba(30,20,80,.5)'); l.addColorStop(0.7, shadow.color ?? 'rgba(30,20,80,.42)'); l.addColorStop(1, 'rgba(30,20,80,0)'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); g.restore(); }
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip ? -s : s, s); g.globalAlpha = alpha; g.drawImage(c.canvas, -fx, -fy, d.w, d.h); g.restore(); return this;
  }
  /** Draws straight onto the stage through a full-size cel. */
  cel(f, lw = 2.7, { blurry = 0, alpha = 1 } = {}) { const c = new Cel(this.w, this.h, this.res, lw); f(c); const g = this.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; if (blurry) g.filter = `blur(${blurry * this.res}px)`; g.drawImage(c.canvas, 0, 0); g.restore(); return this; }
  text(t, x, y, size, o = {}) { let l = lettering(t, size, this.res, o); const k = Math.min(1, (o.max ?? 1e9) / l.tw); const g = this.g; g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(k, k); g.drawImage(l.canvas, -l.w / 2, -l.mid, l.w, l.h); g.restore(); return this; }
  out(w, h) { const c = canvas(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(this.canvas, 0, 0, w, h); return c; }
}
