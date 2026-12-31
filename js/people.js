// Emberek és állatok: kódból formált figurák. Előre: +z, fel: +y, 1 egység = 1 m.
// A mozgást a csúcsponti árnyaló végzi (csípő, térd, váll, könyök, fej, köpeny); az arc, a redők és a szövet a képpont-árnyalóban készül.
// Az öltözetek a korra jellemzőek, de elképzeltek; az arcok senkit sem ábrázolnak.
import * as THREE from 'three';
import {skin,TOOLS,COL,BN} from './work.js';
import {bor} from './beasts.js';
const {sin,cos,abs,max,min,PI,hypot,pow,sign,sqrt}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
// anyagok (aS.x): 0 szövet, 1 bőr, 2 haj, 3 fém, 4 láncing, 5 bőráru és fa, 6 az egyed saját színe, 7 arc, 8 pettyes kendő, 10 gyapjú, toll, szőr
export const MAT={cloth:0,skin:1,hair:2,metal:3,mail:4,leather:5,tint:6,face:7,dots:8};
// redők (aTg.w): végtagon haránt ráncok, lelógó ruhán hosszú redők, rakott szoknyán hajtások (itt az aUv.x egy egysége egy hajtás)
const RA=k=>.3*clamp(k),DR=k=>.36+.28*clamp(k),PL=k=>.71+.28*clamp(k);
const cache={},rgb=h=>cache[h]||(cache[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},mx=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// simított táblázat: sorok [kulcs, érték, érték...], növekvő kulccsal
const tab=(T,y)=>{let i=0;const n=T.length;while(i<n-2&&T[i+1][0]<y)i++;const A=T[i?i-1:0],B=T[i],C=T[i+1],D=T[i<n-2?i+2:n-1],h=C[0]-B[0],q=(y-B[0])/h,t=q<0?0:q>1?1:q,t2=t*t,t3=t2*t,b=2*t3-3*t2+1,e=t3-2*t2+t,f=t3-t2,N=B.length,o=new Array(N-1);for(let k=1;k<N;k++){const d=C[k]-B[k],m0=i?(C[k]-A[k])/(C[0]-A[0])*h:d,m1=i<n-2?(D[k]-B[k])/(D[0]-B[0])*h:d;o[k-1]=B[k]*b+m0*e+C[k]*(1-b)+m1*f}return o};
const lin=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
class Sculpt{constructor(q,met=0){this.q=q;this.met=met;this.hi=q>.6;this.p=[];this.n=[];this.c=[];this.m=[];this.a=[];this.w=[];this.z=[];this.t=[];this.f=[];this.u=[];this.i=[];this.part=0;this.piv=0;this.xf=null;this.still=false;this.rig=null;this.k=0}
  seg(n){return max(4,Math.round(n*this.q))}
  // paraméteres felület: f(u,v)->[x,y,z]; nu, nv: osztás 0..1 között, vagy a paraméterek listája; col: szín | f(u,v,p)->[szín, anyag?, árnyalat?]
  // uv: [szélesség, hossz] méterben vagy f(u,v); fo: redő (szám vagy f(u,v)); w: ízületi súlyok f(u,v)->[csípő/váll/fej, térd/könyök]; in: belső pont a kifelé néző oldalhoz
  patch(f,nu,nv,col,mat,{wrap=false,uv=null,fo=0,w=null,keep=false,ctr=null,tg=null,flow=null}={}){const us=Array.isArray(nu)?nu:lin(0,1,nu),vs=Array.isArray(nv)?nv:lin(0,1,nv),NU=us.length-1,NV=vs.length-1,o=this.p.length/3,dup=wrap&&(!!fo||!!uv),W=wrap&&!dup?NU:NU+1,P=[],Q=[],so=this.k*.37,to=(this.k++)*.61;
    if(!uv)uv=[.3,.3];
    for(let j=0;j<=NV;j++)for(let i=0;i<W;i++){const u=us[i],v=vs[j];let q=f(u,v);if(this.xf)q=this.xf(q);P.push(q);let c=col,m=mat,s=1;if(typeof col==='function'){const r=col(u,v,q);if(Array.isArray(r)){c=r[0];if(r[1]!=null)m=r[1];if(r[2]!=null)s=r[2]}else c=r}const k=rgb(c);this.c.push(k[0]*s,k[1]*s,k[2]*s);this.m.push(m);this.a.push(this.still?0:this.part);this.z.push(this.piv);const g=w?w(u,v):[1,1];this.w.push(g[0],g[1]);this.f.push(typeof fo==='function'?fo(u,v):fo);const t=typeof uv==='function'?uv(u,v,q):[u*uv[0]+so,v*uv[1]+to];Q.push(t);this.p.push(q[0],q[1],q[2])}
    const N=P.map(()=>[0,0,0]),I=[],tri=(a,b,c)=>{const p=P[a],q=P[b],r=P[c],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],X=r[0]-p[0],Y=r[1]-p[1],Z=r[2]-p[2],l=y*Z-z*Y,m=z*X-x*Z,n=x*Y-y*X;if(l*l+m*m+n*n<1e-20)return;I.push([a,b,c]);for(const k of[a,b,c]){const o=N[k];o[0]+=l;o[1]+=m;o[2]+=n}};for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*W+i,b=j*W+(i+1)%(W===NU?NU:1e9),c=a+W,d=b+W;tri(a,b,c);tri(b,d,c)}
    if(dup)for(let j=0;j<=NV;j++){const a=N[j*W],b=N[j*W+NU];for(let k=0;k<3;k++)a[k]=b[k]=a[k]+b[k]}
    // a normális kifelé nézzen
    let g=0;if(!keep)for(let j=0;j<=NV;j++)for(let i=0;i<W;i++){const k=j*W+i,c=ctr?ctr(j):[0,P[k][1],0];g+=dot(N[k],sub(P[k],c))}const F=g<0?-1:1;
    // érintő az u irányban; a hossz menti koordináta előjele olyan, hogy (érintő, normális × érintő) jobbsodrású legyen
    let h=0;const TT=[];for(let j=0;j<=NV;j++)for(let i=0;i<W;i++){const k=j*W+i,l=wrap?j*W+(i-1+NU)%NU:j*W+max(0,i-1),r=wrap?j*W+(i+1)%NU:j*W+min(NU,i+1),n=norm(F>0?N[k]:[-N[k][0],-N[k][1],-N[k][2]]),t=flow?norm(cross(n,sub(P[k],flow))):norm(sub(P[r],P[l]));TT.push(t);const dv=sub(P[min(NV,j+1)*W+i],P[max(0,j-1)*W+i]);h+=dot(cross(n,t),dv);this.n.push(n[0],n[1],n[2])}
    const H=h<0?-1:1;for(let k=0;k<P.length;k++){const t=tg||TT[k];this.t.push(t[0],t[1],t[2]);this.u.push(Q[k][0],typeof uv==='function'&&tg?Q[k][1]:Q[k][1]*H)}
    for(const t of I)F>0?this.i.push(t[0]+o,t[1]+o,t[2]+o):this.i.push(t[0]+o,t[2]+o,t[1]+o)}
  // cső pontsoron: rad = [oldalirány, mélység] gyűrűnként; nrm: a hajlás síkjának normálisa (így nem csavarodik)
  tube(pts,rad,n,col,mat,{ref=[0,0,1],nrm=null,fold=null,sub:sb=1,fo=0,w=null}={}){let P=pts,R=rad;const k=max(1,Math.round(sb*(this.hi?1:.5)));if(k>1){const A=[],B=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<P.length-1;i++)for(let j=0;j<k;j++){const t=j/k,g=(X,d)=>cr(X[max(0,i-1)][d],X[i][d],X[i+1][d],X[min(P.length-1,i+2)][d],t);A.push([g(P,0),g(P,1),g(P,2)]);B.push([max(.0005,g(R,0)),max(.0005,g(R,1))])}A.push(P[P.length-1]);B.push(R[R.length-1]);P=A;R=B}
    const L=P.length,F=P.map((_,i)=>{const t=norm(sub(P[min(L-1,i+1)],P[max(0,i-1)])),u=nrm?norm(add(nrm,t,-dot(nrm,t))):norm(cross(ref,t)),v=cross(t,u);return[u,v]}),s=this.seg(n);let len=0,rm=0;const S=P.map((p,i)=>{if(i)len+=hypot(p[0]-P[i-1][0],p[1]-P[i-1][1],p[2]-P[i-1][2]);rm+=(R[i][0]+R[i][1])/2/L;return len});const x=this.xf,C=P.map(p=>x?x(p):p),so=this.k*.37,to=this.k*.61;
    this.patch((u,v)=>{const i=Math.round(v*(L-1)),a=u*2*PI,[U,V]=F[i],f=fold?1+fold(a,v):1,x=cos(a)*R[i][0]*f,y=sin(a)*R[i][1]*f,p=P[i];return[p[0]+U[0]*x+V[0]*y,p[1]+U[1]*x+V[1]*y,p[2]+U[2]*x+V[2]*y]},s,L-1,typeof col==='function'?(u,v,p)=>col(u*2*PI,v,p):col,mat,{wrap:true,fo:typeof fo==='function'?(u,v)=>fo(u*2*PI,v):fo,w:w?(u,v)=>w(v,P[Math.round(v*(L-1))]):null,uv:fo||mat===MAT.hair||this.met?(u,v)=>[u*2*PI*rm+so,S[Math.round(v*(L-1))]+to]:null,ctr:j=>C[j]})}
  ball(c,r,col,mat,n=10,opt){const R=Array.isArray(r)?r:[r,r,r],C=this.xf?this.xf(c):c;this.patch((u,v)=>{const a=u*2*PI,b=v*PI;return[c[0]+R[0]*sin(b)*cos(a),c[1]-R[1]*cos(b),c[2]+R[2]*sin(b)*sin(a)]},this.seg(n),max(4,Math.round(n*.6*this.q)),col,mat,{wrap:true,ctr:()=>C,...opt})}
  // utólagos árnyékolás a megadott ponttól kezdve: f(hely, normális) -> szorzó
  ao(from,f){for(let i=from;i<this.m.length;i++){const k=i*3,g=f([this.p[k],this.p[k+1],this.p[k+2]],[this.n[k],this.n[k+1],this.n[k+2]]);this.c[k]*=g;this.c[k+1]*=g;this.c[k+2]*=g}}
  // tömör tárolás: szín gyök alatt (0..2), irányok 8 biten
  geo(){const g=new THREE.BufferGeometry(),n=this.m.length,N=new Int8Array(n*4),T=new Int8Array(n*4),C=new Uint8Array(n*4),S=new Uint8Array(n*4),b=x=>Math.round(clamp(x,-1,1)*127);
    for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[i*4+k]=b(this.n[i*3+k]);T[i*4+k]=b(this.t[i*3+k]);C[i*4+k]=Math.round(sqrt(clamp(this.c[i*3+k]/2))*255)}T[i*4+3]=b(this.f[i]);S[i*4]=this.m[i];S[i*4+1]=this.a[i];S[i*4+2]=Math.round(clamp(this.w[i*2])*255);S[i*4+3]=Math.round(clamp(this.w[i*2+1])*255)}
    const A=(k,a,s,z=false)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,z));A('position',new Float32Array(this.p),3);A('normal',N,4,true);A('aTg',T,4,true);A('aC',C,4,true);A('aS',S,4);A('aUv',new Float32Array(this.u),2);A('aPz',new Float32Array(this.z),1);if(this.rig){const B=new Uint8Array(n*4);for(let i=0;i<n;i++){const r=this.rig(this.a[i],this.w[i*2],this.w[i*2+1],this.p[i*3],this.p[i*3+1],this.p[i*3+2]);B.set([r[0],r[1],r[2],0],i*4);S[i*4+2]=Math.round(clamp(r[3])*255);S[i*4+3]=Math.round(clamp(r[4])*255)}A('aB',B,4)}g.setIndex(this.i);return g}}
// --- fej: [magasság, oldal, elöl (orr nélkül), hátul]
const HEAD=[[1.500,.026,.077,.058],[1.508,.0385,.0930,.064],[1.516,.0460,.0970,.067],[1.526,.0520,.0960,.072],[1.534,.0560,.0935,.076],[1.546,.0610,.0945,.082],[1.5625,.0655,.0940,.088],[1.583,.0702,.0918,.094],[1.602,.0737,.0903,.098],[1.6195,.0757,.0905,.100],[1.635,.0766,.0950,.101],[1.648,.0769,.0955,.101],[1.668,.0757,.0920,.099],[1.688,.0710,.0835,.092],[1.706,.0605,.0690,.079],[1.720,.0435,.0490,.057],[1.730,.0230,.0260,.030],[1.7335,.0010,.0010,.001]];
// orr: [magasság, kiugrás, félszélesség, élesség]
const NOSE=[[1.5640,0,.0125,.3],[1.5680,.0020,.0130,.35],[1.5710,.0110,.0140,.40],[1.5760,.0200,.0168,.34],[1.5820,.0222,.0172,.18],[1.5900,.0192,.0150,.12],[1.6000,.0148,.0126,.12],[1.6100,.0098,.0112,.15],[1.6195,.0052,.0105,.15],[1.6280,.0014,.0105,.15],[1.6360,0,.0100,.15]];
const LIPS=[[1.5340,-.0012],[1.5400,.0022],[1.5450,.0034],[1.5482,.0004],[1.5495,.0002],[1.5520,.0030],[1.5570,.0026],[1.5625,0]];
const headR=y=>tab(HEAD,clamp(y,1.5,1.7335));
const headP=(a,y,off=0)=>{const[rx,f,b]=headR(y),s=sin(a);return[cos(a)*(rx+off),y,s*((s>0?f:b)+off)+.008]};
// az arc felszíne; t: szög elölről, bal és jobb felé; g: {fem, kid}
const faceP=(t,y,g={},off=0)=>{let[rx,f,b]=headR(y);const j=1-sm(1.535,1.60,y),e=g.kid?.09:g.fem?.075:0;rx*=1-e*j;if(g.kid)rx*=1+.055*Math.exp(-pow((y-1.578)/.022,2));if(g.fem||g.kid)f-=.0015*sm(1.615,1.635,y)*(1-sm(1.65,1.68,y));const s=cos(t),c=sin(t),p=mix(2,2.38,sm(1.700,1.655,y)*sm(1.500,1.52,y)),x=(rx+off)*sign(c)*pow(abs(c),2/p);let z=s>0?(f+off)*pow(s,2/p):-(b+off)*pow(-s,1);
  if(s>0){const X=abs(x),G=(a,r)=>pow((X-a)/r,2),Y=(a,r)=>pow((y-a)/r,2);
    if(y>1.564&&y<1.636){const[h,w,k]=tab(NOSE,y);z+=h*(g.kid?.55:g.fem?.82:1)*(1-sm(k*w,w*(g.fem?.94:1.02),X));
      z+=.0037*Math.exp(-G(.0105,.0055)-Y(1.574,.005))-.0014*Math.exp(-G(.008,.003)-Y(1.570,.0025))}
    z-=.0082*Math.exp(-G(.0300,.0175)-Y(1.6200,.0115));z+=.0060*Math.exp(-G(.0315,.0125)-Y(1.6190,.0082));
    z+=.00175*Math.exp(-G(.031,.015)-Y(1.626,.0026))+.0011*Math.exp(-G(.031,.016)-Y(1.614,.0022)); // szemgödör, szemgolyó
    if(!g.fem&&!g.kid)z+=.0022*Math.exp(-G(.026,.022)-Y(1.6370,.0065));                                     // szemöldökív
    z+=.0030*Math.exp(-G(.050,.017)-Y(1.5960,.0125));z-=(g.kid?-.0035:.0016)*Math.exp(-G(.044,.014)-Y(1.5640,.0140)); // járomcsont, orca
    if(y>1.533&&y<1.563)z+=tab(LIPS,y)[0]*(1-sm(.008,.026,X))-.0018*Math.exp(-G(.022,.005)-Y(1.549,.004));
    z+=.0012*Math.exp(-G(.004,.003)-Y(1.562,.005));z+=.0012*Math.exp(-G(0,.013)-Y(1.5150,.0085))}                  // ajkak, áll
  return[x,y,z+.008]};
// a koponya fölött k méterrel: a fejtetőn felfelé, oldalt kifelé
const overP=(t,y,g,k)=>{const e=clamp((min(y,1.7335)-1.648)/.0860),p=faceP(t,min(y,1.7335),g,k*sqrt(1-e*e));p[1]+=k*e;return p};
const FT=[0,2.4,4.5,6.6,9.5,13,17.5,21,24,27,31,37,41,47,54,60,69,76,94,114].map(d=>d*PI/180),FY=[1.5130,1.5035,1.5085,1.516,1.526,1.534,1.5405,1.5455,1.5487,1.5520,1.5570,1.5625,1.5675,1.5710,1.5760,1.5825,1.5915,1.6015,1.609,1.6140,1.617,1.6195,1.623,1.6260,1.6295,1.6350,1.6460,1.6620,1.6820,1.7050];
const FTl=[0,8,17,29,46,76,112].map(d=>d*PI/180),FYl=[1.5130,1.5035,1.516,1.534,1.5487,1.5650,1.5775,1.5900,1.6070,1.6195,1.6350,1.6620,1.7000];
const both=a=>[...a.slice(1).reverse().map(x=>-x),...a];
// hajvonal: [szög elölről, a haj alsó széle]
const LINE={rov:[[0,1.6870],[.55,1.6850],[.90,1.6720],[1.08,1.6400],[1.24,1.6040],[1.42,1.6120],[1.62,1.6340],[1.90,1.6060],[2.40,1.5640],[3.1416,1.5460]],
  ful:[[0,1.6800],[.50,1.6760],[.85,1.6590],[1.05,1.6200],[1.25,1.5720],[1.60,1.5560],[2.20,1.5380],[3.1416,1.5240]],
  fon:[[0,1.6890],[.50,1.6850],[.90,1.6680],[1.15,1.6400],[1.35,1.6180],[1.60,1.6290],[1.90,1.6040],[2.40,1.5660],[3.1416,1.5360]]};
