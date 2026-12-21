import { bunny } from './clay.js';
import { shapes } from './clay-toys.js';
import { facing } from './tracer.js';
import { C, DUSK, GLASS as G, canvas, drawn, eightfold, icon, khatam, lantern, lanternMat, lib, photoSheet, photoTexture, rosette, textTexture, tracePts } from './lantern.js';

/** The courtyard's glazed tile wall: a plain field, and one band of eight-fold stars. */
const band = () => { const g = canvas(1024, 256); eightfold(g, 0, 0, 1024, 256, 128, { ground: '#0F5F6B', star: '#F1C36A', small: '#C72C48', eye: '#134C78', line: '#FFF3CF' }, 4); return drawn(g, 256); };
const floorTile = () => { const g = canvas(1024, 1024); eightfold(g, 0, 0, 1024, 1024, 256, { ground: '#155C6C', star: '#2F7F8B', small: '#9A7436', eye: '#1B6878', line: '#0F3E55' }, 7); return drawn(g, 1024); };
const leaves = (side = 1) => { const g = canvas(824, 1784); g.scale(2, 2); let s = 3; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let v = 0; v < 7; v++) { let x = side > 0 ? 418 - R() * 70 : R() * 70, y = -12 + R() * 20, a = Math.PI / 2 + side * (R() * 0.5 - 0.1); const len = 5 + R() * 7; for (let i = 0; i < len; i++) { const nx = x + Math.cos(a) * 15, ny = y + Math.sin(a) * 15; g.strokeStyle = '#1E5B40'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); for (const e of [-1, 1]) { g.save(); g.translate(nx, ny); g.rotate(a + e * (0.8 + R() * 0.4)); g.fillStyle = ['#2E8B57', '#23754A', '#3BA069'][Math.floor(R() * 3)]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, -8, 22, 0); g.quadraticCurveTo(10, 8, 0, 0); g.fill(); g.restore(); } if (R() < 0.2) { g.fillStyle = '#FFF6E4'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(nx + Math.cos(k * 1.257) * 5, ny + Math.sin(k * 1.257) * 5, 4.6, 3, k * 1.257, 0, 7); g.fill(); } } x = nx; y = ny; a += (R() - 0.5) * 0.45 + side * 0.03; } }
  return drawn(g, 200); };
const plate = (ar, en) => textTexture([{ t: ar, size: 37, y: 33, x: 154, max: 104 }, { t: en, size: 22, y: 33, x: 55, weight: 600, max: 92 }], 212, 50, 5);

