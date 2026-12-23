// A small path tracer for the Clay Studio look: real soft light, contact shadows
// and light bouncing between objects, run once on the PC. The phone only ever gets the finished picture.
// A scene gives GLSL `vec2 map(vec3 p)` (distance, material id) and `void material(...)`.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
out vec4 o;
uniform vec2 uRes; uniform float uFrame, uSeed;
uniform vec3 uCam, uTarget; uniform float uFov, uAperture, uFocus; uniform vec2 uShift;
uniform vec3 uKeyDir, uKeyCol, uSkyTop, uSkyLow; uniform float uKeySize;
uniform int uMode; // 0 whole picture, 1 objects only (alpha), 2 empty set for shadow layers
uniform sampler2D uT0,uT1,uT2,uT3,uT4,uT5,uT6,uT7,uT8,uT9,uT10,uT11,uT12;
#define PI 3.14159265
uint st; float R(){ st=st*747796405u+2891336453u; uint w=((st>>((st>>28u)+4u))^st)*277803737u; return float((w>>22u)^w)/4294967296.; }
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return noise(p)*.5+noise(p*2.03+7.)*.25+noise(p*4.1+3.)*.125; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
float sph(vec3 p,float r){ return length(p)-r; }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); return length(pa-ba*h)-r; }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){ vec3 ba=b-a; float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2; vec3 pa=p-a; float y=dot(pa,ba),z=y-l2; vec3 q=pa*l2-ba*y; float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
 if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1; }