function hairShell(S,g,kind,hair,hat){const hi=S.hi,L=LINE[kind],th=kind==='rov'?[.0115,.0085]:kind==='ful'?[.0130,.0140]:[.009,.008],nu=hi?44:16,nv=hi?[0,.12,.25,.40,.56,.70,.82,.90,.955,1]:[0,.25,.55,.85,1],ph=hair.charCodeAt(1)*.7+hair.charCodeAt(3);
  S.patch((u,v)=>{const t=(u*2-1)*PI,d=abs(t),e=tab(L,d)[0]+(kind==='fon'?0:.0035*sin(t*2+ph)+.0030*sin(t*9+ph)*(d>.9?1.5:1)),y=e+(1.7335-e)*cos(v*PI/2),w=sm(0,.35,v),k=mix(th[0],th[1],sm(1.69,1.62,y))*(hat&&y>1.655?.45:1)*mix(kind==='ful'?.37:.25,1,sm(0,kind==='ful'?.018:.023,y-e))+(kind==='fon'?0:.00135)*sin(t*11+y*40+ph)*w;return overP(t,y,g,k)},nu,nv,(u,v)=>[hair,MAT.hair,kind==='fon'&&abs(u-.5)<.02&&v>.2?.5:1],MAT.hair,{wrap:true,fo:(u,v)=>{const e=tab(L,abs(u*2-1)*PI)[0];return .68*sm(kind==='fon'?.011:.009,.0001,(1.7335-e)*cos(v*PI/2))},...(kind==='fon'?{flow:[0,1.552,-.098],uv:(u,v,p)=>{const q=sub(p,[0,1.552,-.098]);return[Math.atan2(abs(q[0]),q[1]*.84-q[2]*.54)*.085+ph,hypot(...q)*.8]}}:{uv:(u,v)=>[u*.52+ph,v*.22]})})}
// hosszú, kibontott haj középen elválasztva, hátul a lapockáig
function hairLong(S,g,hair,lo){const hi=S.hi,ph=hair.charCodeAt(2),Y=hi?[1.7335,1.7315,1.724,1.709,1.688,1.660,1.630,1.598,1.565,1.530,1.495,1.460,1.425,1.39,1.36]:[1.7335,1.722,1.690,1.640,1.585,1.530,1.470,1.41,1.36],D=[[1.34,1.92],[1.42,1.80],[1.47,1.62],[1.52,1.38],[1.57,1.16],[1.61,1.02],[1.645,.80],[1.67,.46],[1.688,.10],[1.70,.02],[1.7335,.02]],B=[[1.34,.070,.020,.150],[1.38,.086,.026,.142],[1.42,.092,.036,.124],[1.46,.093,.052,.096],[1.50,.091,.072,.056],[1.54,.0885,.090,.022],[1.57,.088,.103,.004]],k0=(1.7335-lo)/(1.7335-1.36);
  S.patch((u,v)=>{const y1=1.7335-(1.7335-v)*k0,y=max(1.34,v),o=tab(D,y)[0],a=o+u*(2*PI-2*o),t=a>PI?a-2*PI:a,wv=(.004+.004*sm(1.6,1.4,y))*sin(t*9+y*26+ph)+.003*sin(t*17+ph),w=sm(1.7335,1.70,y);let p;if(y>=1.57)p=overP(t,y,g,.0135+wv*w);else{const[rx,rz,cz]=tab(B,y),m=sm(1.50,1.57,y);p=[sin(t)*(rx+wv),y,cos(t)*(rz+wv)-cz];if(m>0)p=mx(p,faceP(t,y,g,.0135+wv),m*.6)}return[p[0],y1+(p[1]-y),p[2]]},hi?26:12,Y,(u,v)=>[hair,MAT.hair,mix(.80,1,sm(1.4,1.6,v))*(min(u,1-u)<.03&&v>1.66?.6:1)],MAT.hair,{uv:(u,v)=>[u*.5+ph,v*.9],w:(u,v)=>[sm(1.375,1.52,1.7335-(1.7335-v)*k0),1]})}
function head(S,{hair='#3b2a1c',beard=false,skin='#c08d68',g={},style='ful',ears=true,hat=false,neck=true,lo=1.40}={}){S.part=9;const hi=S.hi,hs=rgb(hair).map(x=>sqrt(clamp(x))),kind=g.kid?.9:g.fem?.6:beard?.15:.3;
  // arc: a vonásokat a képpont-árnyaló rajzolja rá, saját koordinátában
  S.patch((t,y)=>{if(y===1.513){const p=faceP(t,1.5085,g);return[p[0]*.80,1.5135,(p[2]-.008)*.55-.002]}return faceP(t,y,g)},both(hi?FT:FTl),hi?FY:FYl,(t,y)=>{const d=abs(t);return[skin,MAT.face,(y===1.513?.42:y<1.506?.62:1)*(y>1.60&&y<1.634&&d>.12&&d<.62?.93:1)*mix(1,.84,sm(1.35,1.75,d))]},MAT.face,{uv:(t,y)=>[faceP(t,y===1.513?1.5085:y,g)[0],y-1.6195],tg:hs,fo:kind});
  if(neck){const n=g.kid?.90:g.fem?.86:1;S.tube([[0,1.425,-.024],[0,1.470,-.017],[0,1.505,-.009],[0,1.560,-.004]],[[.0640,.0650],[.0575,.0585],[.0540,.0560],[.0540,.0600]].map(r=>r.map(x=>x*n)),hi?14:7,(a,v)=>[skin,MAT.skin,mix(.93,.66,sm(.25,.85,v))],MAT.skin,{sub:hi?2:1,w:v=>[sm(.05,.9,v),1]})}
  if(ears)for(const s of[-1,1])S.patch((u,v)=>{const a=u*2*PI,r=sin(v*PI*.5),k=1-v,oy=cos(a)*.0300*r*(cos(a)<0?.92:1),oz=sin(a)*.0175*r;return[s*(.0740+.0125*pow(k,.8)-(v<.45?.0045*(1-v/.45):0)-oz*.34),1.6040+oy,-.006+oz-oy*.16]},hi?9:6,hi?[0,.42,.62,.85,1]:[0,.6,1],(u,v)=>[skin,MAT.skin,v<.35?.62:v<.5?.95:1.04],MAT.skin,{wrap:true});
  if(ears&&hi)for(const s of [-1,1]){
    // A fülkagyló pereme mögött árnyék, a fülcimpa lekerekített.
    S.ball([s*.081,1.604,-.004],[.0036,.013,.0085],skin,MAT.skin,8);
    const rim=lin(-.75,3.98,12).map(a=>[s*(.083-.004*cos(a)),1.605+.024*sin(a),-.005+.012*cos(a)-.003*sin(a)]);
    S.tube(rim,rim.map(()=>[.0031,.0032]),5,skin,MAT.skin,{nrm:[1,0,0]});
  }
  if(style==='hosszu')hairLong(S,g,hair,lo);else if(LINE[style])hairShell(S,g,style,hair,hat);
  if(beard){const yt=[[0,1.5425],[.17,1.5430],[.29,1.5520],[.42,1.5640],[.70,1.5680],[1.0,1.5800],[1.20,1.6020],[1.34,1.6200]],yb=[[0,1.4800],[.40,1.4850],[.80,1.4990],[1.10,1.5140],[1.34,1.5480]],ph=hair.charCodeAt(1);
    S.patch((u,v)=>{const t=(u*2-1)*1.34,d=abs(t),a=tab(yt,d)[0],b=tab(yb,d)[0]+.0025*sin(t*13+ph),y=mix(a,b,v),k=v<=0?-.0015:v>=1?-.026:.0040+.0125*sin(min(1,v*1.15)*PI*.72)*(1-.35*sm(.9,1.34,d))+.0016*sin(t*15+v*4+ph),p=faceP(t,max(1.5120,y),g,k);return[p[0],y,p[2]]},hi?22:10,hi?[0,.12,.32,.55,.78,.93,1]:[0,.3,.7,1],(u,v)=>[hair,MAT.hair,v>.95?.45:1],MAT.hair,{uv:(u,v)=>[u*.30+ph,v*.09],fo:(u,v)=>max(sm(.30,0,v),sm(.80,1,abs(u*2-1)),sm(.86,.95,v)*.45)*.85});
    if(hi)for(const s of[-1,1]){const P=[[.0015,1.5628],[.0120,1.5605],[.0230,1.5545],[.0310,1.5450],[.0345,1.5370]].map(([x,y])=>{const t=Math.asin(clamp(x/.0915));const p=faceP(t*s,y,g,.0022);return[p[0],y,p[2]]});S.tube(P,[[.0030,.0026],[.0050,.0038],[.0046,.0036],[.0034,.0028],[.0010,.0010]],6,hair,MAT.hair)}}}
// --- törzs vékony ingben: [magasság, oldal, elöl, hátul]
const BM=[[.80,.150,.112,.128],[.86,.158,.110,.130],[.94,.157,.109,.122],[1.00,.150,.110,.108],[1.08,.151,.117,.107],[1.16,.159,.125,.115],[1.24,.169,.132,.125],[1.32,.177,.133,.133],[1.38,.177,.121,.131],[1.415,.165,.103,.120],[1.44,.137,.084,.104],[1.46,.103,.066,.089],[1.48,.073,.053,.075],[1.496,.059,.047,.068]];
const BF=[[.80,.163,.112,.138],[.86,.168,.111,.139],[.94,.158,.106,.121],[1.00,.136,.101,.098],[1.07,.130,.102,.096],[1.15,.138,.117,.102],[1.22,.149,.138,.110],[1.28,.155,.147,.116],[1.34,.157,.132,.119],[1.385,.155,.110,.115],[1.42,.141,.090,.102],[1.445,.110,.073,.087],[1.465,.080,.058,.076],[1.485,.057,.046,.065],[1.498,.050,.041,.060]];
// karok pontjai nyugalmi helyzetben: váll, felkar, könyök, alkar, csukló (a kifelé eső oldal mindig pozitív x). A mozdulat forgatja el őket
const ARMP=[[.172,1.395,-.006],[.207,1.27,-.016],[.221,1.135,-.018],[.232,1.0,.026],[.236,.885,.074]];
// melyik szerszámot milyen kéz tartja: [jobb, bal]
const M_='mark',L_='laza',T_='tart',FOG={semmi:[L_,L_],landzsa:[M_,M_],bot:[M_,M_],szigony:[M_,M_],evezo:[M_,M_],aso:[M_,M_],zsak:[L_,T_],kosar:[T_,T_],hegedu:[M_,T_],bogo:[M_,T_],ecset:[M_,L_]};
// kéz: [a tenyér iránya, behajlítás ujjanként vagy egyformán, ujjak szétnyitása]. laza kéz, marok, nyitott tenyér, félig zárt, mutató
const HAND={laza:[[-1,0,.15],.34,.6],mark:[[-1,0,0],.95,0],lap:[[-1,0,0],.10,.35],tart:[[-1,0,0],.55,.3],mutat:[[-1,0,0],[.04,.80,.95,1],0]};
/* Ember. o: { skin, hair, beard, gown: hosszú ruha, hem: a felsőruha alja, sleeve, pant, shoe, boot, belt, veret, over: mise|karing|stola|koto|melleny|kopeny|szur|dzseki|lorica, oc: felső réteg színe, ti: szegély,
   hat: kendo|fatyol|szalma|kalap|sisak|csuklya|konty|turban|suveg|romai, hc: fejfedő színe, kneel: térdel, ride: nyeregben ül, ul: ülve is mutatjuk, slim, kid,
   c: álló mozdulat, g: járás (js/moves.js), work: munkamozdulat (js/work.js), tool: szerszám, hand: [jobb, bal] kéz } */
