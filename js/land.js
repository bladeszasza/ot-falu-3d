// A táj felszíne: terep, talajszín korszakonként, töltés, folyó, árvíz.
import * as THREE from 'three';
import {O,G,GW,GH,GC,WW,WH,FW,FH,HIGH,base,height,shore,pond,farH,xz,SITE,SPOTS} from './geo.js';
import {plots} from './plots.js';
import {U,patch,HAZE,CLOUDS,CLOUDSH} from './materials.js';
import {clamp,lerp,smooth,noise2,rng} from './util.js';
const X0=-O.W/2,Z0=-O.H/2;
// a táj állapota: mocsár, erdő, szántó kiterjedése (0..1), nagytáblák aránya; utak, beépített terület, mai erdők, csatornák; évszak: aratás, ősz
export const L={uM:{value:.4},uF:{value:.7},uA:{value:0},uBig:{value:0},uRoad:{value:0},uTown:{value:0},uWood:{value:0},uCan:{value:0},uGold:{value:.3},uFall:{value:0},uDike:{value:0},uBreach:{value:0},uMask:{value:null},uCanopy:{value:null},uRank:{value:null},uSdf:{value:null},uV:{value:Array.from({length:7},()=>new THREE.Vector3(0,0,1))},uHole:{value:new THREE.Vector4(0,0,0,0)},uHoleR:{value:0},uIce:{value:0},uLev:{value:0},uFl:{value:new THREE.Vector3(-1,-1,-1)},uFlv:{value:new THREE.Vector3(8.4,8.2,8.6)},uClear:{value:new THREE.Vector3(0,0,0)},uRing:{value:new THREE.Vector4(0,0,1,0)},uGlade:{value:new THREE.Vector3(0,0,0)}};
// a falvak helye: régi mag és mai
export{SITE,SPOTS};
let RK=null;
// rangsorok: hol jelenik meg először mocsár, erdő, szántó
export const rank=(x,z)=>{const u=clamp((x-X0)/GC-.5,0,FW-1.001),v=clamp((z-Z0)/GC-.5,0,FH-1.001),k=((v+.5|0)*FW+(u+.5|0))*4;return[RK[k]/255,RK[k+1]/255,RK[k+2]/255]};
function ranks(){RK=new Uint8Array(FW*FH*4);const S=[...Object.values(SITE).filter((_,i)=>i!==2),[-9000,-300],[-7600,1500],[3000,1500],[6200,1500]];for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const x=X0+(i+.5)*GC,z=Z0+(j+.5)*GC,k=(j*FW+i)*4,y=base(x,z),a=noise2(x/900,z/900),b=noise2(x/330+9,z/330),c=noise2(x/2100+3,z/2100),d0=shore(x,z,0),d1=shore(x,z,1);
    let m=clamp((y-1.6)/7.5+(a-.5)*.28+(b-.5)*.16);if(d1<160)m=Math.min(m,.25+d1/500+(b-.5)*.2);if(z>shoreZ(x))m=clamp(m*1.2+.35);for(const s of SPOTS){const q=s[2]?Math.hypot(x-s[0],z-s[1]):999;if(q<150&&d1>4&&d0>2)m=Math.max(m,.86*(1-smooth(70,150,q)))}
    const e=base(x+60,z)-base(x-60,z),f=base(x,z+60)-base(x,z-60),sl=Math.hypot(e,f)/120;let w=.22+a*.45+c*.45-(d0<420?(1-d0/420)*.42:0)-(d1<260?.22:0);if(z>1200&&y>24)w-=.45+Math.min(.3,sl);if(y>16&&z<1200)w+=.18;
    let D=1e9;for(const s of S)D=Math.min(D,Math.hypot(x-s[0],z-s[1]));let q=D/4200+(a-.5)*.34+(b-.5)*.12+Math.max(0,.34-m)*1.1+(d0<110?.5:0)+Math.max(0,sl-.12)*4;if(z>1200&&y>30)q+=.35;
    for(const s of SPOTS){const e=s[2]?Math.hypot(x-s[0],z-s[1]):999;if(e<150)q=Math.max(q,1.02*(1-smooth(75,150,e)))}
    RK[k]=m*255;RK[k+1]=clamp(w)*255;RK[k+2]=clamp(q)*255;RK[k+3]=255}
  const t=new THREE.DataTexture(RK,FW,FH);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
// a bal part z koordinátája x-nél (a töltés és a partfüggő dolgok ehhez igazodnak)
const BZ=new Float32Array(513).fill(NaN);
export function shoreZ(x){const u=clamp((x-X0)/GC,0,512),i=Math.min(511,u|0);const g=i=>{if(BZ[i]!==BZ[i]){let z=-2400;const X=X0+i*GC;while(z<4000&&shore(X,z,0)>0)z+=Math.max(3,shore(X,z,0)*.6);BZ[i]=z}return BZ[i]};return lerp(g(i),g(i+1),u-i)}
// hol van ma erdő (a térkép szerint): se út, se udvar, se csatorna
let MK=null;export const wooded=(x,z)=>{const i=(x+O.W/2)*MK.k|0,j=(z+O.H/2)*MK.k|0,q=(j*MK.w+i)*4,d=MK.o;return i>=0&&j>=0&&i<MK.w&&j<MK.w/2&&d[q+2]>150&&d[q]<60&&d[q+1]<60&&d[q+3]<70};
function masks(low){const w=low?2048:4096,h=w/2,k=w/O.W,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,w,h);x.setTransform(k,0,0,k,w/2,h/2);x.lineJoin=x.lineCap='round';return x};
  const P=(x,a,close)=>{x.beginPath();for(let i=0;i<a.length;i+=2)i?x.lineTo(a[i],a[i+1]):x.moveTo(a[i],a[i+1]);if(close)x.closePath()},A=mk(),B=mk(),M=G.map;
  B.fillStyle='#fff';for(const p of M.wood){P(B,p,1);B.fill()}const all=Object.values(M.vill).flatMap(v=>typeof v[0]==='number'?[v]:v);
  const C=mk();C.fillStyle='#fff';C.fillStyle='#808080';for(const p of[...M.town,...all]){P(C,p,1);C.fill()}
  // telkek: a szín értéke a telek fajtája (kert, gyümölcsös, udvar)
  const rr=rng(5);for(const n of['pat0','patK','pat','iza','rad','virt','zit'])for(const p of plots(n)){const[x,z,ry]=p.q||p,o=p.q?-8:0;C.save();C.translate(x,z);C.rotate(-ry);const v=140+Math.floor(rr()*110);C.fillStyle=`rgb(${v},${v},${v})`;C.fillRect(-62+o,-9,56,18);C.fillStyle='#808080';C.fillRect(-9+o,-9,20-o,18);C.restore()}
  // temetők, sportpályák
  C.fillStyle='#808080';for(const v in G.b.cem)for(const p of G.b.cem[v]){P(C,p.map(q=>q/10),1);C.fill()}C.fillStyle='#d0d0d0';for(const[x,z,l,b,a]of G.b.pitch){C.save();C.translate(x/10,z/10);C.rotate(-a*Math.PI/1800);C.fillRect(-l/20,-b/20,l/10,b/10);C.restore()}
  const St=Object.values(M.streets).flat();A.strokeStyle='#777';A.lineWidth=low?11:7;for(const p of[...M.minor,...St]){P(A,p);A.stroke()}A.lineWidth=low?8:4.5;for(const p of G.b.road){P(A,p.map(q=>q/10));A.stroke()}A.strokeStyle='#fff';A.lineWidth=low?13:9;for(const p of M.main){P(A,p);A.stroke()}
  const D=mk();D.strokeStyle='#fff';D.lineWidth=low?12:9;for(const p of M.canal){P(D,p);D.stroke()}
  const o=new Uint8Array(w*h*4);[A,C,B,D].forEach((c,n)=>{const d=c.getImageData(0,0,w,h).data;for(let i=0;i<w*h;i++)o[i*4+n]=d[i*4]});
  // a magasan fekvő tavak a csatornákhoz hasonlóan, a talajra rajzolva
  for(const[x,z,r]of HIGH){const R=(r+30)*k,ci=x*k+w/2,cj=z*k+h/2;for(let j=Math.max(0,cj-R|0);j<Math.min(h,cj+R);j++)for(let i=Math.max(0,ci-R|0);i<Math.min(w,ci+R);i++){const q=(j*w+i)*4+3,v=clamp(.62-pond((i+.5-w/2)/k,(j+.5-h/2)/k)/16)*255;if(v>o[q])o[q]=v}}
  MK={o,w,k};
  const t=new THREE.DataTexture(o,w,h);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=2;t.needsUpdate=true;return t}
