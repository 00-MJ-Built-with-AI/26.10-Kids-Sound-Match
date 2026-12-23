// Takes one of the app's drawings apart: every shape on it, in the order it was drawn, as plain outlines with one flat
// colour each. Paper cuts them out, clay rolls them up, cartoon inks them, so all three designs cover every drawing.
const NS = 'http://www.w3.org/2000/svg';
export const LINE = '#5A3B2B'; // the old drawings' outline: every design replaces it
const holder = document.createElement('div'); holder.style.cssText = 'position:absolute;left:-9999px;top:0;width:512px'; document.body.append(holder);
const probe = document.createElementNS(NS, 'path');
const ctx = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
export const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
export const hex = ([r, g, b]) => '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
/** One flat colour for a gradient: the middle of what shows. Returns null when it is only a tint over something. */
function flat(value, svg) {
  const m = /url\(["']?#([^"')]+)/.exec(value); if (!m) return rgba(value);
  let g = svg.querySelector('#' + CSS.escape(m[1])); if (!g) return null;
  const stops = [...g.querySelectorAll('stop')].map((s) => { const cs = getComputedStyle(s), c = rgba(cs.stopColor); c[3] *= +cs.stopOpacity; return { o: s.offset.baseVal, c }; });
  if (!stops.length) return null; const see = stops.reduce((t, s) => t + s.c[3], 0) / stops.length; if (see < 0.75) return null;
  const at = (t) => { let a = stops[0], b = stops.at(-1); for (const s of stops) { if (s.o <= t) a = s; if (s.o >= t) { b = s; break; } } const k = b.o > a.o ? (t - a.o) / (b.o - a.o) : 0; return a.c.map((v, i) => v + (b.c[i] - v) * k); };
  const mid = [0.3, 0.45, 0.6].map(at); return [0, 1, 2, 3].map((i) => mid.reduce((t, c) => t + c[i], 0) / 3);
}
/** Fewer points along a line, keeping its corners: close to how scissors go round it. */
export function snip(p, eps) {
  if (p.length < 4) return p; const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const todo = [[0, p.length - 1]];
  while (todo.length) { const [a, b] = todo.pop(); let far = 0, at = 0; const [x, y] = p[a], dx = p[b][0] - x, dy = p[b][1] - y, l = Math.hypot(dx, dy); for (let i = a + 1; i < b; i++) { const d = l ? Math.abs((p[i][0] - x) * dy - (p[i][1] - y) * dx) / l : Math.hypot(p[i][0] - x, p[i][1] - y); if (d > far) { far = d; at = i; } } if (far > eps) { keep[at] = 1; todo.push([a, at], [at, b]); } }
  return p.filter((_, i) => keep[i]);
}
function outline(el, m, step) {
  const subs = []; const walk = (g, closed) => { const len = g.getTotalLength(); if (!len) return; const n = Math.max(8, Math.ceil(len / step)), p = []; for (let i = 0; i <= n; i++) { const q = g.getPointAtLength((i / n) * len); p.push([q.x * m.a + q.y * m.c + m.e, q.x * m.b + q.y * m.d + m.f]); } subs.push({ p, closed }); };
  if (el.tagName === 'path') for (const s of el.getAttribute('d').match(/M[^M]+/g) ?? []) { probe.setAttribute('d', s); walk(probe, /z\s*$/i.test(s.trim())); }
  else walk(el, el.tagName !== 'line' && el.tagName !== 'polyline');
  return subs;
}
export const boxOf = (subs) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of subs) for (const [x, y] of s.p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: a, y: b, w: c - a, h: d - b }; };
/**
 * { size, pieces: [{ subs, fill, line: { c, w }, even, box, frame, clip }], frames, sec, tile }, in a 512 square.
 * `tile` is the drawing's old rounded background: its colour, and whether the picture fills it (a room, a street).
 */
