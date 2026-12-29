// Mindennapi mozgás: járás, állás, beszélgetés, és a hozzá tartozó tárgyak. A csontok és a két csontos ízületszámítás a js/work.js-ben van.
// Járásnál T = 1 egy teljes lépéspár: u = 0-nál a jobb sarok ér földet, 0,5-nél a bal. A lépést a megtett út lapozza (folk.js), ezért a talp nem csúszik.
// Az alak a +z felé néz, jobb keze a -x oldalon van. A mozdulatok általános emberi mozgások; ami forrást kíván, az a docs/kutatas.md-ben szerepel.
import {CLIPS,TOOLS,track,clamp,mix,sm,add,sub,mul,cross,norm,lerp,turnV,at,mm,rot,about,scaled,face,grip,HID,box,WOOD,MET,CLO,PEL,CH,HE,ARM} from './work.js';
const {sin,cos,abs,max,min,PI,floor,round,atan2,sqrt,pow}=Math,TAU=2*PI,ID=[[1,0,0],[0,1,0],[0,0,1],[0,0,0]];
// --- segédek
// kulcsok tartással: [idő, érték, átmenet hossza]. Az érték az adott időre áll be, és a következő átmenet kezdetéig megmarad
export const tart=(T,K,d=.5)=>{const o=[],n=K.length;if(n<2)return()=>K[0][1];K.forEach(([t,v],i)=>{const q=K[(i+1)%n],h=q[0]+(i===n-1?T:0)-(q[2]??d);o.push([t,v]);if(h>t+.04)o.push([h%T,v])});o.sort((a,b)=>a[0]-b[0]);return track(T,o)};
// lassú, sosem egyforma ingadozás -1 és 1 között, T szerint ismétlődik
export const el=(T,s)=>{const h=k=>{const x=sin(s*12.9+k*78.2)*43758.5;return x-floor(x)},a=[1,2,3,5].map((k,i)=>[k,h(i)*TAU,(.6+.4*h(i+9))/(1+i*.6)]);return t=>a.reduce((r,[k,f,w])=>r+w*sin(TAU*k*t/T+f),0)/1.9};
// kar: szögek állandóan, szögek kulcsokkal, vagy függvény
const kar=(T,q,d)=>typeof q==='function'?q:typeof q[0]==='number'?()=>({f:q}):(f=>t=>({f:f(t)}))(tart(T,q,d));
// laza karok: [váll előre, váll oldalra, könyök, felkar befelé, tenyér lefelé, csukló]
export const JL=[.03,.10,.26,.22,.30,.06],BL=[.06,.09,.30,.25,.30,.06];
const tukor=h=>h.f?h:{...h,p:[-h.p[0],h.p[1],h.p[2]],d:h.d&&[-h.d[0],h.d[1],h.d[2]],n:h.n&&[-h.n[0],h.n[1],h.n[2]],ax:h.ax&&[-h.ax[0],h.ax[1],h.ax[2]],e:h.e&&[-h.e[0],h.e[1],h.e[2]]};
const ket=(a,b,k)=>{const o={...a};for(const c of['p','d','n','e'])if(a[c]&&b[c])o[c]=c==='p'?lerp(a[c],b[c],k):norm(lerp(a[c],b[c],k));return o};
// gyakori kézhelyek (jobb kéz): a has előtt összefogva, csípőn, mellkason, szájnál, homloknál, övnél
export const HAS={c:PEL,p:[.012,1.030,.205],d:[.88,-.30,.20],n:[-.12,-.25,-1],e:[-.75,-.6,-.35],g:.012},HASB={c:PEL,p:[-.016,1.000,.185],d:[-.88,-.28,.20],n:[.12,-.25,-1],e:[.75,-.6,-.35],g:.012},
  CSI={c:PEL,p:[-.168,1.035,.035],d:[.42,-.55,.72],n:[.95,.05,-.2],e:[-1,-.05,-.45],g:.014},SZIV={c:CH,p:[-.02,1.31,.165],d:[.80,.45,.25],n:[-.1,-.1,-1],e:[-.75,-.65,.1],g:.016},SZAJ={c:HE,p:[-.005,1.545,.135],d:[.42,.86,.05],n:[.12,.05,-1],e:[-.55,-.8,.2],g:.02},HOM={c:HE,p:[-.055,1.675,.115],d:[.65,.62,.20],n:[.2,-.35,-.9],e:[-.85,-.35,.2],g:.014};