const DATA=`uniform vec4 uRing;uniform vec3 uClear,uGlade;uniform float uM,uF,uA,uBig,uRoad,uTown,uWood,uCan,uGold,uFall,uWindT;uniform sampler2D uMask,uRank,uSdf,uWave;uniform vec3 uV[7];uniform vec4 uHole;uniform float uHoleR;varying float vK,vY;varying vec3 vNw;
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float gPool,gBare,gCan,gGr,gGh,gDeep;vec2 gN,gCr,gX,gY;uniform sampler2D uCanopy;
vec3 crop(float h,vec3 n){vec3 g1=vec3(.135,.195,.050),g2=vec3(.20,.245,.075),au=vec3(.46,.33,.125),st=vec3(.40,.32,.17),br=vec3(.165,.112,.068);vec3 c;if(h<.38){c=mix(g2,au,uGold);gCr=vec2(1.,mix(1.1,2.1,uGold));}else if(h<.56){c=mix(g1,g1*1.25,n.r);gCr=vec2(.9,.75);}else if(h<.70){c=mix(g2,st,uGold);gCr=vec2(.8,mix(1.,.32,uGold));}else if(h<.86){c=br;gCr=vec2(.03,.4);}else{c=vec3(.17,.20,.075);gCr=vec2(.9,.8);}gCr.x*=1.-.75*uFall*step(.25,fract(h*13.7));return mix(c,mix(br,st,step(.5,fract(h*7.3))),uFall*step(.25,fract(h*13.7)));}
vec3 fields(vec2 p,vec3 n){float px=max(length(gX),length(gY));float R=mix(760.,1300.,uBig);vec2 q=p/R,ip=floor(q);float bd=9.,sd=9.;vec2 id=ip;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=ip+vec2(i,j);vec2 c=o+.5+.72*(vec2(hs(o),hs(o+17.3))-.5);float d=length((q-c)*vec2(1.,1.15));if(d<bd){sd=bd;bd=d;id=o;}else if(d<sd)sd=d;}
  float a=hs(id+3.7)*3.14159,c0=cos(a),s0=sin(a);vec2 r=vec2(c0*p.x+s0*p.y,-s0*p.x+c0*p.y);
  vec2 gs=vec2(13.+9.*hs(id+5.),210.+140.*hs(id+6.));vec2 s1=r/gs;float h1=hs(floor(s1)+id*31.);vec3 A=crop(h1,n),Am=crop(hs(id+9.),n)*.5+vec3(.24,.215,.09)*.5;float ea=smoothstep(.12,.55,px/gs.x);
  vec2 f1=abs(fract(s1)-.5);float ed=(1.-smoothstep(.5-.9/gs.x-px/gs.x,.5-.2/gs.x,f1.x))*.35+.65;A*=mix(ed,1.,ea);A=mix(A,Am,ea);
  vec2 gb=vec2(260.+200.*hs(id+8.),620.+300.*hs(id+4.));vec2 s2=r/gb;float h2=hs(floor(s2)+id*17.);vec3 B=crop(h2,n);vec2 f2=(.5-abs(fract(s2)-.5))*gb;float e2=min(f2.x,f2.y);B=mix(vec3(.13,.17,.06),B,smoothstep(1.5,4.+px,e2));float tl=sin(r.x*.2618)*.5+.5;B*=1.-.10*smoothstep(.93,1.,tl)*(1.-smoothstep(1.,6.,px));
  float row=sin(r.x*7.5)*.5+.5;float k=1.-smoothstep(.06,.24,px);vec3 c=mix(A,B,uBig);c*=1.+(row-.5)*mix(.03,.22,step(gCr.x,.2))*k;float bor=smoothstep(.012,.0,(sd-bd)-px/R*.4);return mix(c,vec3(.17,.20,.08),bor*.75);}
vec3 gcol(vec2 p,vec3 N,float y){gX=dFdx(p);gY=dFdy(p);vec2 uv=(p-vec2(${X0}.,${Z0}.))/vec2(${O.W}.,${O.H}.);vec2 ed=min(uv,1.-uv);float ins=smoothstep(0.,.02,min(ed.x,ed.y));
  float far=distance(vWp,uCam);vec4 mk=texture2D(uMask,uv,min(1.2,far*.0004))*ins;
  vec3 n0=texture2D(uNoise,p*.00021).rgb,n1=((texture2D(uNoise,p*.0031).rgb+texture2D(uNoise,vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*.00117+.37).rgb)*.5-.5)*1.35+.5,n2=texture2D(uNoise,p*.031).rgb,n3=vec3(.5);if(far<900.)n3=textureGrad(uNoise,p*.27,gX*.27,gY*.27).rgb;
#ifdef COVER
float dc=1e6;
#else
float dc=far;
#endif
  // a kidolgozott rész szélén szabálytalan vonalban megy át a távoli tájba, hogy ne látsszon egyenes határ
  float bm=min(ed.x*${O.W}.,ed.y*${O.H}.),inr=smoothstep(-350.,350.,bm-420.+(n0.r-.5)*2200.+(n0.g-.5)*1200.);vec3 rk=mix(vec3(.9,.45,.75),texture2D(uRank,uv).rgb,inr);rk.g=mix(rk.g,n0.r*.7+.2-smoothstep(30.,60.,y)*.4,1.-inr);
  vec3 mead=mix(vec3(.128,.204,.054),vec3(.222,.246,.080),clamp(n1.r*.7+n0.g*.6-.15,0.,1.));mead=mix(mead,vec3(.36,.30,.14),clamp(uGold*.55+(n1.g-.5)*.5,0.,1.)*.75);mead=mix(mead,vec3(.26,.21,.115),uFall*.6);
  vec3 c=mead;gBare=0.;gGr=1.;gGh=.72+.65*n1.b;
  float Cl=uClear.z>1.?smoothstep(uClear.z*.9,uClear.z*1.05,distance(p,uClear.xy)+(n1.g-.5)*60.):1.;float uf=mix(max(uF,.04),uF,inr),F=1.-smoothstep(uf-.05,uf+.05,rk.g+(n1.g-.5)*.16);F*=Cl;
#ifdef COVER
  float ca=0.,cw=0.;
#else
  float ca=smoothstep(170.,800.,dc),hc=smoothstep(25.,95.,uCam.y-y),rq=distance(p,uRing.xy),ri=uRing.w*(1.-smoothstep(uRing.z*.80,uRing.z*.96,rq)),cw=mix(smoothstep(mix(170.,50.,hc),mix(800.,260.,hc),dc),1.,uRing.w)*(1.-ri);
#endif
  vec4 cp=vec4(.5,.5,.5,.6);if(ca+cw>.001){mat2 ro=mat2(.77,.64,-.64,.77);cp=n1.b<.5?textureGrad(uCanopy,p*.0062,gX*.0062,gY*.0062):textureGrad(uCanopy,ro*p*.0071+.4,ro*gX*.0071,ro*gY*.0071);}vec3 fc=mix(vec3(.060,.092,.028),vec3(.150,.175,.055),n1.b*.35+cp.b*.65);fc=mix(fc,mix(vec3(.30,.17,.045),vec3(.23,.19,.06),cp.b),uFall*.8);fc*=.22+1.15*cp.a;gCan=0.;
  float A=1.-smoothstep(uA-.03,uA+.03,rk.b+(n1.r-.5)*.07);A*=Cl;
  // A pati szivattyútelep gyepes területét ne fedje a folyóparti szántó.
  vec2 sz=abs(mat2(.63,-.777,.777,.63)*(p-vec2(2813.,288.)))-vec2(19.,31.);
  A*=1.-(1.-smoothstep(-1.,3.,max(sz.x,sz.y)))*smoothstep(286.,290.,uS);
  float V=0.;for(int i=0;i<7;i++){float d=distance(p,uV[i].xy);V=max(V,1.-smoothstep(uV[i].z*.72,uV[i].z*1.12+1.,d+(n1.r-.5)*uV[i].z*.6));}A*=1.-smoothstep(.35,.55,V+(n2.g-.5)*.25);
  // közelről az erdő alja látszik (a fák külön állnak), messziről a lombtakaró
  float Fn=F*ca;c=mix(c,c*vec3(.74,.80,.68),(F-Fn)*(1.-A)*(.45+.55*n1.r));c=mix(c,fc,Fn*(1.-A));gCan=Fn*(1.-A);gGr=mix(gGr,.80,F*(1.-A));if(A>.01){c=mix(c,fields(p,n1)*(.86+.28*n2.r),A);gGr=mix(gGr,gCr.x,A);gGh=mix(gGh,gCr.y,A);}
  float M=1.-smoothstep(uM-.05,uM+.05,rk.r+(n1.g-.5)*.22);M*=Cl;vec3 mc=mix(vec3(.155,.165,.062),vec3(.26,.235,.115),n1.r*.6+n2.g*.4);mc=mix(mc,vec3(.30,.235,.125),uFall*.6+uGold*.2);c=mix(c,mc,M);gGh=mix(gGh,1.9,M);
  gPool=M*smoothstep(.66,.70,n1.b*.75+n0.r*.18+(n2.r-.5)*.06+(uM-rk.r)*.55-.04)*(1.-A);gGr*=1.-gPool;gGr*=1.-.35*mk.b*uWood;
  // mai erdő: magasról már közelebbről is lombtakaró, alul erdőalj (aljnövényzet, avar), nem a régi szántó
  float wd=mk.b*uWood*smoothstep(-70.,70.,bm-650.+(n0.r-.5)*1900.+(n1.g-.5)*600.);vec3 ff=mix(mix(vec3(.066,.092,.032),vec3(.118,.140,.050),n1.r),mix(vec3(.105,.088,.050),vec3(.215,.140,.050),uFall),smoothstep(.40,.66,n2.g*.35+n3.r*.45+n1.g*.2)*.55);
#ifndef COVER
  ff*=1.-.42*ri*(uGlade.z>0.?smoothstep(uGlade.z-8.,uGlade.z+10.,distance(p,uGlade.xy)):1.);
#endif
  c=mix(c,ff,wd*.94);gGh=mix(gGh,.8,wd);c=mix(c,fc*mix(vec3(.76,.69,.50),vec3(1.05),smoothstep(700.,2600.,dc)),wd*cw);gCan=max(gCan*(1.-M),wd*cw);gN=(cp.rg-.5)*2.;
  float tw=max(V*smoothstep(.2,.5,mk.g),smoothstep(.2,.5,mk.g)*uTown);float pg=smoothstep(.505,.54,mk.g),ph=clamp((mk.g-.55)/.43,0.,1.);vec3 gr=mix(vec3(.145,.195,.062),vec3(.21,.225,.085),n2.g);vec3 yard=mix(mix(gr,vec3(.33,.27,.175),smoothstep(.56,.74,n1.r*.45+n2.r*.35+n3.g*.2+.05-uTown*.10)*.8),mix(gr,mix(mix(mix(vec3(.105,.165,.05),vec3(.20,.145,.09),smoothstep(.28,.36,ph)),vec3(.175,.225,.075),smoothstep(.5,.58,ph)),vec3(.27,.25,.115),smoothstep(.76,.84,ph)),.75),pg);yard*=mix(1.,.90+.18*smoothstep(.25,.75,abs(fract(dot(p,vec2(.61,.35))+n2.g*.35)*2.-1.)),pg*(1.-smoothstep(.29,.35,ph))*(1.-smoothstep(50.,160.,dc)));c=mix(c,yard,tw*.9);gCan*=1.-tw;gPool*=1.-tw;gGr=mix(gGr,(1.-smoothstep(.56,.74,n1.r*.45+n2.r*.35+n3.g*.2+.05-uTown*.10)*.95)*(1.-.45*pg*step(ph,.36)),tw);gGh=mix(gGh,.55,tw);
  float rd=smoothstep(.12,.5,mk.r)*uRoad;vec3 rc=mix(vec3(.40,.325,.215),vec3(.20,.20,.20),mix(smoothstep(.92,.985,uTown),smoothstep(.6,1.,uTown),smoothstep(.55,.8,mk.r))*smoothstep(.14,.40,mk.r));c=mix(c,rc*(.86+.3*n2.r),clamp(rd*(1.-F*.5*(1.-A)),0.,1.));gBare=max(rd,tw*.4);gGr*=1.-smoothstep(.12,.55,rd);
  c=mix(c,vec3(.05,.085,.085),smoothstep(.2,.7,mk.a)*uCan);gDeep=smoothstep(.45,.8,mk.a)*uCan;gPool=max(gPool,gDeep);gGr*=1.-smoothstep(.15,.5,mk.a)*uCan;
  vec3 sd=(texture2D(uSdf,uv).rgb*255.-128.)*vec3(1.5,1.,.8);float s0=mix(400.,sd.r,ins),s1=mix(200.,sd.g,ins),s=min(s0,min(s1*2.2,sd.b*3.+20.));float hy=y-uLv;
  float sand=(1.-smoothstep(5.,22.,s0+(n1.r-.5)*26.))*smoothstep(-.4,.1,.75-abs(hy-.35));vec3 sc=mix(vec3(.42,.36,.245),vec3(.33,.27,.175),n2.r);c=mix(c,sc,clamp(sand,0.,1.));
  c=mix(c,vec3(.135,.110,.070),(1.-smoothstep(.02,.40,hy))*(1.-smoothstep(30.,90.,s)));gBare=max(gBare,sand);gGr*=(1.-smoothstep(.15,.75,sand))*smoothstep(.25,.75,hy);
  float st=smoothstep(.955,.80,N.y+(n2.g-.5)*.10);c=mix(c,mix(vec3(.46,.37,.225),vec3(.33,.25,.15),n2.r),st*(1.-smoothstep(16.,34.,y))*.9);gBare=max(gBare,st);gGr*=1.-.7*st;
  if(vK>.5){c=mix(mix(vec3(.155,.205,.065),vec3(.27,.255,.105),uGold*.6+n1.r*.4),vec3(.38,.32,.22),step(1.5,vK)*.7);gPool=0.;gCan=0.;gBare=step(1.5,vK)*.6;gGr=1.-gBare*1.4;gGh=.7;}
  c*=.80+.40*n2.b*.5+.20*n1.g;
  #ifndef COVER
  // közelről: fűszálas, illetve göröngyös-kavicsos felület, látható ismétlődés nélkül
  if(dc<340.){float k=1.-smoothstep(90.,340.,dc);vec4 g=notile(p*.31,gX*.31,gY*.31);vec3 n5=textureGrad(uNoise,p*.087+.21,gX*.087,gY*.087).rgb;float tf=mix(g.r,textureGrad(uGrass,p*.083,gX*.083,gY*.083).r,.35)*2.05,so=g.b*2.0;c*=mix(1.,mix(tf,so,gBare),k*.85);
    c*=mix(vec3(1.),mix(vec3(.80,.86,.76),vec3(1.16,1.10,.98),smoothstep(.25,.75,n5.g)),k*(1.-gBare*.7));c*=1.-uGa*gGr*.42*(1.-smoothstep(45.,120.,dc));}
  #endif
  return c;}`;