const base = (floorY, wallZ) => `
#define SURF fineBump
float wall2(vec3 p){ vec2 q=p.xy; float d=p.z-(${wallZ}); return d; }`;
export async function game() {
  const names = [['جمل', 'Camel', 'camel'], ['ديك', 'Rooster', 'rooster'], ['فيل', 'Elephant', 'elephant']];
  const at = [[-0.3, 2.82, 0], [0.3, -0.1, 0.05], [-0.3, -3.02, 0.1]];
  const W = 1.18, H = 0.62, PIC = 1.96, view = { cam: [0, 0.4, 26], target: [0, -0.05, 0], fov: 2 * Math.atan(4.46 / 26) }, again = facing(view, 368, 46, 24);
  return { ...DUSK, cam: [0, 0.4, 26], target: [0, -0.05, 0], fov: 2 * Math.atan(4.46 / 26), focus: 25.9,
    textures: [...(await Promise.all(names.map((n) => photoTexture(n[2])))), ...(await Promise.all(names.map((n) => plate(n[0], n[1])))), band(), leaves(1), icon('speaker')],
    glsl: `#define POINT .12
#define LIGHTS 3
vec4 lightPos(int i){ return i==0?vec4(${at[0][0]},${at[0][1]},.95,.12):(i==1?vec4(${at[1][0]},${at[1][1]},1.,.12):vec4(${at[2][0]},${at[2][1]},1.05,.12)); }
vec3 lightCol(int i){ return ${C('#FFC266')}*1.5; }
` + lib + shapes + lantern + roundel + base(0, -1.35) + `
vec2 map(vec3 p){ vec2 r=vec2(1e3,0.);
 float big=min(parch(p.xy-vec2(-.15,1.1),1.62,.7),parch(p.xy-vec2(-.15,1.1),1.62,.7)); float w=p.z+1.35; w=smax(w,-max(big,-(p.z+3.)),.12); U(r,w,20.);
 U(r,ext(abs(big-.12)-.05,p.z+1.33,.06,.03),2.); U(r,p.z+3.1,22.);
 ${at.map((a, i) => `lanternBody(r,p-vec3(${a[0].toFixed(3)},${a[1].toFixed(3)},${a[2].toFixed(3)}),${W.toFixed(2)},${H.toFixed(2)},1.); { vec3 q=p-vec3(${a[0].toFixed(3)},${(a[1] - 0.0).toFixed(3)},${a[2].toFixed(3)}); vec3 f=q-vec3(0,${(PIC / 2 - H - 0.01).toFixed(3)},.3); U(r,thin(f,uT${i},vec2(${PIC}),.012),${30 + i}.); vec3 n=q-vec3(0,-${(H + 0.27).toFixed(3)},.315); U(r,thin(n,uT${i + 3},vec2(2.12,.5)*.98,.012),8.); }`).join('\n ')}
 { vec3 l=p-vec3(0,0,.75); l.z-=.05*sin(p.x*5.+p.y*3.); U(r,thin(l,uT7,vec2(4.12,8.92),.008)*.8,21.); }
 PUT(roundel(b,${again.q},5.),${again.size}) { vec3 q=${again.q}; U(r,thin(q-vec3(0,0,.05),uT8,vec2(.4),.012)*${again.size},9.); }
 return r; }
void material(float id,vec3 p,inout Mat m){ m.bump=.6; m.sss=0.; ${lanternMat}
 else if(id<8.5){ m.col=vec3(1); m.emit=${C('#FFE0A0')}*1.5; m.bump=0.; }
 else if(id<9.5){ m.col=${C('#0F3550')}; m.bump=0.; }
 else if(id<20.5){ m.col=${C('#1C6E7D')}; m.rough=.5; m.spec=.5; float y=mod(p.y+4.46+.35,8.); if(abs(p.y+4.2)<.36){ m.col=texture(uT6,vec2(p.x*.25*.95+.5,(p.y+4.2)+.5)).rgb; m.rough=.15; m.spec=1.2; } }
 else if(id<21.5){ m.col=texture(uT7,vec2(p.x/4.12+.5,.5-p.y/8.92)).rgb; m.rough=.6; m.spec=.4; }
 else if(id<22.5){ float h=clamp((p.y+2.)/6.,0.,1.); m.col=vec3(0); m.emit=mix(${C('#3C77A8')},${C('#132A66')},h)*.75; vec2 g=floor(p.xy*4.),f=fract(p.xy*4.)-.5; float s=hash(vec3(g,1.)); if(s>.8){ m.emit+=vec3(1.,.95,.8)*1.8*smoothstep(.09,.0,length(f-(vec2(hash(vec3(g,2.)),hash(vec3(g,3.)))-.5)*.6)); } }
 else { m.col=id<30.5?col2(uT0,p.xy-vec2(${at[0][0]},${at[0][1] + PIC / 2 - H - 0.01}),vec2(${PIC})):(id<31.5?col2(uT1,p.xy-vec2(${at[1][0]},${at[1][1] + PIC / 2 - H - 0.01}),vec2(${PIC})):col2(uT2,p.xy-vec2(${at[2][0]},${at[2][1] + PIC / 2 - H - 0.01}),vec2(${PIC}))); m.emit=m.col*.78; m.col*=.25; m.rough=.9; m.spec=.1; m.bump=0.; }
}` };
}

const porcelain = `
 else if(id>100.){ float k=id-100.; m.rough=.16; m.spec=1.1; m.bump=.12; m.col=k<6.5?${C('#FFF6E2')}:(k<7.5?${C('#E9A24A')}:(k>90.?${C('#14204A')}:${C('#D8475E')})); m.emit=m.col*.05; }`;
