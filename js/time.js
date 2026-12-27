// Idő: az oldal egyetlen közös időtengelye. S = történet-idő; az évszámok ezen nem egyenletesek (egy-egy fejezet nagyjából egyforma hosszú).
import {lerp,clamp} from './util.js';
// [év, S]
const K=[[-7000,0],[-5400,10],[-5250,14],[-4300,32],[-2900,38],[-2300,42],[-300,54],[-20,58],[168,64],[180,70],[375,82],[560,88],[800,100],[1000,108],[1030,111],[1074,124],[1076,126],[1256,136],[1268,140],[1302,146],[1303,148],[1306,156],[1450,162],[1530,168],[1570,174],[1605,182],[1607,190],[1615,194],[1690,202],[1760,212],[1762,218],[1763.4,222],[1764,230],[1800,236],[1828,240],[1847,247],[1847.8,253],[1850,256],[1875,264],[1876,268],[1878,276],[1885,281],[1897,288],[1899.6,294],[1899.9,302],[1907,308],[1930,314],[1938,318],[1945,324],[1947,328],[1948,334],[1964,340],[1965.45,346],[1965.8,362],[1967,368],[1990,378],[2026,392]];
export const S0=0,S1=392;
const f=(x,a,b)=>{let i=0;while(i<K.length-2&&x>K[i+1][a])i++;const p=K[i],q=K[i+1];return lerp(p[b],q[b],clamp((x-p[a])/(q[a]-p[a])))};
export const toS=y=>f(y,0,1),toY=s=>f(s,1,0);
// fokozatos érték a történet-időben: kulcsok [[év, érték], ...]
export const track=k=>{const q=k.map(([y,v])=>[toS(y),v]);return s=>{if(s<=q[0][0])return q[0][1];for(let i=1;i<q.length;i++)if(s<=q[i][0]){const a=q[i-1],b=q[i],t=(s-a[0])/Math.max(1e-6,b[0]-a[0]);return Array.isArray(a[1])?a[1].map((v,j)=>lerp(v,b[1][j],t)):lerp(a[1],b[1],t)}return q[q.length-1][1]}};
