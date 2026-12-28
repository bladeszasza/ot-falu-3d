// A mai épületek helye és alaprajza nyílt térképadatból:  node tools/bake-houses.mjs <epuletek.json>
//   epuletek.json – OpenStreetMap, Overpass API: épületek, utcák, temetők, pályák, töltés (© OpenStreetMap közreműködői, ODbL)
// Eredmény: data/houses.json, deciméterben és tizedfokban, név, lakcím és házszám nélkül.
import fs from 'node:fs';import path from 'node:path';import {O,xz,readPNG} from './geo.mjs';
const OUT=path.resolve(import.meta.dirname,'../data'),os=JSON.parse(fs.readFileSync(process.argv[2])).elements;
const {PI,abs,min,max,hypot,cos,sin,atan2,round}=Math,tag=e=>e.tags||{},P=g=>g.map(p=>xz(p.lat,p.lon));
// a bal part: a Duna északi partvonala x-nél a víztérképből
const W=readPNG(path.join(OUT,'water.png')),wd=(x,z)=>W.d[(max(0,min(W.h-1,(z+O.H/2)/10|0))*W.w+max(0,min(W.w-1,(x+O.W/2)/10|0)))*W.ch]-128;
const bank=x=>{let z=-2400;while(z<4000&&wd(x,z)>0)z+=5;return z};
export const C={pat:[307,634],iza:[-4821,-534],rad:[6385,-200],virt:[2515,-912],zit:[3967,11]};
const ring=e=>{if(e.type==='way'&&e.geometry)return P(e.geometry);const m=(e.members||[]).filter(m=>m.role==='outer'&&m.geometry);return m.length?P(m[0].geometry):null};
const area=r=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]}return abs(s/2)};
const inside=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// legkisebb területű befoglaló téglalap: közép, a hosszabb oldal iránya, hossz, szélesség
function box(r){let b=null;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)continue;const c=(q[0]-p[0])/l,s=(q[1]-p[1])/l;let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const[x,z]of r){const u=x*c+z*s,v=-x*s+z*c;u0=min(u0,u);u1=max(u1,u);v0=min(v0,v);v1=max(v1,v)}const A=(u1-u0)*(v1-v0);if(!b||A<b.A){const u=(u0+u1)/2,v=(v0+v1)/2;b={A,x:u*c-v*s,z:u*s+v*c,a:atan2(s,c),L:u1-u0,W:v1-v0}}}if(b.W>b.L){[b.L,b.W]=[b.W,b.L];b.a+=PI/2}return b}
// tagolt alaprajz felbontása legfeljebb n téglalapra, a befoglalóval párhuzamosan: elsőnek a legnagyobb
function rects(b,n){const c=cos(b.a),s=sin(b.a),R=b.r.map(([x,z])=>[(x-b.x)*c+(z-b.z)*s,-(x-b.x)*s+(z-b.z)*c]);
  const ax=k=>{const v=R.map(p=>p[k]).sort((p,q)=>p-q),o=[v[0]];for(const q of v)if(q-o[o.length-1]>.9)o.push(q);o[o.length-1]=max(o[o.length-1],v[v.length-1]);return o},U=ax(0),V=ax(1),nu=U.length-1,nv=V.length-1;
  if(nu<1||nv<1||nu*nv>2500)return[b];const F=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)F.push(inside(R,(U[i]+U[i+1])/2,(V[j]+V[j+1])/2)?1:0);const out=[];
  for(let q=0;q<n;q++){let m=null;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let lim=nu;for(let l=j;l<nv&&lim>i;l++){let k=i;while(k<lim&&F[l*nu+k])k++;lim=k;const A=(U[lim]-U[i])*(V[l+1]-V[j]);if(lim>i&&(!m||A>m.A))m={A,i,j,k:lim,l:l+1}}}
    if(!m||(q&&(m.A<11||min(U[m.k]-U[m.i],V[m.l]-V[m.j])<2.2)))break;for(let j=m.j;j<m.l;j++)for(let i=m.i;i<m.k;i++)F[j*nu+i]=0;
    const u=(U[m.i]+U[m.k])/2,v=(V[m.j]+V[m.l])/2,o={x:b.x+u*c-v*s,z:b.z+u*s+v*c,a:b.a,L:U[m.k]-U[m.i],W:V[m.l]-V[m.j]};if(o.W>o.L){[o.L,o.W]=[o.W,o.L];o.a+=PI/2}out.push(o)}
  return out.length?out:[b]}
