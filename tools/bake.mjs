// A táj kész adatfájljai nyílt adatokból:  node tools/bake.mjs <mappa a letöltött forrásokkal>
//   osm.json      – OpenStreetMap, Overpass API (© OpenStreetMap közreműködői, ODbL)
//   t_12_X_Y.png  – Terrain Tiles, terrarium, 12-es szint; t_10_X_Y.png a távoli dombokhoz
// Eredmény: data/height.bin, data/far.bin, data/water.png, data/flood.png, data/map.json
import fs from 'node:fs';import path from 'node:path';import {O,xz,ll,readPNG,writePNG,fill,line,sdf,blur} from './geo.mjs';
const D=process.argv[2],OUT=path.resolve(import.meta.dirname,'../data');fs.mkdirSync(OUT,{recursive:true});
const os=JSON.parse(fs.readFileSync(path.join(D,'osm.json'))).elements,T={};
function elev(la,lo,zz=12){const n=2**zz,X=(lo+180)/360*n*256,Y=(1-Math.log(Math.tan(la*Math.PI/180)+1/Math.cos(la*Math.PI/180))/Math.PI)/2*n*256;const at=(x,y)=>{const k=`${zz}_${x>>8}_${y>>8}`,t=T[k]??=readPNG(path.join(D,`t_${k}.png`)),i=((y&255)*256+(x&255))*t.ch;return t.d[i]*256+t.d[i+1]+t.d[i+2]/256-32768};const x=Math.floor(X-.5),y=Math.floor(Y-.5),u=X-.5-x,v=Y-.5-y;return(at(x,y)*(1-u)+at(x+1,y)*u)*(1-v)+(at(x,y+1)*(1-u)+at(x+1,y+1)*u)*v}
// tengerszint feletti magasság -> a modell y-ja: a síkság 2,5-szeres, a dombok 1,6-szoros túlmagasítással; y = 0 a Duna középvize
export const Y=e=>e<118?(e-105.3)*2.5:31.75+(e-118)*1.6;
const F65=8.4,F76=8.2,F99=8.6; // árvízszintek a modell y-jában
const tag=e=>e.tags||{},isW=e=>e.type==='way'&&e.geometry,pts=g=>g.map(p=>xz(p.lat,p.lon));
// relációk külső és belső gyűrűi összefűzve
function rings(e){if(isW(e))return[pts(e.geometry)];const S=e.members.filter(m=>m.geometry&&m.type==='way').map(m=>m.geometry.map(p=>[p.lat,p.lon])),R=[];while(S.length){let r=S.pop();for(let k=1;k;){k=0;for(let i=0;i<S.length;i++){const s=S[i],e=r[r.length-1],b=r[0],q=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-7;if(q(s[0],e))r=r.concat(s.slice(1));else if(q(s[s.length-1],e))r=r.concat(s.slice().reverse().slice(1));else if(q(s[s.length-1],b))r=s.concat(r.slice(1));else if(q(s[0],b))r=s.slice().reverse().concat(r.slice(1));else continue;S.splice(i,1);k=1;break}}R.push(r.map(p=>xz(p[0],p[1])))}return R}
// --- vizek 10 m-en
const c=10,w=O.W/c,h=O.H/c,duna=new Uint8Array(w*h),zs=new Uint8Array(w*h),pool=new Uint8Array(w*h);
{const R=[];for(const e of os){const t=tag(e);if(t.natural==='water'&&!/kanál|Zilina|jazero/.test(t.name||'')&&(t.water==='river'||t.name==='Duna'||/Dunaj/.test(t.name||'')))R.push(...rings(e))}fill(duna,w,h,c,R)}
// a kisebb öblök, oldalágak: a Dunához 60 m-nél közelebbi vizek
const lake=os.filter(e=>tag(e).name==='Virtské jazero').flatMap(rings);fill(zs,w,h,c,lake);
// A régi Zsitva nyomvonala: az OSM „rameno Žitavy” holtágai és a virti tó közötti vonal, kézzel összekötve (vázlatos).
const px=([a,b])=>[a*10-O.W/2,b*10-O.H/2];
export const ZS=[[60,-20],[95,18],[122,28],[150,40],[190,50],[222,72],[232,100],[250,117],[275,98],[300,108],[345,92],[392,80],[436,98],[470,72],[508,62],[528,88],[552,98],[530,148],[572,146],[602,128],[650,120],[700,128],[738,138],[772,162],[812,178],[866,196],[905,205],[950,222],[985,214],[1012,188],[1050,192],[1070,178],[1076,205],[1090,240],[1092,280],[1110,322],[1150,360],[1190,398],[1222,432],[1262,470],[1300,500],[1330,530],[1346,556],[1362,580]].map(px);
const spl=(P,n=8)=>{const o=[];for(let i=0;i<P.length-1;i++){const[a,b,C,d]=[P[Math.max(0,i-1)],P[i],P[i+1],P[Math.min(P.length-1,i+2)]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(q=>.5*(2*b[q]+(C[q]-a[q])*t+(2*a[q]-5*b[q]+4*C[q]-d[q])*t*t+(3*b[q]-a[q]-3*C[q]+d[q])*t*t*t)))}}o.push(P[P.length-1]);return o};
// A virti üdülősornál az OSM 53584095-ös tópartja a mérvadó.
// A vázlatos medret ezen az egy szakaszon visszahajlítjuk a tó belsejébe,
// hogy a 24 m-es sugara se vágjon bele a partba. A két végén az érintő változatlan.
const Z=spl(ZS).map(([x,z])=>{
  const u=(x-2430)/560;
  return [x,z+(u>0&&u<1?100*Math.sin(Math.PI*u)**2:0)];
});
line(zs,w,h,c,Z,24);
for(const e of os){const t=tag(e);if(t.natural==='wetland'&&/Žitavy/.test(t.name||''))fill(zs,w,h,c,rings(e));else if(t.natural==='wetland'||(t.natural==='water'&&!/Duna|Virtsk/.test(t.name||'')&&!/basin|wastewater|reservoir|pond/.test(t.water||'')&&!/kanál/.test(t.name||''))){const R=rings(e);if(R[0].some(p=>p[1]<900))fill(pool,w,h,c,R)}}
// --- magasság 40 m-en, zajszűrve (a forrás felszínmodell: lombot és házat is tartalmaz)
const C=40,W=O.W/C+1,H=O.H/C+1;
{const n=20,a=O.W/n+1,b=O.H/n+1;let E=new Float32Array(a*b),M=new Float32Array(a*b);
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){const x=i*n-O.W/2,z=j*n-O.H/2,[la,lo]=ll(x,z);const k=Math.min(h-1,(z+O.H/2)/c|0)*w+Math.min(w-1,(x+O.W/2)/c|0);const wet=duna[k];E[j*a+i]=wet?0:elev(la,lo);M[j*a+i]=wet?0:1}
  const S=(r,q)=>{const e=blur(E,a,b,r,q),m=blur(M,a,b,r,q);return e.map((v,i)=>m[i]>.02?v/m[i]:NaN)},fine=S(2,2),mid=S(7,3),big=S(26,3);
  const y=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*2*a+i*2;let m=mid[k];if(!(m>0))m=big[k];if(!(m>0))m=106;const f=fine[k]>0?fine[k]:m,s=Math.max(0,Math.min(1,(m-116)/14));y[j*W+i]=Math.max(1.3,Y(m+(f-m)*s))}
  // a falvak talaja: a felszínmodell zaja miatt kézzel kiegyenlítve [K, É, sugár, magasság]
  for(const[lo,la,r,t]of[[18.2921,47.7392,900,6.3],[18.2236,47.7492,1250,6.3],[18.2623,47.7416,420,8.2],[18.341,47.7452,420,12.5]]){const[px,pz]=xz(la,lo);let m=0,n=0;const E=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const d=Math.hypot(i*C-O.W/2-px,j*C-O.H/2-pz)/r;if(d<1){E.push([j*W+i,d]);if(d<.7){m+=y[j*W+i];n++}}}m/=n;for(const[k,d]of E){const e=1-d*d*(3-2*d);y[k]=Math.max(1.3,y[k]*(1-e)+(t+(y[k]-m)*.3)*e)}}
  globalThis.HT=y;const q=new Int16Array(W*H);for(let i=0;i<q.length;i++)q[i]=Math.round(y[i]*50);fs.writeFileSync(path.join(OUT,'height.bin'),Buffer.from(q.buffer))}