export async function piecesOf(url, { smooth = false } = {}) {
  holder.innerHTML = await (await fetch(url)).text(); const svg = holder.querySelector('svg'); for (const s of svg.querySelectorAll('style')) s.textContent = s.textContent.replace(/animation[^;}]*[;}]/g, (x) => (x.endsWith('}') ? '}' : '')).replace(/\.\w+:not\([^)]*\)\s*\{[^}]*\}/g, '');
  // A shape used twice (the child, and the same child under the magnifying glass) is copied out in full.
  for (let n = 0, u; n < 40 && (u = [...svg.querySelectorAll('use')].find((e) => !e.closest('defs'))); n++) { const from = svg.querySelector(u.getAttribute('href') ?? u.getAttribute('xlink:href')), g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `${u.getAttribute('transform') ?? ''} translate(${u.getAttribute('x') ?? 0} ${u.getAttribute('y') ?? 0})`); if (from) { const c = from.cloneNode(true); c.removeAttribute('id'); g.append(c); } u.replaceWith(g); }
  if (/slice/.test(svg.getAttribute('preserveAspectRatio') ?? '') || /backgrounds\//.test(url)) svg.setAttribute('preserveAspectRatio', 'xMinYMin meet'); // a whole scene
  svg.setAttribute('width', 512); svg.setAttribute('height', 512); await new Promise((r) => setTimeout(r, 0));
  const css = [...svg.querySelectorAll('style')].map((s) => s.textContent).join(''); const sec = +(/\.fr\s*\{[^}]*\}/.exec(css) && /(\d*\.?\d+)s steps/.exec(await (await fetch(url)).text())?.[1]) || 0;
  const vb = svg.viewBox.baseVal, scale = 512 / Math.max(vb.width || 512, vb.height || 512), pieces = [], fluent = vb.width < 100; let tile = null, frames = 1; const seen = new Map();
  const all = [...svg.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line,text,image')], root = svg.getBoundingClientRect(), place = (el) => { const m = el.getScreenCTM(); return new DOMMatrix([m.a, m.b, m.c, m.d, m.e - root.x, m.f - root.y]); };
  const window_ = (el) => { for (let e = el.parentElement; e && e !== svg; e = e.parentElement) { const id = /#([^"')]+)/.exec(e.getAttribute('clip-path') ?? '')?.[1]; if (id && id !== 'tile') { const c = svg.querySelector('#' + CSS.escape(id))?.firstElementChild; if (c && !fluent) return outline(c, place(e), 1.2); } if (e.tagName === 'svg') { const r = e.getBoundingClientRect(); if (r.width < 500) return null; } } return null; };
  // A bite taken out of a shape (the moon is a circle with a bite): the black parts of its mask.
  const bites = (el, m) => { for (let e = el; e && e !== svg; e = e.parentElement) { const id = /#([^"')]+)/.exec(e.getAttribute('mask') ?? '')?.[1], k = id && svg.querySelector('#' + CSS.escape(id)); if (!k || !k.querySelector('rect')) continue; const out = [...k.children].filter((q) => q.tagName !== 'rect' && hex(rgba(q.getAttribute('fill') ?? '#fff')) === '#000000').flatMap((q) => outline(q, e === el ? m : place(e), 1.2)); if (out.length) return out; } return null; };
  for (const el of all) {
    if (el.closest('defs,mask,clipPath,symbol') || /_f+_/.test(el.closest('[filter]')?.getAttribute('filter') ?? '')) continue;
    const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    let op = 1, frame = null; for (let e = el; e && e !== svg; e = e.parentElement) { op *= +getComputedStyle(e).opacity; for (const c of e.classList) { const f = /^(?:fr|cr)(\d+)$/.exec(c); if (f) { frame = +f[1]; frames = Math.max(frames, frame + 1); } } }
    if (op < 0.08) continue; const m = place(el), clip = window_(el);
    if (el.tagName === 'text') { pieces.push({ text: el.textContent, at: [m.e + (+(el.getAttribute('x') ?? 0)) * m.a, m.f + (+(el.getAttribute('y') ?? 0)) * m.d], size: parseFloat(cs.fontSize) * m.a, fill: flat(cs.fill, svg), anchor: cs.textAnchor, frame, op, clip }); continue; }
    if (el.tagName === 'image' || el.tagName === 'use') { pieces.push({ image: el.getAttribute('href') ?? el.getAttribute('xlink:href'), box: (() => { const r = el.getBoundingClientRect(), o = svg.getBoundingClientRect(); return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height }; })(), frame, op, clip }); continue; }
    const k = Math.hypot(m.a, m.b), noFill = cs.fill === 'none', noLine = cs.stroke === 'none'; let fill = noFill ? null : flat(cs.fill, svg); if (fill) fill[3] *= op * +cs.fillOpacity;
    const line = noLine ? null : { c: flat(cs.stroke, svg), w: parseFloat(cs.strokeWidth) * k }; if (!fill && !line?.c) continue;
    if (el.tagName === 'rect' && !fluent && el.getAttribute('rx') === '60' && el.getAttribute('width') === '392') { tile = { color: fill }; continue; }
    if (tile && !pieces.length && fill && op < 0.99 && hex(fill) === '#FFFFFF') continue; // the old glow and speckles
    const subs = outline(el, m, smooth ? 1.2 / Math.max(k, 0.5) : 1.2).filter((s) => s.p.length > 2 || line); if (!subs.length) continue; const box = boxOf(subs); if (tile && !pieces.length && hex(fill ?? [0, 0, 0]) === '#FFFFFF' && el.tagName === 'path' && Math.max(box.w, box.h) < 40) continue; // its old sparkles
    if (Math.max(box.w, box.h) < 1.2 && !line) continue;
    const key = el.getAttribute('d'); if (fluent && key && seen.has(key) && fill && fill[3] < 0.98) continue; if (key) seen.set(key, 1);
    pieces.push({ subs, fill, line: line?.c ? line : null, even: cs.fillRule === 'evenodd', box, frame, clip, bite: bites(el, m) });
  }
  // An outline drawn first and the same line again in colour is one piece, not two.
  const same = (a, b) => a.subs && b?.subs && a.subs.length === b.subs.length && Math.abs(a.box.x - b.box.x) + Math.abs(a.box.y - b.box.y) + Math.abs(a.box.w - b.box.w) + Math.abs(a.box.h - b.box.h) < 1.5;
  const isLine = (p) => p.line && hex(p.line.c) === LINE;
  const out = []; for (let i = 0; i < pieces.length; i++) { const p = pieces[i]; if (!p.subs) { out.push(p); continue; } if (!p.fill && isLine(p) && pieces.slice(i + 1, i + 9).some((q) => q.line && !q.fill && !isLine(q) && same(p, q) && (q.inked = p.line.w))) continue; if (p.fill && hex(p.fill) === LINE && !p.line && pieces.slice(i + 1, i + 9).some((q) => q.fill && !q.line && Math.abs(q.box.x + q.box.w / 2 - p.box.x - p.box.w / 2) < 1 && q.box.w < p.box.w && q.box.w > p.box.w * 0.6 && (q.inked = p.box.w - q.box.w))) continue; out.push(p); }
  if (tile) tile.full = out.some((p) => p.box && p.fill && !p.clip && p.box.w > 485 && p.box.h > 60);
  if (fluent) await trueColours(url, out);
  return { pieces: out, frames, sec, tile, scale, fluent, w: (vb.width || 512) * scale, h: (vb.height || 512) * scale };
}
/** The same pieces, made smaller (k) and moved: to put one drawing beside another. */
export function placed(pieces, k, dx, dy) {
  const at = (subs) => subs?.map((s) => ({ ...s, p: s.p.map(([x, y]) => [x * k + dx, y * k + dy]) }));
  return pieces.map((p) => { const subs = at(p.subs); return { ...p, subs, box: subs ? boxOf(subs) : p.box, clip: at(p.clip) ?? null, bite: at(p.bite) ?? null, line: p.line && { ...p.line, w: p.line.w * k }, inked: p.inked && p.inked * k, ...(p.text !== undefined ? { at: [p.at[0] * k + dx, p.at[1] * k + dy], size: p.size * k } : {}) }; });
}
/** The glossy drawings mix several washes on one shape: take the colour you actually see where the shape shows. */
async function trueColours(url, list) {
  const N = 160, im = new Image(N, N); im.src = url; await im.decode(); const g = new OffscreenCanvas(N, N).getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, N, N); const px = g.getImageData(0, 0, N, N).data, owner = new Int16Array(N * N).fill(-1), m = new OffscreenCanvas(N, N).getContext('2d', { willReadFrequently: true });
  list.forEach((p, i) => { if (!p.subs) return; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, N, N); m.setTransform(N / 512, 0, 0, N / 512, 0, 0); m.beginPath(); for (const s of p.subs) s.p.forEach(([x, y], j) => (j ? m.lineTo(x, y) : m.moveTo(x, y))); if (p.fill) m.fill(p.even ? 'evenodd' : 'nonzero'); if (p.line) { m.lineWidth = p.line.w; m.stroke(); } const d = m.getImageData(0, 0, N, N).data; for (let k = 0; k < N * N; k++) if (d[k * 4 + 3] > 200) owner[k] = i; });
  const sum = list.map(() => [0, 0, 0, 0]); for (let k = 0; k < N * N; k++) { const i = owner[k]; if (i < 0 || px[k * 4 + 3] < 250) continue; const s = sum[i]; s[0] += px[k * 4]; s[1] += px[k * 4 + 1]; s[2] += px[k * 4 + 2]; s[3]++; }
  list.forEach((p, i) => { const s = sum[i]; if (s[3] < 6) return; const c = [s[0] / s[3], s[1] / s[3], s[2] / s[3]], y = (c[0] + c[1] + c[2]) / 3, v = c.map((q) => y + (q - y) * 1.14 + 4); if (p.fill) p.fill = [...v, p.fill[3] > 0.6 ? 1 : p.fill[3]]; else if (p.line) p.line.c = [...v, 1]; });
}
