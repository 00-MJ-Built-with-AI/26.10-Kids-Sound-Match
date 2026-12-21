// The Paper Town recipe: every sheet is cut with slightly uneven scissors, stacked at a real depth and
// lit by one lamp from the upper left. Drawing units are phone pixels (412 x 892).
import { edgedPhoto, needsFix } from './photos.js';
import { sheetTexture } from './tracer.js';

export const PAPER = { tomato: '#E8452C', marigold: '#F6A81C', leaf: '#2F8F4E', ultra: '#2B4FBF', sky: '#8CCBE8', pink: '#F490A8', white: '#FBFBF7', ink: '#1D2A44', moss: '#1F6B3A', kraft: '#C99A66', cream: '#FCE9C4', night: '#22387F' };
export const M = 44, K = 2.4; // room around the picture, and drawing sharpness
export const LAMP = { keyDir: [-0.62, 0.78, 0.95], keyCol: [10.6, 9.9, 8.7], keySize: 0.2, skyTop: [0.5, 0.54, 0.62], skyLow: [0.4, 0.36, 0.34], saturation: 1.1, exposure: 1.22 };

let seed = 7;
export const reseed = (n) => (seed = n);
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
/** A path cut by hand: short straight snips that wander a little. */
export function cut(d, { step = 11, wobble = 0.7 } = {}) {
  const out = new Path2D();
  for (const sub of d.match(/M[^M]+/g) ?? []) {
    svg.setAttribute('d', sub); const len = svg.getTotalLength(), n = Math.max(5, Math.round(len / step));
    for (let i = 0; i < n; i++) { const p = svg.getPointAtLength((i / n) * len), x = p.x + (rnd() - 0.5) * 2 * wobble, y = p.y + (rnd() - 0.5) * 2 * wobble; i ? out.lineTo(x, y) : out.moveTo(x, y); }
    out.closePath();
  }
  return out;
}
export const sheet = () => { const c = new OffscreenCanvas((412 + 2 * M) * K, (892 + 2 * M) * K); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(K, K); g.translate(M, M); g.lineJoin = 'round'; return g; };
/** Glues a piece on. lift: how far it stands off the piece below (0 = the sheet itself). */
export function piece(g, d, color, { lift = 3, step, wobble } = {}) {
  const p = d instanceof Path2D ? d : cut(d, { step, wobble });
  g.save();
  if (lift) { g.shadowColor = 'rgba(16,18,48,.42)'; g.shadowBlur = lift * 1.5 * K; g.shadowOffsetX = lift * 0.62 * K; g.shadowOffsetY = lift * 0.85 * K; }
  g.fillStyle = color; g.fill(p); g.restore();
  g.save(); g.clip(p); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.38)'; g.translate(0.5, 0.6); g.stroke(p); g.restore();
  return p;
}
export const rect = (x, y, w, h, r = 2) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
export const circ = (x, y, r, ry = r) => `M${x - r} ${y} A${r} ${ry} 0 1 1 ${x + r} ${y} A${r} ${ry} 0 1 1 ${x - r} ${y} Z`;
export const arch = (x, y, w, h) => `M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h} Z`;
export const star = (x, y, R, r = R * 0.46, n = 5, a0 = -Math.PI / 2) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i * Math.PI) / n, q = i % 2 ? r : R; return `${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; }).join('L') + 'Z';
export const poly = (...p) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';
export const cloud = (x, y, s) => `M${x - 48 * s} ${y + 14 * s} A${17 * s} ${17 * s} 0 0 1 ${x - 34 * s} ${y - 12 * s} A${24 * s} ${24 * s} 0 0 1 ${x + 8 * s} ${y - 22 * s} A${19 * s} ${19 * s} 0 0 1 ${x + 38 * s} ${y - 8 * s} A${13 * s} ${13 * s} 0 0 1 ${x + 48 * s} ${y + 14 * s} Z`;
const cache = new Map();
/** A printed photo cut out with scissors, standing on its feet at (x, base). Returns its box. */
export async function photo(g, name, x, base, w, h, { lift = 5, rot = 0, flip = false } = {}) {
  let img = cache.get(name);
  if (!img) { if (needsFix(name)) img = await edgedPhoto(name); else { img = new Image(); img.src = `/public/assets/looks/sticker/${name}.webp`; await img.decode(); } cache.set(name, img); }
  const iw = img.naturalWidth ?? img.width, ih = img.naturalHeight ?? img.height, k = Math.min(w / iw, h / ih), W = iw * k, H = ih * k;
  g.save(); g.translate(x, base); g.rotate(rot); if (flip) g.scale(-1, 1); g.imageSmoothingQuality = 'high'; g.shadowColor = 'rgba(16,18,48,.45)'; g.shadowBlur = lift * 1.5 * K; g.shadowOffsetX = lift * 0.62 * K; g.shadowOffsetY = lift * 0.85 * K; g.drawImage(img, -W / 2, -H, W, H); g.restore();
  return { x: x - W / 2, y: base - H, w: W, h: H };
}
/** Letters cut from card. */
export async function word(g, text, x, y, size, color, { lift = 2.5, font = 'Lalezar', weight = 400, align = 'center', rot = 0, max } = {}) {
  const rtl = /[\u0600-\u06ff]/.test(text); await document.fonts.load(`${weight} 40px "${font}"`, text);
  g.save(); g.translate(x, y); g.rotate(rot); g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = align; g.font = `${weight} ${size}px "${font}"`; if (max) { const w = g.measureText(text).width; if (w > max) g.font = `${weight} ${(size * max) / w}px "${font}"`; }
  if (lift) { g.shadowColor = 'rgba(16,18,48,.45)'; g.shadowBlur = lift * 1.3 * K; g.shadowOffsetX = lift * 0.6 * K; g.shadowOffsetY = lift * 0.8 * K; } g.fillStyle = color; g.fillText(text, 0, 0); g.restore();
}
export const pin = (g, x, y, r = 5) => { g.save(); g.shadowColor = 'rgba(16,18,48,.5)'; g.shadowBlur = 3 * K; g.shadowOffsetX = 1 * K; g.shadowOffsetY = 1.4 * K; const f = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r); f.addColorStop(0, '#FFF3C4'); f.addColorStop(0.45, '#E3B04B'); f.addColorStop(1, '#94631C'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };

/** Bunny as a jointed paper puppet: split pins at the shoulders. Feet at (x, base); h is about its height. arms in degrees, 0 = down. */
export function puppet(g, x, base, h, { left = 20, right = 150, tilt = 4, happy = false, legs = true } = {}) {
  const s = h / 200; g.save(); g.translate(x, base); g.scale(s, s);
  const at = (px, py, a, f) => { g.save(); g.translate(px, py); g.rotate((a * Math.PI) / 180); f(); g.restore(); };
  if (legs) { piece(g, circ(-24, -9, 25, 12), PAPER.white, { lift: 3 }); piece(g, circ(24, -9, 25, 12), PAPER.white, { lift: 3 }); }
  at(0, -112, tilt, () => {
    for (const [ex, a] of [[-19, -9], [21, 14]]) at(ex, -44, a, () => { piece(g, 'M-15 8 C-23 -34 -13 -62 0 -62 C13 -62 23 -34 15 8 Z', PAPER.white, { lift: 4 }); piece(g, 'M-7 2 C-12 -26 -6 -46 0 -46 C6 -46 12 -26 7 2 Z', PAPER.pink, { lift: 1.5, step: 8 }); });
  });
  piece(g, 'M-33 -8 C-46 -46 -34 -88 0 -88 C34 -88 46 -46 33 -8 Q0 4 -33 -8 Z', PAPER.white, { lift: 5 });
  piece(g, 'M-30 -12 C-40 -38 -30 -62 -18 -68 L18 -68 C30 -62 40 -38 30 -12 Q0 -2 -30 -12 Z', PAPER.ultra, { lift: 2.5 });
  piece(g, star(0, -36, 13), PAPER.marigold, { lift: 1.8, step: 6, wobble: 0.3 });
  for (const [sx, a, m] of [[-29, left, 1], [29, right, -1]]) at(sx, -66, a * m, () => { piece(g, 'M-9 -8 C-13 18 -13 44 0 47 C13 44 13 18 9 -8 Q0 -15 -9 -8 Z', PAPER.white, { lift: 5 }); pin(g, 0, 0, 5); });
  at(0, -112, tilt, () => {
    piece(g, 'M-52 6 C-54 -30 -32 -50 0 -50 C32 -50 54 -30 52 6 C50 32 28 40 0 40 C-28 40 -50 32 -52 6 Z', PAPER.white, { lift: 6 });
    for (const e of [-1, 1]) { piece(g, circ(e * 35, 14, 9, 7), PAPER.pink, { lift: 1, step: 5, wobble: 0.3 }); }
    g.fillStyle = PAPER.ink; g.strokeStyle = PAPER.ink; g.lineCap = 'round'; g.lineWidth = 4.4;
    for (const e of [-1, 1]) { if (happy) { g.beginPath(); g.arc(e * 20, 0, 7.5, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); } else { piece(g, circ(e * 20, -2, 6.5, 8.5), PAPER.ink, { lift: 0.8, step: 4, wobble: 0.2 }); g.fillStyle = '#fff'; g.beginPath(); g.arc(e * 20 - 2, -5, 2.3, 0, 7); g.fill(); } }
    if (happy) piece(g, 'M-11 17 H11 Q9 32 0 32 Q-9 32 -11 17 Z', PAPER.tomato, { lift: 0.8, step: 5, wobble: 0.3 }); else { g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(-1, 21, -9, 20); g.moveTo(0, 14); g.quadraticCurveTo(1, 21, 9, 20); g.lineWidth = 3.4; g.stroke(); }
    piece(g, 'M-7 7 Q0 3 7 7 Q5 15 0 15 Q-5 15 -7 7 Z', PAPER.tomato, { lift: 1.2, step: 4, wobble: 0.2 });
  });
  g.restore();
}

/** Stacks drawn sheets into a scene. layers: [{ g, z, curl }] from the back. */
export function stack(layers, extra = {}) {
  const W = 412 + 2 * M, H = 892 + 2 * M;
  return { ...LAMP, cam: [0, 0.35, 34], target: [0, 0, 1], fov: 2 * Math.atan(4.46 / 33), aperture: 0.055, focus: 32.6,
    textures: layers.map((l) => sheetTexture(l.g.canvas, K)),
    glsl: `#define SURF paperBump
