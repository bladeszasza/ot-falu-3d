// A kép hangolása: tónusgörbe és színek, légtávlat, völgyi pára, felhőárnyék. Minden anyag ugyanezt használja.
import * as THREE from 'three';
const v4=(a=0,b=0,c=0,d=0)=>new THREE.Vector4(a,b,c,d);
export const LU={
  uTone:{value:v4(1,1,0,1)},   // kontraszt, telítettség, meleg (+) vagy hideg (-) hangulat, 1 = be van állítva
  uMs:{value:v4(0,14,0,0)},  // sűrűség, magasság m, -, -
  uCs:{value:v4(0,0,0,.6)},    // felhőárnyék: eltolás x, z, erősség, küszöb
  uPa:{value:null},uPb:{value:null},uPm:{value:1},uRot:{value:0} // két felhőkép, a kettő közti átmenet, lassú sodródás
};
{const t=new THREE.DataTexture(new Uint8Array([0,0,0,255,255,255,255,255]),1,2);t.needsUpdate=true;LU.uPa.value=LU.uPb.value=t}
// felhőkép: felül a fény (gyök alatt), alul az átlátszóság; e: magasság a látóhatár fölött, a látóhatárnál sűrűbben. lod: mennyire legyen elmosva
export const CLOUDS=`uniform sampler2D uPa,uPb;uniform float uPm,uRot;
vec4 pan1(sampler2D s,float u,float e,float lod){float y=clamp(1.-e,.0015,.9985)*.5;vec3 c=textureLod(s,vec2(u,y),lod).rgb;return vec4(c*c*2.,textureLod(s,vec2(u,y+.5),lod).r);}
vec4 pan(vec3 d,float lod){float e=sqrt(clamp(asin(clamp(d.y,0.,1.))*.63662,0.,1.)),u=atan(d.z,d.x)*.159155+uRot;vec4 b=pan1(uPb,u,e,lod);return uPm<.999?mix(pan1(uPa,u,e,lod),b,uPm):b;}`;
// a tónusgörbe: lágyan elfogyó csúcsfény, mélyebb középtónus. Ugyanez fut a képernyőre rajzoló anyagokban és az utómunkában
export const TONE=`uniform vec4 uTone;
vec3 gtc(vec3 x){const float m=.22,l0=.312,S0=.532;vec3 w0=1.-smoothstep(vec3(0.),vec3(m),x),w2=step(vec3(S0),x),w1=1.-w0-w2;return m*pow(max(x,vec3(1e-5))/m,vec3(1.33))*w0+x*w1+(1.-.468*exp(-2.1368*(x-S0)))*w2;}
vec3 grade(vec3 c){vec4 T=uTone.w>.5?uTone:vec4(1.,1.,0.,1.);
  float w=T.z;c*=vec3(1.+.055*w,1.,1.-.055*w);
  float l=max(dot(c,vec3(.2126,.7152,.0722)),1e-5);vec3 a=gtc(c),b=c*(gtc(vec3(l)).x/l);c=mix(a,min(b,vec3(1.2)),.30);
  l=dot(c,vec3(.2126,.7152,.0722));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,1e-4);
  // A mély árnyékokban maradjon rajzolat a fák lombján és a ruhákon.
  float toe=1.-smoothstep(.0,.18,l);
  c=mix(vec3(l),c,T.y*(1.+.17*(1.-sa)));
  c=mix(vec3(.18),c,mix(T.x,1.,toe))+vec3(.0013,.0018,.0032)*toe;
  // A világos vakolat és az ég színei együtt fussanak ki fehérbe.
  float peak=max(c.r,max(c.g,c.b));
  if(peak>.81)c*=(1.-.19*exp(-max(0.,peak-.81)/.19))/peak;
  return clamp(c,0.,1.);}`;
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',TONE+'\nvec3 CustomToneMapping(vec3 color){return grade(color*toneMappingExposure);}');
// ég: színátmenet és a Nap udvara; légtávlat: a kék jobban szóródik, ezért a távol hűvösebb, de nem tejes
export const HAZE=`uniform vec3 uZen,uHor,uSunC,uSunD;uniform float uGlow,uFog;uniform vec4 uMs;float gMn=1.;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-pow(1.-h,4.6));float s=max(dot(d,uSunD),0.);c+=uSunC*(pow(s,7.)*.14*uGlow+pow(s,48.)*.2);return mix(c,uHor*1.05+uSunC*.1*uGlow*pow(s,3.),pow(1.-h,30.)*.7);}
vec3 haze(vec3 c,vec3 p,vec3 cam){vec3 d=p-cam;float l=length(d);d/=max(l,1e-3);float s=max(dot(d,uSunD),0.),s4=s*s*s*s;
  l*=1.+l*.000022;vec3 k=exp(-l*uFog*exp(-max(0.,(p.y+cam.y)*.5)/1500.)*vec3(.70,1.,1.50));vec3 hz=mix(uHor*.96,uZen*.8+uHor*.2,.22)+uSunC*.16*uGlow*s4;hz=mix(hz,uHor*1.05+uSunC*.1*uGlow*s*s*s,smoothstep(7000.,42000.,l));k*=1.-.9*smoothstep(26000.,80000.,l);c=c*k+hz*(1.-k);
  if(uMs.x>1e-5){float H=uMs.y,a=exp(-max(cam.y,0.)/H),b=exp(-max(p.y,0.)/H),dy=p.y-cam.y;float m=l*uMs.x*(abs(dy)<.6?(a+b)*.5:H*(b-a)/-dy)*gMn;m=1.-exp(-m);c=mix(c,uHor*.90+uSunC*(.10+.55*s4*uGlow),m*.92);}
  return c;}`;
// a felhők árnyéka a tájon: ugyanabba az irányba sodródik, mint a felhők
export const CLOUDSH=`uniform vec4 uCs;float cloudSh(vec3 p){if(uCs.z<.01)return 1.;vec2 q=(p.xz-uSunD.xz/max(uSunD.y,.2)*p.y)*.000098+uCs.xy;float n=texture2D(uNoise,q).r*.64+texture2D(uNoise,q*2.3+.37).g*.36;return 1.-uCs.z*smoothstep(uCs.w-.02,uCs.w+.13,n);}`;
