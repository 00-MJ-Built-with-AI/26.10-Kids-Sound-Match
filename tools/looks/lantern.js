// The Lantern Garden recipe: a courtyard at blue hour. The lanterns are the lights. The star patterns
// are constructed: lines leave the middle of every tile edge at one angle and meet their neighbours.
import { cleanPhoto } from './photos.js';
import { glsl3 as C, hex, sheetTexture } from './tracer.js';

export const GLASS = { night: '#10204A', teal: '#0E5A63', pom: '#C72C48', saffron: '#FFB52E', green: '#2FB67C', moon: '#FFF3CF', brass: '#B98A45', tile: '#1B7F8C' };
export const DUSK = { keyDir: [-0.5, 0.9, 0.7], keyCol: [0.55, 0.8, 1.5], keySize: 0.5, skyTop: [0.1, 0.17, 0.42], skyLow: [0.17, 0.27, 0.42], exposure: 1.02, saturation: 1.12, aperture: 0.03, bloom: [[6, 0.07], [26, 0.13], [70, 0.12]] };

const ngon = (cx, cy, r, n, a0) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(a0 + (i * 2 * Math.PI) / n), cy + r * Math.sin(a0 + (i * 2 * Math.PI) / n)]);
/** The star inside one regular tile: middles of the edges, and the points where neighbouring lines meet. */
export function starIn(poly, theta) {
  const n = poly.length, mid = poly.map((p, i) => { const q = poly[(i + 1) % n]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0])]; });
  const cx = poly.reduce((s, p) => s + p[0], 0) / n, cy = poly.reduce((s, p) => s + p[1], 0) / n, out = [];
  for (let i = 0; i < n; i++) { const a = mid[i], b = mid[(i + 1) % n]; const inward = (m) => (Math.cos(m[2] + Math.PI / 2) * (cx - m[0]) + Math.sin(m[2] + Math.PI / 2) * (cy - m[1]) > 0 ? 1 : -1); const s = inward(a);
    const d1 = [Math.cos(a[2] + s * theta), Math.sin(a[2] + s * theta)], d2 = [Math.cos(b[2] + s * (Math.PI - theta)), Math.sin(b[2] + s * (Math.PI - theta))];
    const det = d1[0] * -d2[1] + d2[0] * d1[1], t = ((b[0] - a[0]) * -d2[1] + d2[0] * (b[1] - a[1])) / det; out.push([a[0], a[1]], [a[0] + d1[0] * t, a[1] + d1[1] * t]); }
  return out;
}
const trace = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
/** Eight-fold star and cross: octagons and squares. Fills the box; size = one repeat. colours: { ground, star, small, kite, line }. */
export function eightfold(g, x, y, w, h, size, col, line = 3, theta = (67.5 * Math.PI) / 180) {
  const R = size / 2 / Math.cos(Math.PI / 8), side = size * Math.tan(Math.PI / 8); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (col.ground) { g.fillStyle = col.ground; g.fillRect(x, y, w, h); }
  g.lineWidth = line; g.lineJoin = 'miter';
  for (let j = -1; j <= Math.ceil(h / size) + 1; j++) for (let i = -1; i <= Math.ceil(w / size) + 1; i++) {
    const cx = x + (i + 0.5) * size, cy = y + (j + 0.5) * size, s8 = starIn(ngon(cx, cy, R, 8, Math.PI / 8), theta), s4 = starIn(ngon(cx + size / 2, cy + size / 2, side / Math.SQRT2, 4, 0), theta);
    for (const [s, c] of [[s8, col.star], [s4, col.small]]) { trace(g, s); if (c) { g.fillStyle = c; g.fill(); } if (col.line) { g.strokeStyle = col.line; g.stroke(); } }
    if (col.eye) { g.fillStyle = col.eye; trace(g, starIn(ngon(cx, cy, R * 0.5, 8, Math.PI / 8), theta)); g.fill(); if (col.line) g.stroke(); }
  }
  g.restore();
}
/** A twelve-fold rosette: rings of stars from the same rule, for halos and medallions. */
export function rosette(g, cx, cy, r, n, col, line) {
  g.lineWidth = line; g.strokeStyle = col.line; g.lineJoin = 'miter';
  for (const [k, t, c, a0] of [[1, 62, col.outer, 0], [0.8, 74, col.mid, Math.PI / n], [0.52, 62, col.inner, 0]]) { const s = starIn(ngon(cx, cy, r * k, n, a0 + Math.PI / n), (t * Math.PI) / 180); trace(g, s); if (c) { g.fillStyle = c; g.fill(); } g.stroke(); }
  for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5); g.lineTo(cx + Math.cos(a) * r * 0.985, cy + Math.sin(a) * r * 0.985); g.stroke(); }
}
/** An eight-pointed star made of two squares. */
export const khatam = (cx, cy, r, a0 = 0) => Array.from({ length: 16 }, (_, i) => { const a = a0 + (i * Math.PI) / 8, q = i % 2 ? r * 0.7654 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
export const tracePts = trace;

export const canvas = (w, h) => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
/** A photo without its white sticker edge, centred with its feet at the bottom of a square. */
export async function photoTexture(name, pack = 'animals', size = 640) {
  const c = await cleanPhoto(`${pack}/${name}`), g = canvas(size, size), k = Math.min((size * 0.97) / c.width, (size * 0.97) / c.height);
  g.imageSmoothingQuality = 'high'; g.drawImage(c, (size - c.width * k) / 2, size * 0.985 - c.height * k, c.width * k, c.height * k);
  return sheetTexture(g.canvas, size);
}
/** Several photos on one sheet, in square cells, each with its feet near the bottom of its cell. */
export async function photoSheet(list, cols, rows, size = 420) { const g = canvas(cols * size, rows * size); g.imageSmoothingQuality = 'high'; for (const [i, [pack, name]] of list.entries()) { const c = await cleanPhoto(`${pack}/${name}`), k = Math.min((size * 0.9) / c.width, (size * 0.9) / c.height); g.drawImage(c, (i % cols) * size + (size - c.width * k) / 2, Math.floor(i / cols) * size + size * 0.95 - c.height * k, c.width * k, c.height * k); } return sheetTexture(g.canvas, size); }
export async function textTexture(lines, w, h, k = 3) { const g = canvas(w * k, h * k); g.scale(k, k); g.textAlign = 'center'; g.fillStyle = '#fff'; for (const l of lines) { const rtl = /[\u0600-\u06ff]/.test(l.t); g.direction = rtl ? 'rtl' : 'ltr'; const f = (s) => `${l.weight ?? 700} ${s}px "${l.font ?? 'Reem Kufi'}"`; await document.fonts.load(f(40), l.t); g.font = f(l.size); const m = g.measureText(l.t).width, mx = l.max ?? w * 0.94; if (m > mx) g.font = f((l.size * mx) / m); g.fillText(l.t, l.x ?? w / 2, l.y); } return sheetTexture(g.canvas, g.canvas.width); }
/** Small drawings for the corner buttons. */
export function icon(kind, size = 256) { const g = canvas(size, size); g.scale(size / 100, size / 100); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  if (kind === 'speaker') { g.lineWidth = 6; g.beginPath(); g.moveTo(18, 40); g.lineTo(32, 40); g.lineTo(52, 23); g.lineTo(52, 77); g.lineTo(32, 60); g.lineTo(18, 60); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 8; for (const r of [15, 29]) { g.beginPath(); g.arc(55, 50, r, -0.85, 0.85); g.stroke(); } }
  if (kind === 'key') { g.beginPath(); g.arc(50, 36, 17, 0, 7); g.fill(); g.beginPath(); g.moveTo(43, 44); g.lineTo(57, 44); g.lineTo(65, 82); g.lineTo(35, 82); g.fill(); }
  return sheetTexture(g.canvas, size); }
/** Distances are kept as a share of the sheet's width, so a sheet can be hung at any size. */
export const drawn = (g) => sheetTexture(g.canvas, g.canvas.width);

export const lib = `
float parch(vec2 p,float w,float c){ p.x=abs(p.x); return p.y>0.?length(p+vec2(c,0.))-(w+c):p.x-w; }
float ext(float d,float z,float h,float r){ vec2 q=vec2(d+r,abs(z)-h+r); return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float cut2(sampler2D t,vec2 p,vec2 sz){ vec2 u=p/sz+.5; vec2 c=clamp(u,.002,.998); return texture(t,vec2(c.x,1.-c.y)).a*sz.x+length((u-c)*sz); }
vec3 col2(sampler2D t,vec2 p,vec2 sz){ return texture(t,vec2(p.x/sz.x+.5,.5-p.y/sz.y)).rgb; }
/** A thin standing sheet with a drawn outline. Always gives a distance, so rays never step through it. */
float thin(vec3 p,sampler2D t,vec2 sz,float th){ float b=box(p,vec3(sz*.5,th+.02),0.); return b>.06?b:ext(cut2(t,p.xy,sz),p.z,th,th*.4); }
/** One cell of a picture sheet: cells across and down. */
float cell(vec3 p,sampler2D t,vec2 at,vec2 grid,float s,float th){ float b=box(p,vec3(s*.5,s*.5,th+.02),0.); if(b>.05) return b; vec2 u=clamp(p.xy/s+.5,.01,.99); float d=texture(t,(at+vec2(u.x,1.-u.y))/grid).a*s*1.; return ext(d,p.z,th,th*.4); }
vec3 cellCol(vec3 p,sampler2D t,vec2 at,vec2 grid,float s){ vec2 u=clamp(p.xy/s+.5,.01,.99); return texture(t,(at+vec2(u.x,1.-u.y))/grid).rgb; }
float khat(vec2 p,float r){ vec2 a=abs(p),b=abs(rot(.7853982)*p); return min(max(a.x,a.y),max(b.x,b.y))-r*.7071; }
float fineBump(vec3 p){ return (fbm(p*2.6)-.45)*.012+(noise(p*28.)-.5)*.0016; }
`;
export { C, hex };
/** One standing or hanging lantern: arch window, coloured side glass, name plate, dome. Origin at the middle of the window's spring line. */
export const lantern = `
#ifndef POINT
#define POINT .32
#endif
void lanternBody(inout vec2 r,vec3 p,float W,float H,float up){
 float bd=box(p-vec3(0,.05,0),vec3(W+.42,H+W*.95+.5,.6),.1); if(bd>.35){ U(r,bd,1.); return; }
 float a=parch(p.xy,W,W*POINT); a=max(a,-p.y-H);
 float ring=abs(a+.0)-.055; U(r,ext(ring,p.z,.27,.03),1.);
 U(r,ext(abs(a+.075)-.018,p.z-.2,.05,.012),2.);
 U(r,ext(a+.05,p.z+.16,.02,.01),5.);
 for(int e=0;e<2;e++){ vec3 q=p; q.x=e==0?q.x:-q.x; q-=vec3(W+.2,-H*.5+.12,-.02); q.xz=rot(-.62)*q.xz; float s2=max(abs(q.x)-.155,abs(q.y)-(H*.5+.02)); U(r,ext(abs(s2)-.024,q.z,.06,.015),1.); float tr=min(abs(abs(q.x)+abs(fract(q.y*2.4)-.5)/2.4*.75-.155)-.011,1.); U(r,ext(max(tr,s2),q.z-.02,.028,.006),1.); U(r,ext(s2,q.z+.02,.016,.004),e==0?6.:7.); }
 U(r,box(p-vec3(0,-H-.27,0),vec3(W+.1,.23,.31),.05),3.); U(r,box(p-vec3(0,-H-.04,0),vec3(W+.17,.045,.36),.03),1.); U(r,box(p-vec3(0,-H-.53,0),vec3(W+.2,.05,.38),.04),1.);
 float ay=W*sqrt(1.+2.*POINT); vec3 t=p-vec3(0,ay+.12,0); U(r,smin(ell(t,vec3(.2,.1,.2)),ell(t-vec3(0,.14,0),vec3(.085,.11,.085)),.08),2.); U(r,sph(t-vec3(0,.29,0),.045),1.);
 if(up>0.){ vec3 k=t-vec3(0,.36,0); if(k.y>-.05&&k.y<up*.42){ k.y=mod(k.y+.08,.16)-.08; k.xz=rot(1.57*floor(mod((t.y-.28)/.16,2.)))*k.xz; U(r,length(vec2(length(vec2(k.x,max(abs(k.y)-.045,0.)*sign(k.y)))-.035,k.z))-.011,1.); } }
}`;
/** Materials shared by every lantern scene. 1 dark metal, 2 brass, 3 name plate, 5 lit back glass, 6 and 7 side glass. */
export const lanternMat = `
 if(id<1.5){ m.col=${C('#6E4B28')}; m.rough=.42; m.spec=3.2; m.bump=.25; }
 else if(id<2.5){ m.col=${C('#D9A04A')}; m.rough=.36; m.spec=4.; m.bump=.2; }
 else if(id<3.5){ m.col=${C('#0F4B57')}; m.rough=.3; m.spec=1.4; m.bump=.15; }
 else if(id<5.5){ m.col=vec3(.9); m.emit=${C('#FFEDC0')}*.8; m.bump=0.; }
 else if(id<6.5){ m.col=${C('#C72C48')}; m.emit=${C('#E8304F')}*1.7; m.rough=.1; m.bump=.4; }
 else if(id<7.5){ m.col=${C('#2FB67C')}; m.emit=${C('#22B07A')}*1.5; m.rough=.1; m.bump=.4; }`;
