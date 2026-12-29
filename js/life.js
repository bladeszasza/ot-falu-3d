// Élet a tájon a jeleneteken kívül: hajók a Dunán, madarak, füst a tetők fölött. Korhoz kötve, vázlatos formákkal.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {ground,shoreZ} from './land.js';
import {puffs,birds} from './fx.js';
import {Folk} from './folk.js';
import {toS} from './time.js';
import {rng} from './util.js';
import * as P from './props.js';
const {sin,cos,abs,PI,min,max}=Math,cl=(x,a,b)=>max(a,min(b,x));
// elöl +x
const SHIP={
 // lapátkerekes gőzös, 19. század második harmadától
 gozos(B){P.hull(B,{L:46,W:6.6,h:1.9,sheer:.9,pow:3.4,m:'plain',t:[.13,.13,.14],inn:false});B.t([.62,.46,.32],()=>B.box('wood',-20,1.84,-2.9,20,1.98,2.9));B.t([.95,.93,.88],()=>{B.box('plain',-15,1.98,-2.1,-4,4.1,2.1,{bev:.05});B.box('plain',5,1.98,-2.1,13,4.0,2.1,{bev:.05});B.box('plain',2.2,1.98,-1.5,4.6,6.4,1.5,{bev:.05})});B.t([.16,.2,.22],()=>{for(const s of[-1,1]){for(let i=0;i<6;i++)B.box('dark',-14+i*1.7,2.7,s*2.11-.02,-13.1+i*1.7,3.5,s*2.11+.02);for(let i=0;i<4;i++)B.box('dark',5.8+i*1.8,2.7,s*2.11-.02,6.8+i*1.8,3.5,s*2.11+.02);B.box('dark',2.5,5.1,s*1.51-.02,4.3,5.9,s*1.51+.02)}B.box('dark',4.59,5.1,-1.2,4.63,5.9,1.2)});
   for(const s of[-1,1]){B.t([.82,.30,.22],()=>B.pole('plain',[0,1.5,s*3.1],[0,1.5,s*5.2],2.9,2.9,22));B.t([.93,.91,.86],()=>B.pole('plain',[0,1.5,s*5.18],[0,1.5,s*5.3],2.3,2.3,22))}B.t([.12,.12,.12],()=>B.pole('plain',[-1.2,1.9,0],[-1.6,10.4,0],.62,.56,14));B.t([.78,.25,.18],()=>B.pole('plain',[-1.42,7.4,0],[-1.47,8.4,0],.66,.65,14));B.t(P.wood,()=>B.pole('wood',[16,1.9,0],[16,9.4,0],.10,.06,6))},
 // fedett vontatott uszály
 uszaly(B){P.hull(B,{L:50,W:7,h:1.7,sheer:.7,pow:4,m:'plain',t:[.24,.17,.13],inn:false});B.t([.48,.36,.26],()=>{B.box('wood',-19,1.66,-2.7,17,2.0,2.7);for(let i=0;i<7;i++)B.box('wood',-18+i*5,2.0,-2.2,-13.7+i*5,2.75,2.2,{bev:.05})});B.t([.9,.87,.8],()=>B.box('plain',-22.6,1.8,-1.6,-19.6,3.7,1.6,{bev:.05}));B.t(P.wood,()=>B.pole('wood',[20,1.8,0],[20,6.4,0],.09,.06,6))},
 // mai áruszállító
 aru(B){P.hull(B,{L:84,W:9.6,h:2.5,sheer:.7,pow:7,m:'plain',t:[.13,.22,.33],inn:false});B.t([.55,.20,.15],()=>B.box('plain',-34,2.44,-4.3,33,2.62,4.3));B.t([.60,.63,.64],()=>{for(let i=0;i<8;i++)B.box('plain',-24+i*7,2.62,-3.7,-17.3+i*7,3.7,3.7,{bev:.12})});B.t([.95,.95,.93],()=>{B.box('plain',-37,2.5,-3.6,-27,5.0,3.6,{bev:.08});B.box('plain',-34,5.0,-2.5,-28.5,7.5,2.5,{bev:.08})});B.t([.10,.14,.17],()=>{B.box('dark',-28.52,5.9,-2.2,-28.44,7.0,2.2);for(const s of[-1,1])B.box('dark',-33,5.9,s*2.51-.02,-29,7.0,s*2.51+.02)})},
 // mai szállodahajó
 utas(B){P.hull(B,{L:104,W:11,h:2.3,sheer:.5,pow:8,m:'plain',t:[.93,.93,.92],inn:false});B.t([.97,.97,.95],()=>{B.box('plain',-46,2.2,-4.9,40,7.9,4.9,{bev:.15});B.box('plain',-20,7.9,-3.4,-8,8.3,3.4);B.box('plain',30,7.9,-2.4,36,10.2,2.4,{bev:.1})});B.t([.12,.19,.24],()=>{for(const y of[3.1,5.6])for(const s of[-1,1])for(let i=0;i<20;i++)B.box('dark',-44+i*4.15,y,s*4.91-.03,-40.5+i*4.15,y+1.55,s*4.91+.03);B.box('dark',35.98,8.7,-2,36.05,9.8,2)});B.t([.14,.30,.46],()=>{for(const s of[-1,1])B.box('plain',-50,1.55,s*5.32-.05,48,1.9,s*5.32+.05)})},
 ladik(B){P.ladik(B,6.8)}};