// ismétlődés nélküli csempézés: a zaj dönti el, melyik eltolt példány látszik
const NOTILE=`uniform sampler2D uGrass;uniform float uGa;vec4 notile(vec2 x,vec2 dx,vec2 dy){float k=textureGrad(uNoise,x*.043,dx*.043,dy*.043).r*9.,i=floor(k),f=smoothstep(.2,.8,k-i);vec2 a=sin(vec2(3.,7.)*i),b=sin(vec2(3.,7.)*(i+1.));return mix(textureGrad(uGrass,x+a,dx,dy),textureGrad(uGrass,x+b,dx,dy),f);}`;
// a fű ültetéséhez felülről lefényképezett talaj: szín + sűrűség, illetve magasság + fűmagasság
export const coverMat=()=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,defines:{COVER:1},uniforms:{...U,...L,uLv:L.uLev,uCc:{value:new THREE.Vector3()}},
  vertexShader:'attribute float aK,aB;uniform float uDike,uBreach;uniform vec3 uCc;varying float vK,vY;varying vec3 vNw,vWp;void main(){vec3 p=position;vK=aK;vNw=normal;vY=p.y;if(aK>.5){p.y-=(1.-uDike)*9.;p.y-=uBreach*7.*(1.-smoothstep(34.,62.,abs(aB)));}vWp=p;gl_Position=vec4((p.xz-uCc.xy)/uCc.z,-p.y/400.,1.);}',
  fragmentShader:`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform float uTime,uS,uSnow,uLv;uniform vec3 uCam;uniform sampler2D uNoise;varying vec3 vWp;`+DATA+`void main(){gN=vec2(0.);gCr=vec2(1.);vec3 c=gcol(vWp.xz,normalize(vNw),vWp.y);if(uHoleR>.5){vec2 q=vWp.xz-uHole.xy;float a=cos(uHole.w),s=sin(uHole.w);q=vec2(a*q.x-s*q.y,s*q.x+a*q.y);if(abs(q.x)<uHole.z+.3&&abs(q.y)<uHoleR+.3)gGr=0.;}o0=vec4(sqrt(clamp(c,0.,1.)),clamp(gGr,0.,1.));o1=vec4(vWp.y,0.,0.,clamp(gGh,0.,3.));}`});