float box(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cyl(vec3 p,float h,float ra,float r){ vec2 d=vec2(length(p.xz)-ra+r,abs(p.y)-h+r); return min(max(d.x,d.y),0.)+length(max(d,0.))-r; }
float tor(vec3 p,float R0,float r){ return length(vec2(length(p.xz)-R0,p.y))-r; }
void U(inout vec2 r,float d,float id){ if(d<r.x) r=vec2(d,id); }
/** A picture (rgb, alpha = distance to its edge) puffed up into a clay relief. p in picture units, height 1. */
float relief(vec3 p,sampler2D t,float thick,float soft){ vec2 u=p.xy+.5; vec2 c=clamp(u,.002,.998); float out2=length(u-c); float s=texture(t,vec2(c.x,1.-c.y)).a;
 float inn=clamp(-s/soft,0.,1.); float h=thick*sqrt(max(1.-(1.-inn)*(1.-inn),0.)); if(s>0.) return length(vec2(s+out2,max(abs(p.z)-.01,0.)));
 return max(abs(p.z)-h, s)*.62; }
vec3 pic(sampler2D t,vec3 p){ return texture(t,vec2(p.x+.5,.5-p.y)).rgb; }
struct Mat{ vec3 col; float rough, spec, sss; vec3 emit; float bump; float glass; };
`;
const TAIL = `
#ifndef STEPS
#define STEPS 150
#define NEAR .0012
#endif
#ifndef SURF
#define SURF clayBump
#endif
float clayBump(vec3 p){ float d=(fbm(p*3.1)-.45)*.020+(fbm(p*9.)-.45)*.007+(noise(p*70.)-.5)*.0011;
 vec3 c=floor(p*2.3); float h=hash(c+3.); if(h>.45){ vec3 f=(c+.5+(vec3(hash(c),hash(c+1.),hash(c+2.))-.5)*.5)/2.3; vec3 q=p-f; float r=length(q*vec3(1.,.75,1.)); d+=sin(r*165.+noise(p*7.)*7.)*.0011*smoothstep(.2,.06,r); }
 return d; }
float mb(vec3 p,float b){ return map(p).x+(b>0.?SURF(p)*b:0.); }
vec3 nrm(vec3 p,float b){ vec2 e=vec2(1,-1)*NEAR; return normalize(e.xyy*mb(p+e.xyy,b)+e.yyx*mb(p+e.yyx,b)+e.yxy*mb(p+e.yxy,b)+e.xxx*mb(p+e.xxx,b)); }
float march(vec3 ro,vec3 rd,float tm,out float id){ float t=.0; id=-1.; for(int i=0;i<STEPS;i++){ vec2 h=map(ro+rd*t); if(h.x<.0005+t*.00006){ id=h.y; return t; } t+=h.x*.9; if(t>tm) break; } return -1.; }
bool blocked(vec3 ro,vec3 rd,float tm){ float t=.004; for(int i=0;i<STEPS;i++){ float h=map(ro+rd*t).x; if(h<.0006) return true; t+=h; if(t>tm) return false; } return false; }
mat3 basis(vec3 n){ vec3 a=abs(n.x)>.9?vec3(0,1,0):vec3(1,0,0); vec3 t=normalize(cross(n,a)); return mat3(t,cross(n,t),n); }
vec3 cosDir(vec3 n){ float a=R()*2.*PI,z=R(); float s=sqrt(z); return normalize(basis(n)*vec3(cos(a)*s,sin(a)*s,sqrt(1.-z))); }
vec3 coneDir(vec3 n,float cm){ float z=mix(cm,1.,R()),a=R()*2.*PI,s=sqrt(1.-z*z); return basis(n)*vec3(cos(a)*s,sin(a)*s,z); }
vec3 env(vec3 d,bool key){ vec3 c=mix(uSkyLow,uSkyTop,smoothstep(-.3,.9,d.y)); if(key) c+=uKeyCol*smoothstep(cos(uKeySize*1.25),cos(uKeySize*.8),dot(d,normalize(uKeyDir))); return c; }
#ifndef LIGHTS
#define LIGHTS 0
vec4 lightPos(int i){return vec4(0);} vec3 lightCol(int i){return vec3(0);}
#endif
vec4 trace(vec3 ro,vec3 rd){ vec3 L=vec3(0),T=vec3(1); bool spec=true; float alpha=0.; vec3 kd=normalize(uKeyDir); float cm=cos(uKeySize);
 for(int b=0;b<5;b++){ float id; float t=march(ro,rd,60.,id); if(t<0.){ L+=T*env(rd,spec&&b>0); break; }
  vec3 p=ro+rd*t; if(b==0) alpha=id<.5?0.:1.;
  if(b==0&&uMode==2&&id<.5){ // the floor is left out of the picture: only its shadow is kept
   vec3 l=coneDir(kd,cm),q=p+vec3(0,.003,0); float ky=dot(uKeyCol,vec3(.33))*max(l.y,0.)*2.*(1.-cm),sk=dot(uSkyTop,vec3(.33)); float lit=(blocked(q,l,1.25)?0.:ky)+(blocked(q,cosDir(vec3(0,1,0)),1.1)?0.:sk); float sh=(1.-lit/(ky+sk))*.62; return vec4(vec3(.020,.012,.045)*sh,sh); } Mat m; m.col=vec3(.8);m.rough=.6;m.spec=.5;m.sss=0.;m.emit=vec3(0);m.bump=1.;m.glass=0.; material(id,p,m);
  vec3 n=nrm(p,m.bump); if(dot(n,rd)>0.) n=reflect(n,rd); L+=T*min(m.emit,b>0&&!spec&&LIGHTS>0?vec3(1.2):vec3(99));
  float F=(.04+.96*pow(1.-max(dot(n,-rd),0.),5.)*(1.-m.rough))*m.spec;
  if(m.glass>0.&&R()<m.glass){ T*=m.col; ro=p+rd*.03-n*.01; rd=normalize(rd+(vec3(R(),R(),R())-.5)*.12*m.rough); // thin coloured glass: walk on through
    float q=.0; for(int k=0;k<24;k++){ float h=map(ro).x; if(h>.001) break; ro+=rd*max(-h,.006); } ro+=rd*.004; spec=true; continue; }
  if(R()<F){ vec3 r=reflect(rd,n); rd=normalize(mix(r,cosDir(n),m.rough*m.rough)); if(dot(rd,n)<0.) rd=r; ro=p+n*.003; spec=m.rough<.4; continue; }
  T*=m.col; vec3 q=p+n*.003;
  vec3 l=coneDir(kd,cm); float nl=dot(n,l); float sa=2.*(1.-cm);
  if(nl>0.&&!blocked(q,l,30.)) L+=T*uKeyCol*nl*sa;
  if(m.sss>0.){ float th=clamp(map(p+l*.16).x/.16+.55,0.,1.); vec3 sc=pow(m.col,vec3(.45)); L+=T*sc*uKeyCol*sa*m.sss*th*(.5+.5*max(nl,-.4)); }
  if(LIGHTS>0){ int k=int(R()*float(LIGHTS)); vec4 lp=lightPos(k); vec3 tp=lp.xyz+normalize(vec3(R(),R(),R())-.5)*lp.w*.6; vec3 dl=tp-q; float d2=dot(dl,dl),d=sqrt(d2); dl/=d; float c=dot(n,dl); if(c>0.&&!blocked(q,dl,max(d-lp.w*1.35,.01))) L+=T*lightCol(k)*c/(d2+.02)*float(LIGHTS); }
  rd=cosDir(n); ro=q; spec=false; float pm=max(T.x,max(T.y,T.z)); if(b>1){ if(R()>pm) break; T/=pm; } }
 return vec4(min(L,vec3(4)),alpha); }
void main(){ st=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uFrame)*26699u+uint(uSeed); R();R();
 vec2 px=gl_FragCoord.xy+vec2(R()+R(),R()+R())*.75-.25; vec2 u=(px*2.-uRes)/uRes.y+uShift;
 vec3 f=normalize(uTarget-uCam),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f); vec3 rd=normalize(f+(u.x*r+u.y*up)*tan(uFov*.5));
 vec3 fp=uCam+rd*uFocus/dot(rd,f); float a=R()*2.*PI,s=sqrt(R())*uAperture; vec3 ro=uCam+(r*cos(a)+up*sin(a))*s; rd=normalize(fp-ro); o=trace(ro,rd); }`;
const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }`;
const SHOW = `#version 300 es
precision highp float; uniform sampler2D t; uniform float n,uExp,uSat; uniform int uCut; out vec4 o;
vec3 tm(vec3 x){ float a=max(x.r,max(x.g,x.b)); float b=a<.6?a:.6+.4*(1.-exp(-(a-.6)/.4)); vec3 c=x*(b/max(a,1e-4)); float w=smoothstep(1.,4.,a); return mix(c,vec3(b),w*.55); }
void main(){ vec4 c=texelFetch(t,ivec2(gl_FragCoord.xy),0)/n; if(uCut==2) c.rgb/=max(c.a,1e-3); vec3 x=tm(c.rgb*uExp); float l=dot(x,vec3(.25,.65,.1)); x=max(mix(vec3(l),x,uSat),0.); x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
 float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5; x+=d/255.; float a=uCut>0?min(c.a,1.):1.; o=vec4(x*a,a); }`;