const at=(x,z)=>{const u=Math.max(0,Math.min(W-1.001,(x+O.W/2)/C)),v=Math.max(0,Math.min(H-1.001,(z+O.H/2)/C)),i=u|0,j=v|0,a=u-i,b=v-j,k=j*W+i;return(HT[k]*(1-a)+HT[k+1]*a)*(1-b)+(HT[k+W]*(1-a)+HT[k+W+1]*a)*b};
const S1=sdf(duna,w,h,c),S2=sdf(zs,w,h,c),S3=sdf(pool,w,h,c);
{const P=Buffer.alloc(w*h*3),q=(v,s)=>Math.max(0,Math.min(255,Math.round(128+v/s)));for(let i=0;i<w*h;i++){P[i*3]=q(S1[i],1.5);P[i*3+1]=q(S2[i],1);P[i*3+2]=q(S3[i],.8)}writePNG(path.join(OUT,'water.png'),w,h,3,P)}
// --- távoli dombok, 400 m-es rács, 64 × 48 km
{const n=400,a=161,b=121,q=new Int16Array(a*b);for(let j=0;j<b;j++)for(let i=0;i<a;i++){const[la,lo]=ll((i-80)*n,(j-60)*n);let s=0,k=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){s+=elev(la+u*.0012,lo+v*.0018,10);k++}q[j*a+i]=Math.round(Math.max(1,Y(s/k))*20)}fs.writeFileSync(path.join(OUT,'far.bin'),Buffer.from(q.buffer))}
// --- árvizek terjedése: legkisebb ellenállású út a kiindulópontból, a mélyebb helyen gyorsabban
const V={pat:[18.2921,47.7398],iza:[18.2236,47.7503],rad:[18.3733,47.7473],virt:[18.3216,47.7537],zit:[18.3410,47.7454]};
const res=os.filter(e=>tag(e).landuse==='residential').flatMap(e=>rings(e).map(r=>({r,n:tag(e).name})));
{const f=40,a=O.W/f,b=O.H/f,big=new Uint8Array(a*b);{const t=new Uint8Array(w*h);fill(t,w,h,c,res.filter(o=>{const m=o.r.reduce((s,p)=>[s[0]+p[0]/o.r.length,s[1]+p[1]/o.r.length],[0,0]);return['rad','virt','zit'].some(k=>{const q=xz(V[k][1],V[k][0]);return Math.hypot(q[0]-m[0],q[1]-m[1])<1500})}).map(o=>o.r));for(let j=0;j<b;j++)for(let i=0;i<a;i++)big[j*a+i]=t[(j*4+2)*w+i*4+2]}
  const s1=(i,j)=>S1[Math.min(h-1,j*4+2)*w+Math.min(w-1,i*4+2)],X=i=>(i+.5)*f-O.W/2,ZZ=j=>(j+.5)*f-O.H/2;
  const run=(seed,lvl,block,lim)=>{const A=new Float32Array(a*b).fill(1e9),Q=[];const push=(d,k)=>{let i=Q.length;Q.push([d,k]);while(i){const p=(i-1)>>1;if(Q[p][0]<=Q[i][0])break;[Q[p],Q[i]]=[Q[i],Q[p]];i=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<Q.length&&Q[c][0]<Q[m][0])m=c;if(m===i)break;[Q[m],Q[i]]=[Q[i],Q[m]];i=m}}return r};
    for(const k of seed){A[k]=0;push(0,k)}while(Q.length){const[d,k]=pop();if(d>A[k])continue;const i=k%a,j=k/a|0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const p=i+u,q=j+v;if(p<0||q<0||p>=a||q>=b)continue;const e=q*a+p,g=at(X(p),ZZ(q));if(g>lvl+3||block(p,q))continue;const D=d+Math.hypot(u,v)*f*(1+Math.max(0,g-2)*.28)*(1+.25*Math.sin(p*.31+q*.17)*Math.sin(q*.23-p*.11));if(D<A[e]&&D<lim){A[e]=D;push(D,e)}}}return A};
  const idx=(x,z)=>((z+O.H/2)/f|0)*a+((x+O.W/2)/f|0),[bx,bz]=xz(47.7396,18.3208);
  const south=(i,j)=>{let z=ZZ(j);const k=Math.min(w-1,i*4+2);for(let q=0;q<h;q+=2)if(S1[q*w+k]<0){let e=q;while(e+2<h&&S1[(e+2)*w+k]<0)e+=2;return z>(e*c-O.H/2)}return false};
  const land=(i,j)=>s1(i,j)<55||south(i,j)||big[j*a+i];
  const s0=[];for(let i=-1;i<2;i++)for(let j=-3;j<2;j++)s0.push(idx(bx+i*f,bz+j*f));
  const A=run(s0,F65,land,2e4);
  const bank=(vx,vz,R)=>{const s=[];for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(s1(i,j)>0&&s1(i,j)<45&&!south(i,j)&&Math.abs(X(i)-vx)<R)s.push(j*a+i);return s};
  const loc=(k,lvl,R)=>{const[x,z]=xz(V[k][1],V[k][0]);return run(bank(x,z,R),lvl,(i,j)=>s1(i,j)<0||south(i,j)||big[j*a+i]||Math.hypot((X(i)-x)/1.25,ZZ(j)-z)>R*(1+.12*Math.sin(Math.atan2(ZZ(j)-z,X(i)-x)*5)),6000)};
  const B=loc('pat',F76,1900),G=loc('iza',F99,2000);const P=Buffer.alloc(a*b*3),mx=q=>{let m=0;for(const v of q)if(v<1e8)m=Math.max(m,v);return m},M=[mx(A),mx(B),mx(G)];console.log('legtávolabbi elöntött pont (m, ellenállással):',M.map(Math.round));
  [A,B,G].forEach((q,k)=>{for(let i=0;i<a*b;i++)P[i*3+k]=q[i]>1e8?255:Math.round(q[i]/M[k]*250)});writePNG(path.join(OUT,'flood.png'),a,b,3,P);
  for(const k in V){const[x,z]=xz(V[k][1],V[k][0]);console.log(k,'x',x.toFixed(0),'z',z.toFixed(0),'y',at(x,z).toFixed(1),'1965:',A[idx(x,z)]>1e8?'száraz':Math.round(A[idx(x,z)]))}}
