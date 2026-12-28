// Falusi telkek. Az öt mai falu lakóházai a mai térképen mért helyükön állnak (data/houses.json, © OpenStreetMap közreműködői).
// 1959 előtt a régi, hosszú ház a telek utcavonalánál, oromfallal az utcára néz. Hogy melyik telek mikor népesült be, saját rekonstrukció:
// a feltételezett régi magtól kifelé haladunk. A két elhagyott pati hely telkei teljes egészében rekonstrukciók.
import {G,shore,SITE,SPOTS,HOLD} from './geo.js';
import {rng} from './util.js';
import {toS} from './time.js';
const {PI,abs,cos,sin,hypot,max,min}=Math;
export const CH={iza:[-4638,-557],izr:[-4965,-700],rad:[6166,-125],pat:[684.8,715.5],virt:[2256,-869]};
// templomok, kastély és az 1959 előtti emlékek helyén nem áll régi ház
const AVOID=[...Object.values(CH).map(p=>[...p,24]),[2411,-649,34],[6700,-414,17],[219,824,8],[192.6,823,8],[-4644,-577,6]];
const MEM={};
export function plots(name){return MEM[name]||=G.b?.v[name]?real(name):make(name)}
function make(name){const s=SITE[name],r=rng(name.length*97+name.charCodeAt(0)),P=[];const add=(x,z,ry)=>{if(shore(x,z,0)<92||shore(x,z,1)<34||shore(x,z,2)<14)return;for(const a of SPOTS)if(a[3]&&hypot(x-a[0],z-a[1])<a[3])return;for(const p of P)if(hypot(x-p[0],z-p[1])<15.5)return;P.push([x,z,ry,hypot(x-s[0],z-s[1])+r()*40])};
  const n=name==='patK'?0:44;for(let i=0;i<n;i++){const k=(i>>1)-n/4,e=i%2?1:-1,x=s[0]+k*22+(r()-.5)*7,z=s[1]+e*(15+r()*5)+sin(k*.4)*14;add(x,z,e>0?-PI/2+(r()-.5)*.2+PI:-PI/2+(r()-.5)*.2)}
  return P.sort((a,b)=>a[3]-b[3])}
// a feltételezett régi mag: utcavonal és középpont. A templomok és a régi főutcák helyéből, saját választás
const CORE={pat:[[163,840,312,825,429,798,589,732,701,703,775,687,864,638,975,585],[430,790]],iza:[[-4611,-598,-4663,-577,-4703,-565,-4747,-568,-4834,-598,-4917,-636,-5006,-699],[-4760,-590]],rad:[[5893,-68,5947,-74,6161,-140,6338,-168,6461,-214],[6300,-165]],virt:[[2213,-758,2256,-806,2308,-870,2438,-1046],[2300,-860]],zit:[[3525,117,3910,90,4012,83,4316,51],[3860,90]]};
const toLine=(l,x,z)=>{let m=1e9;for(let i=0;i<l.length-2;i+=2){const dx=l[i+2]-l[i],dz=l[i+3]-l[i+1],t=max(0,min(1,((x-l[i])*dx+(z-l[i+1])*dz)/(dx*dx+dz*dz||1)));m=min(m,hypot(x-l[i]-dx*t,z-l[i+1]-dz*t))}return m};
// téglalap: [közép x, z, az x tengely iránya a világban, fél hossz, fél szélesség]
export const hit=(a,b,m=0)=>{const dx=b[0]-a[0],dz=b[1]-a[1];if(hypot(dx,dz)>hypot(a[3],a[4])+hypot(b[3],b[4])+m)return false;for(const[p,q]of[[a,b],[b,a]])for(const k of[0,1]){const w=p[2]+k*PI/2,c=cos(w),s=sin(w),e=q[2]-w,r=abs(cos(e))*q[3]+abs(sin(e))*q[4];if(abs(dx*c+dz*s)>p[3+k]+r+m)return false}return true};
const D=PI/1800;
export const LEN={pit:3.6,mid:8.4,small:8.2,long:14.5,porch:16,reed:16};
function real(name){const m=G.b.v[name].m,o=G.b.v[name].o,r=rng(name.charCodeAt(1)*31),[ln,ce]=CORE[name],P=[],S59=toS(1959),st=[...(G.map.streets[name]||[]),...G.map.main];
  for(let i=0;i<m.length;i+=10){const x=m[i]/10,z=m[i+1]/10,ry=m[i+2]*D,L=m[i+3]/10,W=m[i+4]/10,sa=m[i+6]*D,os=m[i+7]/10,fx=x+cos(sa)*os,fz=z+sin(sa)*os;
    P.push({i:i/10,f:[x,z,ry,L,W,m[i+5]],q:[fx,fz,-sa],nq:m[i+8],r:toLine(ln,fx,fz)+.6*hypot(fx-ce[0],fz-ce[1])+r()*26-(m[i+5]===2&&abs(cos(ry+sa))>.7?70:0),R:[x,z,-ry,L/2,W/2],fx,fz,sa,t0:-1e9})}
  P.sort((a,b)=>a.r-b.r);const H=[];for(const p of P)H.push([p,p.R]);for(let i=0;i<o.length;i+=7)H.push([P.find(p=>p.i===o[i+5]),[o[i]/10,o[i+1]/10,-o[i+2]*D,o[i+3]/20,o[i+4]/20]]);
  const near=[],fit=(p,H,near,S)=>{let O,ok=false;for(const[l,w]of S){O=p.O=[p.fx-cos(p.sa)*(l-.2),p.fz-sin(p.sa)*(l-.2),p.sa,l,w];ok=shore(O[0],O[1],0)>36&&shore(O[0],O[1],1)>24&&!H.some(([q,R])=>q!==p&&hit(O,R,.3))&&!near.some(R=>hit(O,R,.5))&&!AVOID.some(a=>hypot(O[0]-a[0],O[1]-a[1])<a[2])&&!st.some(q=>{for(let k=0;k<3;k++)if(toLine(q,O[0]+cos(O[2])*(l-.6)*(k-1),O[1]+sin(O[2])*(l-.6)*(k-1))<(k===2?5.5:6.5))return true;return false});p.sm=l<5;if(ok)break}if(ok)near.push(O);return ok},SZ=[[8.6,4],[4.7,2.7]];
  for(const p of P){const ok=fit(p,H,near,SZ),O=p.O;if(!ok)p.t0=S59;for(const[x,z,R,s]of HOLD){if(hypot(p.R[0]-x,p.R[1]-z)<R+hypot(p.R[3],p.R[4])*.8||ok&&hypot(O[0]-x,O[1]-z)<R+6)p.t0=max(p.t0,s),p.h1=max(p.h1||-1e9,s)}}
  // a középkori falu sűrűbb lehetett: akkor még nem kell kikerülni a mai házakat. Ezek a telkek (t1) csak 1560 előtt és csak kis háznak jók
  const mag=near.slice();for(const p of P)if(p.t0===S59||p.t0>0&&p.t0!==p.h1){const o=p.O,sm=p.sm;if(fit(p,[],mag,SZ.slice(1))){p.t1=true;p.O1=p.O}p.O=o;p.sm=sm}
  return P.map(p=>Object.assign([p.f[0],p.f[1],p.f[2],p.r],p))}