export const hex = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export const glsl3 = (h) => `vec3(${hex(h).map((v) => v.toFixed(4)).join(',')})`;

const inf = 1e9;
/** Squared distance to the nearest zero, along rows and columns in turn. */
function edt(f, W, H) {
  const n = Math.max(W, H), v = new Int32Array(n), z = new Float64Array(n + 1), row = new Float64Array(n);
  const one = (len, at, stride) => {
    for (let q = 0; q < len; q++) row[q] = f[at + q * stride];
    let k = 0; v[0] = 0; z[0] = -inf; z[1] = inf;
    for (let q = 1; q < len; q++) { let s; do { s = (row[q] + q * q - (row[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = inf; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; f[at + q * stride] = (q - v[k]) ** 2 + row[v[k]]; }
  };
  for (let x = 0; x < W; x++) one(H, x, W);
  for (let y = 0; y < H; y++) one(W, y * W, 1);
}
const LIN = new Float32Array(256).map((_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
/** A drawn sheet (canvas) as a texture: its colours, and in alpha the distance to its cut edge in drawing units. */
export function sheetTexture(c, scale) {
  const W = c.width, H = c.height, n = W * H, d = c.getContext('2d').getImageData(0, 0, W, H).data;
  const A = new Float64Array(n), B = new Float64Array(n), out = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] >= 128; A[i] = a ? 0 : inf; B[i] = a ? inf : 0; }
  edt(A, W, H); edt(B, W, H);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) out[i * 4 + k] = LIN[d[i * 4 + k]]; const a = d[i * 4 + 3] / 255; const s = Math.sqrt(A[i]) - Math.sqrt(B[i]); out[i * 4 + 3] = (Math.abs(s) <= 1 ? 0.5 - a : s - Math.sign(s) * 0.5) / scale; }
  // Colour bleeds a few pixels past the cut, so no dark rim shows where the sheet is sampled at its edge.
  const done = new Uint8Array(n); for (let i = 0; i < n; i++) done[i] = d[i * 4 + 3] > 200 ? 1 : 0;
  for (let pass = 0; pass < 4; pass++) { const add = []; for (let y = 1; y < H - 1; y++) for (let x = 1, i = y * W + 1; x < W - 1; x++, i++) { if (done[i] || !(done[i - 1] | done[i + 1] | done[i - W] | done[i + W])) continue; let c = 0, r = 0, g = 0, b = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (done[j]) { c++; r += out[j * 4]; g += out[j * 4 + 1]; b += out[j * 4 + 2]; } add.push(i, r / c, g / c, b / c); } for (let k = 0; k < add.length; k += 4) { const i = add[k]; out[i * 4] = add[k + 1]; out[i * 4 + 1] = add[k + 2]; out[i * 4 + 2] = add[k + 3]; done[i] = 1; } }
  return { w: W, h: H, data: out };
}
/** Loads a picture (or draws text) and works out the distance to its edge, for relief() and pressed letters. */
export async function edgeTexture(src, size = 512) {
  const c = new OffscreenCanvas(size, size);
  const g = c.getContext('2d', { willReadFrequently: true });
  if (src.text) {
    await document.fonts.load(`${src.weight ?? 700} 100px "${src.font}"`, src.text);
    let px = size;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = src.rtl ? 'rtl' : 'ltr';
    const set = () => (g.font = `${src.weight ?? 700} ${px}px "${src.font}"`);
    set();
    let m = g.measureText(src.text);
    const wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    px *= Math.min((size * 0.9) / wide, (size * 0.9) / tall); set(); m = g.measureText(src.text);
    g.fillText(src.text, size / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, size / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  } else {
    const img = new Image(); img.src = src.url; await img.decode();
    const k = Math.min((size * 0.94) / img.naturalWidth, (size * 0.94) / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
    g.imageSmoothingQuality = 'high'; g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  }
  const d = g.getImageData(0, 0, size, size).data;
  const n = size * size, A = new Float64Array(n), B = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] / 255; A[i] = a >= 0.5 ? Math.max(0, 0.5 - (a - 0.5)) ** 2 * 0 : inf; B[i] = a >= 0.5 ? inf : 0; }
  edt(A, size, size); edt(B, size, size);
  // Colour bleeds outward past the edge so the rounded sides keep the picture's colour.
  const col = new Float32Array(n * 3), wgt = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] > 200 ? 1 : 0; wgt[i] = a; for (let k = 0; k < 3; k++) { const v = d[i * 4 + k] / 255; col[i * 3 + k] = a * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); } }
  for (let pass = 0; pass < 10; pass++) for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) { const i = y * size + x; if (wgt[i]) continue; let s = 0, r = 0, gg = 0, b = 0; for (const j of [i - 1, i + 1, i - size, i + size]) if (wgt[j]) { s++; r += col[j * 3]; gg += col[j * 3 + 1]; b += col[j * 3 + 2]; } if (s) { col[i * 3] = r / s; col[i * 3 + 1] = gg / s; col[i * 3 + 2] = b / s; wgt[i] = 1; } }
  const out = new Float32Array(n * 4);
  const s = new Float32Array(n); for (let i = 0; i < n; i++) s[i] = (Math.sqrt(A[i]) - Math.sqrt(B[i])) / size;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x; let v = 0, c2 = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < size && Y < size) { v += s[Y * size + X]; c2++; } } out[i * 4] = col[i * 3]; out[i * 4 + 1] = col[i * 3 + 1]; out[i * 4 + 2] = col[i * 3 + 2]; out[i * 4 + 3] = v / c2; }
  return { size, data: out };
}

