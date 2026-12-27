// Falusi telkek: a mai utcák mentén, a falu magjától kifelé sorrendben. A telkek kiosztása saját rekonstrukció.
import {G,shore,SITE,SPOTS} from './geo.js';
import {rng} from './util.js';
export const CH={iza:[-4650,-557],izr:[-4964,-698],rad:[6167,-123],pat:[690,715],virt:[2254,-865]};
const AVOID=[...Object.values(CH).map(p=>[...p,24]),[2411,-649,34]];
const MEM={};
export function plots(name){return MEM[name]||=make(name)}
function make(name){const s=SITE[name],r=rng(name.length*97+name.charCodeAt(0)),P=[],st=G.map.streets[name]||[];const add=(x,z,ry,w)=>{if(shore(x,z,0)<92||shore(x,z,1)<34||shore(x,z,2)<14)return;for(const a of AVOID)if(Math.hypot(x-a[0],z-a[1])<a[2])return;for(const a of SPOTS)if(a[3]&&Math.hypot(x-a[0],z-a[1])<a[3])return;for(const p of P)if(Math.hypot(x-p[0],z-p[1])<15.5)return;P.push([x,z,ry,Math.hypot(x-s[0],z-s[1])*w+r()*40])};
  if(name==='pat0'||name==='patK'||!st.length){const n=name==='patK'?0:44;for(let i=0;i<n;i++){const k=(i>>1)-n/4,e=i%2?1:-1,x=s[0]+k*22+(r()-.5)*7,z=s[1]+e*(15+r()*5)+Math.sin(k*.4)*14;add(x,z,e>0?-Math.PI/2+(r()-.5)*.2+Math.PI:-Math.PI/2+(r()-.5)*.2,1)}}
  else for(const l of st)for(let i=0;i<l.length-2;i+=2){const ax=l[i],az=l[i+1],bx=l[i+2],bz=l[i+3],d=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/d,uz=(bz-az)/d;for(let t=8;t<d-4;t+=19+r()*3)for(const e of[1,-1]){const off=15.5+r()*2,x=ax+ux*t-uz*e*off,z=az+uz*t+ux*e*off;add(x,z,Math.atan2(-(-ux*e),(uz*e))+(r()-.5)*.08,1)}}
  return P.sort((a,b)=>a[3]-b[3])}
