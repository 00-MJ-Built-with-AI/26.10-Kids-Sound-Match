// Clay toys for Home's table, and the letters, stars and slabs the screens use.
import { ID } from './clay.js';
/** Puts a model down at a size: the distance has to shrink or grow with it, or rays step through it. */
export const shapes = `
#define PUT(f,s) { vec2 b=vec2(1e3,0.); f; U(r,b.x*(s),b.y); }

float star2(vec2 p,float r,float rf){ const vec2 k1=vec2(.809016994375,-.587785252292),k2=vec2(-k1.x,k1.y); p.x=abs(p.x); p-=2.*max(dot(k1,p),0.)*k1; p-=2.*max(dot(k2,p),0.)*k2; p.x=abs(p.x); p.y-=r; vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0,1); float h=clamp(dot(p,ba)/dot(ba,ba),0.,r); return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
float puff(float d2,float z,float th,float rr){ vec2 w=vec2(d2+rr,abs(z)-th+rr); return min(max(w.x,w.y),0.)+length(max(w,0.))-rr; }
float starC(vec3 p,float r){ return puff(star2(p.xy,r,.5)-r*.12,p.z,r*.3,r*.24); }
float moon2(vec2 p,float R,float r,float d){ float a=length(p)-R,b=length(p-vec2(d,d*.35))-r; return smax(a,-b,.12); }
/** Raised or pressed letters from a text picture; q.xy across the face (1 = the picture's width), q.z out of it. */
float letters(vec3 q,sampler2D t,float w,float th){ vec2 u=q.xy/w+.5; vec2 c=clamp(u,.003,.997); float s=texture(t,vec2(c.x,1.-c.y)).a*w+length(u-c)*w; return puff(s,q.z,th,min(th*.7,.03)); }
`;
export const toys = `
void blocks(inout vec2 r,vec3 p){ float bd=length(p-vec3(0,.45,0))-.95; if(bd>.25){ U(r,bd,${ID.red}); return; }
 vec3 a=p-vec3(-.31,.29,.06); a.xz=rot(.25)*a.xz; U(r,box(a,vec3(.29),.07),${ID.blue}); U(r,letters(a-vec3(0,0,.29),uT0,.42,.035),${ID.cream});
 vec3 b=p-vec3(.32,.29,.02); b.xz=rot(-.22)*b.xz; U(r,box(b,vec3(.29),.07),${ID.butter}); U(r,letters(b-vec3(0,0,.29),uT1,.42,.035),${ID.red});
 vec3 c=p-vec3(.02,.87,.02); c.xz=rot(.1)*c.xz; U(r,box(c,vec3(.29),.07),${ID.red}); U(r,letters(c-vec3(0,0,.29),uT2,.42,.035),${ID.cream}); }
void ball(inout vec2 r,vec3 p){ vec3 q=p-vec3(0,.5,0); float d=length(q)-.5; if(d>.2){ U(r,d,${ID.cream}); return; } q.xy=rot(.5)*q.xy; q.yz=rot(-.5)*q.yz; d+=.012*smoothstep(.03,.0,abs(abs(q.y)-.13)); float st=puff(star2(q.xy,.2,.5),q.z-.47,.05,.03); U(r,d,abs(q.y)<.13?${ID.cream}:(q.y>0.?${ID.coral}:${ID.mint})); }
void rings(inout vec2 r,vec3 p){ float bd=length(p-vec3(0,.55,0))-.85; if(bd>.25){ U(r,bd,${ID.green}); return; }
 U(r,cyl(p-vec3(0,.07,0),.07,.42,.05),${ID.cream}); U(r,tor(p-vec3(0,.26,0),.27,.155),${ID.blue}); U(r,tor(p-vec3(.01,.5,0),.22,.14),${ID.green}); U(r,tor(p-vec3(-.01,.72,0),.165,.125),${ID.butter}); U(r,tor(p-vec3(0,.91,0),.11,.105),${ID.coral}); U(r,sph(p-vec3(0,1.09,0),.135),${ID.red}); }
void drum(inout vec2 r,vec3 p){ float bd=length(p-vec3(0,.45,0))-.95; if(bd>.25){ U(r,bd,${ID.red}); return; }
 U(r,cyl(p-vec3(0,.34,0),.32,.46,.05),${ID.red}); U(r,cyl(p-vec3(0,.66,0),.035,.43,.03),${ID.cream}); U(r,tor(p-vec3(0,.64,0),.455,.055),${ID.butter}); U(r,tor(p-vec3(0,.06,0),.455,.055),${ID.butter});
 float an=atan(p.z,p.x),z=abs(fract(an/6.2831*7.)-.5)*2.; U(r,(length(vec2(length(p.xz)-.462,(p.y-.13-z*.42)*.55))-.022)*.6,${ID.cream});
 U(r,min(cap(p,vec3(-.42,.74,.28),vec3(.3,.8,-.12),.035),sph(p-vec3(.3,.8,-.12),.085)),${ID.orange}); U(r,min(cap(p,vec3(.42,.74,.3),vec3(-.2,.84,-.02),.035),sph(p-vec3(-.2,.84,-.02),.085)),${ID.orange}); }
void night(inout vec2 r,vec3 p){ float bd=length(p-vec3(0,.6,0))-.95; if(bd>.25){ U(r,bd,${ID.butter}); return; }
 float cl=smin(smin(ell(p-vec3(-.3,.17,.05),vec3(.27,.18,.24)),ell(p-vec3(.02,.23,.02),vec3(.3,.25,.27)),.08),ell(p-vec3(.34,.16,.05),vec3(.25,.17,.23)),.08); U(r,cl,${ID.cream});
 vec3 m=p-vec3(-.03,.76,-.05); m.xy=rot(-.35)*m.xy; U(r,puff(moon2(m.xy,.45,.36,.26),m.z,.15,.13),${ID.butter});
 vec3 e=m-vec3(-.23,.04,.155); U(r,max(length(vec2(length(e.xy)-.05,e.z))-.014,e.y),91.); U(r,ell(m-vec3(-.24,-.09,.14),vec3(.045,.035,.03)),${ID.coral});
 vec3 s=p-vec3(.34,.86,.02); s.xy=rot(.2)*s.xy; U(r,starC(s,.17),${ID.orange}); }
void teddy(inout vec2 r,vec3 p){ float bd=length(p-vec3(0,.4,0))-.55; if(bd>.2){ U(r,bd,${ID.brown}); return; } vec3 s=vec3(abs(p.x),p.yz);
 float d=smin(ell(p-vec3(0,.27,0),vec3(.21,.23,.19)),sph(p-vec3(0,.6,.02),.2),.05); d=min(d,min(sph(s-vec3(.15,.76,0),.08),min(cone(s,vec3(.17,.36,.04),vec3(.3,.24,.1),.07,.075),cone(s,vec3(.12,.1,.1),vec3(.17,.09,.26),.085,.09)))); U(r,d,${ID.brown}); U(r,ell(p-vec3(0,.555,.19),vec3(.095,.075,.06)),${ID.sand}); U(r,sph(p-vec3(0,.59,.245),.028),91.); U(r,sph(s-vec3(.075,.645,.195),.024),91.); }
void smallball(inout vec2 r,vec3 p){ vec3 q=p-vec3(0,.26,0); float d=length(q)-.26; q.xy=rot(.6)*q.xy; U(r,d,abs(q.y)<.07?${ID.cream}:${ID.red}); }
void balloon(inout vec2 r,vec3 p){ float bb=length(p-vec3(0,.5,0))-.5; if(bb>.2){ U(r,bb,${ID.blue}); return; } U(r,smin(sph(p-vec3(0,.64,0),.235),sph(p-vec3(0,.42,0),.09),.2),${ID.blue}); U(r,cone(p,vec3(0,.32,0),vec3(0,.355,0),.06,.02),${ID.blue}); U(r,cap(p,vec3(0,.0,0),vec3(0,.33,0),.014),${ID.cream}); }
`;