const B=[],ST=[];
for(const e of os){const t=tag(e);if(t.building){const r=ring(e);if(!r||r.length<4)continue;const A=area(r);if(A<12)continue;const b=box(r);if(b.z>bank(b.x)-4)continue;const v=Object.entries(C).map(([k,c])=>[k,hypot(b.x-c[0],b.z-c[1])]).sort((a,b)=>a[1]-b[1])[0];B.push({...b,S:A,r,t,v:v[0],vd:v[1],id:e.id,n:t['addr:housenumber']||t['addr:conscriptionnumber']||''})}
  if(t.highway&&e.type==='way'&&/^(residential|tertiary|secondary|primary|unclassified|living_street|service)$/.test(t.highway)&&e.geometry)ST.push({k:t.highway,name:t.name||'',p:P(e.geometry),pen:t.highway==='service'?14:0})}
const zones=k=>os.filter(e=>{const t=tag(e);return k(t)}).flatMap(e=>e.type==='way'&&e.geometry?[P(e.geometry)]:(e.members||[]).filter(m=>m.geometry&&m.role!=='inner').map(m=>P(m.geometry))).filter(r=>r[0][1]<bank(r[0][0]));
const CEM=zones(t=>t.landuse==='cemetery'||t.amenity==='grave_yard'),WORK=zones(t=>/^(industrial|farmyard|commercial|railway)$/.test(t.landuse||'')),PITCH=zones(t=>t.leisure==='pitch');
// a legközelebbi közút: távolság, pont, irány
const near=(x,z)=>{let m=null;for(const s of ST)for(let i=0;i+1<s.p.length;i++){const a=s.p[i],b=s.p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1,t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L)),px=a[0]+dx*t,pz=a[1]+dz*t,d=hypot(x-px,z-pz);if(!m||d+s.pen<m.d+m.s.pen)m={d,s,px,pz,ux:dx/Math.sqrt(L),uz:dz/Math.sqrt(L)}}return m};
const seg=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
const NO=/^(garage|garages|silo|industrial|farm_auxiliary|barn|shed|roof|storage_tank|train_station|transportation|service|ruins|ship|church|chapel|school|kindergarten|commercial|retail|office|civic|hotel|government|warehouse|greenhouse)$/;
for(const b of B){const t=b.t;b.st=near(b.x,b.z);b.work=WORK.some(r=>inside(r,b.x,b.z));b.cem=CEM.some(r=>inside(r,b.x,b.z));
  // a „lakóház” jelölésű, de tagolt, családi ház méretű épület nem tömb
  b.k=t.building==='apartments'&&b.S/b.A>.7?'b':/^(church|chapel)$/.test(t.building)?'c':/^(silo|storage_tank)$/.test(t.building)?'s':b.S>430||/^(industrial|school|kindergarten|commercial|retail|hotel|train_station|government|civic|office)$/.test(t.building)||(b.work&&b.S>90)?'h':NO.test(t.building)||b.S<46||b.cem||b.work?'o':'m'}
// ami a térképen nem derül ki: középület, tömbház vagy csarnok, a szintek száma, a tető formája (0 lapos, 1 konty, 2 nyereg) és színe
// (1 narancs, 2 téglavörös, 3 sötétszürke, 4 világosszürke, 5 barna). A 2023-as szlovák légifotóról leolvasva (© GKÚ, NLC, CC BY 4.0), a szintszám az árnyék hosszából becsült
const FIX=[[-4684,-516,'b',2,1,1],[-4750,-425,'b',1,1,5],[-4745,-448,'b',1,0,3],[-4646,-496,'b',1,0,4],[-4518,-586,'b',1,1,5],[-4531,-725,'b',2,1,2],[-4494,-750,'b',1,1,1],[-4589,-517,'b',1,1,5],[-4589,-558,'b',1,1,5],[-4190,-881,'b',1,2,3],
  [206,810,'b',1,1,1],[197,762,'b',1,1,5],[-387,273,'b',1,2,5],[708,634,'h'],[692,635,'h'],[2344,-1157,'b',2,0,4],[2361,-1127,'b',1,1,1],[2478,-901,'b',1,1,2],[2468,-889,'b',1,1,2],
  [6285,-422,'b',3,0,4],[6302,-428,'b',3,0,4],[6363,-451,'b',2,0,4],[6242,-403,'b',2,0,3],[6219,-393,'b',2,0,3],[6166,-180,'b',2,0,3],[4938,33,'b',3,0,3],[6493,-292,'b',1,1,1],[5801,-54,'b',1,1,2],[5591,-74,'b',1,2,2],[5831,-144,'b',1,0,4],[6347,-227,'h'],[6336,-253,'h'],
  [1460,-209,'b',3,2,1],[1516,-233,'b',2,1,1],[1467,146,'b',1,1,5],[1655,-588,'b',3,0,4],[1489,-372,'b',1,0,3],[1526,88,'b',1,1,5],[1378,-295,'b',2,2,1],[1483,-33,'b',1,2,2],[1625,107,'b',1,0,4],[1540,-429,'b',2,0,3],[1732,-543,'b',2,0,3],[1656,-481,'b',1,0,4],[1287,-264,'b',1,2,3],[1745,-355,'b',1,0,4],[1395,35,'b',1,2,3],[1528,-342,'b',1,1,1],[1594,-512,'b',1,1,3]];