const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear'); gl.getExtension('EXT_float_blend');
const build = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(h); const ln = Number(log.match(/0:(\d+)/)?.[1]); throw new Error(log + '\n' + s.split('\n').slice(Math.max(0, ln - 2), ln + 1).join('\n')); } gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };

const progs = new Map(), made = (fs) => progs.get(fs) ?? (progs.set(fs, build(VS, fs)), progs.get(fs));
/** Renders a scene and returns a data URL (type 'canvas': a canvas). mode 1 keeps only the objects, on a clear background. */
export async function render(scene, { width, height, spp = 64, mode = 0, type = 'image/webp', quality = 0.92, region } = {}) {
  canvas.width = width; canvas.height = height;
  const prog = made(HEAD + scene.glsl + TAIL), show = made(SHOW), own = [];
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, width, height); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(prog); const u = (n) => gl.getUniformLocation(prog, n);
  for (const [i, t] of (scene.textures ?? []).entries()) { const e = t.data ? t : await edgeTexture(t, t.size ?? 512); gl.activeTexture(gl.TEXTURE0 + i); own.push(gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, own.at(-1)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, e.w ?? e.size, e.h ?? e.size, 0, gl.RGBA, gl.FLOAT, e.data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.uniform1i(u('uT' + i), i); }
  for (const [k, v] of Object.entries(scene.values ?? {})) Array.isArray(v) ? gl.uniform2fv(u(k), v) : gl.uniform1f(u(k), v);
  const s = scene; gl.uniform2f(u('uRes'), width, height); gl.uniform3fv(u('uCam'), s.cam); gl.uniform3fv(u('uTarget'), s.target); gl.uniform1f(u('uFov'), s.fov); gl.uniform1f(u('uAperture'), s.aperture ?? 0.02);
  gl.uniform1f(u('uFocus'), s.focus ?? Math.hypot(...s.cam.map((v, i) => v - s.target[i]))); gl.uniform2fv(u('uShift'), s.shift ?? [0, 0]);
  gl.uniform3fv(u('uKeyDir'), s.keyDir); gl.uniform3fv(u('uKeyCol'), s.keyCol); gl.uniform1f(u('uKeySize'), s.keySize); gl.uniform3fv(u('uSkyTop'), s.skyTop); gl.uniform3fv(u('uSkyLow'), s.skyLow); gl.uniform1i(u('uMode'), mode);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.enable(gl.SCISSOR_TEST); gl.viewport(0, 0, width, height); gl.bindVertexArray(gl.createVertexArray());
  const tile = 256;
  for (let f = 0; f < spp; f++) { gl.uniform1f(u('uFrame'), f); gl.uniform1f(u('uSeed'), f * 7919); for (let y = 0; y < height; y += tile) for (let x = 0; x < width; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } if (f % 4 === 3) { gl.finish(); await new Promise((r) => setTimeout(r)); } }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(show); gl.uniform1i(gl.getUniformLocation(show, 't'), 15); gl.uniform1f(gl.getUniformLocation(show, 'n'), spp); gl.uniform1f(gl.getUniformLocation(show, 'uExp'), s.exposure ?? 1); gl.uniform1f(gl.getUniformLocation(show, 'uSat'), s.saturation ?? 1.08); gl.uniform1i(gl.getUniformLocation(show, 'uCut'), mode); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  gl.deleteTexture(tex); gl.deleteFramebuffer(fb); own.forEach((t) => gl.deleteTexture(t));
  if (type === 'canvas') { const o = new OffscreenCanvas(width, height); o.getContext('2d', { willReadFrequently: true }).drawImage(canvas, 0, 0); return o; }
  if (!s.bloom) return canvas.toDataURL(type, quality);
  // Light that spills around bright glass, as a lens would show it.
  const c = document.createElement('canvas'); c.width = width; c.height = height; const g = c.getContext('2d'); g.drawImage(canvas, 0, 0); const k = width / 412; g.globalCompositeOperation = 'screen';
  for (const [r, a] of s.bloom) { g.globalAlpha = a; g.filter = `brightness(.8) contrast(1.9) blur(${r * k}px)`; g.drawImage(canvas, 0, 0); }
  return c.toDataURL(type, quality);
}
/** Where a point in the scene lands on the picture, 0 to 1 from the top left. */
export function project(s, p, width, height) { const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), norm = (a) => a.map((v) => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const f = norm(sub(s.target, s.cam)), r = norm(cross(f, [0, 1, 0])), up = cross(r, f), d = sub(p, s.cam), z = dot(d, f) * Math.tan(s.fov / 2), sh = s.shift ?? [0, 0]; return [(((dot(d, r) / z - sh[0]) * height) / width + 1) / 2, (1 - (dot(d, up) / z - sh[1])) / 2]; }

/** GLSL for a small thing held up to the camera at a place on the phone screen: turns p into its own space, 1 unit = 100 px. Returns the expression and the size to give PUT. */
export function facing(s, x, y, depth, W = 412, H = 892) { const sub = (a, b) => a.map((v, i) => v - b[i]), norm = (a) => a.map((v) => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const f = norm(sub(s.target, s.cam)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), t = Math.tan(s.fov / 2) * depth, nx = (((x / W) * 2 - 1) * W) / H, ny = 1 - (2 * y) / H, size = (200 * t) / H, v = (a) => `vec3(${a.map((n) => n.toFixed(5)).join(',')})`; const at = s.cam.map((c, i) => c + f[i] * depth + r[i] * nx * t + u[i] * ny * t); return { size: size.toFixed(5), q: `((p-${v(at)})*mat3(${v(r)},${v(u)},${v(f.map((n) => -n))})/${size.toFixed(5)})` }; }