export function human(q,o={}){const S=new Sculpt(q),hi=S.hi,T='#ffffff',sk=o.skin||'#c9977a',kn=!!o.kneel,D=kn?.44:0,gown=!!o.gown,mod=!!o.mod,fem=!!o.fem,kid=!!o.kid,pant=o.pant||'#5c4f3f',shoe=o.shoe||'#46301f',k=o.slim&&!kid?.93:1,bareF=shoe===pant&&!mod;
  const X=[];if(kid)X.push(p=>{const y=p[1],h=1+.24*sm(1.43,1.50,y),w=1-.11*sm(.95,1.2,y)*(1-sm(1.42,1.49,y));return[p[0]*w*h,(y>1.46?1.46+(y-1.46)*(1+.24*sm(1.46,1.51,y)):y)+.013*sm(1.47,1.505,y)*(1-sm(1.525,1.61,y)),p[2]*w*h]});
  S.rig=(pt,a,b,x,y)=>skin(pt,a,b,x,y+D,kn,gown,o.ride?'ride':o.ul?'ul':0);
  if(D)X.push(p=>[p[0],p[1]-D,p[2]]);if(X.length)S.xf=X.length>1?p=>X.reduce((a,f)=>f(a),p):X[0];
  const HP=()=>{S.part=9;S.piv=-D},BP=(p=0)=>{S.part=p;S.piv=0};
  const BT=fem?BF:BM,torso=(a,y,off=0)=>{const[rx,f,b]=tab(BT,clamp(y,.8,1.498)),s=sin(a);return[cos(a)*(rx*k+off),y-.016*s*sm(1.41,1.49,y),s*((s>0?f:b)*k+off)]};
  // hónalj, a karok árnyéka a törzs oldalán
  const shade=(a,y)=>1-.24*pow(abs(cos(a)),3)*sm(1.02,1.12,y)*(1-sm(1.36,1.42,y));
  const ANG=n=>lin(0,2*PI,S.seg(n)),half=a=>hi?a:a.filter((_,i)=>i%2===0||i===a.length-1);
  // --- lábak: egyetlen cső a csípőtől a bokáig, a térd folyamatosan hajlik
  const foot=(s,x)=>{const F=(y,z)=>[x+s*.014*sm(.02,.15,z),y,.006+z],c=bareF?sk:shoe,m=bareF?MAT.skin:MAT.leather;S.tube([F(.050,-.082),F(.046,-.070),F(.054,-.040),F(.058,.005),F(.047,.050),F(.035,.098),F(.028,.145),F(.024,.176),F(.022,.186)],[[.006,.012],[.030,.040],[.037,.050],[.037,.054],[.040,.043],[.044,.033],[.040,.026],[.026,.019],[.004,.008]],10,(a,v)=>[mod&&sin(a)<-.45?'#eae6de':c,m,sin(a)<-.5?.7:1],m,{ref:[0,1,0]})};
  if(kn){for(const s of[-1,1]){BP(22);if(!gown)S.tube([[s*.085,.95,0],[s*.095,.75,.02],[s*.100,.53,.05]],[[.086,.096],[.078,.086],[.064,.068]],12,pant,MAT.cloth,{sub:2,fo:RA(.8)});S.tube([[s*.100,.52,.08],[s*.100,.505,-.02],[s*.100,.50,-.2],[s*.100,.485,-.36]],[[.05,.05],[.062,.062],[.055,.055],[.042,.042]],10,bareF?sk:pant,bareF?MAT.skin:MAT.cloth,{ref:[0,1,0],sub:2});S.tube([[s*.100,.50,-.36],[s*.100,.48,-.42],[s*.100,.455,-.45]],[[.042,.04],[.045,.06],[.03,.03]],8,bareF?sk:shoe,bareF?MAT.skin:MAT.leather,{ref:[0,1,0]})}}
  else if(o.ride)for(const s of[-1,1]){BP();S.tube([[s*.085,.97,0],[s*.13,.945,.06],[s*.20,.89,.14],[s*.27,.825,.23],[s*.302,.775,.268],[s*.314,.715,.262],[s*.322,.62,.236],[s*.325,.50,.212],[s*.325,.36,.20]],[[.088,.098],[.088,.096],[.081,.088],[.070,.074],[.064,.068],[.061,.064],[.060,.063],[.050,.054],[.043,.047]],12,(a,v)=>o.boot&&v>.62?[shoe,MAT.leather]:[pant,MAT.cloth],MAT.cloth,{sub:hi?2:1,nrm:[s,0,0],fo:(a,v)=>o.boot&&v>.62?RA(.25):RA(.9)});S.tube([[s*.325,.365,.135],[s*.325,.355,.18],[s*.325,.352,.24],[s*.330,.342,.31],[s*.335,.336,.355],[s*.336,.335,.372]],[[.008,.012],[.036,.043],[.041,.038],[.042,.026],[.026,.018],[.004,.006]],10,shoe,MAT.leather,{ref:[0,1,0]})}
  else for(const s of[-1,1]){const xh=s*.082,xk=s*.092,xa=s*.097,sh=y=>1-.22*sm(.55,.75,y);
    if(o.gatya){BP(s<0?1:2);const n=hi?36:16,Y=hi?[.97,.92,.84,.74,.62,.5,.40,o.gatya+.012,o.gatya]:[.95,.8,.6,.42,o.gatya];S.patch((a,y)=>{const v=(.97-y)/(.97-o.gatya),f=1+.085*sm(.1,1,v)*sin(a*9+.6)+.03*v*sin(a*5+s),r=y===o.gatya?.93:1;return[xh+s*.056*v+cos(a)*mix(.066,.152,pow(v,.60))*f*r,y,.004+sin(a)*mix(.080,.150,pow(v,.60))*f*r]},lin(0,2*PI,n),Y,(a,y)=>['#f1ecdf',MAT.cloth,(.90+.14*sin(a*9+.6)*sm(.95,.4,y))*(1-.2*max(0,-s*cos(a)))],MAT.cloth,{wrap:true,uv:(a,y)=>[a*.135+s,y],fo:(a,y)=>DR(.35+.65*sm(.95,.5,y)),ctr:()=>[xh+s*.03,.6,0]})}
    BP(s<0?5:6);const bt=o.boot?.455:-1,top=o.gatya?.52:gown&&!mod?.60:.965;
    const L=[[.965,.068,.080],[.90,.083,.096],[.82,.083,.093],[.73,.077,.086],[.64,.069,.076],[.57,.0635,.069],[.52,.0610,.0655],[.47,.0585,.063],[.41,.0580,.065],[.34,.0570,.066],[.26,.0510,.058],[.18,.0445,.050],[.11,.0400,.045],[.06,.0400,.047]],ex=mod?.006:0;
    const row=(a,y,add=0)=>{const[rx,rz]=tab(L.map(r=>[-r[0],r[1],r[2]]),-y),t=(.965-y)/.905,cx=mix(xh,xa,sm(0,.6,t)),cz=y>.52?mix(0,.010,(.965-y)/.445):mix(.010,-.004,sm(.52,.30,y))+.008*sm(.2,.06,y);return[cx+cos(a)*(rx+add+ex*sm(.4,.1,y)),y,cz+sin(a)*(rz+add+ex*sm(.4,.1,y))-.012*sm(0,.8,-sin(a))*sm(.18,.34,y)*(1-sm(.36,.5,y))]},wt=(a,y)=>[sm(.985,.90,y),sm(.595,.455,y)],n=ANG(12);
    const YL=(hi?[.965,.90,.82,.73,.64,.575,.54,.505,.47,.41,.34,.26,.18,.11,.06]:[.965,.80,.64,.52,.41,.26,.06]).filter(y=>y<=top+.01&&(bt<0||y>=bt-.02));if(YL[0]<top-.03)YL.unshift(top);if(bt>0&&YL.at(-1)>.45)YL.push(.445);
    const lc=!mod&&!o.boot&&!bareF;
    S.patch((a,y)=>row(a,y),n,YL,(a,y)=>[bareF?sk:lc&&y<.12?shoe:pant,bareF?MAT.skin:lc&&y<.12?MAT.leather:MAT.cloth,sh(y)*(1-.16*max(0,-s*cos(a))*sm(.3,.6,y))],MAT.cloth,{wrap:true,uv:(a,y)=>[a*.07+s*.3,y],fo:(a,y)=>bareF?0:RA(.24+.34*sm(.12,.02,abs(y-.52))+(mod?.4*sm(.3,.1,y):0)),w:wt,ctr:()=>[s*.09,.5,0]});
    if(o.boot)S.patch((a,y)=>row(a,y,y>.45?.0075:.0045+.002*sm(.35,.44,y)),n,hi?[.462,.452,.42,.36,.29,.22,.165,.12,.085,.055]:[.462,.40,.28,.16,.055],(a,y)=>[shoe,MAT.leather,y>.45?.75:1],MAT.leather,{wrap:true,uv:(a,y)=>[a*.07,y],fo:(a,y)=>RA(.10+.55*sm(.085,.0,abs(y-.135))),w:wt,ctr:()=>[s*.095,.3,0]});
    BP(s<0?19:20);foot(s,xa)}
  // --- szoknya, illetve a felsőruha alja: t = 0 a deréknál, 1 a szegélynél
  let skirtP=null;const hem=o.ride?.80:gown?(o.hem||.07):(o.hem||.56),kot=o.over==='koto'&&fem;
  if(!mod||gown){BP(11);const lo=kn?.445:hem,Y0=1.004,pt=o.pett,W=pt?.385:gown?(fem?.325:.265):.228,e=pt?.55:kot?.50:gown?.64:.60,[r0,f0,b0]=tab(BT,1.0),d=gown?.095:.07,zs=kn?-.10:0,bd=o.band,g2=o.skirt||o.shirt||T,mt=o.skirt||o.shirt?MAT.cloth:MAT.tint,NP=28;
    const fk=kot&&!hi?a=>1-.86*sm(.30,.62,sin(a)):()=>1,fd=pt?(a,t)=>min(1,t*2.2)*.020*cos(a*NP)+.020*sin(a*5+1)*t:(a,t)=>fk(a)*(t*t*(d*sin(a*9+1)+d*.62*sin(a*5+.4)*(kot?.6:1))+.010*sin(a*13+2)*min(1,t*5));
    const t0=.026/(Y0-lo),Q=(a,t,off=0)=>{const g=pow(clamp((t-t0)/(1-t0),0,1),e),s=sin(a),f=1+fd(a,min(1,t)),w=t>1?.945:1;return[cos(a)*((mix(r0*k+.005,W,g))*f*w+off),t>1?lo+.006:Y0-(Y0-lo)*t,s*(mix((s>0?f0:b0)*k+.005,W*(kn?1.14:.90),g)*f*w+off)+zs*pow(clamp(t),1.3)]};
    skirtP=(a,y,off=0)=>Q(a,(Y0-y)/(Y0-lo),off);
    const n=pt?(hi?NP*2:24):hi?44:18,R=pt?(hi?[0,.045,.10,.20,.34,.52,.70,.85,.856,.93,.936,1,1.01]:[0,.12,.40,.75,.85,.856,.93,.936,1]):bd?(hi?[0,.045,.10,.22,.38,.56,.74,.92,.928,1,1.01]:[0,.12,.40,.7,.92,.928,1]):hi?[0,.028,.09,.20,.36,.54,.74,.90,1,1.01]:[0,.12,.40,.72,1];
    S.patch((a,t)=>Q(a,t),lin(0,2*PI,n),R,(a,t)=>{const b=bd&&(pt?t>.855&&t<.931:t>.925);return[b?bd:g2,b?MAT.cloth:mt,t>1?.55:(.92+clamp(fd(a,t)*2.1,-.24,.12))*(1-.14*(1-sm(0,.10,t)))]},MAT.tint,{wrap:true,uv:(a,t)=>[pt?a/(2*PI)*NP:a*.21,t*(Y0-lo)],fo:(a,t)=>pt?PL(min(1,.35+t)):DR(.42+.42*t)})}
  if(o.pett){const W=.385,n=hi?56:24;BP(11);S.patch((a,v)=>{const f=(1+.018*cos(a*28)+.014*sin(a*5+1))*mix(.955,1.0,v);return[cos(a)*W*f,mix(hem+.05,hem-.055,v),sin(a)*W*.90*f]},lin(0,2*PI,n),[0,.5,1],(a,v)=>['#f6f1e6',MAT.cloth,v<.6?.80:1],MAT.cloth,{wrap:true,uv:(a,v)=>[a/(2*PI)*56,v*.1],fo:PL(.8)})}
  // --- ing, ruhaderék
  const covd=o.lip?9:o.over==='dzseki'||o.over==='lorica'?1.37:0,tp=o.top||o.shirt,bl=mod&&!gown?.011:fem?.004:o.belt===0||o.over==='melleny'?.002:.014,tk=mod&&!gown;
  if(covd<2){BP();const Y=half([.965,.998,1.010,1.026,1.060,1.10,1.15,1.21,1.27,1.32,1.365,1.40,1.425,1.447,1.466,1.482,1.493]).filter(y=>y>covd),bo=y=>y<1.004?.001:bl*(sm(1.003,1.022,y)*(1-sm(1.05,1.24,y)))+.002;
    S.patch((a,y)=>torso(a,y,y<1?-.008:bo(y)+(.0035*sin(a*7+y*11)*(1-sm(1.30,1.42,y))+.003*sin(a*4+1)*sm(1.5,1.2,y))*sm(1.0,1.03,y)),ANG(28),Y,(a,y)=>[tp||T,tp?MAT.cloth:MAT.tint,shade(a,y)*(y<1.012?.80:1)*(1-.10*sm(1.44,1.49,y))],MAT.tint,{wrap:true,uv:(a,y)=>[a*.16,y],fo:(a,y)=>DR(.16+.50*(1-sm(1.02,1.22,y)))})}
  if(tk){BP();S.patch((a,y)=>{const p=torso(a,max(.84,y),.009+.004*sm(.99,1.0,y)),c=sm(.785,.900,y);return y>1.01?torso(a,1.0,-.004):[p[0]*mix(.38,1,sqrt(c)),y,p[2]*mix(.22,1,sqrt(c))]},ANG(24),half([.786,.800,.822,.855,.895,.94,.975,1.000,1.012]),(a,y)=>[pant,MAT.cloth,y>1.005?.7:mix(.62,1,sm(.79,.90,y))],MAT.cloth,{wrap:true,uv:(a,y)=>[a*.16,y],fo:RA(.42)})}
  if(o.over==='melleny'&&!o.lip){
    // Az ing gallérja eltakarja a nyak körüli rést fejfordításkor.
    BP();
    for(const s of [-1,1])S.patch((u,v)=>{
      const a=PI/2+s*(.023+u*(PI-.023)+.13*v);
      const y=1.492-v*(.028+.047*Math.exp(-((u-.125)**2)/.014));
      return torso(a,y,.007+.007*sin(v*PI));
    },hi?24:12,hi?6:3,(u,v)=>[tp||T,tp?MAT.cloth:MAT.tint,.85+.25*sin(PI*v)],MAT.cloth);
  }
  if(!mod&&o.belt!==0&&!o.lip){BP();const bc=o.belt||(o.over==='koto'?o.oc:'#5b3d24');S.patch((a,v)=>torso(a,mix(.983,1.015,v),v<=0||v>=1?.002:.0125),ANG(28),[0,.12,.88,1],(a,v)=>[bc||'#5b3d24',!o.belt&&o.over==='koto'?MAT.cloth:MAT.leather,v<=0||v>=1?.6:1],MAT.leather,{wrap:true})}
  if(o.hat==='csuklya'){
    // A skapuláré a csuha fölé simul, a derék alatt együtt mozog a ruhával.
    const panel=(u,y)=>{
      const a=PI/2+(u-.5)*(y<1?1.06:1.27);
      return y<1?skirtP(a,y,.009):torso(a,y,.019+.009*sm(1.12,1.02,y))
    };
    BP();S.patch(panel,hi?12:6,[1.45,1.4,1.35,1.25,1.12,1.05,1],(u,y)=>[T,MAT.tint,u===0||u===1?.54:.81],MAT.tint);
    BP(11);S.patch(panel,hi?12:6,[1,.97,.88,.72,.56,.40,.22,.115,.10],(u,y)=>[T,MAT.tint,u===0||u===1||y<.11?.54:.81],MAT.tint)
  }
  if(o.veret){const G=o.veret,lc='#3a2616';BP(11);for(let i=-6;i<=6;i++){const a=PI/2+i*.36,p=torso(a,1.0,.0125);S.ball(p,i?[.016,.0165,.016]:[.029,.021,.013],G,MAT.metal,hi?8:5)} // övveretek, csüngő szíjak szíjvégekkel
    if(skirtP)for(const[a,y1,w]of[[PI/2-.62,.60,.085],[PI/2+.55,.80,.062],[PI/2+.95,.78,.062],[PI/2+1.35,.80,.062],[PI/2-1.15,.80,.062]])S.patch((u,v)=>skirtP(a+(u-.5)*w*1.7,mix(.985,y1,v),.012+.006*sin(u*PI)),hi?4:2,hi?[0,.14,.295,.30,.44,.445,.57,.695,.70,.85,1]:6,(u,v)=>v>.697||(v>.297&&v<.442)?[G,MAT.metal,.9+.25*sin(u*PI)]:[lc,MAT.leather],MAT.leather)}
  // --- kéz: tenyér, négy ujj, hüvelykujj
  const hand=(H,d,s,name)=>{const[hn,cu,sp]=HAND[name]||HAND.laza,n=norm(add([hn[0]*s,hn[1],hn[2]],d,-dot([hn[0]*s,hn[1],hn[2]],d))),th=cross(d,n).map(x=>-x*s),z=kid?.88:fem?.90:1,at=(t,a=0,b=0)=>[H[0]+d[0]*t*z+th[0]*a*z+n[0]*b*z,H[1]+d[1]*t*z+th[1]*a*z+n[1]*b*z,H[2]+d[2]*t*z+th[2]*a*z+n[2]*b*z];
    if(!hi){const c=Array.isArray(cu)?.5:cu;S.tube([at(.016,.017),at(.053,.038,.014),at(.082,.043-.028*c,.029+.019*c)],[[.014,.011],[.011,.010],[.006,.006]],5,sk,MAT.skin,{nrm:th});S.tube([at(-.02),at(.05),at(.10,0,.02*c),at(mix(.17,.09,c),0,.06*c)],[[.024,.020],[.038,.017],[.036,.015],[.012,.010]].map(r=>r.map(x=>x*z)),10,sk,MAT.skin,{nrm:th});return at(.080,0,.026)}
    S.tube([at(-.028),at(.010),at(.045),at(.074),at(.089),at(.098)],[[.0245,.0205],[.0265,.0185],[.0375,.0170],[.0400,.0146],[.0375,.0112],[.0290,.0035]].map(r=>r.map(x=>x*z)),9,sk,MAT.skin,{nrm:th});
    const dir=(f,x=0)=>norm([0,1,2].map(i=>d[i]*cos(f)+n[i]*sin(f)+th[i]*x));
    for(let i=0;i<4;i++){const c=Array.isArray(cu)?cu[i]:cu*(1+.05*i),l=[.95,1.05,.97,.79][i],w=[.0092,.0095,.0090,.0080][i]*z,x=(1.5-i)*.10*sp*(1-c*.6);let p=at(.087-.0035*abs(i-1.2),.0285-.0187*i,.001),f=.08+c*1.30;const P=[p],D=[.043*l*z,.027*l*z,.0205*l*z];for(let j=0;j<3;j++){p=add(p,dir(f,x),D[j]);P.push(p);f+=c*(j?1.0:1.62)}P.splice(3,0,mx(P[2],P[3],.68));S.tube(P,[[w*1.04,w],[w,w*.95],[w*.92,w*.88],[w*.78,w*.76],[w*.18,w*.18]],5,(a,v)=>[sk,MAT.skin,v<.1?.80:v>.9?1.05:1],MAT.skin,{nrm:th})}
    const tc=Array.isArray(cu)?.7:cu,t0=at(.018,.018,.004),t1=add(t0,norm(add(add(d.map(x=>x*.66),th,.62),n,.30+.25*tc)),.036*z),t2=add(t1,norm(add(add(d.map(x=>x*.86),th,.34-.5*tc),n,.24+.75*tc)),.031*z),t3=add(t2,norm(add(add(d.map(x=>x*.92),th,.10-.8*tc),n,.22+.8*tc)),.026*z);S.tube([t0,t1,t2,mx(t2,t3,.7),t3],[[.0150,.0130],[.0118,.0108],[.0102,.0092],[.0085,.0076],[.002,.002]].map(r=>r.map(x=>x*z)),6,sk,MAT.skin,{nrm:norm(cross(sub(t1,t0),n))});return at(.080,0,.026)};
  // --- karok: egyetlen cső a válltól a csuklóig, a könyök folyamatosan hajlik
  const wide=o.wide,slc=o.sleeve||(o.over==='dzseki'?o.oc:0),arm=s=>{const P=ARMP.map(p=>[p[0]*s*(fem?.94:1),p[1],p[2]]),sc=slc||tp||T,m=slc||tp?MAT.cloth:MAT.tint,bare=o.bare,z=(fem?.87:kid?.92:1)*(o.lip?.94:o.over==='dzseki'?1.07:1);BP(s<0?7:8);
    const[A,B,E,F,W]=P,U=(()=>{const c=cross(sub(E,A),sub(W,E));return hypot(...c)<.012?[-s,0,0]:norm(c)})();
    const pts=[[A[0]*.50,A[1]-.010,A[2]-.006],[A[0]*.78,A[1]-.008,A[2]-.003],[A[0]*.96,A[1]-.016,A[2]-.001],add(mx(A,B,.24),[s*.010,-.006,0]),add(mx(A,B,.60),[s*.008,0,0]),B,mx(B,E,.60),E,mx(E,F,.30),mx(E,F,.78),mx(F,W,.48),W],
      rad=[[.026,.040],[.0385,.054],[.0470,.0585],[.0510,.0580],[.0520,.0565],[.0510,.0550],[.0485,.0520],[.0470,.0505],[.0475,.0490],[.0460,.0475],[.0415,.0430],[.0355,.0375]];if(wide)for(const[i,r]of[[8,[.052,.055]],[9,[.058,.064]],[10,[.067,.080]],[11,[.075,.094]]])rad[i]=r;
    const wt=[[0,0],[.18,0],[.62,0],[1,0],[1,0],[1,0],[1,.12],[1,.5],[1,.9],[1,1],[1,1],[1,1]],N=bare?9:12,i0=S.m.length,R=rad.map(r=>r.map(x=>x*z));if(bare)R[8]=[R[8][0]*1.07,R[8][1]*1.07];
    const pick=hi?[...Array(N).keys()]:bare?[0,2,3,5,7,8]:[0,2,3,5,7,9,11],w2=(v,L)=>wt[pick[Math.round(v*(L-1))]];
    S.tube(pick.map(i=>pts[i]),pick.map(i=>R[i]),12,(a,v)=>[sc,m,v>.98?.86:1],m,{nrm:U,fo:(a,v)=>{const i=pick[Math.round(v*(pick.length-1))];return RA((o.lip?.30:.42)*sm(1,4,i)+.5*sm(2.2,.4,abs(i-7))+(i>9?.25:0))},w:v=>w2(v,pick.length)});
    const d=norm(sub(W,F));if(bare){const q=hi?[7,8,9,10,11]:[7,9,11],rr={7:[.040,.042],8:[.0425,.0445],9:[.0400,.0420],10:[.0320,.0345],11:[.0245,.0262]};S.tube(q.map(i=>pts[i]),q.map(i=>rr[i].map(x=>x*z)),10,sk,MAT.skin,{nrm:U,w:v=>wt[q[Math.round(v*(q.length-1))]]})}
    // A visszahajtott kézelő követi az alkart, a tenyér külön fordulhat.
    if(hi&&!bare&&!o.cuff&&!mod&&o.over!=='lorica'){
      const cuff=R[11],width=wide?.053:.039;
      S.tube([-.002,0,.005,width-.006,width,width+.002].map(t=>add(W,d,-t)),
        [.94,1.075,1.11,1.11,1.095,1.01].map(k=>cuff.map(v=>v*k)),
        14,(a,v)=>[sc,m,v===0||v===1?.60:v<.25||v>.75?.84:1.04],m,{nrm:U,w:()=>[1,1]})
    }
    // a törzshöz közeli oldal árnyékosabb
    S.ao(i0,(p,n)=>1-.30*max(0,-n[0]*s)*sm(.34,.22,abs(p[0]))*sm(.95,1.08,p[1]+D)*(1-sm(1.34,1.40,p[1]+D)));
    const e=(t,x=0,y=0,zz=0)=>[W[0]+d[0]*t+x,W[1]+d[1]*t+y,W[2]+d[2]*t+zz];BP(s<0?17:18);hand(e(-.004),d,s,(o.hand||FOG[o.tool]||(o.work?FOG.szigony:FOG.semmi))[s<0?0:1]);
    if(o.cuff)S.tube([e(-.056),e(-.050),e(-.004),e(.001)],[[.040,.042],[.0435,.0455],[.0445,.0465],[.040,.042]],12,(a,v)=>[o.cuff,MAT.cloth,v<=0||v>=1?.6:1],MAT.cloth,{nrm:U})};
  arm(-1);arm(1);BP();
  // eszközök a saját csontjukon (js/work.js, js/moves.js TOOLS)
  {const x=S.xf;S.xf=null;for(const t of[o.work,o.tool,o.shield&&'pajzs'])TOOLS[t]?.(S,o);S.xf=x}BP();
  // --- felső rétegek
  const oc=o.oc||'#7b2e22',ti=o.ti===0?0:o.ti||'#d8b25a',cuts=(n,...e)=>{const E=e.flatMap(x=>[PI/2-x,PI/2+x]);return hi?[...lin(0,2*PI,n).filter(a=>E.every(x=>abs(a-x)>.05)),...E].sort((a,b)=>a-b):lin(0,2*PI,Math.round(n*.55))},fr=a=>{const d=abs(a-PI/2);return min(d,2*PI-d)};
  if(kot||o.over==='koto'){const z=fem?.995:1.30,y1=o.apron||(fem?.34:.46),off=o.pett?.024:fem?.0135:.0175,Y=hi?[...(fem?[.995]:[1.30,1.22,1.12,1.04,1.0]),.975,.93,.86,.78,.70,.62,.54,.46,.38,.30].filter(y=>y>y1+.03):lin(z,y1,4).slice(0,-1);Y.push(y1+.006,y1);BP(12);
    S.patch((u,y)=>{const w=mix(.20,.262,sm(1.0,.6,y))*(y>1?.86:1),a=PI/2+(.5-u)*2*w*PI;if(y<1.0&&skirtP)return skirtP(a,y,off*(hi&&fem?sm(1.002,.96,y):1)+.003);const p=torso(a,min(y,1.4),.017+.011*(1-sm(1.08,1.27,y)));return[p[0],y,p[2]]},hi?[0,.02,.12,.24,.37,.5,.63,.76,.88,.98,1]:4,Y,(u,y)=>[oc,MAT.cloth,(u<=.02||u>=.98||y<=y1+.006?.90:1)*(1-.16*(1-sm(0,.06,z-y)))],MAT.cloth,{uv:(u,y)=>[u*.55,y],fo:(u,y)=>DR(.35+.35*sm(1.,.6,y))});
    if(!fem)for(const s of[-1,1])S.tube([[.56,1.295],[.66,1.38],[.95,1.44],[1.45,1.470],[2.1,1.482],[2.7,1.486],[PI,1.487]].map(([d,y])=>torso(PI/2+s*d,y,.011)),Array(7).fill([.008,.005]),4,oc,MAT.cloth,{sub:2})
    if(o.kd&&skirtP)for(const[q,h,r]of[[-.34,.100,.033],[0,.110,.040],[.34,.100,.033],[-.18,.190,.021],[.18,.190,.021]]){const a=PI/2+q,w=2*PI/28,mid=(a,y)=>mx(skirtP(a-w/4,y,off),skirtP(a+w/4,y,off),.5),c0=mid(a,y1+h),X=norm(sub(mid(a-w,y1+h),mid(a+w,y1+h))),Yv=norm(sub(mid(a,y1+h+.05),mid(a,y1+h-.05))),nn=cross(X,Yv),at=(x,y,z)=>add(add(add(c0,X,x),Yv,y),nn,z),ct=()=>add(c0,nn,-.2);
      S.patch((b,v)=>{const R=r*v*(v>.6?.66+.34*pow(abs(cos(b*3)),.7):1);return at(cos(b)*R,sin(b)*R,.0135)},lin(0,2*PI,hi?24:9),[0,.42,1],(b,v)=>[o.kd,MAT.cloth,v<.5?.78:1.08],MAT.cloth,{wrap:true,ctr:ct});S.patch((b,v)=>at(cos(b)*r*.28*v,sin(b)*r*.28*v,.0165),lin(0,2*PI,hi?8:5),1,'#e2b84a',MAT.cloth,{wrap:true,ctr:ct})}BP()}
  if(o.lip){ // liptyő: szoros, magas nyakú felső, ezüstgombbal, aranycsipkével
    S.patch((a,y)=>torso(a,y,.0095+.0045*sm(1.0,.93,y)),cuts(34,.095,.101,.190,.196),half([.918,.940,.945,.985,1.03,1.08,1.14,1.20,1.255,1.30,1.345,1.385,1.42,1.447,1.468,1.484,1.489,1.4955]),(a,y)=>{const d=fr(a);return y<.942||y>1.487||(d>.098&&d<.193)?[ti,MAT.cloth,1.05+.12*sin(a*60+y*160)]:[o.lip,MAT.cloth,shade(a,y)*(1-.10*sm(1.44,1.49,y))]},MAT.cloth,{wrap:true,uv:(a,y)=>[a*.15,y],fo:DR(.20)});
    if(hi){
      // A csipke két oldalán hullámzó fonat, páros levélöltések és domború ezüstgombok.
      for(const s of [-1,1]){
        const stitch=(offset,y)=>torso(PI/2+s*offset,y,.0115);
        S.patch((u,v)=>stitch(.222+.027*sin(v*PI*32)+.018*u,.971+.50*v),1,112,ti,MAT.cloth);
        for(let i=0;i<13;i++){
          const y=.994+i*.036;
          S.patch((u,v)=>stitch(.248+.114*v,y+.013*v+(u-.5)*.009*sin(PI*v)),2,5,ti,MAT.cloth);
        }
      }
      for(let i=kot?1:0;i<9;i++){
        const y=.985+i*.058;
        S.ball(torso(PI/2,y,.011),[.010,.010,.0045],'#795833',MAT.leather,9);
        S.ball(torso(PI/2,y,.015),[.0078,.0078,.006],'#d3d7da',MAT.metal,10);
      }
    }}
  if(o.over==='melleny'){const op=y=>.11+.33*sm(1.13,1.43,y);
    S.patch((u,y)=>{const a=PI/2+op(y)+u*(2*PI-2*op(y)),p=torso(a,y,.0145);if(y<1&&skirtP){const q=skirtP(a,y,.010);if(hypot(q[0],q[2])>hypot(p[0],p[2]))return q}return p},hi?[0,.012,...lin(.05,.95,26),.988,1]:12,half([.920,.932,.936,.98,1.03,1.09,1.15,1.21,1.27,1.33,1.38,1.42,1.448]),(u,y)=>y<.934?[ti,MAT.cloth]:[oc,MAT.cloth,shade(PI/2+u*2*PI,y)*(u<.01||u>.99?1.25:1)],MAT.cloth,{uv:(u,y)=>[u,y],fo:DR(.22)});
    // A mellény szegése és a gombokkal szemközti zsinórhurkok.
    if(hi){
      for(const s of [-1,1]){
        S.patch((u,v)=>{const y=.943+.503*v;return torso(PI/2+s*(op(y)+.010+u*.013),y,.0157)},1,24,ti||'#907150',MAT.cloth);
        S.patch((u,v)=>{const y=1.251+.192*v,a=op(y)+.065+.095*(1-v)+u*.006;return torso(PI/2+s*a,y,.0156)},1,12,ti||'#907150',MAT.cloth);
      }
      S.patch((u,v)=>{const a=PI/2+.44+(PI*2-.88)*u;return torso(a,1.448+v*.035,.0145*(1-v)+.003*v)},32,3,oc,MAT.cloth);
      for(let i=0;i<6;i++)S.patch((u,v)=>{const y=1+i*.052+cos(v*PI)*.005;return torso(PI/2+op(y)+.15*sin(PI*v)+.019*u,y,.016)},1,8,ti||'#958573',MAT.cloth);
    }
    for(let i=0;i<(hi?6:0);i++){const y=1.0+i*.052;S.ball(torso(PI/2-op(y)-.055,y,.0175),[.0088,.0088,.006],'#c9ccd0',MAT.metal,6)}}
  if(o.over==='kopeny'||o.over==='szur'){const zs=o.over==='szur',ln=o.len||(zs?1.0:1.12),oL=1.24,oR=1.24,aa=u=>PI/2+oL+u*(2*PI-oL-oR);S.part=10;
    S.patch((u,v)=>{const a=aa(u),h=sm(0,.18,v),c=cos(a),s=sin(a),r=mix(.092,.258,h)+v*(zs?.085:.075),f=1+v*(.055*sin(a*9)+.028*sin(a*5+1)+.055);return[c*r*f,mix(1.488,1.427,sm(0,.16,v))-max(0,v-.12)*ln,s*(mix(.090,.172,h)+v*.105)*f-.020]},hi?[0,.022,...lin(.05,.95,32),.978,1]:16,hi?[0,.05,.10,.16,.24,.36,.50,.64,.78,.90,.962,.968,1]:[0,.10,.2,.45,.75,.96,1],(u,v)=>(u<.025||u>.975||v>.965)?ti?[ti,MAT.cloth]:[oc,MAT.cloth,.80]:[oc,MAT.cloth,(.90+.12*sin(aa(u)*9)*v)*(1-.12*sm(.15,.3,v)*(1-sm(.3,.6,v)))],MAT.cloth,{uv:(u,v)=>[u*1.3,v*ln],fo:(u,v)=>DR(.30+.55*v)});S.part=0;
    S.patch((a,v)=>{const y=mix(1.494,1.425,v),r=mix(.071,.208,v);return[cos(a)*r,y-.018*v*v-.010*sin(a),sin(a)*mix(.074,.143,v)-.008]},ANG(28),hi?[0,.25,.5,.75,1]:2,(a,v)=>[oc,MAT.cloth,1.02-.2*(v>=1?1:0)],MAT.cloth,{wrap:true,uv:(a,v)=>[a*.16,v*.16],fo:DR(.35)});if(!zs)S.ball([.0,1.432,.133],[.019,.019,.009],'#c79a4e',MAT.metal,8)}
  if(o.over==='dzseki'){S.patch((a,y)=>torso(a,y,.0165+.006*sm(1.0,.90,y)+(y>1.455?.004:0)+.003*sin(a*5+y*9)+(a>PI/2-.13&&a<PI/2+.6?.0045*sm(PI/2+.6,PI/2+.1,a):0)),cuts(26,.018,.122,.138),half([.898,.906,.95,1.0,1.05,1.11,1.18,1.25,1.31,1.36,1.40,1.43,1.452,1.458,1.474,1.480]),(a,y)=>[oc,MAT.cloth,shade(a,y)*(y<.90||y>1.479?.6:y>1.455?.86:1)*(a<PI/2-.12&&a>PI/2-.2?.62:1)],MAT.cloth,{wrap:true,uv:(a,y)=>[a*.17,y],fo:DR(.24)});for(let i=0;i<(hi?4:0);i++)S.ball(torso(PI/2-.045,1.03+i*.105,.0215),[.0095,.0095,.005],'#26221f',MAT.leather,6)}
  if(o.over==='lorica'){const M=o.mail?MAT.mail:MAT.metal,c='#9da2a6',Y=[],F=[];if(o.mail)for(const y of half([.930,.936,.98,1.05,1.12,1.19,1.26,1.32,1.37,1.41,1.44,1.46])){Y.push(y);F.push(.0175)}else for(let i=0;i<7;i++){const y=.955+i*.056;Y.push(y,y+.053);F.push(.024,.0165)}if(!o.mail){Y.push(1.38,1.42,1.45);F.push(.020,.019,.016)}
    S.patch((a,j)=>torso(a,Y[j],F[j]),ANG(26),Y.map((_,i)=>i),(a,j)=>[o.mail?'#8c9196':c,M,(o.mail?1:j<14?(j%2?1.05:.70):.95)*mix(1,shade(a,Y[j]),.5)],M,{wrap:true,uv:(a,j)=>[a*.17,Y[j]]});
    for(const s of[-1,1]){const V=o.mail?[0,.2,.4,.6,.8,1]:[0,.18,.19,.40,.41,.62,.63,.84,.85,1],K=[[0,.090,1.452,.050,.086],[.35,.165,1.432,.066,.088],[.7,.218,1.365,.069,.080],[1,.243,1.285,.066,.072]];S.patch((a,v)=>{const[x,y,ry,rz]=tab(K,v),st=o.mail?0:(v*4.6%1)*.006,n=norm([.35+.6*(1-v),.55+.2*v,0]);return[s*(x+n[0]*0+cos(a)*(ry+st)*mix(.35,.94,v)),y+cos(a)*(ry+st)*mix(.94,.35,v),sin(a)*(rz+st)-.002]},ANG(14),hi?V:[0,.3,.65,1],(a,v)=>[c,M,o.mail?1:(v*4.6%1)>.85?.75:1.03],M,{wrap:true,uv:(a,v)=>[a*.08,v*.2],ctr:()=>[s*.18,1.37,0]})}}
  if(o.pack)S.patch((u,v)=>{const a=u*2*PI,b=(v-.5)*PI,c=abs(cos(a))**.5*sign(cos(a)),d=abs(sin(a))**.5*sign(sin(a));return[c*.14*cos(b)**.4,1.235+sin(b)*.2,-.196+d*.075*cos(b)**.4+(sin(b)>0?.018*sin(b):0)]},hi?20:10,hi?10:6,o.pack,MAT.cloth,{wrap:true,uv:[.7,.5],fo:RA(.4),ctr:()=>[0,1.235,-.196]});if(o.pack)for(const s of[-1,1])S.tube([[s*.080,1.34,-.150],[s*.098,1.440,-.072],[s*.108,1.446,.010],[s*.120,1.385,.108],[s*.134,1.28,.122],[s*.158,1.15,.070],[s*.140,1.07,-.120]],Array(7).fill([.017,.0045]),6,o.pack,MAT.cloth,{ref:[s,.35,0],sub:hi?2:1});
  // hátravetett csuklya a ruha anyagából: a vállon fekszik, hátul csúcsban lelóg
  if(o.hat==='csuklya'){const H=[[0,.074,.070,.074,1.450,1.468,1.488],[.14,.084,.081,.090,1.470,1.492,1.520],[.30,.101,.098,.114,1.479,1.501,1.532],[.48,.130,.121,.146,1.466,1.484,1.506],[.66,.153,.137,.172,1.449,1.460,1.448],[.84,.163,.145,.184,1.436,1.445,1.350],[1,.156,.140,.168,1.424,1.434,1.225]];
    S.patch((a,v)=>{const[rx,zf,zb,yf,ys,yb]=tab(H,v),k=sin(a),p=pow(max(0,-k),v>.6?2.4:1.3);return[cos(a)*rx*(1+.012*sin(a*5+v*6)),mix(mix(ys,yf,max(0,k)),yb,p)+.004*sin(a*6+1)*v,k*(k>0?zf:zb)-.008]},ANG(34),hi?[0,.08,.14,.22,.30,.39,.48,.57,.66,.75,.84,.92,.97,1]:[0,.14,.30,.5,.8,1],(a,v)=>[T,MAT.tint,(v<.1?.35:v<.2?.7:1.06)*(v>.98?.6:1)*(.95+.05*sin(a*9+v*7))],MAT.tint,{wrap:true,uv:(a,v)=>[a*.12,v*.3],fo:DR(.55),keep:true})}
  // --- fej, haj, fejfedők
  const cov=o.hat==='fatyol'||o.hat==='kendo',hat=['kalap','szalma','suveg','turban','romai'].includes(o.hat),hair=o.hair||'#3a2819',g={fem,kid},up=o.braid||o.bun||o.hat==='konty',hc=o.hc||'#efe9dc';HP();
  const style=cov?0:o.hat==='romai'||o.hat==='turban'?'rov':fem?(up?'fon':'hosszu'):mod||kid?'rov':'ful';
  head(S,{hair,beard:!!o.beard,skin:sk,g,style,hat,ears:!cov&&style!=='hosszu'&&style!=='ful'&&o.hat!=='romai',lo:o.long?1.36:1.44});
  if(fem&&!cov&&o.hat==='konty'){S.patch((u,v)=>{const t=(.16+u*1.68)*PI,y=mix(1.7335+.012,mix(1.690,1.585,sm(0,.42,min(u,1-u))),sin(v*PI/2)),p=faceP(t,min(y,1.7335),g,.020*sm(0,.10,min(u,1-u)*2+v*.2)+.004);return[p[0],y,p[2]]},hi?22:10,hi?8:4,(u,v)=>[hc,MAT.cloth,v>.95||u<.03||u>.97?.85:1],MAT.cloth,{uv:[.5,.2],fo:RA(.5)});S.ball([0,1.632,-.128],[.052,.056,.046],hc,MAT.cloth,12,{uv:[.3,.2],fo:RA(.7)});for(const s of[-1,1])S.patch((u,v)=>{const w=s>0?u:1-u;return[s*(.012+.030*w+.02*v),mix(1.60,1.40,v),-.132-.018*sin(v*2.2)]},2,4,hc,MAT.cloth);if(o.kd&&hi)for(let i=0;i<9;i++){const a=PI+.2+i/8*(PI-.4);S.ball([cos(a)*.088,1.700-.02*abs(cos(a)),-.012+sin(a)*.090],[.009,.009,.006],o.kd,MAT.cloth,5)}}
  // két előre hulló hajfonat fém hajszorítóval, fülbevaló (avar kori lovassír nyomán)
  const plait=(P,r,n,col)=>S.tube(P,r,n,(a,v)=>[col,MAT.hair,.72+.45*abs(sin(v*P.length*2.9+(cos(a)>0?1.57:0)))],MAT.hair,{sub:hi?4:1,fold:(a,v)=>.20*sin(v*P.length*5.8+(cos(a)>0?PI:0)),w:(v,p)=>[sm(1.44,1.58,p[1]),1]});
  if(o.fonat)for(const s of[-1,1]){plait([[s*.074,1.600,-.030],[s*.090,1.53,-.012],[s*.106,1.465,.050],[s*.110,1.395,.118],[s*.107,1.30,.152],[s*.104,1.20,.152],[s*.103,1.12,.148]],[[.019,.019],[.0205,.0185],[.0195,.0175],[.0175,.0155],[.0155,.0145],[.0135,.0125],[.006,.006]],8,hair);S.tube([[s*.1045,1.215,.152],[s*.1043,1.210,.152],[s*.1040,1.170,.151],[s*.104,1.165,.151]],[[.018,.017],[.021,.020],[.021,.020],[.018,.017]],8,'#e2b84a',MAT.metal,{w:()=>[0,1]})}
  if(o.fulb)for(const s of[-1,1]){const P=[];for(let i=0;i<=10;i++){const a=i/10*2*PI;P.push([s*.088,1.562+cos(a)*.013,.004+sin(a)*.013])}S.tube(P,P.map(()=>[.0028,.0028]),5,'#f0c652',MAT.metal,{nrm:[1,0,0]});for(const[y,z]of[[1.544,.004],[1.536,-.002],[1.536,.010]])S.ball([s*.088,y,z],.0055,'#f0c652',MAT.metal,6)}
  if(o.braid){plait([[0,1.600,-.076],[0,1.560,-.100],[0,1.47,-.124],[0,1.36,-.150],[0,1.16,-.147],[0,1.03,-.147]],[[.030,.022],[.031,.027],[.028,.025],[.0245,.022],[.020,.018],[.013,.012]],8,hair);const w0={w:()=>[0,1]};for(const s of[-1,1]){S.ball([s*.030,1.035,-.160],[.032,.019,.010],o.braid,MAT.cloth,8,w0);S.patch((u,v)=>[s*.004+(u-.5)*.032+s*.016*v,mix(1.035,.87,v),-.160-.012*sin(v*2.6)],2,3,o.braid,MAT.cloth,{keep:true,...w0})}}
  if(o.bun)S.ball([0,1.655,-.112],[.042,.041,.034],hair,MAT.hair,10);
  if(cov){const f=o.hat==='fatyol',m=o.dots?MAT.dots:MAT.cloth,OP=[[1.30,.78],[1.38,.66],[1.44,f?.52:.10],[1.485,f?.50:.10],[1.503,f?.56:.36],[1.52,.66],[1.55,.88],[1.58,.945],[1.61,.93],[1.64,.80],[1.66,.60],[1.672,.34],[1.680,.03],[1.7335,.02]],
      B=f?[[1.29,.214,.150,.176],[1.34,.208,.142,.166],[1.38,.196,.130,.152],[1.42,.166,.112,.134],[1.45,.128,.100,.120],[1.48,.098,.094,.112],[1.51,.088,.096,.108]]:[[1.425,.128,.110,.136],[1.455,.110,.100,.126],[1.48,.092,.092,.114],[1.51,.085,.094,.106]],Y=hi?[1.6985,1.682,1.658,1.630,1.600,1.570,1.542,1.518,1.498,...(f?[1.475,1.445,1.41,1.37,1.33,1.30]:[1.478,1.455,1.430])]:[1.690,1.650,1.605,1.555,1.510,...(f?[1.45,1.38,1.30]:[1.435])];
    S.patch((u,y)=>{const o1=tab(OP,y)[0],t=o1+(2*PI-2*o1)*u,ed=(u<=0||u>=1)&&o1>.1,q=min(u,1-u),w=sm(1.53,1.44,y),of=(ed?.004:.0175+.004*sin(u*31+y*30)*sm(.02,.1,q)*(.35+.65*w))*1,b=abs(t-PI)<.9&&!f?-.022*sm(1.48,1.43,y)*cos((t-PI)*1.7):0;let p;if(y>=1.515){p=overP(t,y,g,of);if(y<1.545){const B1=tab(B,1.51),z=sm(1.545,1.515,y)*.5,s=cos(t);p=mx(p,[sin(t)*B1[0],y,s*(s>0?B1[1]:B1[2])],z)}}else{const[rx,zf,zb]=tab(B,y),s=cos(t),fl=1+(.05*sin(t*7+1)+.03*sin(t*12))*w-(ed?.05:0);p=[sin(t)*rx*fl,y+b,s*(s>0?zf:zb)*fl-.006]}return p},hi?[0,.010,...lin(.045,.955,24),.990,1]:14,Y,(u,y)=>[hc,m,((u<=0||u>=1)&&y<1.675?.7:1)*mix(1,.90,sm(1.55,1.46,y)*(1-sm(1.46,1.40,y)))],m,{uv:(u,y)=>[(u-.5)*2*PI*.098,y],fo:(u,y)=>DR(.16+.5*sm(1.56,1.42,y)),w:(u,y)=>[sm(1.40,1.52,y),1]});
    const y0=Y[0];S.patch((t,v)=>overP(t,1.7335-(1.7335-y0)*pow(v,1.7),g,.0175),lin(-PI,PI,hi?26:12),hi?[0,.25,.5,.75,1]:[0,.5,1],hc,m,{uv:(t,v,p)=>[p[0],p[2]*1.05],fo:DR(.14)});
    S.patch((t,v)=>overP(t,mix(1.700,1.6735-.026*pow(t/.80,2),v),g,v>.99?.006:.0195),lin(-.80,.80,hi?12:6),hi?[0,.3,.93,1]:[0,1],(t,v)=>[hc,m,v>.99?.75:1],m,{uv:(t,v)=>[t*.098,1.70-v*.03],fo:DR(.12)});
    // az áll alatt átvetett rész, kendőnél csomóval
    S.patch((a,v)=>{const y=mix(1.512,f?1.425:1.452,v)-.012*sin(a);return[cos(a)*mix(.071,f?.104:.074,v),y,sin(a)*mix(.074,f?.112:.082,v)+.004]},lin(-.12*PI,1.12*PI,hi?16:7),hi?4:2,(a,v)=>[hc,m,mix(.62,.92,v)],m,{uv:(a,v)=>[a*.08,v*.08],fo:DR(.5),w:(a,v)=>[sm(1,0,v),1]});
    if(!f){S.ball([0,1.487,.088],[.017,.014,.013],hc,m,7);for(const s of[-1,1])S.patch((u,v)=>[s*(.006+.030*v+(u-.5)*(.012+.030*v)),1.484-.062*v-.012*(u-.5)*s,.092+.016*sin(v*2.2)],2,hi?4:2,(u,v)=>[hc,m,.94],m,{uv:[.04,.06],keep:true})}}
  if(o.hat==='szalma'||o.hat==='kalap'){const z=o.hat==='szalma',R=z?.215:.180,y=1.668,m=z?MAT.leather:MAT.cloth,rim=(a,w)=>z?.014*sin(a*2+1)*w:.025*w*w*cos(a)*cos(a)-.006*w*sin(a)*sin(a),n=ANG(40);
    S.patch((a,v)=>{if(v<=.42){const w=v/.42,r=mix(.004,.096,sin(min(1,w*1.12)*PI/2)**.62),h=mix(y+(z?.100:.108),y,w**2.3)-(z?0:.010*(1-sm(0,.45,w))*(1-sm(0,.35,w)));return[cos(a)*r*.93,h,sin(a)*r*1.12+.002]}const w=(v-.42)/.58,r=mix(.096,R,w);return[cos(a)*r*.97,y-.012*w+rim(a,w),sin(a)*r*1.06+.002]},n,hi?[0,.06,.13,.20,.27,.318,.322,.40,.42,.50,.66,.85,.985,1]:[0,.12,.24,.32,.42,.7,1],(a,v)=>v>.319&&v<.41?[o.hb||(z?'#5b2a22':'#151313'),MAT.cloth]:[hc,m,z?.90+.12*sin(v*150):1],m,{wrap:true,keep:true});
    const edge=(a,v,b)=>[cos(a)*mix(.096,R,v)*.97,y-.012*v+rim(a,v)-b,sin(a)*mix(.096,R,v)*1.06+.002];
    S.patch((a,v)=>edge(-a,v,.0038),n,[0,.25,.5,.75,1],()=>[hc,m,.86],m,{wrap:true,keep:true});
    S.patch((a,v)=>edge(a,1,.0038*v),n,1,hc,m,{wrap:true});
    if(hi){
      const tape=z?'#9a6540':'#46372b';
      for(const b of [.006,.029])S.patch((a,u)=>[.090*cos(a),y+b+u*.0025,.109*sin(a)+.002],n,1,tape,MAT.cloth,{wrap:true});
    }
  }
  if(o.vir)for(const[x,y,z,c]of[[-.090,1.700,.045,'#c8322b'],[-.096,1.722,.026,'#f0e9da'],[-.094,1.694,.020,'#3f7a3c'],[-.092,1.745,.034,'#c8322b']])S.ball([x,y,z],[.013,.015,.015],c,MAT.cloth,7);
  if(o.hat==='turban')S.patch((a,v)=>{const b=v*PI,Q=headP(a,1.655,.02),k=sin(b),w=.028*abs(sin(a*1.5+v*7.5))*k;return[Q[0]*(.35+.95*k+w),1.655+.165*(1-v)+.02*sin(a*2+v*9)*k,Q[2]*(.35+.95*k+w)]},ANG(34),hi?14:7,(a,v)=>v<.16?[o.hb||'#8c2a22',MAT.cloth]:[hc,MAT.cloth,.80+.24*abs(sin(a*1.5+v*7.5))],MAT.cloth,{wrap:true,uv:[.6,.3],fo:RA(.6),ctr:()=>[0,1.70,0]});
  if(o.hat==='suveg')S.patch((a,v)=>{const Q=headP(a,1.655,.020),k=v<.10?sqrt(v/.10):1,t=mix(.70,1,v)*(v>.70?1.05:1);return[Q[0]*k*t,mix(1.862,1.648,v)+(v<.10?-.012*(1-k):0),(Q[2]-.01)*k*t+.012*(1-v)]},ANG(28),hi?[0,.03,.10,.16,.30,.45,.60,.70,.715,.80,.92,1]:[0,.10,.4,.70,.72,1],(a,v)=>v>.71?[o.hb||'#4a3423',10,.95]:[hc,MAT.cloth,v<.1?1.05:1],MAT.cloth,{wrap:true,uv:(a,v)=>[a*.09,v*.2],fo:RA(.45),ctr:()=>[0,1.74,0]});
  if(o.hat==='romai'){S.patch((a,v)=>{const Q=headP(a,1.64,.020),e=sin(v*PI/2);return[Q[0]*e,mix(1.79,1.632,1-cos(v*PI/2)),(Q[2]-.004)*e+.004]},ANG(28),hi?[0,.2,.4,.58,.72,.84,.85,.93,1]:6,(a,v)=>v>.845?['#b99a4c',MAT.metal]:[hc,MAT.metal],MAT.metal,{wrap:true});S.patch((u,v)=>{const a=PI+u*PI,Q=headP(a,1.62,.022+v*.05);return[Q[0],1.63-v*.10,Q[2]]},hi?16:10,3,hc,MAT.metal);for(const s of[-1,1])S.patch((u,v)=>{const y=mix(1.637,1.522,v),a=tab([[1.522,.84],[1.550,.90],[1.584,.64],[1.612,.88],[1.637,1.00]],y)[0],b=mix(1.42,1.16,v*v);return faceP(s*mix(a,b,u),y,g,(u<.01||u>.99||v>.99?.008:.0155)+(o.beard?.006*sm(.55,1,v):0))},hi?[0,.04,.35,.7,.96,1]:2,hi?[0,.16,.32,.46,.60,.74,.88,.97,1]:3,(u,v)=>[hc,MAT.metal,u<.01||u>.99||v>.99?.7:1],MAT.metal)}
  return S}
