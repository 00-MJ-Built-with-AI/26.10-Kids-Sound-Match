import { CLAY, ID, LIGHT, bunny, material, studio } from './clay.js';
import { camel, elephant, rooster } from './clay-animals.js';
import { shapes, toys } from './clay-toys.js';
import { facing, sheetTexture } from './tracer.js';

const canvas = (w, h) => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true });
/** White signs for buttons: a speaker and a key. */
function icon(kind, size = 256) { const g = canvas(size, size); g.scale(size / 100, size / 100); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
  if (kind === 'speaker') { g.lineWidth = 6; g.beginPath(); g.moveTo(18, 40); g.lineTo(32, 40); g.lineTo(52, 23); g.lineTo(52, 77); g.lineTo(32, 60); g.lineTo(18, 60); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 8; for (const r of [15, 29]) { g.beginPath(); g.arc(55, 50, r, -0.85, 0.85); g.stroke(); } }
  if (kind === 'key') { g.beginPath(); g.arc(50, 36, 17, 0, 7); g.fill(); g.beginPath(); g.moveTo(43, 44); g.lineTo(57, 44); g.lineTo(65, 82); g.lineTo(35, 82); g.fill(); }
  return sheetTexture(g.canvas, size); }

const F = 'Fredoka', A = 'Bhaijaan';
/** Words on one square of clay. lines: [text, x, y, size, widest, stretch], in hundredths of the square. */
async function words(lines, size = 1024) {
  const g = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true }); g.scale(size / 100, size / 100); g.textAlign = 'center'; g.fillStyle = '#fff';
  for (const [t, x, y, px, max, tall = 1] of lines) { const ar = /[\u0600-\u06ff]/.test(t), f = (n) => `${ar ? 700 : 600} ${n}px "${ar ? A : F}"`; await document.fonts.load(f(40), t); g.direction = ar ? 'rtl' : 'ltr'; g.font = f(px); const w = g.measureText(t).width; g.font = f(w > max ? (px * max) / w : px); g.save(); g.translate(x, y); g.scale(1, tall); g.fillText(t, 0, 0); g.restore(); }
  return sheetTexture(g.canvas, size);
}
/** Corner buttons: a clay disc held up to the camera, with something pressed on it. */
const badge = `
void disc(inout vec2 r,vec3 q,float id){ U(r,puff(length(q.xy)-.29,q.z,.075,.07),id); }`;
const view = { cam: [0, 13.2, 15.6], target: [0, 0.05, 2.05], fov: 0.475 }, face = facing(view, 45, 46, 16), door = facing(view, 367, 46, 16);
export const homeScene = async (w) => ({
  ...LIGHT, ...view, aperture: 0.05, focus: 19.6,
  textures: [{ text: 'أ', font: A, weight: 800, rtl: true }, { text: 'B', font: F }, { text: '3', font: F }, { text: w.start, font: w.rtl ? A : F, weight: w.rtl ? 800 : 700, rtl: w.rtl, size: 1024 },
    // the table's names: 5 units across, drawn taller because we look down at them
    await words([[w.learn, 22, 40, 5.4, 25, 1.3], [w.songs, 78, 40, 5.4, 27, 1.3], [w.together, 28, 85, 5.4, 25, 1.3], [w.games, 50, 94.5, 5.4, 25, 1.3], [w.bed, 72.5, 85, 5.4, 25, 1.3]], 2048),
    await words([[w.lesson, 50, 90, 13.5, 94, 1.65]]), await words([[w.menu, 50, 90, 13.5, 94, 1.65]]), { url: '/public/assets/looks/puffy/animals/fox.webp' }, icon('key')],
  glsl: studio(5.2, 3.2) + bunny + shapes + toys + badge + `
vec2 map(vec3 p){ vec2 r=vec2(smin(p.y+.5,p.z+5.4,3.2),0.);
 vec3 tp=vec3(p.x,p.y,(p.z-.35)/1.22); float tb=cyl(tp-vec3(0,-.16,0),.17,2.2,.13); if(abs(p.y)<.3){ vec3 l=vec3(p.x,-(p.z-.35),p.y-.01); tb=smax(tb,-letters(l,uT4,5.,.035),.008); U(r,letters(l+vec3(0,0,.03),uT4,5.,.012),${ID.ink}); } U(r,tb,${ID.cream}); U(r,cyl(tp-vec3(0,-.4,0),.2,1.5,.05),${ID.sand});
 PUT(bunny(b,(p-vec3(0,.0,-.95))/1.12,vec2(.12,1.),0.,.07,vec2(.0,.35),0.),1.12)
 PUT(blocks(b,(p-vec3(-1.4,.0,-1.))/.92),.92) PUT(drum(b,(p-vec3(1.4,.0,-1.))/.88),.88) PUT(ball(b,(p-vec3(-1.18,.0,1.4))/.8),.8) PUT(night(b,(p-vec3(1.16,.0,1.4))/.8),.8) PUT(rings(b,(p-vec3(0,.0,1.62))/.86),.86)
 vec3 s=p-vec3(0,-.3,3.88); s.yz=rot(.3)*s.yz; float sb=box(s,vec3(1.86,.27,.62),.26); vec3 l=vec3(s.x,-s.z+.1,s.y-.27); sb=smax(sb,-letters(l,uT3,${w.rtl ? '1.9' : '2.35'},.07),.02); U(r,sb,${ID.coral});
 U(r,letters(l+vec3(0,0,.06),uT3,${w.rtl ? '1.9' : '2.35'},.03),${ID.cream});
 vec3 c=p-vec3(-.93,-.34,5.46); c.yz=rot(.3)*c.yz; { vec3 k=vec3(c.x,-c.z,c.y-.17); U(r,smax(box(c,vec3(.86,.17,.8),.16),-letters(k,uT5,1.6,.03),.008),${ID.butter}); U(r,letters(k+vec3(0,0,.025),uT5,1.6,.01),${ID.ink}); }
 vec3 d=p-vec3(.93,-.34,5.46); d.yz=rot(.3)*d.yz; { vec3 k=vec3(d.x,-d.z,d.y-.17); U(r,smax(box(d,vec3(.86,.17,.8),.16),-letters(k,uT6,1.6,.03),.008),${ID.mint}); U(r,letters(k+vec3(0,0,.025),uT6,1.6,.01),${ID.ink}); }
 PUT(smallball(b,(c-vec3(-.53,.16,-.14))/.86),.86) PUT(teddy(b,(c-vec3(.0,.16,-.16))/.8),.8) PUT(balloon(b,(c-vec3(.53,.16,-.16))/.8),.8)
 vec3 g=d-vec3(0,.19,-.18); float kx=clamp(floor(g.x/.38+1.),-1.,2.)-.5; vec3 gg=g-vec3(kx*.38,0,0); float idp=kx<-1.?${ID.coral}:(kx<0.?${ID.cream}:(kx<1.?${ID.blue}:${ID.pink})); U(r,box(gg,vec3(.155,.1,.24),.09)*.8,idp);
 PUT(disc(b,${face.q},${ID.cream}),${face.size}) PUT(disc(b,${door.q},${ID.coral}),${door.size})
 { vec3 q=${face.q}; if(length(q)<.6) U(r,relief((q-vec3(0,0,.07))/.44,uT7,.16,.14)*.44*.7*${face.size},50.); q=${door.q}; if(length(q)<.6) U(r,letters(q-vec3(0,0,.07),uT8,.42,.03)*${door.size},${ID.cream}); }
 return r; }` + material(CLAY.peri, `m.col=pic(uT7,(${face.q})/.44); m.sss=0.;`),
});
export const scenes = {
  homeEn: async () => homeScene({ start: 'Start', learn: 'Learn', songs: 'Songs', together: 'Together', games: 'Her games', bed: 'Bedtime', lesson: "Today's 3 words", menu: 'Let her pick' }),
  homeAr: async () => homeScene({ start: 'ابدأ', learn: 'نتعلّم', songs: 'أغاني', together: 'نلعب معًا', games: 'ألعابها', bed: 'وقت النوم', lesson: 'كلمات اليوم', menu: 'خلّيها تختار', rtl: true }),
  // Three animals on three wide steps: every one the same size, with room beside it for its name.
  game: async () => { const v = { cam: [0, 10.4, 21], target: [0, 2.72, -1.2], fov: 0.312 }, again = facing(v, 367, 46, 20); return { ...LIGHT, ...v, aperture: 0.03,
    textures: [...(await Promise.all([['Elephant', 'فيل'], ['Rooster', 'ديك'], ['Camel', 'جمل']].map(([en, ar]) => words([[en, 50, 48, 27, 92], [ar, 50, 77, 24, 80]], 768)))), icon('speaker')],
    glsl: shapes + badge + elephant + rooster + camel + `
void tablet(inout vec2 r,vec3 p,sampler2D t){ float bd=length(p-vec3(0,.4,0))-.75; if(bd>.2){ U(r,bd,${ID.cream}); return; } p.yz=rot(.2)*p.yz; vec3 q=p-vec3(0,.4,.0); vec3 l=q-vec3(0,.0,.09); float b=smax(box(q,vec3(.56,.4,.09),.085),-letters(l,t,.98,.035),.008); U(r,b,${ID.cream}); U(r,letters(l+vec3(0,0,.03),t,.98,.012),${ID.ink}); }
float steps(vec3 p){ float d=smin(p.y,p.z+6.,1.5); d=smin(d,box(p-vec3(0,-.2,-6.2),vec3(20,2.1,5.),.22),.12); d=smin(d,box(p-vec3(0,.9,-7.45),vec3(20,2.9,5.),.22),.12); return smin(d,box(p-vec3(0,3.6,-8.7-2.6),vec3(20,9.,5.),.3),1.); }
vec2 map(vec3 p){ vec2 r=vec2(steps(p),0.); elephant(r,p-vec3(-.5,0,-.15),-.5,.55,0.); rooster(r,p-vec3(.5,1.9,-1.98),-.8,0.,0.); camel(r,p-vec3(-.6,3.8,-3.2),.95,0.,0.);
 tablet(r,p-vec3(1.03,0,.1),uT0); tablet(r,p-vec3(-.98,1.9,-1.75),uT1); tablet(r,p-vec3(1.06,3.8,-3.),uT2);
 PUT(disc(b,${again.q},${ID.cream}),${again.size}) { vec3 q=${again.q}; if(length(q)<.6) U(r,letters(q-vec3(0,0,.07),uT3,.4,.03)*${again.size},${ID.coral}); }
 return r; }`
    + material(CLAY.mint) }; },
  celebrate: async () => ({ ...LIGHT, cam: [0, 3.1, 14.5], target: [0, 2.35, 0], fov: 0.44, aperture: 0.045, skyTop: [0.6, 0.6, 0.66],
    textures: [{ text: 'فيل', font: A, weight: 800, rtl: true, size: 1024 }],
    glsl: studio(3.2, 2.8) + bunny + elephant + shapes + `
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
void confetti(inout vec2 r,vec3 p){ if(abs(p.z)>2.3) { U(r,abs(p.z)-2.1,${ID.red}); return; }
 for(int i=0;i<46;i++){ float f=float(i); vec3 c=vec3((h1(f)-.5)*3.1,1.5+pow(h1(f+50.),.7)*4.4,(h1(f+90.)-.5)*2.2-.4); float rad=length((c.xy-vec2(0,2.75))/vec2(1.35,1.25)); if(rad<1.) c.xy=vec2(0,2.75)+(c.xy-vec2(0,2.75))/max(rad,.05)*(1.05+h1(f+31.)*.5); vec3 q=p-c; float bd=length(q)-.24; if(bd>.12){ U(r,bd,${ID.red}); continue; }
  float k=h1(f+7.); float id=k<.2?${ID.red}:(k<.4?${ID.blue}:(k<.6?${ID.green}:(k<.8?${ID.pink}:${ID.cream}))); q.xy=rot(h1(f+3.)*6.)*q.xy; q.xz=rot(h1(f+4.)*1.6-.8)*q.xz; float d; float ty=h1(f+11.); d=ty<.4?starC(q,.16):(ty<.7?sph(q,.095):box(q,vec3(.13,.06,.045),.04)); U(r,d,id); } }
vec2 map(vec3 p){ vec2 r=vec2(studio(p),0.);
 U(r,cyl(p-vec3(.1,.72,-.2),.74,1.42,.16),${ID.peri}); U(r,tor(p-vec3(.1,.16,-.2),1.42,.13),${ID.cream});
 PUT(elephant(b,(p-vec3(.12,1.45,-.2))/1.36,-.42,1.,-.05),1.36)
 PUT(bunny(b,(p-vec3(.98,0,1.35))/.78,vec2(1.,1.),0.,-.12,vec2(.15,.15),1.),.78)
 confetti(r,p);
 vec3 t=p-vec3(-.32,.0,1.75); t.yz=rot(-.12)*t.yz; float w=1.6; U(r,letters(t-vec3(-.2,.53,0),uT0,w,.17),${ID.red});
 return r; }` + material(CLAY.butter) }),
};