float paperBump(vec3 p){ return (noise(p*vec3(95.,95.,60.))-.5)*.0022+(noise(vec3(p.x*30.,p.y*190.,p.z*30.))-.5)*.0014+(fbm(p*2.)-.45)*.012; }
vec4 px(sampler2D t,vec2 q){ return texture(t,q/vec2(${W}.,${H}.)); }
vec2 Q(vec3 p,float z){ float k=100.*33./(34.-z); vec2 c=vec2(0.,.35*(z-1.)/33.); return vec2((p.x-c.x)*k+${206 + M}.,${446 + M}.-(p.y-c.y)*k); }
float curl(vec2 q,float k,float i){ return k*(sin(q.x*.011+i*2.1)*.5+sin(q.y*.008+i*1.3)*.5); }
vec2 map(vec3 p){ vec2 r=vec2(p.z+.02,0.);
 ${layers.map((l, i) => `{ vec2 q=Q(p,${l.z.toFixed(3)}); vec2 c=clamp(q,vec2(1.),vec2(${W - 1}.,${H - 1}.)); float ob=length(q-c)*.01; float z=p.z-${l.z.toFixed(3)}-curl(q,${(l.curl ?? 0.03).toFixed(3)},${i}.); float a=abs(z)-.012; if(a>.12) U(r,a*.93,${10 + i}.); else { float s=px(uT${i},c).a*.01+ob; vec2 w=max(vec2(s,a),0.); U(r,(s>0.?length(w):max(s,a))*.93,${10 + i}.); } }`).join('\n ')}
 return r; }
void material(float id,vec3 p,inout Mat m){ m.rough=.95; m.spec=.12; m.bump=1.; m.sss=0.; vec2 q=p.xy*100.; if(id<.5){ m.col=vec3(.5); return; }
 ${layers.map((l, i) => `if(id>${i + 9.5}&&id<${i + 10.5}){ q=Q(p,${l.z.toFixed(3)}); m.col=px(uT${i},q).rgb; float z=p.z-${l.z.toFixed(3)}-curl(q,${(l.curl ?? 0.03).toFixed(3)},${i}.); if(z<.0085) m.col=mix(m.col,vec3(.9),.35); }`).join('\n ')}
 m.col=mix(m.col,vec3(1),.03)*(.9+.2*noise(vec3(q*.09,1.))*.6+.08*noise(vec3(q.x*1.7,q.y*.55,3.))); }`, ...extra };
}