// Szemhéj, sötét írisz és kis szaruhártyafény. A szem a fejcsonttal együtt fordul.
function eye(S,s,x,y,z,r,front=.35){
  const k=Math.sqrt(1-front*front),p=(u,v,d)=>[s*(x+u*front+k*d),y+v,z-u*k+d*front];
  S.ball(p(0,0,0),[r*.86,r,r],'#27180e',MAT.leather,9);
  if(!S.hi)return;
  S.ball(p(0,0,r*.56),[r*.45,r*.69,r*.68],'#0f0b09',MAT.metal,8);
  S.ball(p(-r*.21,r*.32,r*.91),r*.15,'#f1e4ce',MAT.cloth,5);
  S.tube([p(-r,0,-r*.24),p(0,r,.12*r),p(r,.10*r,-r*.28)],[[.18*r,.24*r],[.22*r,.3*r],[.10*r,.12*r]],5,'#4a3424',MAT.leather,{sub:3,nrm:[s*k,0,front]});
}
// A puha orrtükör széle és a két orrnyílás. A szájszeglet a pofa mindkét oldalán fölfelé fut.
function muzzle(S,y,z,w,c){
  S.ball([0,y,z],[w,w*.74,w*.75],c,MAT.leather,S.hi?14:8);
  S.ball([0,y-w*.47,z-w*.36],[w*.83,w*.55,w*.81],c,MAT.leather,9);
  for(const s of [-1,1]){
    S.ball([s*w*.61,y+w*.21,z+w*.48],[w*.245,w*.18,w*.16],'#160f0c',MAT.leather,8);
    if(S.hi)S.tube([[0,y-w*.50,z+w*.56],[s*w*.60,y-w*.46,z+w*.32],[s*w*.91,y-w*.35,z-w*.1],[s*w*.72,y-w*.21,z-w*.89]],[[.05,.05],[.049,.045],[.05,.04],[.01,.01]].map(([x,y])=>[x*w,y*w]),5,'#281911',MAT.leather,{nrm:[0,1,0],sub:2});
  }
}