for(const f of FIX){const b=B.filter(b=>b.S>70&&!b.fx).map(b=>[hypot(b.x-f[0],b.z-f[1]),b]).sort((a,b)=>a[0]-b[0])[0];if(b[0]>14)console.log('nincs ilyen épület',f.join(' '));else{b[1].fx=f;b[1].k=f[2]}}
// lakóház: az utcáról nézve az első épület a telken; ami mögötte vagy szorosan mellette kisebb, az melléképület
const M=B.filter(b=>b.k==='m'),G=new Map(),gk=(x,z)=>Math.floor(x/60)+'_'+Math.floor(z/60);for(const b of B)if('mhb'.includes(b.k)){const k=gk(b.x,b.z);(G.get(k)||G.set(k,[]).get(k)).push(b)}
const around=b=>{const o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of G.get(gk(b.x+i*60,b.z+j*60))||[])if(q!==b)o.push(q);return o};
for(const b of M){const q=b.st,from=[q.px,q.pz],to=[b.x,b.z];for(const c of around(b)){if(c.S<46)continue;const cd=hypot(c.x-q.px,c.z-q.pz);if(cd<q.d&&c.r.some((p,i)=>seg(from,to,p,c.r[(i+1)%c.r.length]))){b.back=1;break}
    const g=hypot(c.x-b.x,c.z-b.z)-(b.L+c.L)/2;if(c.S>b.S*1.7&&g<1.5&&!(b.n&&c.n&&b.n!==c.n&&b.S>70)){b.back=1;break}}
  if(q.d-b.W/2>70)b.far=1}