// van-e valódi fű a néző körül
export const GA={value:0,on:false};
export function landMat(){const m=new THREE.MeshLambertMaterial();return patch(m,{key:'land',leaf:3,un:{...L,uLv:L.uLev,uGa:GA},vpars:'attribute float aK;attribute float aB;uniform float uDike,uBreach;varying float vK,vY;varying vec3 vNw;',
    vert:'vK=aK;vNw=normal;if(aK>.5){transformed.y-=(1.-uDike)*9.;transformed.y-=uBreach*7.*(1.-smoothstep(34.,62.,abs(aB)));}vY=position.y;',fpars:'uniform float uLv;'+NOTILE+DATA,
    frag:`if(uHoleR>.5){vec2 q=vWp.xz-uHole.xy;float c=cos(uHole.w),s=sin(uHole.w);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);if(abs(q.x)<uHole.z&&abs(q.y)<uHoleR)discard;}
diffuseColor.rgb=gcol(vWp.xz,normalize(vNw),vWp.y);`,
    nrm:'if(gCan>.01)normal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz*.9*min(1.,gCan*1.7));',
    post:`if(gPool>.01){vec3 v=normalize(uCam-vWp);vec2 w=(texture2D(uWave,vWp.xz*.05+uTime*.012).rg+texture2D(uWave,vWp.xz*.017-uTime*.006).rg-1.)*.10;vec3 n=normalize(vec3(w.x,1.,w.y));vec3 r=reflect(-v,n);r.y=abs(r.y);float f=(.24+.62*pow(1.-max(dot(n,v),0.),3.))*(1.-.45*gDeep);vec3 wc=vec3(.030,.042,.034)*(.3+uHor);outgoingLight=mix(outgoingLight,mix(mix(wc,mix(skyc(r),uHor*.9,.5),f)+uSunC*pow(max(dot(r,uSunD),0.),260.)*1.2,vec3(.72,.80,.88)*(.25+uHor*.8),uSnow*.8),gPool);}`})}