export function horse(q,o={}){const S=new Sculpt(q,1),hi=q>.6;S.rig=bor('lo');const B='#ffffff',D='#241812',t=MAT.tint;
  // A mar és a szügy íve a lapockába fut, a nyak a tarkó felé keskenyedik.
  S.part=0;
  S.tube([[0,1.24,-.80],[0,1.25,-.765],[0,1.235,-.66],[0,1.20,-.45],[0,1.15,-.12],
    [0,1.135,.18],[0,1.17,.42],[0,1.186,.562],[0,1.20,.655],[0,1.2,.685]],
    [[.01,.01],[.115,.133],[.222,.235],[.252,.269],[.262,.285],
     [.25,.285],[.222,.276],[.168,.216],[.079,.115],[.01,.01]],
    26,(a,v)=>[B,t,.78+.22*sm(-1,.4,sin(a))],t,{ref:[0,1,0],sub:hi?3:1});
  S.part=8;
  S.tube([[0,1.205,.378],[0,1.33,.524],[0,1.457,.657],[0,1.594,.758],
    [0,1.724,.834],[0,1.822,.918],[0,1.888,.966]],
    [[.168,.218],[.156,.22],[.141,.195],[.11,.158],[.096,.137],[.076,.103],[.041,.057]],
    20,(a,v)=>[B,t,.96+.06*v-.04*sm(0,1,sin(a))],t,{nrm:[1,0,0],sub:hi?3:1});
  S.part=9;
  S.tube([[0,1.918,.893],[0,1.90,.948],[0,1.868,1.014],[0,1.825,1.078],
    [0,1.777,1.135],[0,1.713,1.199],[0,1.672,1.251],[0,1.635,1.297],[0,1.609,1.324]],
    [[.021,.028],[.067,.084],[.079,.11],[.073,.099],[.061,.086],[.055,.073],
     [.051,.062],[.054,.058],[.02,.024]],
    20,(a,v)=>v>.84?['#543a30',12,.9]:[B,t,1-.23*sm(.55,.84,v)],t,{nrm:[1,0,0],sub:hi?3:1});
  for(const s of [-1,1]){
    // A mozgó fül belseje a perem mögé mélyül.
    S.part=s<0?30:31;
    S.tube([[s*.04,1.914,.915],[s*.049,1.969,.919],[s*.059,2.012,.929],
      [s*.062,2.05,.951],[s*.061,2.064,.961]],
      [[.014,.018],[.026,.028],[.022,.025],[.01,.011],[.001,.002]],
      12,(a,v)=>sin(a)<-.58&&v>.15&&v<.87?['#613526',12,.78]:[B,t,1-.42*v*v],t,
      {nrm:[1,0,0],sub:2,fold:(a,v)=>-.62*pow(max(0,-sin(a)),6)*sin(PI*v)});
    S.part=9;
    S.ball([s*.068,1.847,1.05],[.019,.032,.04],(a,v)=>[B,t,.58+.48*v],t,10);
    eye(S,s,.083,1.845,1.057,.017);
  }
  muzzle(S,1.627,1.303,.059,'#47322a');
  // A sörény folytonos, ívelt palástja a tarkótól a marig. A tincsek a szélén válnak szét.
  S.part=8;
  const crest=[[0,1.956,.963,.061],[.105,1.956,.888,.081],[.29,1.865,.783,.114],
    [.48,1.751,.675,.144],[.72,1.598,.55,.176],[1,1.43,.318,.18]];
  const mane=(u,v)=>{
    const [y,z,w]=tab(crest,u),r=v<.23?(.23-v)/.23:(v-.23)/.77;
    const fall=(v<.23?.07:.229+.017*sin(21*u)+.014*cos(44*u))*(1-.63*u**5-.57*(1-u)**6);
    return[(v<.23?-.78:1)*w*sin(r*1.72)*(1+.035*sin(49*u+r*1.4)),
      y+.022-r*r*fall,z-.023+r*(.086-.104*r)+.016*sin(18*u)*r];
  };
  S.patch(mane,hi?48:18,hi?12:6,(u,v)=>[D,MAT.hair,.95+.48*abs(sin(u*44+v*.45))],MAT.hair);
  if(hi)for(let i=1;i<13;i++){
    const u=i/14,a=mane(u,.63),b=mane(u,.86),c=mane(u,.99);
    S.tube([a,[b[0]+.003,b[1],b[2]],c,[c[0]-.008,c[1]-.016-.026*abs(sin(i*3.4)),c[2]-.023]],
      [[.003,.009],[.006,.018],[.005,.014],[.001,.001]],5,i%3?D:'#39251b',MAT.hair,{nrm:[1,0,0],sub:2});
  }
  // Üstök az orrhát fölött, helyet hagyva a díszes kantárnak.
  S.part=9;
  for(let i=-1;i<=1;i++){
    const x=i*.021,h=o.fal?.046:0;
    S.tube([[x,1.941,.92],[x,1.993,.98],[x+.009,1.98,1.05],[x+.024,1.93+h*.4,1.103-h],
      [x+.029,1.89+.017*i+h,1.144-h]],[[.011,.013],[.017,.02],[.015,.014],[.011,.009],[.001,.002]],
      7,i?D:'#3a281f',MAT.hair,{nrm:[1,0,0],sub:hi?2:1});
  }
  // A farok töve és a hosszú szőr ugyanazt a két mozgó csontot követi.
  S.part=10;
  S.tube([[0,1.30,-.755],[0,1.306,-.823],[0,1.2,-.896],[0,.95,-.947],[0,.7,-.972],[0,.53,-.966],[0,.416,-.98]],
    [[.034,.036],[.05,.045],[.064,.056],[.075,.068],[.073,.065],[.05,.045],[.004,.003]],
    16,D,MAT.hair,{nrm:[1,0,0],sub:hi?3:1,fold:a=>.087*sin(a*5)});
  for(let i=0,n=hi?7:4;i<n;i++){
    const a=2*PI*i/n,x=cos(a),z=sin(a);
    S.tube([[x*.032,1.216,-.893+z*.035],[x*.058,.92,-.954+z*.052],[x*.063,.681,-.97+z*.052],
      [x*.051,.52,-.96+z*.046],[x*.033,.388+.054*cos(3*a),-.999+z*.043]],
      [[.015,.013],[.021,.022],[.019,.021],[.014,.015],[.001,.002]],6,i%2?D:'#35231b',MAT.hair,
      {nrm:[1,0,0],sub:2});
  }
  const leg=(x,z,p,hind)=>{S.part=p;const c=(a,v)=>[B,t,(.77+.20*sin(PI*v))*(.92+.08*cos(a)*Math.sign(x))],K=hind?.60:.56;
    // A comb a csánk fölött keskenyedik el, az elülső láb a lapockába simul.
    const shape=hind?
      [[1.29,-.028,.079,.114],[1.16,-.024,.118,.185],[1.015,.002,.122,.18],[.875,.063,.099,.141],[.78,.061,.077,.108],[.674,-.006,.052,.082],[.60,-.045,.045,.064],[.565,-.045,.037,.047]]:
      [[1.29,-.052,.063,.095],[1.14,-.02,.105,.15],[1.00,-.012,.102,.136],[.885,-.038,.079,.105],[.77,-.015,.062,.081],[.66,.004,.046,.054],[.564,.004,.044,.052],[.529,.003,.036,.043]];
    S.tube(shape.map(([y,o])=>[x*(1-.18*sm(1,1.29,y)),y,z+o]),shape.map(([,,a,b])=>[a,b]),14,c,t,{nrm:[1,0,0],sub:hi?2:1});
    const dz=hind?-.045:0;S.tube([[x,K+.03,z+dz],[x,K-.05,z+dz-.004],[x,K-.14,z+dz],[x,.24,z+dz+.006],[x,.17,z+dz],[x,.115,z+dz+.022],[x,.085,z+dz+.03]],[[.040,.052],[.037,.047],[.026,.032],[.025,.031],[.034,.038],[.029,.033],[.036,.04]],12,(a,v)=>[v>.45?D:B,v>.45?MAT.hair:t,v>.45?1.5:.86],t,{sub:hi?2:1});
    // A pártaszegély alatt a pata előre szélesedik, a talp pereme sötétebb.
    S.tube([[x,.096,z+dz+.03],[x,.084,z+dz+.034],[x,.069,z+dz+.037],[x,.013,z+dz+.051],
      [x,.001,z+dz+.052],[x,0,z+dz+.052]],
      [[.037,.041],[.043,.045],[.044,.047],[.055,.064],[.054,.064],[.003,.003]],
      14,(a,v)=>[v>.72?'#251f1b':'#4c3e33',MAT.leather,1-.28*v],MAT.leather,{nrm:[1,0,0]});
  };
  leg(-.125,.40,1,0);leg(.125,.40,2,0);leg(-.135,-.52,3,1);leg(.135,-.52,4,1);
  if(o.fal){const G='#e0b85a',lb='#3a2415';S.part=0; // aranyozott korongok a lószerszámon, nyereg, kengyel
    const br=[[-.268,1.17,.12],[-.244,1.14,.36],[-.180,1.13,.545],[-.095,1.13,.66],[0,1.13,.705],[.095,1.13,.66],[.180,1.13,.545],[.244,1.14,.36],[.268,1.17,.12]];S.tube(br,br.map(()=>[.018,.007]),6,lb,MAT.leather,{ref:[0,1,0],sub:2});for(const i of[2,6])S.ball(br[i].map((v,k)=>k===1?v:v*1.012),[.040,.042,.040],G,MAT.metal,hi?12:7);
    const cr=[[-.272,1.20,-.30],[-.286,1.14,-.48],[-.262,1.07,-.64],[-.150,1.03,-.79],[0,1.02,-.835],[.150,1.03,-.79],[.262,1.07,-.64],[.286,1.14,-.48],[.272,1.20,-.30]];S.tube(cr,cr.map(()=>[.018,.007]),6,lb,MAT.leather,{ref:[0,1,0],sub:2});for(const i of[1,2,6,7])S.ball(cr[i].map((v,k)=>k===1?v:v*1.02),[.040,.042,.040],G,MAT.metal,hi?12:7);
    // A posztó a hátat követi. A kápákat a nyereg két oldallapja köti össze.
    const cloth=(u,v)=>{
      const a=mix(-.21,PI+.21,u);
      return[cos(a)*(.283+.009*cos(v*PI)),1.156+sin(a)*.299+.044*(1-v)**3-.092*(abs(u-.5)*2)**8,mix(-.41,.255,v)]
    };
    S.patch(cloth,hi?32:16,[0,.04,.07,.5,.93,.96,1],(u,v)=>{
      const edge=min(u,1-u,v,1-v);
      return[edge<.015?'#46271a':edge<.056?'#d2a854':'#7a2520',MAT.cloth]
    },MAT.cloth);
    const seat=(u,v)=>{
      const a=mix(.036,.964,u)*PI,top=sin(a),rise=pow(abs(v*2-1),3);
      return[cos(a)*(.29-.012*rise),1.147+top*.339+top*top*rise*.108,mix(-.33,.16,v)]
    };
    S.patch(seat,hi?24:12,hi?12:6,(u,v)=>[v<.05||v>.95?'#925335':'#50301f',MAT.leather],MAT.leather);
    for(const v of [0,1]){
      S.patch((u,t)=>mx(seat(u,v),cloth(.5+(u-.5)*.81,v?.85:.12),t),hi?24:12,3,lb,MAT.leather);
      const rim=lin(0,1,hi?20:10).map(u=>seat(u,v));
      S.tube(rim,rim.map(()=>[.010,.010]),6,'#ad7644',MAT.leather,{nrm:[0,0,1]})
    }
    const girth=lin(0,PI,16).map(a=>[.284*cos(a),1.17-.327*sin(a),.058]);
    S.tube(girth,girth.map(()=>[.036,.008]),6,lb,MAT.leather,{nrm:[0,0,1]});
    for(const s of[-1,1]){S.tube([[s*.285,1.22,-.02],[s*.315,.90,.0],[s*.318,.72,.0]],[[.006,.018],[.006,.016],[.006,.016]],5,lb,MAT.leather);const P=[];for(let i=0;i<=10;i++){const a=i/10*2*PI;P.push([s*.32,.65+cos(a)*.075,sin(a)*.065])}S.tube(P,P.map(()=>[.007,.010]),5,'#6b6e70',MAT.metal,{ref:[1,0,0]})}
    S.part=9;for(const s of[-1,1]){S.tube([[s*.060,1.93,.925],[s*.083,1.80,1.045],[s*.062,1.705,1.20]],[[.004,.013],[.004,.013],[.004,.012]],5,lb,MAT.leather);S.ball([s*.080,1.835,1.012],[.016,.032,.032],G,MAT.metal,10)}S.tube([[-.070,1.895,.965],[0,1.925,1.000],[.070,1.895,.965]],[[.012,.005],[.012,.005],[.012,.005]],5,lb,MAT.leather,{sub:2});S.ball([0,1.875,1.055],[.030,.034,.018],G,MAT.metal,10);
    S.tube([[0,1.955,.965],[0,1.99,.972],[0,2.035,.978],[0,2.055,.98]],[[.036,.036],[.028,.028],[.015,.015],[.020,.020]],8,G,MAT.metal);S.tube([[0,2.05,.98],[0,2.13,.975],[0,2.23,.945],[0,2.31,.89],[0,2.33,.85]],[[.006,.006],[.012,.040],[.014,.052],[.010,.036],[.002,.004]],8,'#e9e3d2',MAT.cloth,{sub:2})}
  // kantár
  S.part=9;
  S.ball([0,1.806,1.014],[.077,.087,.101],B,t,14);
  // A szíj keresztmetszete a lefelé hajló orrhátra merőleges.
  S.tube([[0,1.715,1.205],[0,1.696,1.226]],[[.066,.084],[.063,.081]],18,'#53331f',MAT.leather,{nrm:[1,0,0]});
  for(const s of [-1,1]){
    if(!o.fal)S.tube([[s*.059,1.934,.925],[s*.085,1.823,.992],[s*.076,1.758,1.115],[s*.063,1.705,1.218]],[[.005,.011],[.006,.010],[.005,.011],[.005,.011]],5,'#59331d',MAT.leather,{nrm:[1,0,0],sub:2});
    S.ball([s*.064,1.705,1.217],[.005,.011,.011],'#c49d57',MAT.metal,7);
  }
  return S}
