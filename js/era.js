// A táj állapota a történet-időben: mocsár, erdő, szántó, út, töltés, árvíz, a falvak kiterjedése.
import {L,SITE} from './land.js';
import {track,toS} from './time.js';
import {V} from './data.js';
import {plots} from './plots.js';
// a lakott rész közepe és sugara az első n telek alapján
const MC={};export const core=(v,n)=>{n=Math.max(1,Math.round(n));const m=MC[v]||(MC[v]=new Map());if(m.has(n))return m.get(n);const O=plots(v).filter(q=>!q.f||q.t0<0||n<30&&q.t1),p=(O.length<n?plots(v):O).slice(0,n);let r;if(!p.length)r=null;else{let x=0,z=0;for(const q of p){x+=q[0];z+=q[1]}x/=p.length;z/=p.length;const d=p.map(q=>Math.hypot(q[0]-x,q[1]-z)).sort((a,b)=>a-b);r=[x,z,(d[Math.floor(d.length*.9)]||0)+58]}m.set(n,r);return r};
import {at} from './data.js';
const T={uM:track([[-7000,.40],[1000,.38],[1700,.36],[1875,.32],[1900,.22],[1930,.10],[1966,.05],[2026,.04]]),
  // 1990-től a régi erdő becsült foltjai helyett a térkép mai erdői látszanak (uWood)
  uF:track([[-7000,.66],[-5200,.64],[-2000,.58],[170,.50],[1000,.50],[1500,.36],[1650,.46],[1760,.32],[1850,.22],[1900,.14],[1960,.06],[1966,.058],[1990,-.15],[2026,-.15]]),
  uA:track([[-5350,0],[-5150,.008],[170,.02],[850,.012],[1100,.045],[1268,.16],[1500,.22],[1620,.04],[1700,.07],[1790,.24],[1880,.42],[1930,.58],[1964,.66],[2026,.66]]),
  uBig:track([[1950,0],[1962,1]]),uRoad:track([[900,0],[1268,.35],[1600,.35],[1760,.6],[1900,.85],[2026,1]]),uTown:track([[1890,0],[1930,.35],[1970,.9],[2026,1]]),uWood:track([[1900,0],[1950,.4],[1990,1]]),uCan:track([[1890,0],[1900,.6],[1930,1]]),
  uIce:track([[1875.9,0],[1876.05,.85],[1877,.8],[1877.6,0]]),uDike:track([[1897,0],[1901,1]]),uBreach:track([[1965.455,0],[1965.48,1],[1966,1],[1966.6,0]])};
const FL=[track([[1965.45,-.02],[1965.46,0],[1965.72,1.08]]),track([[1876,-.02],[1876.1,0],[1876.85,1.08]]),track([[1899.62,-.02],[1899.64,0],[1899.8,1.08]])];
const FV=[track([[1965.8,8.2],[1966.5,1.5]]),track([[1877.4,8.0],[1880,1.5]]),track([[1899.9,8.3],[1903,1.5]])];
const FE=[1966.7,1881,1904].map(toS),B0=[1965.45,1876,1899.62].map(toS);
const names=['pat','pat0','patK','iza','rad','virt','zit'];
export const count=(v,y)=>v==='patK'?(y>1000&&y<1240?7:0):(at(v==='pat0'?V.pat.old:V[v].houses,y)||{v:0}).v;
export function applyEra(S,Y){for(const k in T)L[k].value=T[k](S);const f=L.uFl.value,l=L.uFlv.value;['x','y','z'].forEach((k,i)=>{f[k]=S<B0[i]||S>FE[i]?-1:FL[i](S);l[k]=FV[i](S)});
  names.forEach((n,i)=>{const c=count(n,Y),s=c>.5&&core(n,c)||[...SITE[n],c>.5?26+17*Math.sqrt(c):0];L.uV.value[i].set(s[0],s[1],s[2])})}