// részletesebb terep a közeli jelenetek helyén: [x,z,sugár]
let LV=null;
const N40=(()=>{let a=null;return()=>{if(!a){a=new Float32Array(GW*GH);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)a[j*GW+i]=height(X0+i*GC,Z0+j*GC)}return a}})();
export function ground(x,z){if(Math.abs(x)>=O.W/2-1||Math.abs(z)>=O.H/2-1)return farH(x,z);const u=(x-X0)/GC,v=(z-Z0)/GC,i=u|0,j=v|0,n=LV?LV[j*512+i]:1,s=GC/n,U1=(u-i)*n,V1=(v-j)*n,p=Math.min(n-1,U1|0),q=Math.min(n-1,V1|0),a=U1-p,b=V1-q,x0=X0+i*GC+p*s,z0=Z0+j*GC+q*s;const H=n===1?(e,f)=>N40()[(j+f)*GW+i+e]:(e,f)=>height(x0+e*s,z0+f*s);const B=H(1,0),C=H(0,1);if(a+b<=1){const A=H(0,0);return A+(B-A)*a+(C-A)*b}const D=H(1,1);return D+(C-D)*(1-a)+(B-D)*(1-b)}
export function terrain(low,T){const g=new THREE.Group();L.uRank.value=ranks();L.uMask.value=masks(low);L.uCanopy.value=T.canopy;{const t=new THREE.DataTexture(G.w,WW,WH);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;L.uSdf.value=t}
  const m=landMat();g.userData.mat=m;const nx=512,nz=256;LV=new Uint8Array(nx*nz).fill(1);const hi=low?2:4;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(i+.5)*GC,z=Z0+(j+.5)*GC,d=Math.abs(shore(x,z,0)),e=shore(x,z,1),p=shore(x,z,2);let l=1;if(d<62||Math.abs(e)<44)l=hi;else if(d<110||e<80&&e>-60||p<34)l=2;for(const s of SPOTS){const q=Math.hypot(x-s[0],z-s[1]);if(q<s[2])l=Math.max(l,low?4:8);else if(q<s[2]*2.2)l=Math.max(l,4)}if(Math.abs(x-2411)<64&&Math.abs(z+657)<64)l=Math.max(l,4);LV[j*nx+i]=l}
  // egy 1280 m-es darab hálója; st: hány 40 m-es rács egy cella, lv: a cella további osztása. A szomszéd durvább szélére illesztve, hogy ne legyen rés
  const H=N40(),part=(ci,cj,st,lv,skirt)=>{const C=32/st,gs=GC*st,mx=nx/st,mz=nz/st,p=[],n=[],I=[];for(let j=0;j<=C;j++)for(let i=0;i<=C;i++){const a=(ci+i)*st,b=(cj+j)*st,k=b*GW+a;p.push(X0+a*GC,H[k],Z0+b*GC);const hx=H[b*GW+Math.max(0,a-st)]-H[b*GW+Math.min(GW-1,a+st)],hz=H[Math.max(0,b-st)*GW+a]-H[Math.min(GH-1,b+st)*GW+a],l=Math.hypot(hx,80*st,hz);n.push(hx/l,80*st/l,hz/l)}
    for(let j=0;j<C;j++)for(let i=0;i<C;i++){const a=ci+i,b=cj+j,l=lv(a,b);if(l===1){const k=j*(C+1)+i;I.push(k,k+C+1,k+1,k+1,k+C+1,k+C+2);continue}
      const s=gs/l,x0=X0+a*gs,z0=Z0+b*gs,w=l+3,h=new Float32Array(w*w);for(let q=0;q<w;q++)for(let e=0;e<w;e++)h[q*w+e]=height(x0+(e-1)*s,z0+(q-1)*s);const y=(e,q)=>h[(q+1)*w+e+1];
      const nb=(da,db)=>{const A=a+da,B=b+db;return A<0||B<0||A>=mx||B>=mz?l:lv(A,B)},E=[nb(-1,0),nb(1,0),nb(0,-1),nb(0,1)],o=p.length/3;
      const sn=(k,m,f)=>{if(m>=l)return f(k);const r=l/m,t=k/r,i0=Math.floor(t)*r;return i0===k?f(k):lerp(f(i0),f(i0+r),t-Math.floor(t))};
      for(let q=0;q<=l;q++)for(let e=0;e<=l;e++){let Y=y(e,q);if(e===0&&q%l)Y=sn(q,E[0],k=>y(0,k));else if(e===l&&q%l)Y=sn(q,E[1],k=>y(l,k));else if(q===0&&e%l)Y=sn(e,E[2],k=>y(k,0));else if(q===l&&e%l)Y=sn(e,E[3],k=>y(k,l));p.push(x0+e*s,Y,z0+q*s);const hx=y(e-1,q)-y(e+1,q),hz=y(e,q-1)-y(e,q+1),L=Math.hypot(hx,2*s,hz);n.push(hx/L,2*s/L,hz/L)}
      for(let q=0;q<l;q++)for(let e=0;e<l;e++){const k=o+q*(l+1)+e;I.push(k,k+l+1,k+1,k+1,k+l+1,k+l+2)}}
    if(skirt)for(const f of[k=>k,k=>C*(C+1)+k,k=>k*(C+1),k=>k*(C+1)+C])for(let k=0;k<C;k++){const u=f(k),v=f(k+1),o=p.length/3;for(const q of[u,v]){p.push(p[q*3],p[q*3+1]-5,p[q*3+2]);n.push(n[q*3],n[q*3+1],n[q*3+2])}I.push(u,o,v,v,o,o+1,u,v,o,v,o+1,o)}
    const G1=new THREE.BufferGeometry();G1.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));G1.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));G1.setIndex(new THREE.BufferAttribute(p.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));G1.computeBoundingSphere();const q=new THREE.Mesh(G1,m);q.receiveShadow=true;q.renderOrder=1;g.add(q);return q};
  // távolra 80 m-es rács, csak a partvonal mentén finomabb
  const FL=new Uint8Array(nx*nz/4);for(let j=0;j<nz/2;j++)for(let i=0;i<nx/2;i++){const x=X0+(i+.5)*GC*2,z=Z0+(j+.5)*GC*2,d=Math.min(Math.abs(shore(x,z,0)),Math.abs(shore(x,z,1)));FL[j*nx/2+i]=d<62?4:d<120||Math.abs(shore(x,z,2))<50?2:1}
  const CK=[];for(let cj=0;cj<nz;cj+=32)for(let ci=0;ci<nx;ci+=32)CK.push([part(ci,cj,1,(a,b)=>LV[b*nx+a]),part(ci/2,cj/2,2,(a,b)=>FL[b*nx/2+a],true),X0+(ci+16)*GC,Z0+(cj+16)*GC]);
  g.userData.CK=CK;g.userData.tick=c=>{const R=low?1100:1700;for(const[a,b,x,z]of CK){const far=Math.hypot(Math.max(0,Math.abs(c.x-x)-640),c.y*1.1,Math.max(0,Math.abs(c.z-z)-640))>R;a.visible=!far;b.visible=far}};
  // távoli dombok a kidolgozott rész körül
  {const p=[],n=[],I=[],W=121,Hh=89,s=400,ox=-24000,oz=-17600,y=(x,z)=>{const e=Math.max(Math.abs(x)/(O.W/2),Math.abs(z)/(O.H/2));return farH(x,z)-(e<1?6:0)};for(let j=0;j<Hh;j++)for(let i=0;i<W;i++){const x=ox+i*s,z=oz+j*s;p.push(x,y(x,z),z);const a=farH(x-s,z)-farH(x+s,z),b=farH(x,z-s)-farH(x,z+s),l=Math.hypot(a,2*s,b);n.push(a/l,2*s/l,b/l)}
    for(let j=0;j<Hh-1;j++)for(let i=0;i<W-1;i++){const x=ox+i*s,z=oz+j*s;if(x>=X0+s&&x+s<=-X0-s&&z>=Z0+s&&z+s<=-Z0-s)continue;const k=j*W+i;I.push(k,k+W,k+1,k+1,k+W,k+W+1)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));q.setIndex(I);const f=new THREE.Mesh(q,m);f.frustumCulled=false;g.add(f)}
  // a látóhatárig tartó síkság: a kép ne érjen véget egy sarokban
  {const p=[],n=[],I=[],N=128,X=24000,Z=17600;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=Math.min(X/Math.max(1e-6,Math.abs(c)),Z/Math.max(1e-6,Math.abs(s))),h=farH(c*r*.999,s*r*.999);[[r*.985,h-3],[r*1.5,h*.8+20],[r*2.2,h*.5+45],[95000,30]].forEach(([q,y])=>{p.push(c*q,y,s*q);n.push(0,1,0)});if(i)for(let j=0;j<3;j++){const k=(i-1)*4+j,l=i*4+j;I.push(k,l,k+1,k+1,l,l+1)}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n),3));q.setIndex(I);const f=new THREE.Mesh(q,m);f.frustumCulled=false;g.add(f)}
  const dk=dike(m);g.add(dk);g.userData.dike=dk;return g}