// juh: telt bunda, keskeny pofa, a csánk alatt vékonyodó láb
export function sheep(q,o={}){
  const S=new Sculpt(q,1),hi=S.hi,W=o.wool||'#e9dfca',F=o.face||'#4a3a2e';
  S.rig=bor('juh');
  // A göndör gyapjú párnái a test felületén maradnak.
  const wave=(a,v)=>sin(6*a+v*25)*cos(3*a-v*21)+.52*cos(10*a+9*v);
  const fleece=(a,v)=>[W,10,.79+.23*sm(-1,.52,sin(a))+.076*wave(a,v)];
  const fold=(a,v)=>(hi?.027:.012)*wave(a,v);
  S.tube([[0,.605,-.504],[0,.62,-.464],[0,.628,-.339],[0,.606,-.108],[0,.61,.112],
    [0,.632,.28],[0,.658,.384],[0,.676,.427]],
    [[.012,.012],[.139,.162],[.217,.226],[.247,.263],[.24,.255],[.202,.224],
      [.145,.17],[.038,.052]],hi?32:17,fleece,10,{nrm:[1,0,0],sub:hi?4:2,fold});
  S.part=8;
  S.tube([[0,.602,.234],[0,.673,.337],[0,.753,.421],[0,.838,.49],[0,.882,.523]],
    [[.126,.133],[.145,.162],[.124,.142],[.104,.106],[.065,.079]],16,
    (a,v)=>[W,10,.9+wave(a,v)*.057],10,{nrm:[1,0,0],sub:2,fold});
  S.part=9;
  S.tube([[0,.882,.458],[0,.887,.496],[0,.881,.56],[0,.866,.605],
    [0,.822,.67],[0,.775,.729],[0,.754,.748]],
    [[.028,.03],[.067,.079],[.077,.091],[.063,.073],[.05,.057],[.04,.04],[.016,.014]],
    16,(a,v)=>[F,10,.79+.32*sm(-1,.42,sin(a))],10,{nrm:[1,0,0],sub:2});
  S.ball([0,.951,.524],[.082,.054,.093],W,10,12);
  for(const s of [-1,1]){
    if(hi)S.ball([s*.048,.945,.562],[.042,.044,.058],W,10,8);
    S.part=s<0?30:31;
    S.tube([[s*.048,.904,.516],[s*.084,.907,.519],[s*.127,.899,.512],
      [s*.162,.879,.496],[s*.175,.873,.491]],[[.009,.014],[.014,.024],
      [.016,.032],[.009,.019],[.002,.003]],9,F,10,{nrm:[0,1,0],sub:2});
    if(hi)S.ball([s*.123,.9,.539],[.029,.008,.007],'#926959',12,7);
    S.part=9;
    eye(S,s,.059,.888,.61,.012,.39);
    if(hi)S.tube([[s*.041,.904,.625],[s*.058,.908,.603],[s*.069,.902,.58]],
      [[.005,.007],[.008,.009],[.003,.003]],6,F,10,{nrm:[0,1,0]});
  }
  muzzle(S,.77,.744,.034,'#34261e');
  S.ball([0,.746,.707],[.036,.025,.048],F,10,9);
  for(const [x,z,p] of [[-.105,.24,1],[.105,.24,2],[-.11,-.32,3],[.11,-.32,4]]){
    S.part=p;
    const h=p>2;
    S.tube([[x,.54,z],[x,.441,z+(h?.031:-.017)],[x,.36,z+(h?.022:-.004)],
      [x,.315,z],[x,.288,z]],[[.082,.101],[.073,.086],[.048,.057],[.031,.037],[.022,.028]],
      11,(a,v)=>[v>.8?F:W,10,.77+.15*sm(.25,.88,v)],10,{sub:2,fold});
    S.tube([[x,.313,z],[x,.255,z+(h?-.019:.002)],[x,.155,z+(h?-.012:.006)],
      [x,.083,z-.005],[x,.045,z+.006]],[[.027,.031],[.025,.027],[.017,.02],
      [.02,.023],[.023,.024]],9,F,10);
    S.tube([[x,.057,z],[x,.035,z+.009],[x,.006,z+.016],[x,.002,z+.016]],
      [[.021,.021],[.029,.034],[.03,.04],[.023,.033]],9,'#28201d',MAT.leather);
    if(hi)S.tube([[x,.032,z+.044],[x,.004,z+.057]],[[.002,.002],[.002,.002]],4,'#0d0b09',12);
  }
  S.part=10;
  S.tube([[0,.64,-.458],[0,.583,-.528],[0,.48,-.547],[0,.438,-.529]],
    [[.036,.035],[.049,.045],[.038,.031],[.006,.007]],9,W,10,{sub:2,fold});
  return S;
}