// --- járás
// egy láb: p = 0-nál a sarok földet ér, du-ig a talajon marad (a testhez képest hátrafelé halad), utána előrelendül. -> [z, magasság, sarokemelés]
const lab=(p,{L,du,z0,aT,li,hs=.33})=>{p-=floor(p);if(p<du){const a=p<.09?-hs*pow(1-p/.09,1.3):p>.38*du/.62?aT*pow((p-.38*du/.62)/(du-.38*du/.62),1.7):0;return[z0-L*p,a<0?.17*sin(-a):0,a]}
  const q=(p-du)/(1-du),m=-L*(1-du),q2=q*q,q3=q2*q,a=q<.14?mix(aT,aT*1.1,q/.14):q<.62?aT*1.1*(1-sm(.14,.62,q)):-hs*sm(.62,.93,q);return[(2*q3-3*q2+1)*(z0-L*du)+(q3-2*q2+q)*m+(3*q2-2*q3)*z0+(q3-q2)*m*.9,li*pow(sin(PI*q),.9)+(a<0?.17*sin(-a):0),a]};
// L: lépéspár hossza, sz: a talpak távolsága a középvonaltól, kar: a karlendítés mértéke, dol: előredőlés, H: a kezek (u) -> [jobb, bal], T, A, B: tárgyak
export const jaras=(o={})=>{const L=o.L||1.2,du=o.du||.62,q={L,du,z0:o.z0??L*.272,aT:o.aT??.95,li:o.li??.055,hs:o.hs},sz=o.sz??.052,W=o.ring??1,Y=o.y??-.027,b=o.bob??.017,k=o.kar??1;return{T:1,fps:o.fps||32,L,g:1,o:o.o,f(){return u=>{
  const c=cos(TAU*u),s=sin(TAU*(u-.03)),R=lab(u,q),B=lab(u+.5,q),F=[{p:[-sz,R[1],R[0]],y:-(o.ki??.12),a:R[2]},{p:[sz,B[1],B[0]],y:o.ki??.12,a:B[2]}];
  const kc=cos(TAU*(u-.03)),ke=cos(TAU*(u-.11)),A=[{f:[.02-.36*k*kc,.10,.34-.17*k*ke,.20,.28,.06-.05*k*s]},{f:[.02+.36*k*kc,.10,.34+.17*k*ke,.20,.28,.06+.05*k*s]}];
  const p={hip:[-.021*W*s,Y-(o.fel?-1:1)*b*cos(2*TAU*(u-.04)),(o.hz||0)-.008*sin(2*TAU*(u-.05))],pel:[(o.dol||.045)*.6,.085*c*(o.csav??1),-.055*W*s],bend:[(o.dol||.045)*.6+.012*cos(2*TAU*(u-.1)),-.17*kc*(o.csav??1)*(o.H?.6:1),.050*W*s+(o.bill||0)],look:[0,o.nez??1.45,o.nd??5],F,H:A,cape:[.06+.05*cos(2*TAU*(u-.12)),0,.04*s]};
  if(o.H){const h=o.H(u,A);p.H=[h[0]||A[0],h[1]||A[1]]}for(const e of['T','A','B'])if(o[e])p[e]=typeof o[e]==='function'&&o[e].u?o[e](u):o[e];o.m?.(u,p);return p}}}};