export const BREACH=xz(47.7396,18.3208);
export const DIKE=[];
// a töltés: a mai vonal a bal parton, a töltéskoronán futó út alapján (OpenStreetMap). A századfordulós töltés pontos vonalát nem ismerjük
function dike(m){let P=[];const T=G.b.dike;for(let x=X0+60,i=2;x<=T[T.length-2]/10;x+=40){while(i<T.length-2&&T[i]/10<x)i+=2;const a=T[i-2]/10,b=T[i]/10,p=T[i-1]/10,q=T[i+1]/10;let z=p+(q-p)*(x-a)/(b-a||1),k=0;while(shore(x,z,0)<40&&k++<80)z-=4;P.push([x,z])}for(let q=0;q<2;q++)P=P.map((p,i)=>i&&i<P.length-1?[p[0],(P[i-1][1]+p[1]*2+P[i+1][1])/4]:p);DIKE.push(...P);const pr=[[-13,-1.6,1],[-3.2,1,1],[-1.6,1.02,2],[1.6,1.02,2],[3.2,1,1],[13,-1.6,1]],p=[],n=[],K=[],B=[],I=[];const HT=3.4;
  let bi=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q[0]-BREACH[0],q[1]-BREACH[1]);if(d<bd){bd=d;bi=i}});BREACH[0]=P[bi][0];BREACH[1]=P[bi][1];
  const Q=[];P.forEach((q,i)=>{const f=Math.abs(i-bi)<5?8:1;if(i<P.length-1)for(let k=0;k<f;k++)Q.push([lerp(q[0],P[i+1][0],k/f),lerp(q[1],P[i+1][1],k/f)])});
  Q.forEach((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,y=base(q[0],q[1]);const s=Math.sign(q[0]-BREACH[0])*Math.hypot(q[0]-BREACH[0],q[1]-BREACH[1]);pr.forEach(([o,h,k],j)=>{const X=q[0]+nx*o,Z=q[1]+nz*o;p.push(X,h<0?Math.min(height(X,Z),y)-1.2:y+HT*h,Z);const t=j===0||j===1?-.45:j>=4?.45:0,m=Math.hypot(1,t);n.push(nx*t/m,1/m,nz*t/m);K.push(k);B.push(s)});if(i)for(let j=0;j<5;j++){const c=(i-1)*6+j,d=i*6+j;I.push(c,c+1,d,c+1,d+1,d)}});
  const g=new THREE.BufferGeometry(),A=(k,v,s)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(v),s));A('position',p,3);A('normal',n,3);A('aK',K,1);A('aB',B,1);g.setIndex(I);const q=new THREE.Mesh(g,m);q.receiveShadow=true;q.frustumCulled=false;q.userData.dike=1;return q}