const smallLantern = `
void hand(inout vec2 r,vec3 p){ float bd=box(p,vec3(.24,.4,.24),.05); if(bd>.2){ U(r,bd,2.); return; } vec3 q=p; float a=parch(q.xy,.13,.05); a=max(a,-q.y-.13); U(r,ext(abs(a)-.018,abs(q.z)-.0,.13,.012),2.); U(r,ext(a,q.z,.09,.02),4.); U(r,box(q-vec3(0,-.17,0),vec3(.18,.03,.17),.02),2.); U(r,sph(q-vec3(0,.24,0),.05),2.); vec3 t=q-vec3(0,.32,0); U(r,length(vec2(length(t.xy)-.05,t.z))-.013,1.); }`;

const roundel = `
void roundel(inout vec2 r,vec3 q,float pane){ float d=length(q.xy)-.27; if(max(d,abs(q.z)-.1)>.15){ U(r,max(d,abs(q.z)-.1),2.); return; } U(r,ext(abs(d)-.022,q.z,.06,.018),2.); U(r,ext(d,q.z+.01,.02,.006),pane); }`;

export async function home(w) {
  const labels = canvas(1236, 1560); labels.scale(3, 3); labels.textAlign = 'center'; labels.direction = 'rtl'; labels.fillStyle = '#fff'; await document.fonts.load('700 30px "Reem Kufi"', w.learn);
  const put = (t, x, y, s, max) => { labels.font = `700 ${s}px "Reem Kufi"`; const m = labels.measureText(t).width; if (m > max) labels.font = `700 ${(s * max) / m}px "Reem Kufi"`; labels.fillText(t, 206 + x * 100, 520 - y * 100); };
  put(w.games, 0, 0.42, 31, 140); put(w.learn, 1.42, 2.09, 28, 112); put(w.together, -1.42, 2.09, 28, 112); put(w.songs, 1.42, 0.42, 28, 112); put(w.bed, -1.42, 0.42, 28, 112);
  const T = 0.436, cam = [0, 1.2 + 26 * Math.sin(T), 2 + 26 * Math.cos(T)];
  const arches = [[0, 2.42, 0.7, 1.95, 1, 1.3], [1.42, 2.72, 0.5, 0.62, 0, 0.92], [-1.42, 2.72, 0.5, 0.62, 2, 0.92], [1.42, 1.05, 0.5, 0.62, 3, 0.92], [-1.42, 1.05, 0.5, 0.62, 4, 0.92]];
  const v = (x) => x.toFixed(3), view = { cam, target: [0, 1.2, 2], fov: 2 * Math.atan(4.46 / 26) }, face = facing(view, 366, 46, 20), door = facing(view, 46, 46, 20);
  return { ...DUSK, cam, target: [0, 1.2, 2], fov: 2 * Math.atan(4.46 / 26), focus: 24, aperture: 0.012, exposure: 1.1,
    textures: [await photoSheet([['first-words', 'book'], ['first-words', 'teddy'], ['toys', 'rubber_duck'], ['instruments', 'xylophone'], ['first-words', 'bed'], ['first-words', 'cup'], ['animals', 'fox'], ['animals', 'cat']], 4, 2), drawn(labels, 300), band(), floorTile(),
      await textTexture([{ t: w.start, size: 78, y: 100, max: 124 }], 150, 150, 4), await textTexture([{ t: w.lesson, size: 27, y: 31, x: 88, max: 168 }], 176, 50, 4), await textTexture([{ t: w.menu, size: 25, y: 31, x: 62, max: 118 }], 124, 50, 4), icon('key')],
    glsl: `#define LIGHTS 6
vec4 lightPos(int i){ if(i==0) return vec4(0.,1.7,1.1,.14); if(i<5) return vec4(i<3?1.42*(i==1?1.:-1.):1.42*(i==3?1.:-1.),i<3?2.75:1.05,.9,.1); return vec4(0.,.75,4.95,.16); }
vec3 lightCol(int i){ return ${C('#FFBE62')}*(i==0?1.25:(i==5?1.7:.7)); }
#define SURF fineBump
` + lib + shapes + bunny + smallLantern + roundel + `
vec2 map(vec3 p){ vec2 r=vec2(1e3,0.);
 PUT(roundel(b,${face.q},5.),${face.size}) PUT(roundel(b,${door.q},6.),${door.size}) { vec3 q=${face.q}; float d=cell(q-vec3(0,.02,.05),uT0,vec2(2,1),vec2(4,2),.5,.01); U(r,d*${face.size},36.); q=${door.q}; U(r,thin(q-vec3(0,0,.05),uT7,vec2(.4),.012)*${door.size},8.); }
 float a=1e3; ${arches.map(([x, y, W, H]) => `a=min(a,max(parch(p.xy-vec2(${v(x)},${v(y)}),${v(W)},${v(W * 0.32)}),-(p.y-${v(y - H)})));`).join(' ')}
 float mer=max(abs(mod(p.x+.206,.412)-.206)-.12,p.y-4.32); float top=min(p.y-4.12,mer);
 float w=smax(max(p.z,top),-max(a,-(p.z+.75)),.05); U(r,max(w,-p.z-1.),20.);
 U(r,ext(abs(a-.075)-.028,p.z-.02,.05,.02),2.); U(r,ext(a,p.z+.62,.02,.005),5.);
 ${arches.map(([x, y, W, H, c, s]) => `U(r,cell(p-vec3(${v(x)},${v(y - H + s * 0.45 + 0.02)},-.12),uT0,vec2(${c % 4}.,${Math.floor(c / 4)}.),vec2(4.,2.),${v(s)},.012),${30 + c}.); U(r,box(p-vec3(${v(x)},${v(y - H - 0.2)},.07),vec3(${v(W + 0.17)},.185,.1),.04),3.);`).join('\n ')}
 U(r,thin(p-vec3(0,2.3,.185),uT1,vec2(4.12,5.2),.012),8.);
 U(r,-(-p.z-3.),22.); 
 float pool=box(vec3(p.x,0.,p.z-4.),vec3(1.72,1.,1.4),.0); vec2 kp=vec2(p.x,p.z-4.); float pl=max(abs(kp.x)-1.62,abs(kp.y)-1.3); float fl=p.y; fl=max(fl,-max(pl,-p.y-.3)); U(r,fl,23.); U(r,ext(abs(pl-.06)-.07,p.y-.03,.06,.025),24.); if(pl<.1) U(r,p.y+.1,25.);
 { vec3 s=(p-vec3(0,.84,4.15)); float k=khat(s.xy,.88); if(max(k,abs(s.z)-.3)>.3) U(r,max(k,abs(s.z)-.25),2.); else { U(r,ext(abs(k+.045)-.05,s.z,.17,.03),2.); U(r,ext(abs(k+.16)-.014,s.z-.1,.03,.008),2.); U(r,ext(k+.05,s.z,.07,.01),43.); U(r,thin(s-vec3(0,0,.12),uT4,vec2(1.3),.03),41.); } U(r,cyl(p-vec3(0,-.06,4.),.09,.34,.04),2.); }
 { vec2 b=vec2(1e3,0.); bunny(b,(p-vec3(-1.22,0.,5.2))/.66,vec2(.05,.42),0.,-.06,vec2(.3,0.),0.); U(r,b.x*.66,b.y+100.); hand(r,(p-vec3(-.78,.52,5.45))/1.0); }
 { vec3 c=p-vec3(.665,.42,7.4); c.yz=rot(${T})*c.yz; U(r,box(c,vec3(.84,.44,.07),.06),3.); U(r,ext(abs(box(c,vec3(.80,.40,.5),.04))-.012,c.z-.07,.02,.006),2.); for(int i=0;i<3;i++){ vec3 q=c-vec3(.5-float(i)*.5,.13,.1); vec2 at=i==0?vec2(2,0):(i==1?vec2(1,0):vec2(1,1)); U(r,ext(length(q.xy)-.235,q.z+.02,.02,.008),5.); U(r,cell(q-vec3(0,.0,.05),uT0,at,vec2(4,2),.36,.01),i==0?32.:(i==1?31.:35.)); } U(r,thin(c-vec3(0,-.27,.085),uT5,vec2(1.76,.5)*.86,.012),8.); }
 { vec3 c=p-vec3(-.945,.42,7.4); c.yz=rot(${T})*c.yz; U(r,box(c,vec3(.6,.44,.07),.06),3.); U(r,ext(abs(box(c,vec3(.56,.40,.5),.04))-.012,c.z-.07,.02,.006),2.); float kx=clamp(floor(c.x/.25+1.),-1.,2.)-.5; vec3 q=c-vec3(kx*.25,.13,.09); float kk=khat(q.xy,.135); U(r,ext(kk,q.z,.03,.012),kx<-1.?6.:(kx<0.?40.:(kx<1.?7.:42.))); U(r,thin(c-vec3(0,-.27,.085),uT6,vec2(1.24,.5)*.84,.012),8.); }
 return r; }
void material(float id,vec3 p,inout Mat m){ m.bump=.6; m.sss=0.; ${lanternMat}
 else if(id<8.5){ m.col=vec3(1); m.emit=${C('#FFE3A8')}*1.05; m.bump=0.; }
 else if(id<20.5){ m.col=${C('#1A6675')}; m.rough=.5; m.spec=.5; if(p.y>3.7&&p.y<4.06){ m.col=texture(uT2,vec2(p.x*.25+.5,(p.y-3.88)/.72+.5)).rgb; m.rough=.15; m.spec=1.; } if(p.y>4.06) m.col=${C('#2C8292')}; }
 else if(id<22.5){ float h=clamp((p.y-3.)/4.,0.,1.); m.col=vec3(0); m.emit=mix(${C('#4C86B4')},${C('#16307A')},h)*.8; vec2 g=floor(p.xy*4.5),f=fract(p.xy*4.5)-.5; if(hash(vec3(g,1.))>.72) m.emit+=vec3(1.,.95,.8)*1.8*smoothstep(.09,.0,length(f-(vec2(hash(vec3(g,2.)),hash(vec3(g,3.)))-.5)*.6)); }
 else if(id<23.5){ m.col=texture(uT3,fract(p.xz*.25+.5)).rgb; m.rough=.18; m.spec=1.1; m.bump=.15; }
 else if(id<24.5){ m.col=${C('#E8D9B8')}; m.rough=.4; m.bump=.4; }
 else if(id<25.5){ m.col=${C('#0C4A60')}; m.rough=.03; m.spec=9.; m.bump=.35; }
 else if(id>35.5&&id<36.5){ vec3 q=${face.q}; m.col=cellCol(q-vec3(0,.02,0.),uT0,vec2(2,1),vec2(4,2),.5); m.emit=m.col*.78; m.col*=.25; m.rough=.9; m.spec=.1; m.bump=0.; }
 else if(id<39.5){ float k=id-30.; vec3 q=p; float s=1.; ${arches.map(([x, y, W, H, c, s]) => `if(p.z<1.&&abs(k-${c}.)<.5) m.col=cellCol(p-vec3(${v(x)},${v(y - H + s * 0.45 + 0.02)},0.),uT0,vec2(${c % 4}.,${Math.floor(c / 4)}.),vec2(4,2),${v(s)});`).join(' ')} if(p.z>1.){ vec3 c=p-vec3(.665,.42,7.4); c.yz=rot(${T})*c.yz; int i=k<1.5?1:(k<2.5?0:2); vec2 at=i==0?vec2(2,0):(i==1?vec2(1,0):vec2(1,1)); m.col=cellCol(c-vec3(.5-float(i)*.5,.13,0.),uT0,at,vec2(4,2),.36); } m.emit=m.col*.78; m.col*=.25; m.rough=.9; m.spec=.1; m.bump=0.; }
 else if(id<40.5){ m.col=${C('#FFB52E')}; m.emit=${C('#FFAE26')}*1.55; m.rough=.12; m.bump=.4; }
 else if(id<41.5){ m.col=${C('#10204A')}; m.rough=.5; m.bump=0.; }
 else if(id<42.5){ m.col=${C('#4FA8E8')}; m.emit=${C('#3E97DB')}*1.4; m.rough=.1; m.bump=.4; }
 else if(id<43.5){ float g=1.-.35*smoothstep(.2,1.,length(p.xy-vec2(0,.84))); m.col=${C('#FFB52E')}*.5; m.emit=${C('#FFB93A')}*1.15*g; m.rough=.12; m.bump=.3; }
 ${porcelain}
}` };
}