export const seta=(k,o)=>{CLIPS[k]=jaras(o);CLIPS[k+'_']=jaras({...o,L:.10,z0:.03,aT:.30,li:.075,hs:.02,y:-.022,bob:.008,kar:.25,csav:.3,dol:.02,ring:1.2,fel:0,du:.62,m:o.m_||o.m})};
const u=f=>(f.u=1,f);
// kosár a has előtt: a mellkassal együtt mozog, a két kéz a peremét fogja
const KF={c:CH,p:[-.222,1.030,.300],d:[.10,-.30,.95],n:[1,.1,0],e:[-.70,-.60,-.40],g:.014},KOS=[KF,tukor(KF)],mell=M=>M[CH];
// zsák a bal vállon: a bal kéz az elejét fogja
const ZS={c:CH,p:[.245,1.355,.330],d:[-.55,.62,.55],n:[-.55,-.55,-.62],e:[.70,-.55,.1],g:.02};
// álló rúd (lándzsa, bot): a talpa a t pontban, dőlése előre és oldalra
const rud=(p,a=0,b=0)=>about([0,0,0],rot(a,0,b),p),fogR=(T,y,o)=>grip(T,[0,y,0],[0,1,0],{e:[-.85,-.55,-.25],...o});
seta('jar',{});seta('jarn',{L:1.02,sz:.040,kar:.62,o:{fem:1},ring:1.25,li:.045,ki:.08});seta('gyjar',{L:1.08,y:-.032,kar:1.15,bob:.026,li:.075,ki:.06,csav:1.2});seta('oreg',{L:.74,sz:.060,kar:.45,dol:.26,nez:.9,nd:3.4,aT:.6,li:.035,y:-.045,bob:.010,ring:1.3});
seta('kosjar',{L:1.00,sz:.040,o:{fem:1},H:()=>KOS,A:mell,dol:-.03,ring:1.2,csav:.6,li:.045,ki:.08});seta('zsakjar',{L:1.02,sz:.062,dol:.17,bill:-.06,nez:1.0,nd:4,H:(u,A)=>[A[0],ZS],csav:.7,y:-.036,bob:.012,ring:1.1});
// menetelő katona: jobbjában függőlegesen vitt lándzsa, baljában pajzs
{const la=u(v=>rud([-.285-.018*sin(TAU*(v-.03)),.30-.012*cos(2*TAU*(v-.04)),.185+.012*cos(TAU*v)],-.05+.018*cos(TAU*v),.03));seta('menet',{L:1.30,sz:.055,kar:.35,dol:.03,csav:.7,H:(v,A)=>[fogR(la(v),.80),{f:[-.03+.09*cos(TAU*(v-.03)),.19,.42,.15,.02,0]}],T:la,B:M=>M[ARM+5]})}
// szapora futás; hosszú szoknyában, a bal kéz a szoknyát fogja
seta('fut',{L:1.62,du:.42,z0:.26,aT:1.05,li:.16,hs:.12,y:-.055,bob:.030,fel:1,dol:.20,sz:.040,nd:7,H:v=>{const c=cos(TAU*(v-.02));return[{f:[.05-.62*c,.14,1.42-.16*c,.30,.10,0]},{f:[.05+.62*c,.14,1.42+.16*c,.30,.10,0]}]}});
seta('futn',{L:1.22,du:.50,z0:.26,aT:.95,li:.10,hs:.18,y:-.040,bob:.022,fel:1,dol:.15,sz:.036,o:{fem:1},H:v=>{const c=cos(TAU*(v-.02));return[{f:[.05-.50*c,.13,1.30-.18*c,.35,.10,0]},{f:[.16+.05*c,.14,.62,.30,.5,.25]}]}});
// menekülők: gyors, kissé görnyedt járás
seta('siet',{L:1.36,dol:.13,kar:1.1,nez:1.2,bob:.020,y:-.034});
// karonfogva: a szélsők és a középső ugyanazt lépik, a könyökük összeér
seta('karon',{L:.98,sz:.038,o:{fem:1},ring:1.3,li:.045,ki:.06,H:()=>[{c:PEL,p:[-.085,1.055,.215],d:[.80,.05,.55],n:[-.2,-.6,-.8],e:[-1,-.55,-.2],g:.012},{c:PEL,p:[.085,1.055,.215],d:[-.80,.05,.55],n:[.2,-.6,-.8],e:[1,-.55,-.2],g:.012}]});
// lovas: lépésben a ló hátával együtt ring (beasts.js: a ló lépéspárja ugyanilyen hosszú)
export const LOL=1.72;CLIPS.lovagol={T:1,fps:32,L:LOL,g:1,f:()=>v=>{const c=cos(2*TAU*(v-.08)),s=sin(TAU*(v-.1));return{hip:[.012*s,.016*c,.012*sin(2*TAU*v)],pel:[-.05+.055*sin(2*TAU*(v-.02)),.05*cos(TAU*v),.030*s],bend:[.09-.050*sin(2*TAU*(v-.05)),-.06*cos(TAU*v),-.035*s],look:[0,1.35,6],F:0,H:SZAR(0,v),cape:[.05+.03*c,0]}}};CLIPS.lovagol_=CLIPS.lovagol;
// a szárat tartó kezek
const SZAR=(a,v)=>[-1,1].map(s=>({c:PEL,p:[s*.055+.01*a,1.135+.010*sin(2*TAU*v),.300+.014*cos(2*TAU*v)],d:[-s*.42,.02,.90],n:[-s*.85,-.35,.1],e:[s*.70,-.75,-.25],g:.016}));
// --- állás. nez: [idő, [irány balra, magasság]], suly: -1 jobb láb, 1 bal láb, b: törzs [előre, balra, dőlés], R, L: karok, m(t, p): utólagos igazítás
export const allo=(T,q={})=>({T,fps:q.fps||12,o:q.o||{},f(){const g=tart(T,q.nez||[[0,[.22,0]],[T*.22,[-.28,.02]],[T*.45,[.05,-.06]],[T*.62,[.55,0]],[T*.82,[-.10,.02]]],q.dn||.34),w=tart(T,q.suly||[[0,-.9],[T*.46,.85]],1.2),R=kar(T,q.R||JL,q.dk||.45),L=kar(T,q.L||BL,q.dk||.45),B=tart(T,q.b||[[0,[0,0,0]]],q.db||.6),n1=el(T,(q.s||1)*3.1),n2=el(T,(q.s||1)*7.7+2),br=max(1,round(T/(q.lel||3.6))),fw=q.fw??.092,k=q.k??1;
  return t=>{const[a,e]=g(t),a1=g(t-.14)[0],a2=g(t-.32)[0],W=w(t),b=B(t),h=sin(TAU*br*t/T),lz=abs(W);
    const p={hip:[W*.050+.006*n1(t),-.012-.010*lz-(q.d||0),(q.hz||0)+.006*n2(t)],pel:[.010+(q.p||0),.10*k*a2+.02*n2(t),.050*W],bend:[-.015+b[0]+.010*h+.012*n1(t),.24*k*a1+b[1]+.02*n1(t),-.058*W+b[2]],look:[4*sin(a),1.6+4*Math.tan(e),4*cos(a)],F:[{p:[-fw,0,q.fa??(.02+.03*max(0,W))],y:-(q.ki??.22),a:.18*max(0,W-.3)},{p:[fw,0,q.fb??(-.02+.05*max(0,-W))],y:q.ki??.22,a:.18*max(0,-W-.3)}],H:[R(t),L(t)],cape:[.02+.012*n1(t),0,.02*W]};
    for(const i of[0,1]){const f=p.H[i].f;if(f)p.H[i]={f:[f[0]+.018*n1(t+i*3),f[1]+.012*h*.4+.008*n2(t+i),f[2]+.03*n2(t+i*2),f[3],f[4],f[5]]}}
    for(const e of['T','A','B'])if(q[e])p[e]=q[e].u?q[e](t):q[e];q.m?.(t,p);return p}}});