// [fajta, mettől, meddig (év), távolság a bal parttól m, irány (1 lefelé, kelet felé), sebesség m/s, uszályok, merülés]
const FLEET=[['gozos',1832,1958,205,-1,3.4,2,.5],['aru',1968,2030,225,-1,3.6,0,.6],['utas',1996,2030,160,1,4.6,0,.5],['ladik',1075,1880,60,1,1.0,0,.12,'hale'],['ladik',1080,1958,125,-1,.8,0,.12,'paras']];
const calmS=[[267,274.6],[343,364]];// jégzajlás, 1965-ös árvíz: ilyenkor nem jár hajó
export class Life{constructor(C,houses,calm){this.g=new THREE.Group();this.v=[];const M=C.M,r=rng(77);
    const mk=k=>{const B=new Builder(10);SHIP[k](B);return B.geo()},G={};
    for(const[k,a,b,off,dir,v,tow,dr,who]of FLEET){const g=new THREE.Group(),parts=[];const add=(q,dx)=>{const m=new THREE.Mesh(G[q]||=mk(q),M.solid);m.castShadow=!C.low;m.customDepthMaterial=M.solidD;m.frustumCulled=false;const h=new THREE.Group();h.add(m);g.add(h);parts.push([h,dx]);return h};const h=add(k,0);for(let i=0;i<tow;i++)add('uszaly',-(78+i*62));
      if(who){const F=new Folk([[who==='paras'?'haleu':who,-1.7,.14,PI/2,1,'#cdbf9f',{Y:.05}],[who==='paras'?'halu':'haltu',1.63,0,PI/2,1,'#b9a37c',{Y:.05}]],C.low?.55:1);h.add(F.g)}
      const o={g,parts,s:[toS(a),toS(b)],off,dir,v,dr,x:null,k,of:{value:new THREE.Vector3()},ve:{value:new THREE.Vector3()}};if(k==='gozos'){o.sm=puffs(C.T,[{x:0,y:0,z:0,r:.3,n:C.low?10:18,s0:1.2,s1:11,up:9,life:14,wind:[-9,3],col:'#4d4a48',a:.42}],{uOf:o.of,uVe:o.ve});this.g.add(o.sm)}this.g.add(g);this.v.push(o)}
    // madarak: sirályok a folyó fölött, gólyák a mocsárnál, galambok a falvaknál
    if(!calm){const L=[],W=[];for(const x of[-6900,-4300,-1500,300,2300,3900,6200]){const z=shoreZ(x)+60;W.push({x,y:16,z,r:46,n:C.low?4:7,s:.62,v:.16});W.push({x:x+260,y:26,z:z+90,r:90,n:C.low?3:5,s:.62,v:-.10})}for(const[x,z]of[[307,634],[-4700,-560],[6300,-160],[2470,-890],[3940,60]]){const y=ground(x,z);L.push({x,y:y+22,z,r:38,n:C.low?5:9,s:.42,v:.34,a0:r()*6});L.push({x:x+180,y:y+75,z:z-160,r:60,n:3,s:1.05,v:.09})}this.b=[birds(L),birds(W,[.80,.82,.84])];this.g.add(...this.b)}
    // füst a házak egy részénél, amíg a ház áll, az 1960-as évekig
    const H=[],top={pit:[0,2.5],mid:[0,5.4],small:[.9,5.4],long:[1.7,6],porch:[2.6,6.3],reed:[1.7,6]},E=toS(1964);for(const h of houses){if(h.s>E||r()>(C.low?.05:.10))continue;const T=top[h.a]||top.long,x=h.p[0]+cos(h.p[2]||0)*T[0],z=h.p[1]-sin(h.p[2]||0)*T[0],e=min(h.e,E+2);if(e-h.s<5)continue;H.push({x,y:ground(x,z)+T[1],z,r:.12,n:C.low?5:8,s0:.7,s1:5.2,up:10,life:13,wind:[8,-3],col:'#bdb9b2',a:.85,S:[h.s+3,e-1]})}if(H.length)this.g.add(this.h=puffs(C.T,H))}
  tick(dt,S,rig,calm){const v=rig.v,d=v.d*rig.k,R=cl(d*.95,240,9300),kt=cl(d/520,1,8),kz=cl(d/2600,1,3);const off=calmS.some(([a,b])=>S>a&&S<b);
    for(const o of this.v){const on=S>=o.s[0]&&S<=o.s[1]&&!off;o.g.visible=on;if(o.sm)o.sm.visible=on;if(!on){o.x=null;continue}
      if(o.x==null||abs(o.x-v.x)>R*1.5)o.x=v.x+(o.x==null||rig.f?(Math.random()*1.3-.8)*o.dir*R:-o.dir*R*1.4);if(!calm)o.x+=o.dir*o.v*kt*dt;o.x=o.x>9900?-9900:o.x<-9900?9900:o.x;
      const t=performance.now()/1000;for(const[h,dx]of o.parts){const x=o.x+dx*o.dir*kz,z=shoreZ(x)+o.off,z2=(shoreZ(x+60)-shoreZ(x-60))/120;h.position.set(x,-o.dr*kz+(o.k==='ladik'?.03*sin(t*1.3):0),z);h.rotation.y=(o.dir>0?0:PI)-Math.atan(z2);h.scale.setScalar(kz);h.visible=abs(x)<10000}
      if(o.sm){const p=o.parts[0][0].position;o.of.value.set(p.x-1.6*o.dir*kz,10.2*kz,p.z);o.ve.value.set(o.dir*o.v*kt,0,0)}}}}