// foglalt hely ma: épület, út, temető, pálya. Ide nem kerül fa
let OC=null;const GC=50;
export function taken(x,z,m=2){if(!OC){OC=new Map();const put=R=>{const e=hypot(R[3],R[4])+6;for(let i=Math.floor((R[0]-e)/GC);i<=Math.floor((R[0]+e)/GC);i++)for(let j=Math.floor((R[1]-e)/GC);j<=Math.floor((R[1]+e)/GC);j++){const k=i+'_'+j;(OC.get(k)||OC.set(k,[]).get(k)).push(R)}},b=G.b,box=(a,i)=>put([a[i]/10,a[i+1]/10,-a[i+2]*D,a[i+3]/20,a[i+4]/20]);
  for(const v in b.v){for(const p of plots(v)){put(p.R);if(p.t0<0)put(p.O)}for(let i=0;i<b.v[v].o.length;i+=7)box(b.v[v].o,i);for(const c of b.cem[v]||[]){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<c.length;i+=2){x0=min(x0,c[i]/10);x1=max(x1,c[i]/10);z0=min(z0,c[i+1]/10);z1=max(z1,c[i+1]/10)}put([(x0+x1)/2,(z0+z1)/2,0,(x1-x0)/2,(z1-z0)/2])}}
  for(let i=0;i<b.w.length;i+=5)box(b.w,i);for(let i=0;i<b.h.length;i+=5)box(b.h,i);for(const p of b.pitch)put([p[0]/10,p[1]/10,-p[4]*D,p[2]/20,p[3]/20]);for(const q of b.x){if(q[1]){for(let i=3;i<q.length;i+=5)box(q,i);continue}let x=0,z=0,n=(q.length-3)/2,R=0;for(let i=3;i<q.length;i+=2){x+=q[i]/10/n;z+=q[i+1]/10/n}for(let i=3;i<q.length;i+=2)R=max(R,hypot(q[i]/10-x,q[i+1]/10-z));put([x,z,0,R*.8,R*.8])}
  const way=(l,w,s=1)=>{for(let i=0;i<l.length-2;i+=2){const a=l[i]*s,c=l[i+1]*s,dx=l[i+2]*s-a,dz=l[i+3]*s-c,L=hypot(dx,dz);if(L<4000)put([a+dx/2,c+dz/2,Math.atan2(dz,dx),L/2,w])}};for(const v in G.map.streets)for(const l of G.map.streets[v])way(l,3.4);for(const l of G.map.main)way(l,4.6);for(const l of b.road)way(l,2.2,.1);way(b.dike,8,.1)}
  const c=OC.get(Math.floor(x/GC)+'_'+Math.floor(z/GC));return!!c&&c.some(R=>{const dx=x-R[0],dz=z-R[1],a=cos(R[2]),s=sin(R[2]);return abs(dx*a+dz*s)<R[3]+m&&abs(dz*a-dx*s)<R[4]+m})}
// a telek háza az adott típussal: hely, irány, és 1959 után a mért alaprajz
export function stand(p,a){if(!p.f)return p;if(a==='cube'||a==='neu'||a==='hos')return p.f;const l=(LEN[a]||14)/2+.4,[x,z,ry]=p.q;return[x-cos(ry)*l,z+sin(ry)*l,ry]}