export const dikeAt=x=>{const u=clamp((x-X0-60)/40,0,DIKE.length-1.001),i=u|0,a=DIKE[i],b=DIKE[i+1];return[x,lerp(a[1],b[1],u-i)]};
// víz: hullám több léptékben, tükröződő ég, felhők és partmenti fák, a sekély part áttetsző
const WATER=`uniform sampler2D uWave,uNoise,uSdf;uniform float uTime,uIce,uFlood,uMud,uLev,uFall,uSnow;varying vec3 vWp;varying float vDep,vAge;${HAZE}${CLOUDS}${CLOUDSH}uniform vec3 uCam;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec3 sdf(vec2 p){return (textureLod(uSdf,(p-vec2(${X0}.,${Z0}.))/vec2(${O.W}.,${O.H}.),0.).rgb*255.-128.)*vec3(1.5,1.,.8);}
// a túlpart fái a víz tükrében: a part távolságtérképén lépkedünk a visszavert sugár irányába
vec4 bank(vec3 p,vec3 r){vec2 d=normalize(r.xz);float te=r.y/max(length(r.xz),.02),t=3.,s=-99.;for(int i=0;i<BS;i++){s=sdf(p.xz+d*t).r;if(s>3.)break;t+=max(3.,-s*.96+3.);}
  if(s<=0.||te>1.2)return vec4(0.);vec2 q=p.xz+d*t;float n=texture2D(uNoise,q*.0105).g,m=texture2D(uNoise,q*.043).r,m2=texture2D(uNoise,vec2(q.x*.19+q.y*.07,q.y*.17+t*te*.11)).g,h=t*te,th=(1.2+15.*smoothstep(.34,.62,n))*(.50+.72*m+.42*m2);
  vec3 g=mix(vec3(.050,.068,.024),vec3(.085,.105,.036),m);g=mix(g,mix(vec3(.19,.10,.025),vec3(.17,.13,.035),m),uFall*.85);float bare=1.-uLeafW;g=mix(g,vec3(.085,.075,.066),bare);
  vec3 c=g*(uHor*.75+uSunC*1.15*(.35+.65*max(dot(-normalize(vec3(d.x,0.,d.y)),uSunD),0.))*(.5+.6*clamp(h/th,0.,1.)));c=mix(c,vec3(.30,.26,.18)*(.3+uHor*.6),1.-smoothstep(.2,1.1,h));return vec4(haze(c,vec3(q.x,h,q.y),p),(1.-smoothstep(th*.66,th*1.16,h))*mix(1.,.45,bare)*mix(.55,1.,smoothstep(12.,70.,t)));}
#ifdef SSR
// a képen látható tárgyak tükörképe: a visszavert sugarat a már kész kép mélységén vezetjük végig
uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 uNf;uniform mat4 uVP;
float lz(float d){float z=d*2.-1.;return 2.*uNf.x*uNf.y/(uNf.y+uNf.x-z*(uNf.y-uNf.x));}
vec4 ssr(vec3 p,vec3 r,float l){float st=.22+l*.010,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=st*(.75+.5*j),t0=0.;for(int i=0;i<20;i++){vec4 c=uVP*vec4(p+r*t,1.);if(c.w<=0.)break;vec2 u=c.xy/c.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zs=lz(textureLod(tD,u,0.).r);
    if(c.w>zs&&c.w-zs<st*1.7+t*.10){float a=t0,b=t;for(int k=0;k<4;k++){float m=(a+b)*.5;c=uVP*vec4(p+r*m,1.);u=c.xy/c.w*.5+.5;if(c.w>lz(textureLod(tD,u,0.).r))b=m;else a=m;}vec2 e=min(u,1.-u);vec2 o=vec2(.9,1.1)/vec2(textureSize(tC,0));vec3 k=textureLod(tC,u+o,0.).rgb+textureLod(tC,u-o,0.).rgb+textureLod(tC,u+vec2(o.x,-o.y),0.).rgb+textureLod(tC,u+vec2(-o.x,o.y),0.).rgb;return vec4(min(k*.25,vec3(3.)),smoothstep(0.,.07,e.x)*smoothstep(0.,.05,e.y)*(1.-smoothstep(90.,150.,t)));}t0=t;t+=st;st*=1.20;}return vec4(0.);}
#endif
void main(){vec3 v=uCam-vWp;float l=length(v);v/=l;vec2 p=vWp.xz;vec3 s=sdf(p);vec2 uv=(p-vec2(${X0}.,${Z0}.))/vec2(${O.W}.,${O.H}.);float d=min(s.r,min(s.g,s.b));vec2 e=min(uv,1.-uv);if(min(e.x,e.y)<0.){d=-60.;s.r=-60.;}
  if(uFlood<.5&&d>16.)discard;if(uFlood>.5&&vDep<.004)discard;float riv=smoothstep(4.,-60.,s.r);
  // vízmélység a meder alakjából
  float dep=uFlood>.5?vDep:max(max(.35-s.r*(s.r<0.?.11:.075),.30-s.g*(s.g<0.?.13:.11)),.05-s.b*.06);
  vec2 f=vec2(.022,.004)*mix(.25,1.,max(riv,uFlood*.6));float t=uTime;vec2 w=texture2D(uWave,p*.031-f*t).rg+texture2D(uWave,p*.083+vec2(.01,-.02)*t-f*t*1.6).rg-1.;vec2 w2=texture2D(uWave,p*.0061-f*t*.3).rg+texture2D(uWave,p*.0017-f*t*.1).rg-1.;
  // széljárta és sima foltok váltakoznak
  float wind=mix(.40,1.35,smoothstep(.30,.68,texture2D(uNoise,p*.0021-f*t*.05+vec2(t*.0012,0.)).r));w=w*(1.-smoothstep(150.,1400.,l))*.9*wind+w2*.8;w+=(texture2D(uWave,p*.34-f*t*6.).rg-.5)*.6*wind*(1.-smoothstep(12.,90.,l));w+=(texture2D(uWave,p*.97+vec2(.05,.03)*t).rg-.5)*.35*wind*(1.-smoothstep(6.,34.,l));
  float amp=mix(.050,.100,riv)*(1.-smoothstep(600.,7000.,l)*.75)*smoothstep(-.1,.7,dep);vec3 n=normalize(vec3(w.x*amp,1.,w.y*amp));vec3 r=reflect(-v,n);r.y=abs(r.y)+.012;r=normalize(r);float nv=max(dot(n,v),0.),fr=.022+.93*pow(1.-nv,4.4);
  float cs=cloudSh(vWp);vec3 lit=.20+uHor*.72+uSunC*.30*max(uSunD.y,0.)*cs;vec3 deep=mix(vec3(.026,.056,.046),vec3(.165,.128,.075),uMud);vec3 shal=mix(vec3(.112,.122,.070),vec3(.225,.170,.100),uMud);vec3 c=mix(shal,deep,1.-exp(-dep*(uFlood>.5?.9:.62)))*lit;
  float sw=texture2D(uNoise,p*vec2(.0008,.0022)-f*t*.02).r;c*=.84+.34*sw;
  vec3 sk=skyc(r);vec4 cl=pan(r,1.5+2.5*smoothstep(200.,5000.,l));sk=sk*cl.a+cl.rgb;if(uFlood<.5&&l<6000.){vec4 bk=bank(vWp,r);sk=mix(sk,bk.rgb,bk.a*(1.-smoothstep(3000.,6000.,l)));}
  #ifdef SSR
  if(l<420.){vec4 q=ssr(vWp,r,l);sk=mix(sk,q.rgb,q.a*(1.-smoothstep(260.,420.,l)));}
  #endif
  c=mix(c,sk,fr);float sp=max(dot(r,uSunD),0.);c+=uSunC*cs*(pow(sp,520.)*3.0+pow(sp,70.)*.13)*(1.-uIce*.6);
  float al=uFlood>.5?clamp(vDep*3.2,0.,1.)*.96:smoothstep(.0,.42,dep+.03*sin(t*.9+p.x*.21+p.y*.17));
  // a partot nyaldosó víz keskeny, világos szegélye
  if(uFlood<.5&&l<260.){float fo=smoothstep(.16,.03,abs(dep-.10-.05*sin(t*.8+p.x*.13)))*smoothstep(.42,.66,texture2D(uNoise,p*.16+t*.012).g)*(1.-smoothstep(120.,260.,l));c=mix(c,vec3(.62,.62,.56)*lit,fo*.35);al=max(al,fo*.35);}
  if(uFlood>.5){float fo=(1.-smoothstep(.0,.35,vDep))*.35+(1.-smoothstep(0.,1.3,vAge))*.55;float k=texture2D(uNoise,p*.09+t*.02).g*.6+texture2D(uNoise,p*.31-t*.03).b*.4;c=mix(c,vec3(.62,.57,.47)*lit,smoothstep(.42,.62,k)*fo);}
  if(uIce>.01&&d<8.){vec2 q=(p-vec2(1.5,.3)*t)/26.;vec2 ip=floor(q),fp=fract(q);float a=9.,b=9.;vec2 id=ip;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),g=o+h2(ip+o)-fp;float D=dot(g,g);if(D<a){b=a;a=D;id=ip+o;}else if(D<b)b=D;}float g=sqrt(b)-sqrt(a),h=h2(id+3.).x;float px=l/900.;float ic=step(h,uIce)*smoothstep(.05,.09+px*.06,g);vec3 col=vec3(.70,.78,.85)*(.18+uHor*.75+uSunC*.42*max(uSunD.y,.0)*cs)*(.82+.26*texture2D(uNoise,p*.05).g)*mix(.72,1.,smoothstep(.08,.3,g));c=mix(c,col,ic);al=max(al,ic);}
  c=haze(c,vWp,uCam);gl_FragColor=vec4(c,al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const LEAFW={value:1};
export function water(low,ss){const g=new THREE.Group(),nx=512,nz=256;
  const mk=(fl,vert,at)=>new THREE.ShaderMaterial({uniforms:{...U,...L,uFlood:{value:fl},uMud:{value:fl?.85:0},uLeafW:LEAFW,...ss?.u},defines:{BS:low?4:8,...(ss?{SSR:1}:{})},vertexShader:vert,fragmentShader:'uniform float uLeafW;'+WATER,transparent:true,depthWrite:!fl});
  {const p=[],I=[];const id=new Map(),V=(i,j)=>{const k=j*9999+i;if(!id.has(k)){id.set(k,p.length/3);p.push(X0+i*GC,0,Z0+j*GC)}return id.get(k)},st=2;for(let j=0;j<nz;j+=st)for(let i=0;i<nx;i+=st){let ok=false;for(let b=0;b<=st&&!ok;b++)for(let a=0;a<=st;a++){const x=X0+(i+a)*GC,z=Z0+(j+b)*GC;if(shore(x,z,0)<50||shore(x,z,1)<50||shore(x,z,2)<45){ok=true;break}}if(!ok)continue;const a=V(i,j),b=V(i+st,j),c=V(i,j+st),d=V(i+st,j+st);I.push(a,c,b,b,c,d)}
    // a Duna folytatása a kidolgozott részen túl, nyugat és kelet felé
    const ext=(sx)=>{const x=sx*O.W/2;let z0=1e9,z1=-1e9;for(let z=-3000;z<4000;z+=20)if(shore(x*.999,z,0)<0){z0=Math.min(z0,z);z1=Math.max(z1,z)}if(z0>z1)return;const o=p.length/3,n=14;for(let k=0;k<=n;k++){const X=x+sx*k*900,c=(z0+z1)/2-sx*0+Math.sin(k*.7)*500*Math.min(1,k/3)-(sx>0?k*160:-k*40),w=(z1-z0)/2+30;p.push(X,6*Math.min(1,k/2)+.4*k,c-w,X,6*Math.min(1,k/2)+.4*k,c+w);if(k){const a=o+(k-1)*2;if(sx>0)I.push(a,a+1,a+2,a+1,a+3,a+2);else I.push(a,a+2,a+1,a+1,a+2,a+3)}}};ext(-1);ext(1);
    const G1=new THREE.BufferGeometry();G1.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));G1.setIndex(I);const m=mk(0,'uniform float uLev;varying vec3 vWp;varying float vDep,vAge;void main(){vec3 p=position;p.y+=uLev;vDep=1.;vAge=9.;vWp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}');const q=new THREE.Mesh(G1,m);q.frustumCulled=false;q.renderOrder=1;if(ss)q.onBeforeRender=()=>ss.grab();g.add(q);g.userData.river=m}
  // árvíz: minden pont tudja, mikor ér oda a víz
  {const p=[],A=[],Gd=[],I=[],id=new Map(),st=low?2:1,ar=(i,j,k)=>G.f[(Math.min(FH-1,j)*FW+Math.min(FW-1,i))*4+k];const V=(i,j)=>{const k=j*9999+i;if(!id.has(k)){id.set(k,p.length/3);const x=X0+i*GC,z=Z0+j*GC;p.push(x,0,z);const g=[0,1,2].map(k=>{let m=255;for(let b=-1;b<1;b++)for(let a=-1;a<1;a++)m=Math.min(m,ar(Math.max(0,i+a),Math.max(0,j+b),k));return m>250?9999:m/250});A.push(...g);Gd.push(height(x,z))}return id.get(k)};
    for(let j=0;j<nz;j+=st)for(let i=0;i<nx;i+=st){let ok=false;for(let b=-1;b<=st&&!ok;b++)for(let a=-1;a<=st;a++)for(let k=0;k<3;k++)if(ar(Math.max(0,i+a),Math.max(0,j+b),k)<=250)ok=true;if(!ok)continue;const a=V(i,j),b=V(i+st,j),c=V(i,j+st),d=V(i+st,j+st);I.push(a,c,b,b,c,d)}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));q.setAttribute('aA',new THREE.BufferAttribute(new Float32Array(A),3));q.setAttribute('aG',new THREE.BufferAttribute(new Float32Array(Gd),1));q.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));
    const m=mk(1,`attribute vec3 aA;attribute float aG;uniform vec3 uFl,uFlv;varying vec3 vWp;varying float vDep,vAge;
      float D(float t,float a,float lv){return t<0.?-1.:min(lv-aG,(t-a)*26.);}
      void main(){vec3 a=vec3(D(uFl.x,aA.x,uFlv.x),D(uFl.y,aA.y,uFlv.y),D(uFl.z,aA.z,uFlv.z));float d=max(a.x,max(a.y,a.z));vAge=9.;if(uFl.x>=0.&&d==a.x)vAge=(uFl.x-aA.x)*30.;else if(uFl.y>=0.&&d==a.y)vAge=(uFl.y-aA.y)*30.;else if(uFl.z>=0.)vAge=(uFl.z-aA.z)*30.;vDep=d;vec3 p=position;p.y=aG+max(d,-1.2);vWp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`);const w=new THREE.Mesh(q,m);w.frustumCulled=false;w.renderOrder=2;g.add(w);g.userData.flood=w}
  g.userData.tick=()=>{const f=L.uFl.value;g.userData.flood.visible=f.x>=0||f.y>=0||f.z>=0};return g}
export{rng,smooth};
