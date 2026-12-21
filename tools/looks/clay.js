// The Clay Studio recipe: one camera height, one light, one clay. Every model in the app comes through here.
import { glsl3 as C } from './tracer.js';

export const INK = '#2A2350';
export const CLAY = { coral: '#FF7A66', mint: '#7AD3B4', butter: '#FFD65C', peri: '#8C9CFF', sand: '#F2C9A1', cream: '#FFF1E0', pink: '#FF9DB0', ink: INK, red: '#F0523D', blue: '#4F6BEB', green: '#3FA97C', orange: '#FF9A3D', brown: '#9A5B3C' };
export const LIGHT = { keyDir: [-0.55, 0.95, 0.62], keyCol: [9.2, 8.6, 7.7], keySize: 0.34, skyTop: [0.5, 0.55, 0.68], skyLow: [0.5, 0.41, 0.36], exposure: 0.92, saturation: 1.12, aperture: 0.035 };

const names = Object.keys(CLAY);
/** Material ids: 1 + the place in CLAY; 0 is the studio floor. */
export const ID = Object.fromEntries(names.map((n, i) => [n, (i + 1).toFixed(1)]));
export const material = (floor, extra = '') => `
void material(float id,vec3 p,inout Mat m){ m.rough=.62; m.spec=.55; m.sss=.16; m.bump=1.;
 if(id<.5){ m.col=${C(floor)}; m.bump=.35; m.sss=0.; m.spec=.25; }
 ${names.map((n, i) => `else if(id<${i + 1}.5) m.col=${C(CLAY[n])};`).join('\n ')}
 ${[['30','#8FA6CF'],['31','#5D6C8C'],['32','#D9622F'],['33','#2F8F86'],['34','#2C6FB8'],['35','#F0523D'],['36','#E0A15E'],['37','#F6D3A4'],['38','#8E5A35'],['39','#FFFFFF']].map(([i, c]) => `else if(id>${i - 0.5}&&id<${+i + 0.5}) m.col=${C(c)};`).join('\n ')}
 else if(id<90.){ ${extra} }
 else if(id<91.5){ m.col=${C('#1B1633')}; m.rough=.12; m.spec=1.4; m.bump=0.; m.sss=0.; }
 m.col*=.93+.14*fbm(p*2.2);
}`;

/** The studio: a floor that curves up into the wall, one colour. */
export const studio = (back = 3.4, curve = 2.6) => `float studio(vec3 p){ return smin(p.y,p.z+${back.toFixed(2)},${curve.toFixed(2)}); }`;

/** Bunny. arm: how far each arm is raised (0 down, 1 up); lean, tilt of the head, ear bend; eyes 0 open, 1 happy. */
export const bunny = `
void bunny(inout vec2 r,vec3 p,vec2 arm,float lean,float tilt,vec2 ear,float happy){
 float bd=length(p-vec3(0,1.1,0))-1.75; if(bd>.4){ U(r,bd,${ID.cream}); return; }
 vec3 q=p; q.xy=rot(lean)*q.xy;
 float body=smin(ell(q-vec3(0,.52,0),vec3(.44,.5,.40)),ell(q-vec3(0,.84,0),vec3(.3,.34,.28)),.18);
 vec3 s=vec3(abs(q.x),q.yz);
 float feet=ell(s-vec3(.25,.11,.24),vec3(.19,.12,.28));
 float tail=sph(q-vec3(0,.38,-.44),.15);
 vec3 L=vec3(-.3,.86,.06),Rr=vec3(.3,.86,.06);
 vec3 le=L+.44*vec3(-sin(arm.x*2.3+.45),-cos(arm.x*2.3+.45),.34),re=Rr+.44*vec3(sin(arm.y*2.3+.45),-cos(arm.y*2.3+.45),.34);
 float arms=min(cone(q,L,le,.105,.125),cone(q,Rr,re,.105,.125));
 U(r,min(smin(body,arms,.05),min(feet,tail)),${ID.cream});
 U(r,ell(q-vec3(0,.52,.24),vec3(.28,.32,.2)),${ID.pink});
 vec3 h=q-vec3(0,1.32,.03); h.xy=rot(tilt)*h.xy;
 vec3 hs=vec3(abs(h.x),h.yz);
 float head=smin(ell(h,vec3(.5,.43,.42)),ell(hs-vec3(.2,-.13,.2),vec3(.26,.2,.24)),.14);
 float e=h.x<0.?ear.x:ear.y; vec3 eb=vec3(.2,.32,-.03),em=eb+vec3(.06+.1*e,.4,-.02),et=em+vec3(.02+.5*e,.36-.42*e,.02+.1*e);
 float ears=smin(cone(hs,eb,em,.1,.155),cone(hs,em,et,.155,.1),.05);
 U(r,smin(head,ears,.07),${ID.cream});
 float inn=smin(cone(hs-vec3(0,0,.085),eb+vec3(.01,.1,0),em,.05,.09),cone(hs-vec3(0,0,.085),em,et-vec3(0,.05,0),.09,.05),.04); U(r,inn,${ID.pink});
 if(happy<.5){ U(r,ell(hs-vec3(.19,.035,.395),vec3(.062,.082,.04)),91.); U(r,sph(hs-vec3(.19+.02*sign(h.x)*-1.,.07,.437),.017),${ID.cream}); }
 else { vec3 w=hs-vec3(.19,.0,.405); float arc=length(vec2(length(w.xy)-.075,w.z))-.021; U(r,max(arc,-w.y-.0),91.); }
 U(r,ell(hs-vec3(.36,-.09,.33),vec3(.085,.06,.045)),${ID.coral});
 U(r,ell(h-vec3(0,-.055,.455),vec3(.058,.042,.045)),${ID.coral});
 vec3 mo=hs-vec3(.05,-.115,.455); float m=length(vec2(length(mo.xy)-.05,mo.z))-.014; U(r,max(m,mo.y),91.);
 if(happy>.5) U(r,ell(h-vec3(0,-.185,.43),vec3(.055,.05,.03)),${ID.red});
}`;