// Pásztorkutya. Világos gallér, erős mellkas, felhúzott has és sarlós farok.
export function dog(q){
  const S=new Sculpt(q,1),hi=S.hi,W='#ece6da',warm='#dfd3bf';
  S.rig=bor('kutya');
  const coat=(a,v)=>.015*cos(a*7+v*7)+.012*sin(a*5-v*9);
  S.tube([[0,.505,-.35],[0,.516,-.308],[0,.515,-.227],[0,.522,-.122],
    [0,.505,-.02],[0,.496,.102],[0,.518,.207],[0,.531,.283],[0,.545,.31]],
    [[.025,.036],[.091,.102],[.117,.128],[.102,.106],[.115,.131],
      [.133,.161],[.117,.157],[.076,.105],[.019,.028]],
    hi?22:14,(a,v)=>[W,10,.76+.26*sm(-1,.57,sin(a))+.019*cos(5*a+v*11)],10,
    {nrm:[1,0,0],sub:hi?3:1,fold:coat});
  S.part=8;
  S.tube([[0,.506,.144],[0,.562,.209],[0,.639,.257],[0,.72,.306],[0,.772,.345]],
    [[.113,.112],[.128,.14],[.116,.132],[.088,.095],[.068,.068]],16,
    (a,v)=>[W,10,.85+.21*sm(-1,.24,sin(a))],10,{nrm:[1,0,0],sub:2,fold:coat});
  S.part=9;
  S.tube([[0,.77,.255],[0,.78,.297],[0,.773,.359],[0,.764,.402],
    [0,.744,.437],[0,.73,.486],[0,.73,.532],[0,.734,.549]],
    [[.025,.029],[.073,.076],[.083,.087],[.073,.071],[.055,.046],
      [.044,.034],[.036,.029],[.017,.013]],16,
    (a,v)=>[W,10,.75+.27*sm(-1,.34,sin(a))],10,{nrm:[1,0,0],sub:2});
  // Az alsó állkapocs és a szájzug külön fut az orrtükör alatt.
  S.tube([[0,.718,.382],[0,.697,.432],[0,.685,.486],[0,.685,.523],[0,.687,.535]],
    [[.042,.036],[.042,.026],[.033,.017],[.025,.015],[.011,.005]],11,
    a=>[sin(a)>.28?'#442822':W,10],10,{nrm:[1,0,0],sub:2});
  S.ball([0,.699,.504],[.034,.012,.043],'#392421',12,9);
  if(hi)S.ball([0,.692,.533],[.019,.009,.023],'#bd736b',12,8);
  muzzle(S,.736,.544,.029,'#211d1a');
  for(const s of [-1,1]){
    S.part=s<0?30:31;
    S.tube([[s*.045,.822,.32],[s*.071,.826,.334],[s*.091,.799,.342],
      [s*.098,.758,.344],[s*.094,.725,.357],[s*.091,.717,.363]],
      [[.019,.027],[.018,.044],[.016,.048],[.014,.04],[.008,.022],[.001,.004]],
      10,(a,v)=>[warm,10,.94-.22*v],10,{nrm:[0,0,1],sub:2});
    S.part=9;
    eye(S,s,.049,.79,.427,.0124,.76);
    if(hi){
      S.tube([[s*.028,.805,.427],[s*.05,.809,.416],[s*.067,.802,.397]],
        [[.005,.006],[.009,.008],[.004,.003]],6,W,10,{nrm:[0,1,0],sub:2});
      S.ball([s*.024,.72,.515],[.018,.019,.027],W,10,8);
      S.tube([[s*.043,.714,.44],[s*.04,.7,.466],[s*.034,.7,.502],[s*.026,.703,.532]],
        [[.003,.003],[.004,.004],[.003,.003],[.002,.002]],5,'#352824',12,{nrm:[0,1,0]});
    }
  }
  for(const [x,z,p] of [[-.07,.18,1],[.07,.18,2],[-.075,-.24,3],[.075,-.24,4]]){
    S.part=p;
    const h=p>2;
    S.tube([[x,.508,z],[x,.433,z+(h?.018:-.013)],[x,.349,z+(h?.045:-.023)],
      [x,.275,z+(h?.003:-.009)],[x,.202,z+(h?-.035:-.004)],
      [x,.151,z+(h?-.042:-.002)],[x,.082,z-.008],[x,.038,z+.012]],
      [[.061,.079],[.062,h?.082:.065],[.046,h?.06:.045],[.035,.037],
        [.026,.028],[.024,.025],[.019,.02],[.025,.026]],10,
      (a,v)=>[v>.89?warm:W,10,.78+.18*sm(.15,.55,v)],10,{sub:2});
    S.ball([x,.028,z+.031],[.036,.028,.049],W,10,9);
    if(hi)for(const d of [-1,0,1]){
      S.ball([x+d*.021,.018,z+.061-abs(d)*.006],[.014,.016,.024],'#ded4c2',10,6);
      S.ball([x+d*.021,.01,z+.081-abs(d)*.006],[.004,.005,.006],'#92795f',12,4);
    }
  }
  S.part=10;
  S.tube([[0,.545,-.296],[0,.581,-.381],[0,.65,-.446],[0,.737,-.452],
    [0,.786,-.411],[0,.803,-.348],[0,.789,-.316]],
    [[.033,.036],[.042,.044],[.055,.052],[.051,.051],[.04,.04],[.023,.022],[.004,.005]],
    12,(a,v)=>[W,10,.83+.17*v],10,{nrm:[1,0,0],sub:2,fold:coat});
  return S;
}
// A szürke marha és a tarka tehén közös csontozata. A szarv, a fül,
// a szőr színe és a tőgy a két változaton eltér.
export function cow(q,tk=0){
  const S=new Sculpt(q,1),hi=S.hi,t=MAT.tint,D='#30221b',B='#ffffff';
  S.rig=bor('marha');
  // A jegyeket testkoordinátában mérjük, hogy a végtagokra is átérjenek.
  const coat=(x,y,z,shade)=>{
    const a=abs(x),w=.028*sin(35*z+21*y)+.045*sin(14*y-18*z)+.018*sin(46*x-12*y);
    if(tk){
      const flank=sin(6.7*z+.62)+.91*cos(11*y+3.1*z)+.47*sin(14*x+10*z)+w*4;
      if(y<.596+w||z>.923+w*.33||flank<-.57||(z<-.76&&y>.97+.12*sin(10*x)))
        return ['#f5eddb',12,shade];
    }
    return [B,t,shade*(1-.18*sm(.39,.84,z)*(1-sm(.88,1.18,z))-.07*sm(.69,.78,a-z))];
  };
  const hide=(a,v,[x,y,z])=>coat(x,y,z,.72+.29*sm(.66,1.22,y));
  // A gerinc a martól enyhén lejt, a szügy és a has alul teltebb.
  S.part=0;
  S.tube([[0,1.1,-.938],[0,1.095,-.89],[0,1.08,-.78],[0,1.056,-.637],[0,1.027,-.42],
    [0,.987,-.16],[0,.981,.06],[0,1.014,.304],[0,1.039,.441],[0,1.056,.56],[0,1.065,.651],[0,1.095,.714]],
    [[.021,.055],[.141,.186],[.238,.247],[.263,.283],[.281,.29],
     [.309,.316],[.301,.32],[.27,.312],[.24,.317],[.184,.259],[.12,.176],[.03,.04]],
    26,hide,t,{nrm:[1,0,0],sub:hi?3:1,fold:(a,v)=>.025*cos(4*a)*(.9+.1*v)});
  if(tk){
    S.ball([0,.676,-.482],[.154,.128,.187],'#dcb098',12,14);
    for(const s of [-1,1])for(const z of [-.526,-.418]){
      S.tube([[s*.061,.603,z],[s*.066,.544,z],[s*.07,.504,z],[s*.07,.5,z]],
        [[.025,.024],[.017,.017],[.012,.013],[.003,.003]],7,'#c68670',12);
    }
  }
  S.part=8;
  S.tube([[0,1.058,.362],[0,1.078,.483],[0,1.099,.575],[0,1.159,.719],[0,1.228,.841],[0,1.267,.925]],
    [[.202,.258],[.19,.259],[.169,.245],[.141,.196],[.124,.142],[.091,.084]],
    18,hide,t,{nrm:[1,0,0],sub:hi?3:1});
  // A nyak alsó, laza bőrredője a szügyben végződik.
  S.tube([[0,.904,.459],[0,.861,.537],[0,.849,.628],[0,.897,.719],[0,1.013,.804],[0,1.149,.924]],
    [[.095,.067],[.084,.109],[.046,.096],[.038,.085],[.047,.082],[.042,.059]],
    10,hide,t,{nrm:[1,0,0],sub:hi?3:1});
  S.part=9;
  S.tube([[0,1.361,.828],[0,1.361,.905],[0,1.319,1.009],[0,1.264,1.091],
    [0,1.179,1.178],[0,1.098,1.253],[0,1.068,1.293]],
    [[.063,.059],[.121,.122],[.118,.128],[.094,.109],[.074,.089],[.078,.072],[.049,.039]],
    20,hide,t,{nrm:[1,0,0],sub:hi?3:1});
  S.ball([0,1.216,.997],[.111,.126,.136],hide,t,14);
  for(const s of [-1,1]){
    const horn=tk?
      [[.075,1.414,.887,.039],[.137,1.432,.886,.029],[.181,1.457,.906,.021],[.2,1.496,.945,.012],[.194,1.521,.973,.001]]:
      [[.079,1.414,.882,.042],[.161,1.439,.86,.036],[.246,1.5,.859,.029],[.304,1.584,.88,.021],[.338,1.68,.928,.012],[.346,1.753,.967,.001]];
    S.tube(horn.map(([x,y,z])=>[s*x,y,z]),horn.map(([,,,r])=>[r,r]),10,
      (a,v)=>[v>.79?'#322923':v>.63?'#95816b':v<.17?'#b3a087':'#e0d4b8',MAT.leather,.88+.12*cos(a)],MAT.leather,{sub:hi?3:1});
    S.part=s<0?30:31;
    const ear=[[.089,1.33,.88,.018,.02],[.147,1.326,.866,.043,.018],
      [.204,1.317,.852,.045,.013],[.245,1.308,.841,.021,.008],[.263,1.294,.829,.002,.001]];
    S.tube(ear.map(([x,y,z])=>[x*s,y,z]),ear.map(([,,,h,d])=>[h,d]),10,(a,v,p)=>
      (p[2]>.85&&s*sin(a)>.62&&v>.15&&v<.85)?['#b98068',12]:[tk?'#854328':'#615248',12,.87+.13*cos(a)],12,
      {nrm:[0,1,0],sub:hi?2:1});
    S.part=9;
    S.ball([s*.102,1.305,1.053],[.025,.034,.052],tk?'#e1cbb0':'#736456',12,9);
    eye(S,s,.121,1.302,1.064,.019,.39);
    if(hi)S.tube([[s*.099,1.326,1.095],[s*.118,1.334,1.057],[s*.111,1.337,1.013]],
      [[.005,.006],[.013,.01],[.003,.003]],7,hide,t,{sub:3,nrm:[0,1,0]});
  }
  muzzle(S,1.063,1.288,.085,tk?'#b67868':'#564743');
  S.part=10;
  S.tube([[0,1.206,-.88],[0,1.145,-.948],[0,.957,-.977],[0,.701,-.982],[0,.564,-.979],
    [0,.469,-.977],[0,.367,-.957],[0,.314,-.935]],[[.05,.05],[.031,.034],[.019,.02],[.016,.016],
    [.024,.026],[.041,.039],[.029,.026],[.003,.003]],10,(a,v,p)=>v>.57?[D,MAT.hair]:hide(a,v,p),t,
    {sub:hi?2:1,fold:(a,v)=>.14*sin(6*a)*sm(.55,1,v)});
  const leg=(x,z,p,hind)=>{
    S.part=p;
    // A hátulsó comb széles ívben fut a csánkhoz. A mellső lábon
    // a könyök hátrafelé, a lábtő előrefelé domborodik.
    const rings=hind?
      [[1.222,.014,.078,.147],[1.065,-.013,.133,.214],[.898,-.024,.134,.194],[.764,.016,.113,.154],
       [.686,.035,.086,.117],[.616,-.003,.058,.081],[.552,-.023,.05,.058],[.489,-.011,.036,.048]]:
      [[1.189,-.011,.078,.115],[1.027,.007,.109,.157],[.877,-.01,.106,.131],[.773,-.036,.088,.106],
       [.66,-.018,.059,.071],[.567,.008,.05,.059],[.493,.001,.04,.05]];
    const lower=[[.386,-.006,.032,.039],[.244,0,.03,.033],[.159,0,.037,.04],[.124,.004,.046,.048],
      [.103,.01,.042,.044],[.069,.023,.042,.043]];
    const P=[...rings,...lower];
    S.tube(P.map(([y,o])=>[x*(1-.28*sm(.88,1.22,y)),y,z+o]),P.map(([,,w,d])=>[w,d]),13,hide,t,{nrm:[1,0,0],sub:hi?2:1});
    // A két szaruujj csak a talp felé nyílik szét.
    for(const s of [-1,1]){
      S.tube([[x+s*.018,.093,z+.015],[x+s*.023,.069,z+.022],[x+s*.03,.016,z+.034],
        [x+s*.031,.002,z+.039],[x+s*.03,.001,z+.04]],[[.018,.031],[.025,.046],
        [.029,.062],[.028,.06],[.001,.001]],hi?10:8,(a,v)=>[v<.4?'#57493a':'#362c25',MAT.leather],MAT.leather,{nrm:[1,0,0]});
    }
  };
  leg(-.15,.42,1,false);leg(.15,.42,2,false);leg(-.16,-.62,3,true);leg(.16,-.62,4,true);
  return S;
}
// A szárny eleje domború, mögötte két egymásra boruló tollsor fut a farok felé.
function wing(S,s,goose){
  const [x,y,z,L,H]=goose?[.118,.302,.109,.391,.137]:[.088,.222,.087,.226,.103];
  const c=goose?'#eeeae1':'#ffffff',m=goose?11:MAT.tint;
  const point=(d,h,depth)=>[s*x*depth,y+H*h,z-L*d];
  S.tube([point(0,-.08,.64),point(.17,-.04,.82),point(.39,0,.853),point(.69,.07,.63),point(.87,.14,.40)],
    [[.01,.018],[H*.19,H*.4],[H*.24,H*.49],[H*.166,H*.345],[.002,.005]],
    14,(a,v)=>[c,m,.89-.23*sin(a)-.17*v],m,{nrm:[1,0,0],sub:2});
  const row=(n,short)=>{
    for(let i=0;i<n;i++){
      const a=i/(n-1),o=a-.5;
      // A tollak a test felé szűkülnek és a gerincüknél kiemelkednek.
      S.patch((u,v)=>{
        const b=2*u-1,w=b*(short?.157:.119)*pow(sin(v*PI),.34);
        const d=short?.055+v*(.42+.09*a):.205+v*(.585+.21*a);
        const h=o*(short?.66:.73)*(1-.29*v)+w+(short?.035:.14)*v*v;
        return point(d,h,.852+.26*sin(d*PI)-.41*d**3-.53*h*h-.21*(1-v)**6+
          (short?.074:.036)+.034*(1-b*b)-.032*u+.027*sin(v*PI));
      },S.hi?4:2,S.hi?8:5,(u,v)=>[c,m,(short?.88:.6)+.19*a+.1*sin(PI*v)
        -.26*u+.092*cos(2*PI*(u-.5))-.07*v],m,{ctr:()=>[0,y,z-L*.45]});
    }
  };
  row(S.hi?7:4,false);
  row(S.hi?5:3,true);
}
function birdFeet(S,s,x,z,goose,col){
  S.part=s<0?1:2;
  const r=goose?.010:.006,h=goose?.21:.155,L=goose?.079:.046;
  const at=(y,d)=>[s*x,y,z+d];
  const m=goose?11:MAT.tint;
  S.tube([at(h,.003),at(.81*h,.002),at(.64*h,-.013),at(.59*h,-.016)],
    [[r*2.9,r*3.1],[r*2.43,r*2.86],[r*1.52,r*1.61],[r*.92,r*.92]],
    10,(a,v)=>['#ffffff',m,.8-.27*v],m,{nrm:[1,0,0],sub:2});
  S.tube([at(h*.68,-.01),at(h*.57,-.017),at(h*.5,-.016),at(.033,-.006),at(.014,.001)],
    [[r,r],[r*1.2,r*1.24],[r*.88,r],[r*.78,r*.84],[r*1.07,r]],8,
    (a,v)=>[col,11,.59+.41*v],11,{nrm:[1,0,0],sub:2});
  for(const i of [-1,0,1]){
    const D=L*(i?.82:1);
    S.tube([at(.014,0),[s*x+i*D*.28,.009,z+D*.60],[s*x+i*D*.54,.006,z+D],[s*x+i*D*.59,.003,z+D*1.09]],
      [[r,r*.81],[r*.7,r*.65],[r*.4,r*.39],[.0007,.0007]],6,
      (a,v)=>[col,11,v>.9?.4:.9+.1*sin(a)],11,{ref:[0,1,0]});
    if(goose&&i)S.patch((u,v)=>[s*x+i*v*u*L*.435,.012-.006*v-.002*sin(PI*u),
      z+v*L*(1-.18*u-.124*sin(PI*u))],5,2,(u,v)=>[col,11,.7+.21*v],11,{ctr:()=>[s*x,-.05,z]});
  }
  if(!goose)S.tube([at(.019,-.003),at(.01,-.015),at(.004,-.021)],
    [[.004,.005],[.003,.003],[.001,.001]],5,col,11,{nrm:[1,0,0]});
}
export function goose(q){
  const S=new Sculpt(q,1),W='#f1eee6',O='#d97c2a';
  S.rig=bor('lud');
  S.tube([[0,.332,-.299],[0,.301,-.22],[0,.27,-.08],[0,.269,.08],[0,.301,.177],[0,.331,.218]],
    [[.014,.012],[.074,.052],[.118,.109],[.116,.122],[.076,.084],[.021,.021]],
    18,(a,v)=>[W,11,.69+.34*sm(-1,.5,sin(a))],11,{ref:[0,1,0],sub:3});
  for(let i=-2;i<=2;i++){
    const z=-.332+.006*abs(i);
    S.tube([[i*.011,.302,-.185],[i*.02,.323,-.268],[i*.021,.341,z+.018],[i*.019,.345,z]],
      [[.014,.019],[.019,.017],[.015,.009],[.003,.002]],6,i%2?'#e7e2d7':W,11,{nrm:[1,0,0]});
  }
  for(const s of [-1,1])wing(S,s,true);
  S.part=9;
  S.tube([[0,.278,.119],[0,.349,.167],[0,.418,.202],[0,.473,.204],
    [0,.54,.189],[0,.584,.202],[0,.608,.227]],
    [[.073,.081],[.06,.067],[.037,.041],[.03,.032],[.026,.029],[.03,.03],[.014,.016]],
    16,(a,v)=>[W,11,.86+.13*v-.052*sin(a)],11,{nrm:[1,0,0],sub:3});
  S.part=8;
  S.ball([0,.617,.243],[.04,.044,.055],(a,v)=>[W,11,.82+.21*v],11,16);
  // A lapos csőr két kávája közt sötétebb rés, fölötte hosszúkás orrnyílás.
  S.tube([[0,.606,.271],[0,.601,.303],[0,.599,.336],[0,.603,.35]],
    [[.021,.012],[.02,.007],[.016,.005],[.005,.002]],10,'#c16424',11,{nrm:[1,0,0],sub:2});
  S.tube([[0,.621,.27],[0,.619,.292],[0,.613,.319],[0,.61,.342],[0,.605,.355]],
    [[.026,.022],[.024,.016],[.021,.011],[.018,.009],[.005,.003]],
    14,(a,v)=>[v>.82?'#edb681':O,11,.72+.30*sm(-.65,.3,sin(a))],11,{nrm:[1,0,0],sub:2});
  for(const s of [-1,1]){
    S.ball([s*.036,.625,.257],[.005,.009,.009],'#cf883c',11,10);
    eye(S,s,.039,.625,.257,.0063);
    if(S.hi){
      S.ball([s*.021,.619,.307],[.0025,.002,.006],'#7d371b',11,7);
      S.tube([[s*.022,.605,.285],[s*.022,.605,.316],[s*.018,.604,.34],[s*.011,.604,.35]],
        [[.001,.001],[.0015,.0012],[.001,.001],[.0005,.0005]],5,'#73342a',11,{nrm:[1,0,0]});
    }
  }
  for(const s of [-1,1])birdFeet(S,s,.05,.01,true,O);
  return S;
}
export const tarka=q=>cow(q,1);
export function hen(q){
  const S=new Sculpt(q,1),O='#c98a3a',B='#ffffff',t=MAT.tint,R='#b5231c';
  S.rig=bor('tyuk');
  S.tube([[0,.315,-.178],[0,.275,-.136],[0,.222,-.08],[0,.204,.02],[0,.228,.094],[0,.258,.134]],
    [[.011,.019],[.043,.056],[.078,.087],[.09,.098],[.068,.078],[.018,.022]],
    18,(a,v)=>[B,t,.62+.42*sm(-1,.52,sin(a))],t,{nrm:[1,0,0],sub:3});
  for(const s of [-1,1])wing(S,s,false);
  // A legyező külső tollai rövidebbek, a középsők felfelé hajlanak.
  for(let i=-3;i<=3;i++){
    const k=abs(i)/3;
    S.tube([[i*.006,.241,-.092],[i*.011,.299-k*.018,-.146],[i*.014,.361-.067*k,-.186-.03*k],
      [i*.015,.388-.096*k,-.213-.036*k],[i*.015,.385-.108*k,-.229-.03*k]],
      [[.009,.018],[.012,.03],[.01,.024],[.007,.014],[.001,.002]],
      7,(a,v)=>[i%2?'#553829':'#2e3733',11,.63+.54*v-.12*sin(a)],11,{nrm:[1,0,0],sub:2});
  }
  S.part=9;
  S.tube([[0,.219,.06],[0,.268,.092],[0,.316,.118],[0,.346,.13],[0,.371,.148]],
    [[.071,.078],[.064,.067],[.04,.046],[.029,.034],[.023,.024]],
    16,(a,v)=>[B,t,.82+.3*v+.09*sin(8*a)],t,{sub:3,nrm:[1,0,0],fold:(a,v)=>.032*cos(8*a)*sin(PI*v)});
  S.part=8;
  S.ball([0,.365,.148],[.034,.034,.041],B,t,14);
  S.tube([[0,.363,.171],[0,.36,.19],[0,.36,.208]],[[.011,.009],[.009,.005],[.001,.001]],
    8,'#a76825',11,{nrm:[1,0,0]});
  S.tube([[0,.371,.173],[0,.372,.191],[0,.368,.206],[0,.359,.214]],
    [[.014,.012],[.011,.009],[.006,.005],[.001,.001]],9,O,11,{nrm:[1,0,0],sub:2});
  // A taraj és az áll-lebenyek a fejjel együtt billennek csipegetéskor.
  S.ball([0,.394,.149],[.007,.013,.043],R,11,11);
  for(let i=-2;i<=2;i++){
    const z=.148+.015*i,y=.417-.005*abs(i);
    S.tube([[0,.391,z],[.001,.401,z-.002],[.002,y,z-.007]],
      [[.006,.011],[.006,.008],[.001,.0015]],7,(a,v)=>[R,11,.86+.48*v],11,{nrm:[1,0,0],sub:2});
  }
  for(const s of [-1,1]){
    S.tube([[s*.009,.36,.173],[s*.011,.342,.17],[s*.012,.328,.169],[s*.01,.322,.168]],
      [[.006,.009],[.008,.012],[.006,.008],[.001,.002]],8,R,11,{nrm:[1,0,0],sub:2});
    S.ball([s*.029,.364,.16],[.006,.016,.018],'#ac3923',11,9);
    S.ball([s*.034,.371,.161],[.003,.008,.008],'#dc9131',11,9);
    eye(S,s,.036,.371,.161,.0052);
  }
  for(const s of [-1,1])birdFeet(S,s,.031,.025,false,O);
  return S;
}
// --- csúcspontok (GLSL). aS = anyag, testrész, ízületi súlyok
export const VP='attribute vec4 aPh,aS;attribute float aPz;',VPL=VP+`attribute vec4 aC,aTg;attribute vec2 aUv;attribute vec3 aTint;varying vec3 vCol,vT;varying vec2 vU2;varying float vFo;flat varying float vRn,vMat,vTalk;`;
// egyéni bőr- és hajszín
export const TONE=`{float h1=fract(sin(abs(aPh.x)*91.7)*437.5),h2=fract(sin(abs(aPh.x)*37.3)*911.3);vMat=aS.x;vFo=aTg.w;vU2=aUv;vRn=fract(sin(abs(aPh.x)*71.3)*523.7);vec3 b=aC.rgb*aC.rgb*2.,hk=mix(vec3(.6),vec3(1.9,1.7,1.4),h2*h2);
  if(aS.x>5.5&&aS.x<6.5)b*=aTint;else if((aS.x>.5&&aS.x<1.5)||(aS.x>6.5&&aS.x<7.5)){b*=mix(vec3(.82,.77,.74),vec3(1.12,1.10,1.08),h1);if(aS.x>6.5)vT*=hk;}else if(aS.x>1.5&&aS.x<2.5)b*=hk;vCol=b;}`;