// --- térképi vonalak és foltok
{const dp=(P,t)=>{if(P.length<3)return P;const a=P[0],b=P[P.length-1];let m=0,k=0;const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=1;i<P.length-1;i++){const d=L<1?Math.hypot(P[i][0]-a[0],P[i][1]-a[1]):Math.abs((b[0]-a[0])*(a[1]-P[i][1])-(a[0]-P[i][0])*(b[1]-a[1]))/L;if(d>m){m=d;k=i}}return m>t?dp(P.slice(0,k+1),t).slice(0,-1).concat(dp(P.slice(k),t)):[a,b]};
  const inb=r=>r.some(p=>Math.abs(p[0])<O.W/2&&Math.abs(p[1])<O.H/2),fl=(r,t)=>dp(r,t).flatMap(p=>[Math.round(p[0]),Math.round(p[1])]);
  const area=r=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)};
  const way=(f,t)=>os.filter(e=>isW(e)&&f(tag(e))).map(e=>pts(e.geometry)).filter(inb).map(r=>fl(r,t)),pol=(f,t,m)=>os.filter(e=>f(tag(e))&&(isW(e)||e.members)).flatMap(rings).filter(r=>inb(r)&&area(r)>m).map(r=>fl(r,t));
  const near=r=>Object.entries(V).find(([k,q])=>{const[x,z]=xz(q[1],q[0]);return r.some(p=>Math.hypot(p[0]-x,p[1]-z)<1100)})?.[0];
  const st={};for(const e of os)if(isW(e)&&/^(residential|tertiary|secondary|unclassified)$/.test(tag(e).highway||'')){const r=pts(e.geometry),k=near(r);if(k)(st[k]??=[]).push(fl(r,1.5))}
  const vr={};for(const o of res){const k=near(o.r);if(k)(vr[k]??=[]).push(fl(o.r,3))}
  const map={main:way(t=>/^(primary|secondary)$/.test(t.highway||''),5),minor:way(t=>/^(tertiary|unclassified)$/.test(t.highway||''),6),rail:way(t=>t.railway==='rail'&&!t.service,8),wood:pol(t=>t.landuse==='forest'||t.natural==='wood',9,9000),vine:pol(t=>t.landuse==='vineyard',6,3000),town:pol(t=>t.landuse==='residential',7,4000),canal:way(t=>/^(canal|drain)$/.test(t.waterway||''),6),streets:st,vill:vr,zs:Z.flatMap(p=>p.map(Math.round)),places:Object.fromEntries(Object.entries(V).map(([k,q])=>[k,xz(q[1],q[0]).map(Math.round)]))};
  fs.writeFileSync(path.join(OUT,'map.json'),JSON.stringify(map));console.log(Object.entries(map).map(([k,v])=>k+':'+(v.length??Object.keys(v).length)).join(' '))}
for(const f of fs.readdirSync(OUT))console.log(f,(fs.statSync(path.join(OUT,f)).size/1024).toFixed(0)+' kB');
