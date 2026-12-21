// The photo cut-outs, tidied once for every design: the old white edge and left-over background go,
// loose crumbs go, and a photo that was cropped at its frame gets a shaped edge instead of a flat one.
/** patches: a point (0 to 1) in each leftover patch. trim: how far in from the left edge to cut, by height. */
const FIX = {
  'first-words/book': { white: 244 },
  'instruments/xylophone': { white: 246 },
  'first-words/bed': { white: 244 },
  'animals/elephant': { patches: [[0.36, 0.72]], light: 'brightness(1.7) contrast(.93)' },
  'animals/camel': { patches: [[0.46, 0.68]] },
  'animals/rooster': { light: 'brightness(1.14)', trim: (v) => (v > 0.24 && v < 0.74 ? 0.035 + 0.085 * (1 - Math.abs(Math.sin(((v - 0.255) / 0.105) * Math.PI))) ** 1.4 + 0.5 * Math.max(0, v - 0.62) : 0) },
};
export const needsFix = (name) => name in FIX;
const cache = new Map();
const paint = (w, h) => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
export async function cleanPhoto(name) {
  if (cache.has(name)) return cache.get(name);
  const im = new Image(); im.src = `/public/assets/looks/sticker/${name}.webp`; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, c = paint(W, H), fix = FIX[name] ?? {}; c.drawImage(im, 0, 0);
  const id = c.getImageData(0, 0, W, H), d = id.data, low = (j) => Math.min(d[j], d[j + 1], d[j + 2]);
  const flood = (starts, ok) => { const seen = new Uint8Array(W * H), todo = [...starts]; while (todo.length) { const i = todo.pop(); if (seen[i]) continue; seen[i] = 1; if (!ok(i * 4)) continue; d[i * 4 + 3] = 0; const x = i % W; if (x) todo.push(i - 1); if (x < W - 1) todo.push(i + 1); if (i >= W) todo.push(i - W); if (i < W * (H - 1)) todo.push(i + W); } };
  const border = []; for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) border.push(y * W, y * W + W - 1);
  flood(border, (j) => d[j + 3] < 40 || low(j) > (fix.white ?? 228));
  for (const [u, v] of fix.patches ?? []) flood([Math.round(v * H) * W + Math.round(u * W)], (j) => low(j) > 190);
  if (fix.trim) for (let y = 0; y < H; y++) { const n = Math.round(fix.trim(y / H) * W); for (let x = 0; x < n; x++) d[(y * W + x) * 4 + 3] = 0; }
  if (name in FIX) { // keep the largest piece only
    const mark = new Int32Array(W * H); let best = 0, size = 0, k = 0;
    for (let s = 0; s < W * H; s++) { if (mark[s] || d[s * 4 + 3] < 128) continue; k++; let n = 0; const todo = [s]; mark[s] = k; while (todo.length) { const i = todo.pop(); n++; const x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && !mark[j] && d[j * 4 + 3] >= 128) { mark[j] = k; todo.push(j); } } if (n > size) { size = n; best = k; } }
    for (let i = 0; i < W * H; i++) if (mark[i] !== best && d[i * 4 + 3] >= 128) d[i * 4 + 3] = 0;
  }
  // take one pixel of pale fringe off, then crop to what is left
  const a = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + 3]; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let m = a[i]; if (x) m = Math.min(m, a[i - 1]); if (x < W - 1) m = Math.min(m, a[i + 1]); if (y) m = Math.min(m, a[i - W]); if (y < H - 1) m = Math.min(m, a[i + W]); d[i * 4 + 3] = m; if (m > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  // and round off the pixel steps along the edge
  for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + 3];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; let t = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) t += a[i + v * W + u]; d[i * 4 + 3] = Math.max(0, Math.min(a[i] ? 255 : 0, (t / 25 - 110) * 5)); }
  c.putImageData(id, 0, 0); const o = paint(x1 - x0 + 1, y1 - y0 + 1); if (fix.light) o.filter = fix.light; o.drawImage(c.canvas, -x0, -y0); cache.set(name, o.canvas); return o.canvas;
}
/** The same photo cut out with scissors, leaving a thin white edge. */
export async function edgedPhoto(name, edge = 0.024) {
  const p = await cleanPhoto(name), e = Math.round(Math.max(p.width, p.height) * edge), w = p.width + e * 2, h = p.height + e * 2, s = paint(w, h), o = paint(w, h);
  for (let i = 0; i < 40; i++) { const t = (i / 40) * 6.2832; s.drawImage(p, e + Math.cos(t) * e, e + Math.sin(t) * e); } s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, w, h);
  o.drawImage(s.canvas, 0, 0); o.drawImage(p, e, e); return o.canvas;
}