// mozdulat: a csontok helye az adatképből, két képkocka között átmenettel. aPh: (egyéni szám, első sor, sorok száma + képszám/100, eltolás),
// vagy ha a harmadik szám negatív: (egyéni szám, egyik sor, -(másik sor + 1), arány) – a járást így a megtett út lapozza (folk.js)
export const WVP='attribute vec4 aB;uniform highp sampler2D uClip;';
export const WORK=lit=>`{int ya=int(aPh.y+.5),yb;float k_=aPh.w;if(aPh.z<0.)yb=int(-aPh.z-.5);else{float n_=floor(aPh.z),f_=mod(uTime*floor(fract(aPh.z)*100.+.5)+aPh.w*n_,n_);int y_=ya,r_=min(int(f_),int(n_)-1);ya=y_+r_;yb=r_+1<int(n_)?ya+1:y_;k_=clamp(f_-float(r_),0.,1.);}ivec2 oa=ivec2(ya/${COL}*${BN*3},ya%${COL}),ob=ivec2(yb/${COL}*${BN*3},yb%${COL});vec2 wt=aS.zw/255.;vec4 a0=vec4(0.),a1=a0,a2=a0;
  #define ROW(x) mix(texelFetch(uClip,oa+ivec2(x,0),0),texelFetch(uClip,ob+ivec2(x,0),0),k_)
  #define BONE(b,w) {float w_=w;if(w_>.002){int x_=int(b+.5)*3;a0+=w_*ROW(x_);a1+=w_*ROW(x_+1);a2+=w_*ROW(x_+2);}}
  BONE(aB.x,(1.-wt.x)*(1.-wt.y)) BONE(aB.y,wt.x*(1.-wt.y)) BONE(aB.z,wt.y)
  vec4 p_=vec4(transformed,1.);
  // A fejhez tartozó felületeket együtt szélesítjük. A fejfedő, a haj és
  // a szakáll a mimikától függetlenül ugyanazon a koponyán marad.
  ${lit?'vTalk=0.;':''}
  if(aS.y==9. && aB.y>0. && aS.x!=11.){
    // Az első öt és fél másodpercben gesztikulál, utána a másikat hallgatja.
    if(aPh.x<0. && aPh.z>0.){
      float t=mod(uTime+12.*aPh.w,12.);
      float phrase=smoothstep(.04,.31,t)*(1.-smoothstep(5.04,5.48,t));
      phrase*=.22+.78*smoothstep(.0,.24,abs(t-2.31));
      float syllable=.55+.31*sin(23.*t+1.4*sin(5.8*t))+.14*cos(34.1*t);
      float openJaw=phrase*syllable;
      float jaw=(1.-smoothstep(1.527,1.56,p_.y-aPz))*smoothstep(.006,.068,p_.z);
      p_.y-=.0058*openJaw*jaw;
      p_.z-=.0015*openJaw*jaw;
      ${lit?'vTalk=openJaw;':''}
    }
    float j=fract(sin(abs(aPh.x)*37.3)*911.3)-.5;
    float chin=1.-smoothstep(1.52,1.61,p_.y-aPz);
    p_.x*=1.+j*(.048+.100*chin);
    p_.z+=j*.008*chin*smoothstep(.03,.095,p_.z);
  }
  transformed=vec3(dot(a0,p_),dot(a1,p_),dot(a2,p_));${lit?`
  // a kötény a képen helyben marad, de a szoknya elé kerül
  if(aS.y>11.5&&aS.y<12.5){mat3 im=mat3(instanceMatrix);vec3 w=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;transformed+=normalize(uCam-w)*im*(.015+.055*smoothstep(1.,.62,p_.y));}`:''}
  ${lit?`{mat3 im=mat3(instanceMatrix);vec3 nq=vec3(dot(a0.xyz,objectNormal),dot(a1.xyz,objectNormal),dot(a2.xyz,objectNormal)),tq=vec3(dot(a0.xyz,aTg.xyz),dot(a1.xyz,aTg.xyz),dot(a2.xyz,aTg.xyz));vNormal=normalize(normalMatrix*(im*nq)+vec3(1e-5));vT=aS.x>6.5&&aS.x<7.5?aTg.xyz*aTg.xyz:normalize(normalMatrix*(im*tq)+vec3(1e-5));}`:''}}`;
// --- képpontok: redők, szövet, arc, haj
export const FP=`varying vec3 vCol,vT;varying vec2 vU2;varying float vFo;flat varying float vRn,vMat,vTalk;vec2 gG=vec2(0.);float gNr=1.;vec3 gHi=vec3(0.);
float rg(float x){return abs(x*2.-1.);}
// a redő magassága méterben
float fold(vec2 p,float k){float h=0.;if(k<.33){vec2 q=vec2(p.x*.80+p.y*.42,p.y*1.25-p.x*.55)+vRn*vec2(3.1,1.7);h=k/.3*(.0105*rg(texture2D(uNoise,q).g)+.0022*rg(texture2D(uNoise,q*2.3+.37).g));}
  else{vec2 q=vec2(p.x*1.05+vRn*2.3,p.y*.17+vRn);h=(k-.36)/.28*(.0140*rg(texture2D(uNoise,q+vec2(0.,p.x*.05)).g)+.0060*rg(texture2D(uNoise,q*vec2(2.7,2.1)+.21).g));}return h;}
void face(inout vec3 c,vec2 p,vec3 hr){float px=max(fwidth(p.y),.0004),ax=abs(p.x),fem=step(.5,vFo)*step(vFo,.75),kid=step(.75,vFo),brd=step(vFo,.2),r1=vRn,r2=fract(vRn*7.31),r3=fract(vRn*13.7),n=texture2D(uNoise,p*9.+vRn).g-.5;vec3 sk=c;
  // pír, árnyékok
  c*=mix(vec3(1.),vec3(1.14,.84,.80),(.55+.35*fem+.3*kid)*exp(-(pow((ax-.047)/.019,2.)+pow((p.y+.033)/.015,2.)))+.55*exp(-(pow(p.x/.012,2.)+pow((p.y+.040)/.010,2.))));
  // Finom színkülönbségek, az orrnyereg mentén és az arccsonton néhány szeplő.
  float cheek=exp(-dot((p*vec2(1.,1.8)+vec2(0.,.040))*13.,(p*vec2(1.,1.8)+vec2(0.,.040))*13.));
  float freckles=smoothstep(.6,.95,r2)*cheek*(1.-smoothstep(.0006,.0023,px));
  if(freckles>0.)c*=1.-vec3(.22,.31,.36)*freckles*smoothstep(.65,.78,texture2D(uNoise,p*2.3+vRn).b);
  c*=1.+n*.12;c*=1.-.20*exp(-(pow((ax-.029)/.019,2.)+pow((p.y-.003)/.0095,2.)));
  c*=1.-.30*exp(-(pow(p.x/.013,2.)+pow((p.y+.0535)/.0040,2.)))-.16*exp(-(pow(p.x/.015,2.)+pow((p.y+.0855)/.0045,2.)));
  c*=1.-.62*smoothstep(.0046+px,.0012,length(vec2(ax-.0078,(p.y+.0492)*1.5)));
  float old=1.-smoothstep(.10,.34,(max(hr.r,max(hr.g,hr.b))-min(hr.r,min(hr.g,hr.b)))/max(max(hr.r,hr.g),.02));old*=smoothstep(.10,.30,hr.g)*(1.-kid);
  {float t=clamp((-.043-p.y)/.034,0.,1.),x0=mix(.0185,.0335,t);c*=1.-(.10+.22*old)*smoothstep(.0030+px,0.,abs(ax-x0))*step(.001,t)*step(t,.999);if(old>.05)c*=1.-old*.16*smoothstep(.55,1.,sin(p.y*560.+sin(p.x*60.)*.8))*smoothstep(.030,.036,p.y)*smoothstep(.066,.055,p.y)*smoothstep(.045,.025,ax);}
  // borosta
  c=mix(c,c*vec3(.70,.74,.79),(1.-fem)*(1.-kid)*(brd>.5?.5:.15+.5*r3)*smoothstep(-.044,-.056,p.y+.012*smoothstep(.02,.05,ax))*smoothstep(.0,.004,length(vec2(ax*.36,p.y+.0715))-.0085));
  // száj
  {float w=.0232-.002*vTalk-.0015*fem-.0045*kid+.002*(r2-.5),u=clamp(ax/w,0.,1.),sm=(r1-.23)*.0046+(kid+fem)*.00045,l=sm*u*u-.0004,up=(.0058+.0012*fem)*(1.-u*u)-.0014*exp(-pow(p.x/.0035,2.)),lo=(.0076+.0014*fem)*(1.-u*u),y=p.y+.0712+.0015*vTalk;float gap=.0039*vTalk*(1.-u*u);up+=gap;lo+=gap;float a=smoothstep(-px,px,up+l-y)*smoothstep(-px,px,y-l+lo)*smoothstep(w+px,w-px,ax);
  c=mix(c,sk*mix(vec3(.86,.60,.56),vec3(.92,.50,.50),fem)*(y>l?.86:1.04),a*(.75+.2*fem-.35*brd));c=mix(c,vec3(.075,.026,.022),(.78+.18*vTalk)*(1.-smoothstep(gap+.0001,gap+.0011+px*.8,abs(y-l)))*smoothstep(w+.0025,w-.003,ax));}
  // szem: fehérje, szivárvány, pupilla, szemhéj; néha pislog
  {float bt=fract(uTime*(.18+.09*r2)+vRn*5.);
  float bl=1.-smoothstep(.0,.017,bt)*(1.-smoothstep(.021,.055,bt));
  float sx=sign(p.x),w=.0148*(1.+.18*kid),x=(ax-.0315-.0006*kid),u=clamp(x/w,-1.,1.),q=1.-u*u,bo=-.0039*pow(q,.8)*(1.+.23*kid)+x*.05,tp=mix(bo,.0059*pow(q,.64)*(1.+.10*fem+.29*kid+.18*(r1-.5))+x*.078,bl),y=p.y;
  float in_=smoothstep(-px,px,tp-y)*smoothstep(-px,px,y-bo)*smoothstep(w+px*.3,w-px*.6,abs(x));float glance=uTime*(.35+.19*r3)+r2*17.;float gaze=mix(sin(floor(glance)*5.31),sin((floor(glance)+1.)*5.31),smoothstep(.0,.055,fract(glance)));vec2 gz=vec2(gaze*.00155,sin(glance*2.7)*.00058);vec2 e=vec2(p.x-sx*(.0315+.0006*kid),y-.00065)-gz;float R=length(e);
  vec3 ic=r3<.52?vec3(.105,.052,.024):r3<.80?vec3(.15,.110,.055):vec3(.095,.135,.165);ic*=(.55+.80*smoothstep(.0015,.0048,R))*(1.-.53*smoothstep(.0046,.0062,R))*(1.-.24*smoothstep(.0,.004,e.y));vec3 ey=mix(vec3(.41,.372,.344)*(1.-.45*smoothstep(.0045,0.,tp-y))*(1.-.28*smoothstep(.006,.014,abs(x))),ic,smoothstep(.0062+.0012*kid+px*.6,.0062+.0012*kid-px*.6,R));ey=mix(ey,vec3(.010,.008,.007),smoothstep(.0030+px*.5,.0030-px*.5,R));
  c=mix(c,ey,in_);gHi+=vec3(.9)*in_*smoothstep(.0014+px*.6,.0002,length(e-vec2(.0019,.0022)))*bl;
  float le=smoothstep(w+.0022,w-.001,abs(x));c=mix(c,mix(hr*.35,vec3(.035,.02,.015),.6),(.70+.2*fem)*le*smoothstep(.0013+.0004*fem+px*.7,.0002,abs(y-tp)));c*=1.-.22*le*smoothstep(.0012+px,0.,abs(y-tp-.0042*q-.0010))*bl;c*=1.-.16*le*smoothstep(.0014+px,0.,abs(y-bo));c=mix(c,vec3(.55,.24,.20)*sk*1.6,in_*smoothstep(.0045,.001,x+w)*.6);}
  // szemöldök
  {float t=clamp((ax-.0115)/.040,0.,1.),yb=.0150+.0017*vTalk+(.0045+.0035*r1)*sin(t*2.55)+.0023*(r2-.5)+.00075*sign(p.x)*sin(2.2*uTime+vRn*35.),th=mix(.0036,.0014,t)*(1.20-.35*fem-.30*kid);float a=smoothstep(th+px,th*.35,abs(p.y-yb))*smoothstep(.0085,.0130,ax)*smoothstep(.0535,.0460,ax);a*=.72+1.3*(texture2D(uNoise,vec2(p.x*38.+p.y*30.,p.y*6.)).b-.35);c=mix(c,hr*.62,clamp(a,0.,1.)*(.86-.2*kid));}}
`;
export const FR=`{diffuseColor.rgb*=vCol;float dc=distance(vWp,uCam);bool cl=vMat<.5||(vMat>7.5&&vMat<8.5)||(vMat>5.5&&vMat<6.5);
#ifdef ALLAT
 if((vMat>5.5&&vMat<6.5)||vMat>11.5){cl=false;diffuseColor.rgb*=(.84+.32*texture2D(uNoise,vU2*vec2(5.2,1.0)).b)*(.86+.28*texture2D(uNoise,vU2*.42+vRn).r);}
#endif

 if(cl){float ds=1.,nr=1.-smoothstep(9.,26.,dc);
  if(vFo>.70){float fw=fwidth(vU2.x),x=fract(vU2.x),k=(1.-smoothstep(.22,.55,fw))*(vFo-.71)/.28;gG.x=k*(x<.76?.42:-1.35)*smoothstep(0.,.04+fw,x)*smoothstep(0.,.04+fw,1.-x);ds=1.-k*(.50*smoothstep(.66,.90,x)*smoothstep(1.02,.93,x)+.10*x);ds=mix(.90,ds,k);}
  else if(vFo>.012&&nr>.01){float e=.0045+dc*.0009,h=fold(vU2,vFo);gG=nr*(vec2(fold(vU2+vec2(e,0.),vFo),fold(vU2+vec2(0.,e),vFo))-h)/e;float a=vFo<.33?vFo/.3:(vFo-.36)/.28;ds=mix(1.,.80+.34*smoothstep(.0005,.0085,h/max(a,.15)),nr*min(1.,a*1.6));}
  if(vMat>7.5){vec2 g=vU2/.026;g.x+=.5*mod(floor(g.y),2.);float fw=fwidth(vU2.y)/.026;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.79,.63),smoothstep(.24+fw,.24-fw,length(fract(g)-.5))*(1.-smoothstep(.35,.9,fw)));}
  float wv=1.-smoothstep(2.2,7.,dc),t=texture2D(uNoise,vU2*.9+vRn).r;if(wv>.01){vec2 u=vFo>.70?vec2(vU2.x*.08,vU2.y):vU2;ds*=1.+wv*.26*(texture2D(uNoise,u*vec2(7.4,.9)).b+texture2D(uNoise,u.yx*vec2(8.3,.95)+.31).b-1.);}
  diffuseColor.rgb*=ds*(.92+.16*t);if(!gl_FrontFacing)diffuseColor.rgb*=.50;}
 else if(vMat>6.5&&vMat<7.5)face(diffuseColor.rgb,vU2,vT);
 else if(vMat>1.5&&vMat<2.5){float a=texture2D(uNoise,vU2*vec2(1.5,.55)).b,b=texture2D(uNoise,vU2*vec2(5.5,.9)+.3).b;if(vFo>.01&&b*.9+.05<vFo)discard;gHi=vec3(b);gG.x=(a-.5)*1.1*(1.-smoothstep(6.,18.,dc));diffuseColor.rgb=(diffuseColor.rgb+vec3(.0075,.0060,.0052))*(.50+.62*a)*(.62+.76*b);if(!gl_FrontFacing)diffuseColor.rgb*=.45;}
 else if(vMat>3.5&&vMat<4.5){vec2 g=vU2/vec2(.011,.0085);g.x+=.5*mod(floor(g.y),2.);float fw=max(fwidth(vU2.x)/.011,fwidth(vU2.y)/.0085);vec2 f=fract(g)-.5;float r=length(f);diffuseColor.rgb*=mix(.62,.30+.95*smoothstep(.20,.36,r)*smoothstep(.56,.42,r),1.-smoothstep(.4,1.1,fw));}
 else if(vMat>9.5){
#ifdef ALLAT
  if(vMat>11.5);else if(vMat>10.5)diffuseColor.rgb*=.86+.28*texture2D(uNoise,vU2*vec2(2.6,1.1)).b;
  else{vec2 q=vU2*vec2(3.0,2.4);float e=.012,h=texture2D(uNoise,q).g;gG=(vec2(texture2D(uNoise,q+vec2(e,0.)).g,texture2D(uNoise,q+vec2(0.,e)).g)-h)*2.0*(1.-smoothstep(7.,20.,dc));diffuseColor.rgb*=.72+.56*h;}
#else
  diffuseColor.rgb*=.66+.68*texture2D(uNoise,vU2*vec2(1.6,.9)).b;
#endif
 }
 else if(vMat>4.5&&vMat<5.5){if(vFo>.012){float e=.004,h=fold(vU2,vFo);gG=(vec2(fold(vU2+vec2(e,0.),vFo),fold(vU2+vec2(0.,e),vFo))-h)/e*(1.-smoothstep(6.,18.,dc));}diffuseColor.rgb*=.80+.40*texture2D(uNoise,vU2*1.7+vRn).g;}
}`;
export const NR=`if(abs(gG.x)+abs(gG.y)>1e-4){float fd=gl_FrontFacing?1.:-1.;vec3 T=normalize(vT-normal*dot(vT,normal)),B=cross(normal*fd,T);normal=normalize(normal-fd*(gG.x*T+gG.y*B));}`;
export const PO=`{vec3 V=normalize(vViewPosition),L=directionalLights[0].direction,S=directionalLights[0].color*.31831,Hv=normalize(V+L);float nv=max(dot(normal,V),0.),nl=dot(normal,L);vec3 A=diffuseColor.rgb;
 if(vMat<.5||(vMat>5.5&&vMat<6.5)||vMat>7.5)outgoingLight+=A*pow(1.-nv,3.)*(hemisphereLights[0].skyColor*.10+S*gSh*.55*smoothstep(-.4,.5,nl));
 else if((vMat>.5&&vMat<1.5)||vMat>6.5){float w=max(0.,(nl+.40)/1.40);outgoingLight+=A*S*max(0.,w*w-max(nl,0.)*.55)*vec3(.62,.20,.11)*mix(gSh,1.,.25);outgoingLight+=S*gSh*(pow(max(dot(normal,Hv),0.),26.)*.085+gHi*.55)+gHi*uHor*.35;}
 else if(vMat<2.5){vec3 T=normalize(vT-normal*dot(vT,normal)),B=cross(normal,T);float t=dot(B,Hv),k=sqrt(max(0.,1.-t*t));outgoingLight+=S*gSh*smoothstep(-.2,.5,nl)*(pow(k,90.)*.13+pow(k,18.)*.05)*(.25+3.*A)*(.3+1.3*gHi.x)+hemisphereLights[0].skyColor*(pow(1.-nv,3.)*.030+.010*pow(k,6.))*(.4+1.2*gHi.x);}
 else if(vMat<4.5){vec3 r=reflect(-V,normal),w=inverseTransformDirection(r,viewMatrix);vec3 e=skyc(normalize(vec3(w.x,abs(w.y)+.12,w.z)));e=mix(vec3(dot(e,vec3(.3,.55,.15))),e,.45);e*=mix(vec3(.17,.155,.12),vec3(1.),smoothstep(-.10,.16,w.y));outgoingLight=outgoingLight*.42+e*A*1.25+S*gSh*A*pow(max(dot(normal,Hv),0.),22.)*2.2+uSunC*pow(max(dot(w,uSunD),0.),90.)*.5*gSh;}
 else if(vMat<5.5)outgoingLight+=S*gSh*pow(max(dot(normal,Hv),0.),34.)*.10+skyc(vec3(0.,.6,0.))*.035*pow(1.-nv,3.);}`;