export async function celebrate() {
  const halo = canvas(1400, 1400); halo.translate(700, 700); rosette(halo, 0, 0, 690, 12, { line: '#8A5A18', outer: '#F6A21E', mid: '#C72C48', inner: '#F6A21E' }, 12);
  const W = 1.5, H = 1.15, y0 = 0.62;
  return { ...DUSK, cam: [0, 0.9, 26], target: [0, 0, 0], fov: 2 * Math.atan(4.46 / 26), focus: 25.6,
    textures: [await photoTexture('elephant', 'animals', 900), await textTexture([{ t: 'فيل', size: 46, y: 47, x: 238, max: 130 }, { t: 'Elephant', size: 35, y: 48, x: 90, weight: 600, max: 150 }], 320, 78, 4), drawn(halo, 1400), floorTile(), leaves(1), leaves(-1), band()],
    glsl: `#define LIGHTS 3
vec4 lightPos(int i){ return i==0?vec4(0.,${y0},1.1,.2):(i==1?vec4(-1.4,-2.6,1.6,.12):vec4(1.3,2.9,.6,.12)); }
vec3 lightCol(int i){ return ${C('#FFBE62')}*(i==0?5.5:1.4); }
#define SURF fineBump
` + lib + shapes + bunny + lantern + smallLantern + `
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
vec2 map(vec3 p){ vec2 r=vec2(1e3,0.); float fy=-3.55;
 U(r,p.z+3.6,22.); U(r,p.y-fy,23.);
 U(r,thin(p-vec3(0,.95,-1.5),uT2,vec2(4.25),.02),9.);
 { float mer=max(abs(mod(p.x+.206,.412)-.206)-.12,p.y+1.42); float top=min(p.y+1.62,mer); float ar=parch(vec2(mod(p.x+.72,1.44)-.72,p.y+2.75),.42,.13); float wl=smax(max(p.z+2.4,top),-max(ar,-(p.z+2.75)),.04); U(r,max(wl,-p.z-3.2),20.); U(r,ext(abs(ar-.06)-.025,p.z+2.38,.05,.02),2.); U(r,ext(ar,p.z+2.72,.02,.005),44.); }
 lanternBody(r,p-vec3(0,${y0},0),${W.toFixed(2)},${H.toFixed(2)},0.);
 U(r,thin(p-vec3(-.03,${(y0 + 0.2).toFixed(2)},.14),uT0,vec2(2.72),.014),30.);
 U(r,thin(p-vec3(0,${(y0 - H - 0.27).toFixed(2)},.32),uT1,vec2(3.2,.78)*.93,.014),8.);
 for(int i=0;i<15;i++){ float f=float(i); vec3 c=vec3((h1(f+2.)-.5)*3.9,-1.6+h1(f+20.)*5.9,.7+h1(f+40.)*.8); vec2 e=(c.xy-vec2(0,.5))/vec2(1.95,2.1); float l=length(e); if(l<1.) c.xy=vec2(0,.5)+(c.xy-vec2(0,.5))/max(l,.1)*1.03; c.x=clamp(c.x,-1.92,1.92); vec3 q=p-c; float bd=length(q)-.26; if(bd>.15){ U(r,bd,2.); continue; } q.xy=rot(h1(f+5.)*.7)*q.xy; q.xz=rot((h1(f+6.)-.5)*.6)*q.xz; float k=khat(q.xy,.15+.06*h1(f+9.)); float t=h1(f+11.); U(r,ext(k+.015,q.z,.045,.012),t<.3?6.:(t<.55?7.:(t<.8?40.:42.))); U(r,ext(abs(k)-.014,q.z,.055,.01),2.); }
 { vec2 b=vec2(1e3,0.); bunny(b,(p-vec3(1.12,fy,1.9))/.86,vec2(1.,1.),0.,.1,vec2(.2,.1),1.); U(r,b.x*.86,b.y+100.); }
 { vec3 l=p-vec3(0,0,.9); l.z-=.05*sin(p.x*5.+p.y*3.); U(r,thin(l,uT4,vec2(4.12,8.92),.008)*.8,21.); vec3 l2=p-vec3(0,0,.8); l2.z-=.05*sin(p.x*4.+p.y*3.); U(r,thin(l2,uT5,vec2(4.12,8.92),.008)*.8,26.); }
 { vec3 q=p-vec3(-1.25,fy,1.7); hand(r,(q-vec3(0,.52,0))/2.5); }
 return r; }
void material(float id,vec3 p,inout Mat m){ m.bump=.6; m.sss=0.; ${lanternMat}
 else if(id<8.5){ m.col=vec3(1); m.emit=${C('#FFE3A8')}*1.7; m.bump=0.; }
 else if(id<9.5){ m.col=col2(uT2,p.xy-vec2(0,.95),vec2(4.25)); m.emit=m.col*.95; m.rough=.15; m.bump=.3; }
 else if(id<20.5){ m.col=${C('#1A6675')}; m.rough=.5; m.spec=.5; if(p.y>-2.04&&p.y<-1.68){ m.col=texture(uT6,vec2(p.x*.25+.5,(p.y+1.86)/.72+.5)).rgb; m.rough=.15; m.spec=1.; } if(p.y>-1.68) m.col=${C('#2C8292')}; }
 else if(id<21.5){ m.col=texture(uT4,vec2(p.x/4.12+.5,.5-p.y/8.92)).rgb; m.rough=.6; m.spec=.4; }
 else if(id<22.5){ float h=clamp((p.y+3.)/8.,0.,1.); float gl=exp(-dot(p.xy-vec2(0,.9),p.xy-vec2(0,.9))*.13); m.col=vec3(0); m.emit=mix(${C('#3C7FA8')},${C('#142C6C')},h)*.75+${C('#E0A050')}*gl*.2; vec2 g=floor(p.xy*4.),f=fract(p.xy*4.)-.5; if(hash(vec3(g,1.))>.75) m.emit+=vec3(1.,.95,.8)*1.8*smoothstep(.09,.0,length(f-(vec2(hash(vec3(g,2.)),hash(vec3(g,3.)))-.5)*.6)); }
 else if(id<23.5){ m.col=texture(uT3,fract(p.xz*.25+.5)).rgb; m.rough=.12; m.spec=2.2; m.bump=.15; }
 else if(id<26.5){ m.col=texture(uT5,vec2(p.x/4.12+.5,.5-p.y/8.92)).rgb; m.rough=.6; m.spec=.4; }
 else if(id<30.5){ m.col=col2(uT0,p.xy-vec2(-.03,${(y0 + 0.2).toFixed(2)}),vec2(2.72)); m.emit=m.col*.78; m.col*=.25; m.rough=.9; m.spec=.1; m.bump=0.; }
 else if(id<40.5){ m.col=${C('#FFB52E')}; m.emit=${C('#FFAE26')}*1.6; m.rough=.12; m.bump=.4; }
 else if(id<42.5){ m.col=${C('#4FA8E8')}; m.emit=${C('#3E97DB')}*1.4; m.rough=.1; m.bump=.4; }
 else if(id<44.5){ m.col=vec3(.8); m.emit=${C('#FFC868')}*.75; m.bump=0.; }
 ${porcelain}
}` };
}
export const scenes = { game, celebrate, homeAr: () => home({ games: 'ألعابها', learn: 'نتعلّم', together: 'نلعب معًا', songs: 'أغاني وقصص', bed: 'وقت النوم', start: 'ابدأ', lesson: 'كلمات اليوم', menu: 'خلّيها تختار' }) };
