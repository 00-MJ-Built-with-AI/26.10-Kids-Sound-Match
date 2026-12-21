// Clay animals. Each stands on y = 0, faces +z before turning, and is about 1.7 tall. s = squash (0 none).
import { ID } from './clay.js';
const eye = (at, r, head) => `U(r,ell(${head}-${at},vec3(${r},${(r * 1.25).toFixed(3)},${(r * 0.8).toFixed(3)})),91.); U(r,sph(${head}-${at}-vec3(-.3,.45,.62)*${r},${(r * 0.27).toFixed(4)}),${ID.cream});`;

export const elephant = `
void elephant(inout vec2 r,vec3 p,float turn,float trunk,float sq){
 float bd=length(p-vec3(0,.85,.15))-1.75; if(bd>.35){ U(r,bd,30.); return; }
 p.y/=1.-sq; p.xz*=1.-sq*.4; p.xz=rot(turn)*p.xz; vec3 s=vec3(abs(p.x),p.yz);
 float body=ell(p-vec3(0,.82,-.12),vec3(.56,.54,.68));
 float legs=min(cone(s-vec3(.3,0,.24),vec3(0,.15,0),vec3(0,.55,0),.2,.2),cone(s-vec3(.3,0,-.46),vec3(0,.15,0),vec3(0,.55,0),.2,.22));
 legs=max(legs,-p.y+.0);
 float d=smin(body,legs,.09);
 vec3 h=p-vec3(0,1.18,.58); vec3 hs=vec3(abs(h.x),h.yz);
 float head=smin(ell(h,vec3(.43,.44,.40)),ell(h-vec3(0,.2,-.02),vec3(.33,.3,.3)),.12);
 float t1=cone(h,vec3(0,-.12,.3),vec3(0,-.42,.55),.2,.155);
 float t2=cone(h,vec3(0,-.42,.55),mix(vec3(0,-.8,.62),vec3(0,-.3,.88),trunk),.155,.13);
 vec3 te=mix(vec3(0,-.8,.62),vec3(0,-.3,.88),trunk); float t3=cone(h,te,te+mix(vec3(0,-.06,.24),vec3(0,.34,.1),trunk),.13,.12);
 float tr=smin(smin(t1,t2,.06),t3,.06); tr+=.006*sin(length(h-vec3(0,.1,.1))*52.)*smoothstep(.35,.6,h.z);
 d=min(d,smin(head,tr,.1));
 U(r,d,30.);
 vec3 e=hs-vec3(.36,.1,-.1); e.xz=rot(.42)*e.xz; e.xy=rot(-.12)*e.xy;
 float ear=ell(e-vec3(.24,-.03,0),vec3(.36,.43,.085)); U(r,ear,30.);
 U(r,ell(e-vec3(.24,-.05,.05),vec3(.27,.33,.06)),${ID.pink});
 ${eye('vec3(.215,.05,.335)', 0.055, 'hs')}
 U(r,ell(hs-vec3(.3,-.12,.27),vec3(.085,.06,.05)),${ID.pink});
 U(r,cone(hs,vec3(.17,-.24,.3),vec3(.24,-.42,.52),.06,.035),${ID.cream});
 vec3 tq=s; float nails=1e3; for(int i=0;i<3;i++){ float a=(float(i)-1.)*.6; nails=min(nails,ell(s-vec3(.3+.19*sin(a),.07,.24+.185*cos(a)),vec3(.05,.055,.035))); } U(r,nails,${ID.cream});
 U(r,cone(p,vec3(0,1.02,-.76),vec3(.1,.6,-.95),.045,.035),30.); U(r,sph(p-vec3(.1,.55,-.96),.07),31.);
}`;
export const rooster = `
void rooster(inout vec2 r,vec3 p,float turn,float crow,float sq){
 float bd=length(p-vec3(0,.85,-.1))-1.7; if(bd>.35){ U(r,bd,32.); return; }
 p.y/=1.-sq; p.xz*=1.-sq*.4; p.xz=rot(turn)*p.xz; vec3 s=vec3(abs(p.x),p.yz);
 float body=smin(ell(p-vec3(0,.78,-.02),vec3(.4,.4,.52)),ell(p-vec3(0,.84,.22),vec3(.34,.36,.32)),.12);
 U(r,body,32.);
 float neck=cone(p,vec3(0,.92,.24),vec3(0,1.3,.36),.3,.205); neck+=.012*sin(atan(p.x,p.z-.3)*11.)*smoothstep(1.3,1.,p.y); U(r,neck,${ID.butter});
 vec3 h=p-vec3(0,1.42,.38); vec3 hs=vec3(abs(h.x),h.yz); U(r,sph(h,.235),${ID.butter});
 float comb=1e3; comb=min(comb,ell(h-vec3(0,.26,.1),vec3(.055,.12,.1))); comb=smin(comb,ell(h-vec3(0,.31,-.05),vec3(.06,.15,.1)),.04); comb=smin(comb,ell(h-vec3(0,.24,-.19),vec3(.055,.12,.1)),.04); U(r,comb,${ID.red});
 U(r,ell(hs-vec3(.05,-.2,.2),vec3(.055,.115,.06)),${ID.red});
 U(r,cone(h,vec3(0,-.02,.2),vec3(0,-.01+crow*.05,.42),.085,.02),${ID.orange}); U(r,cone(h,vec3(0,-.07-crow*.02,.18),vec3(0,-.08-crow*.07,.33),.055,.02),${ID.orange});
 ${eye('vec3(.17,.055,.13)', 0.045, 'hs')}
 vec3 w=s-vec3(.38,.8,-.06); w.yz=rot(-.25)*w.yz; U(r,ell(w,vec3(.09,.24,.36)),33.); U(r,ell(w-vec3(.045,-.05,-.12),vec3(.07,.15,.25)),${ID.red});
 for(int i=0;i<5;i++){ float f=float(i),a=1.95-f*.36; float len=.62+.1*sin(f*1.3+.6); vec3 b0=vec3((f-2.)*.035,.92,-.4); vec3 b1=b0+vec3((f-2.)*.05,sin(a),-cos(a)*-1.*-1.)*vec3(1.,len*.75,len*.55)-vec3(0,0,.12); vec3 b2=b1+vec3((f-2.)*.03,-.02-.1*f,-.32);
  float t=smin(cone(p,b0,b1,.1,.105),cone(p,b1,b2,.105,.06),.06); U(r,t,i==0||i==3?34.:(i==1||i==4?33.:35.)); }
 float legs=cap(s,vec3(.16,.08,.02),vec3(.16,.46,.0),.048); for(int i=0;i<3;i++){ float a=(float(i)-1.)*.6; legs=min(legs,cone(s,vec3(.16,.055,.03),vec3(.16+.22*sin(a),.045,.03+.24*cos(a)),.052,.04)); } legs=min(legs,cone(s,vec3(.16,.055,.03),vec3(.16,.045,-.13),.05,.035)); U(r,legs,${ID.orange});
}`;
export const camel = `
void camel(inout vec2 r,vec3 p,float turn,float up,float sq){
 float bd=length(p-vec3(0,.95,.1))-1.8; if(bd>.35){ U(r,bd,36.); return; }
 p.y/=1.-sq; p.xz*=1.-sq*.4; p.xz=rot(turn)*p.xz; vec3 s=vec3(abs(p.x),p.yz);
 float body=ell(p-vec3(0,.92,-.12),vec3(.38,.36,.62)); body=smin(body,ell(p-vec3(0,1.26,-.16),vec3(.24,.32,.3)),.2);
 float legs=min(cone(s,vec3(.21,.1,.28),vec3(.2,.72,.26),.105,.13),cone(s,vec3(.21,.1,-.52),vec3(.2,.72,-.46),.105,.14));
 float d=smin(body,legs,.1);
 float nk=smin(cone(p,vec3(0,.9,.42),vec3(0,.98,.72),.2,.15),cone(p,vec3(0,.98,.72),vec3(0,1.5+up*.05,.76),.15,.13),.12); d=smin(d,nk,.1);
 vec3 h=p-vec3(0,1.62+up*.05,.82); vec3 hs=vec3(abs(h.x),h.yz);
 float head=smin(ell(h,vec3(.215,.2,.25)),ell(h-vec3(0,-.06,.27),vec3(.165,.135,.19)),.1); d=smin(d,head,.06); U(r,d,36.);
 U(r,ell(h-vec3(0,-.075,.385),vec3(.135,.1,.09)),37.);
 U(r,ell(hs-vec3(.055,-.02,.455),vec3(.02,.014,.02)),91.);
 float ea=cone(hs,vec3(.15,.14,-.1),vec3(.25,.27,-.14),.06,.05); U(r,ea,36.);
 ${eye('vec3(.175,.05,.14)', 0.05, 'hs')}
 vec3 l=hs-vec3(.178,.05,.142); U(r,max(ell(l,vec3(.058,.074,.05)),-l.y+.022),38.);
 U(r,ell(p-vec3(0,1.5,-.17),vec3(.17,.14,.2)),38.); U(r,ell(h-vec3(0,.2,-.04),vec3(.11,.07,.12)),38.);
 U(r,ell(hs-vec3(.17,-.07,.2),vec3(.05,.045,.05)),${ID.pink});
 U(r,min(ell(s-vec3(.21,.075,.32),vec3(.13,.085,.16)),ell(s-vec3(.21,.075,-.5),vec3(.13,.085,.16))),38.);
 U(r,cone(p,vec3(0,1.,-.72),vec3(.05,.62,-.88),.04,.03),36.); U(r,sph(p-vec3(.05,.56,-.89),.065),38.);
}`;