for(const b of M)if(b.back||b.far)b.k='o';
// melyik faluhoz tartozik; w: hétvégi házak, fürdőtelep, szőlőhegyi hajlékok, külterületi épületek
export const reg=({x,z})=>x>1230&&x<1900&&z>-680&&z<200?['w','pat']:x>2540&&x<3260&&z>-345&&z<200?['w','virt']:z<-1700?['w','']:x>6690?['w','rad']:x>-1000&&x<=1230&&z>-100?['m','pat']:x>-6300&&x<-3400?['m','iza']:x>2000&&x<3200&&z<=-345?['m','virt']:x>3300&&x<4560&&z>-400?['m','zit']:x>=4560&&x<=6690&&z>-1100?['m','rad']:['w',''];
export{B,ST,CEM,PITCH,WORK,zones,area,inside,bank,near,rects,box};
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(import.meta.filename)){
  const dm=v=>round(v*10),dg=a=>((round(a*1800/PI)%3600)+3600)%3600,out={v:{},w:[],h:[],x:[],cem:{},pitch:[],road:[],dike:[]};for(const v in C)out.v[v]={m:[],o:[]};
  // ház: hol a közepe, merre néz (+x vagy +z az utca felé), mekkora, melyik típus, hol a telek utcavonala
  const place=(r,st)=>{const dx=(st.px-r.x)/(st.d||1),dz=(st.pz-r.z)/(st.d||1),sq=r.W/r.L>.74,ty=sq?0:r.L/r.W>2.05?2:1;let a=r.a,L=r.L,W=r.W;const dot=a=>cos(a)*dx+sin(a)*dz;
    if(sq){const k=[0,1,2,3].map(i=>[dot(a+i*PI/2),i]).sort((p,q)=>q[0]-p[0])[0][1];a+=k*PI/2;if(k%2)[L,W]=[W,L]}else if(abs(dot(a))>=.64){if(dot(a)<0)a+=PI}else if(-sin(a)*dx+cos(a)*dz<0)a+=PI;
    const ex=abs(dot(a))*L/2+abs(-sin(a)*dx+cos(a)*dz)*W/2,fr=max(7.5,min(16,st.d-ex));return{ry:-a,L,W,ty,sa:atan2(dz,dx),os:st.d-fr}};
  const mains=[],near1=(x,z,v)=>{let m=null;for(const q of mains)if(q.v===v){const d=hypot(q.x-x,q.z-z);if(!m||d<m.d)m={d,q}}return m};
  for(const b of B){const[k,v]=reg(b);if(b.k!=='m')continue;const R=b.S/b.A<.86?rects(b,3):[b],r=R[0];if(k==='w'){out.w.push(dm(r.x),dm(r.z),dg(place(r,b.st).ry),dm(r.L),dm(r.W));continue}
    const p=place(r,b.st),A=out.v[v].m,i=A.length/10;A.push(dm(r.x),dm(r.z),dg(p.ry),dm(p.L),dm(p.W),p.ty,dg(p.sa),dm(p.os),/^(Senická|Hodonínska|Pražská)$/.test(b.st.s.name)?1:0,dm(b.st.d));mains.push({v,i,x:r.x,z:r.z});for(const w of R.slice(1))out.v[v].o.push(dm(w.x),dm(w.z),dg(-w.a),dm(w.L),dm(w.W),i,1)}
  const PUB=/^(school|kindergarten|civic|retail|commercial|hotel|government|office)$/,simp=r=>{const o=r.slice(0,-1);for(;o.length>3;){let m=null;const n=o.length;for(let i=0;i<n;i++){const a=o[(i+n-1)%n],b=o[i],c=o[(i+1)%n],l=hypot(c[0]-a[0],c[1]-a[1])||1,d=abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/l;if(!m||d<m[0])m=[d,i]}if(m[0]>.4)break;o.splice(m[1],1)}return o};
  for(const b of B){const[k,v]=reg(b),spa=k==='w'&&v==='pat';if(hypot(b.x-2815,b.z-286)<30||hypot(b.x-2415,b.z+655)<14||b.k==='c'||b.k==='m')continue;
    if(b.k==='s')continue;if(b.k==='b'||(b.k==='h'&&!b.fx&&(spa||PUB.test(b.t.building)||b.t.amenity))){const[,,,n=1,t=0,c=4]=b.fx||[];out.x.push([n,t,c,...(t?rects(b,4).flatMap(r=>[dm(r.x),dm(r.z),dg(-r.a),dm(r.L),dm(r.W)]):simp(b.r).flatMap(p=>p.map(dm)))]);continue}
    if(b.k==='h'){for(const r of b.S/b.A<.85?rects(b,3):[b])out.h.push(dm(r.x),dm(r.z),dg(-r.a),dm(r.L),dm(r.W));continue}
    if(k==='w'){if(!spa&&b.z<-1700&&b.S>=24){const r=b;out.w.push(dm(r.x),dm(r.z),dg(-r.a),dm(r.L),dm(r.W))}continue}
    if(b.S<18||b.cem)continue;const q=near1(b.x,b.z,v);if(!q||q.d>60)continue;const r=b.S/b.A<.86?rects(b,1)[0]:b;out.v[v].o.push(dm(r.x),dm(r.z),dg(-r.a),dm(r.L),dm(r.W),q.q.i,0)}
  const vn=(x,z)=>Object.entries(C).map(([k,c])=>[k,hypot(x-c[0],z-c[1])]).sort((a,b)=>a[1]-b[1])[0];
  for(const r of CEM){const b=box(r),[v,d]=vn(b.x,b.z);if(d<1500)(out.cem[v]||=[]).push(simp(r).flatMap(p=>p.map(dm)))}
  for(const r of PITCH){const b=box(r);if(vn(b.x,b.z)[1]<2200&&area(r)>250)out.pitch.push([b.x,b.z,b.L,b.W].map(dm).concat(dg(-b.a)))}
  // szervizutak, amelyekről házak nyílnak
  const use=new Set(B.filter(b=>b.k==='m'&&b.st.s.k==='service').map(b=>b.st.s));for(const s of use)out.road.push(s.p.flatMap(p=>p.map(dm)));
  // a mai töltés vonala nyugatról keletre: a töltéskoronán futó út
  const D=[54183964,939310009,1449632457,1449632451,1449632452,332645768,1449632456].flatMap(id=>P(os.find(e=>e.id===id).geometry)).sort((a,b)=>a[0]-b[0]);let lx=-1e9;for(const p of D)if(p[0]-lx>4){out.dike.push(dm(p[0]),dm(p[1]));lx=p[0]}
  const s=JSON.stringify({_:'© OpenStreetMap közreműködői, ODbL 1.0 – tools/bake-houses.mjs',...out});fs.writeFileSync(path.join(OUT,'houses.json'),s);
  for(const v in C)console.log(v,'lakóház',out.v[v].m.length/10,'melléképület, szárny',out.v[v].o.length/7,'temető',(out.cem[v]||[]).length);console.log('hétvégi',out.w.length/5,'csarnok',out.h.length/5,'tömb, középület',out.x.length,'pálya',out.pitch.length,'szervizút',out.road.length,'töltéspont',out.dike.length/2,'|',(s.length/1024).toFixed(0),'KB')}