// két kézhelyzet között kulcsok szerint: k(t) 0..1
const valt=(a,b,k)=>t=>{const x=k(t);if(a.f)return x<=.002?a:kozt(a,b,x);return x<=0?a:x>=1?b:ket(a,b,x)};
// szögekkel adott laza kar és egy célpont között: a célpontos kéz súlya x
const kozt=(a,b,x)=>({...b,_f:a.f,_x:x});
Object.assign(CLIPS,{
  all:allo(14,{s:1,R:[[0,JL],[5.2,[.16,.14,.72,.55,.5,.1]],[8.4,JL]],L:[[0,BL],[10.2,[.02,.12,.50,.45,.5,.1]],[12.8,BL]]}),
  // asszony: keze a hasa előtt összefogva
  alln:allo(13,{s:2,o:{fem:1},fw:.072,ki:.14,R:()=>HAS,L:()=>HASB,nez:[[0,[.10,-.02]],[2.6,[-.42,0]],[5.0,[-.10,-.10]],[7.1,[.48,.02]],[9.8,[.12,-.04]]]}),
  kosall:allo(12,{s:3,o:{fem:1},fw:.075,ki:.14,R:()=>KF,L:()=>KOS[1],A:mell,b:[[0,[-.05,0,0]]],nez:[[0,[.12,-.02]],[2.8,[-.5,.02]],[4.9,[.05,-.32]],[6.6,[.42,0]],[9.5,[-.12,0]]]}),
  zsakall:allo(10,{s:4,p:.06,b:[[0,[.09,0,-.06]]],L:()=>ZS,nez:[[0,[0,-.05]],[3,[.45,0]],[6,[-.35,-.02]]]}),
  // gyerek: hintázik, a földet rugdossa, felnéz, lóbálja a karját
  gyall:allo(10,{s:5,fw:.075,ki:.10,suly:[[0,-1],[2.4,1],[5.6,-1],[8,.6]],nez:[[0,[.3,.12]],[1.8,[-.5,.05]],[3.6,[-.1,-.45]],[5.8,[.7,.10]],[7.6,[.1,.22]]],R:[[0,JL],[2.6,[.55,.2,.7,.5,.2,.1]],[3.3,[-.35,.15,.25,.1,.2,0]],[4.0,[.45,.2,.6,.5,.2,.1]],[4.8,JL],[7.4,[.1,.5,1.75,1.0,.2,0]],[8.8,JL]],L:[[0,BL],[2.6,[-.35,.15,.25,.1,.2,0]],[3.3,[.5,.2,.6,.5,.2,.1]],[4.0,[-.3,.15,.25,.1,.2,0]],[4.8,BL]],m(t,p){const k=sm(5.9,6.2,t)*(1-sm(7.0,7.4,t)),s=sin((t-5.9)*TAU/.55);p.F[1].p[2]+=.10*k*s;p.F[1].p[1]+=.03*k*abs(s);p.F[1].a=.35*k*max(0,-s)}}),
  // őr: egyenesen áll, a lándzsa talpa a földön
  or:allo(16,{s:6,fw:.105,k:.6,suly:[[0,-.45],[8.5,.45]],nez:[[0,[0,.02]],[3.2,[.75,.02]],[6.4,[.72,.0]],[8.2,[-.05,.02]],[11.0,[-.78,.02]],[13.6,[-.70,0]]],dn:.7,T:rud([-.335,0,.145],.02,.02),R:()=>fogR(rud([-.335,0,.145],.02,.02),1.20),L:()=>({f:[-.04,.19,.40,.15,0,0]}),B:M=>M[ARM+5]}),
  // botra támaszkodó: két keze a bot végén, súlya váltakozik
  botall:allo(16,{s:7,p:.05,b:[[0,[.13,.02,0]],[7,[.17,-.06,.02]],[12,[.12,.04,-.01]]],db:1.4,T:u(t=>BOT(t)),R:t=>grip(BOT(t),[0,1.30,0],[0,1,0],{e:[-.85,-.5,-.1]}),L:t=>({p:at(BOT(t),[.005,1.385,.0]),d:[-.75,-.25,.45],n:[-.1,-1,-.1],e:[.85,-.5,-.1],g:.018}),nez:[[0,[.35,-.05]],[3.6,[-.2,-.02]],[6.8,[-.75,0]],[10.4,[.05,-.08]],[13.0,[.7,0]]],dn:.6}),
  // csípőre tett kéz
  csipo:allo(12,{s:8,suly:[[0,.9],[6.5,-.9]],R:()=>CSI,L:()=>tukor(CSI),nez:[[0,[.1,0]],[3.0,[-.45,.03]],[5.8,[.25,-.08]],[8.8,[.6,.02]]]})
});
const BOT=t=>rud([-.10+.012*sin(TAU*t/16),0,.40],-.055,.045);
// beszélgetés: az idő első felében ő beszél és mutat, a másodikban hallgat és bólogat. Társa ugyanez, fél körrel eltolva
const bol=(t,L)=>L.reduce((s,a)=>s+(t>a&&t<a+.9?sin((t-a)/.9*TAU*1.5)*(1-(t-a)/.9):0),0);
const NYIT=[.42,.16,1.28,.12,-.95,-.05],VAG=[.62,.12,1.10,.20,-.1,0],FELK=[.50,.18,1.62,.18,-.25,0];
Object.assign(CLIPS,{
  beszel:allo(12,{s:9,fps:20,suly:[[0,-.8],[5.6,.9],[9.4,-.2]],nez:[[0,[0,0]],[2.6,[.40,.02]],[3.5,[0,0]],[6.0,[-.03,0]],[8.8,[-.32,-.10]],[9.8,[0,0]]],R:[[0,NYIT,.4],[.75,FELK,.28],[1.15,VAG,.22],[1.65,FELK,.28],[2.05,VAG,.22],[2.9,[.95,.35,.75,.0,.2,0],.5],[3.7,NYIT,.45],[4.9,VAG,.3],[5.7,JL,.6],[9.2,[.10,.12,.60,.5,.4,.1],.8]],L:[[0,BL,.5],[2.9,[.30,.20,1.05,.10,-.7,0],.5],[4.9,[.38,.22,1.22,.05,-.9,0],.35],[5.8,BL,.6]],m(t,p){p.look[1]+=.55*bol(t,[.7,1.7,4.7])*.5-.65*max(0,bol(t,[6.6,8.0,10.6]));p.bend[0]+=.05*sm(4.4,4.8,t)*(1-sm(5.4,5.9,t))}}),
  beszeln:allo(12,{s:10,fps:20,o:{fem:1},fw:.072,ki:.14,suly:[[0,.8],[6.2,-.8]],nez:[[0,[0,0]],[2.4,[-.35,.02]],[3.2,[0,0]],[7.6,[.35,-.05]],[8.6,[0,0]]],R:(()=>{const k=tart(12,[[0,1,.78],[5.95,0,.82]],.7),f=tart(12,[[0,NYIT],[.8,FELK],[1.3,NYIT],[2.4,[.9,.3,.95,0,-.3,0]],[3.3,FELK],[3.8,NYIT],[4.6,FELK],[5.3,NYIT]],.3);return t=>{const w=k(t);return w<=0?HAS:w>=1?{f:f(t)}:kozt({f:f(t)},HAS,1-w)}})(),L:()=>HASB,m(t,p){p.look[1]+=.3*bol(t,[.5,3.2])-.6*max(0,bol(t,[6.4,7.2,10.2]));p.bend[2]+=.05*sm(6.2,6.8,t)*(1-sm(10.6,11.2,t))}}),
  // mutat valamit a távolban, közben magyaráz
  mutatas:allo(11,{s:11,suly:[[0,.8],[6,-.7]],nez:[[0,[.35,.0]],[3.4,[-.55,0]],[4.8,[.32,0]],[8.2,[-.45,-.03]]],R:[[0,[1.42,.10,.12,-.25,.45,0],.6],[1.2,[1.36,.22,.16,-.25,.45,0],.5],[2.2,[1.42,.05,.12,-.25,.45,0],.6],[3.5,NYIT,.6],[4.8,[1.44,.02,.10,-.28,.45,0],.6],[6.4,[1.36,.24,.12,-.2,.45,0],.8],[7.6,JL,.7]],L:[[0,BL],[3.5,[.30,.20,1.05,.10,-.7,0]],[4.8,BL]],b:[[0,[.02,.10,0]],[3.5,[0,-.1,0]],[4.8,[.03,.10,0]],[7.6,[0,0,0]]]})
});
// lovon ülve, a ló áll
CLIPS.nyereg=allo(14,{s:12,k:.8,suly:[[0,0],[7,.05]],R:()=>SZAR(0,0)[0],L:()=>SZAR(0,0)[1],b:[[0,[.07,0,0]],[6,[.11,.03,0]]],m(t,p){p.F=0;p.hip=[.006*sin(t*TAU/7),0,0];p.pel=[-.03,0,0]}});
// --- tárgyak a saját helyükön
const S2=(S,pts,r,n,col,m,o)=>S.tube(pts,r,n,col,m,o);
const RUD=(S,h,r,col='#6f5233')=>S2(S,[[0,0,0],[0,.02,0],[0,h*.5,0],[0,h,0]],[[r*.7,r*.7],[r,r],[r*.96,r*.96],[r*.86,r*.86]],7,col,WOOD);
Object.assign(TOOLS,{
  landzsa(S){S.part=21;RUD(S,2.05,.0135);S2(S,[[0,2.02,0],[0,2.10,0],[0,2.32,0]],[[.012,.012],[.03,.008],[.001,.001]],8,'#9aa0a4',MET)},
  bot(S,o){S.part=21;if(o.crook){RUD(S,1.50,.0135,'#6d4c2e');const p=[[0,1.48,0]];for(let i=0;i<=12;i++){const a=i/12*4.4;p.push([0,1.60+sin(a)*.06*(1-i*.02),.062-cos(a)*.062*(1-i*.03)])}S2(S,p,p.map((_,i)=>[.0125-i*.0004,.0125-i*.0004]),7,'#6d4c2e',WOOD)}else RUD(S,1.46,.0135,'#6d4c2e')},
  szigony(S){S.part=21;RUD(S,2.75,.0165);S2(S,[[-.09,2.72,0],[.09,2.72,0]],[[.014,.014],[.014,.014]],7,'#7d8387',MET);for(const q of[-.085,0,.085]){S2(S,[[q,2.72,0],[q,2.94,0],[q,3.02,0]],[[.009,.009],[.008,.008],[.001,.001]],6,'#8f959a',MET);S2(S,[[q,2.97,0],[q+.022,2.90,0]],[[.004,.006],[.001,.002]],5,'#8f959a',MET)}},
  kosar(S,o){S.part=23;S.patch((u,v)=>{const a=u*TAU,r=mix(.13,.19,v)*(v>.9?1.06:1);return[cos(a)*r*1.15,mix(.90,1.08,v),.30+sin(a)*r]},S.hi?22:12,5,(u,v)=>['#a07e4c',WOOD,.8+.3*abs(sin(u*60+v*8))],WOOD,{wrap:true});S.patch((u,v)=>{const a=-u*TAU;return[cos(a)*.19*v*1.1,1.05+.03*(1-v)*(1+sin(a*5)),.30+sin(a)*.17*v]},S.hi?20:10,3,o.load||'#c8a866',CLO,{wrap:true})},
  // vállra fektetett, félig telt zsák: két vége lecsüng
  zsak(S,o){S.part=25;S2(S,[[.205,1.372,.378],[.205,1.390,.360],[.205,1.440,.285],[.205,1.513,.14],[.207,1.548,-.02],[.210,1.538,-.18],[.213,1.488,-.31],[.216,1.428,-.395],[.217,1.395,-.435],[.218,1.362,-.475],[.218,1.350,-.488],[.218,1.352,-.480]],[[.100,.010],[.116,.052],[.118,.106],[.114,.130],[.115,.135],[.123,.140],[.121,.128],[.085,.088],[.028,.027],[.056,.046],[.048,.040],[.010,.008]],16,(a,v)=>[o.load||'#bfab84',CLO,(.90+.10*sin(a*4+v*13))*(1-.25*sm(.05,0,abs(v-.735)))],CLO,{ref:[0,1,0],sub:3,fold:(a,v)=>.03*sin(a*4+v*13)+.02*sin(a*7-v*9)+.13*sin(a*8)*sm(.52,.72,v)})},
  // a bal kézben tartott pajzs
  pajzs(S,o){S.part=24;const hi=S.hi;S.patch((u,v)=>{const a=mix(-1.1,1.1,u),y=mix(1.32,.38,v);return[.26+cos(a)*.10,y,.12+sin(a)*.36]},hi?[0,.045,.05,.2,.35,.448,.452,.548,.552,.65,.8,.95,.955,1]:[0,.045,.05,.3,.448,.452,.548,.552,.7,.95,.955,1],hi?[0,.035,.04,.25,.458,.462,.538,.542,.75,.96,.965,1]:[0,.035,.04,.458,.462,.538,.542,.96,.965,1],(u,v)=>{const e=u<.048||u>.952||v<.038||v>.962;return e?['#c4a350',MET]:(abs(u-.5)<.05||abs(v-.5)<.04)?['#d9bd6a',CLO]:[o.shield,CLO]},CLO);S.ball([.375,.85,.12],[.05,.07,.07],'#b9b2a0',MET,10)}
});
