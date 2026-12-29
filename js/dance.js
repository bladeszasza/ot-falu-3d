// Tánc, zene, mulatság: csárdást járó pár, körtánc, ijedt futkosás, hegedűs, bőgős, taps.
// A talpak a táncos útjából számolódnak: amíg a láb a földön van, ugyanott marad, bármerre fordul közben a test.
// A táncok rendje leírásból való, a lépések részletei a mi rekonstrukciónk (docs/kutatas.md, „Mozdulatok”).
import {CLIPS,TOOLS,track,clamp,mix,sm,add,sub,mul,dot,cross,norm,lerp,turnV,at,mm,rot,face,grip,WOOD,MET,CLO,PEL,CH,HE} from './work.js';
import {tart,el,allo,jaras,JL,BL} from './moves.js';
const {sin,cos,abs,max,min,PI,pow,atan2}=Math,TAU=2*PI,Y1=[0,1,0],hely=(p,R=rot(0))=>[R[0],R[1],R[2],p],wr=a=>atan2(sin(a),cos(a));
const vissza=(M,p)=>{const q=sub(p,M[3]);return[dot(q,M[0]),dot(q,M[1]),dot(q,M[2])]},ir=M=>atan2(M[2][0],M[2][2]);
// root(t): a test helye és iránya, C: érintések [leér, felemelkedik, x, z, fordulás] T szerint ismétlődve, nom: a talp helye a testhez képest [x, z, kifelé fordulás]
export const talpak=(T,root,C,nom,{li=.07,sar=.55}={})=>{const er=(i,k)=>{const[a,b,x=0,z=0,y=0]=C[i],M=root((a+b)/2+k*T);return{a:a+k*T,b:b+k*T,p:at(M,[nom[0]+x,0,nom[1]+z]),y:ir(M)+(nom[2]||0)+y}};
  return t=>{let e=null,u=null;for(let k=-1;k<=1;k++)for(let i=0;i<C.length;i++){const h=er(i,k);if(h.a<=t&&(!e||h.a>e.a))e=h;if(h.a>t&&(!u||h.a<u.a))u=h}
    const M=root(t);let p=e.p,y=e.y,l=0,a;if(t<=e.b)a=sar*pow(clamp(1-(e.b-t)/(.38*(e.b-e.a))),1.7);else{const q=(t-e.b)/(u.a-e.b),s=sm(0,1,q);p=lerp(e.p,u.p,s);y=e.y+wr(u.y-e.y)*s;l=li*sin(PI*q);a=sar*(1-sm(0,.75,q))}
    const r=vissza(M,p);return{p:[r[0],l,r[2]],y:wr(y-ir(M)),a}}};
// lépések ütemre: mikor emelkedik fel a láb -> mettől meddig van a földön. N ütem egy kör, b egy ütem hossza
const utem=(N,b,L,fel=.12,le=.46)=>L.map((l,i)=>[(l+le)*b,((L[i+1]??L[0]+N)-fel)*b]);
// egyenletes út lágy indulással és megállással
const ut=(q,r=.15)=>{q=clamp(q);return q<r?q*q/(2*r*(1-r)):q>1-r?1-(1-q)*(1-q)/(2*r*(1-r)):(q-r/2)/(1-r)};
// --- csárdás: kétlépés jobbra és vissza (8 ütem), aztán páros forgás, két teljes kör (12 ütem). A két alak ugyanarra a helyre kerül, a pár közepére
export const UT=.32;const CS=20*UT,D0=.30,KN=.95;
const par=t=>{const b=((t/UT)%20+20)%20,x=-.38*(b<4?ut(b/3.5,.3):1-ut((b-4)/3.5,.3)),q=-4*PI*ut((b-8)/12,.12);return hely([x,0,0],rot(0,q))};
const FA=[0,2,5,7,8,10,12,14,16,18],FB=[1,3,4,6,9,11,13,15,17,19];
// s: 1 férfi, -1 nő; k: az alak mérete a párjához képest, ennyivel osztva jönnek ki a közös kézhelyek
const paros=(s,k,sd,o)=>({T:CS,fps:25,o,f(){const Q=t=>{const P=par(t);return[P[0],P[1],P[2],mul(P[3],1/k)]},rt=t=>mm(Q(t),s>0?hely([0,0,-D0/k]):hely([0,0,D0/k],rot(0,PI))),J=talpak(CS,rt,utem(20,UT,s>0?FA:FB),[-.082,0,-.14]),L=talpak(CS,rt,utem(20,UT,s>0?FB:FA),[.082,0,.14]),n=el(CS,sd);
  const kz=s>0?[[-1,[-.168,1.20,.225],[.12,.12,.98],[.98,.02,-.12]],[1,[.168,1.20,.225],[-.12,.12,.98],[-.98,.02,-.12]]]:[[-1,[.155,1.432,-.235],[-.10,.10,-.98],[.05,-1,-.10]],[1,[-.155,1.432,-.235],[.10,.10,-.98],[-.05,-1,-.10]]];
  return t=>{const b=t/UT,q=Q(t),f=sm(8,9.5,b)*(1-sm(18.5,20,b)),r=cos(TAU*b),l=s*sin(PI*min(b,8)/4)*(1-f);
    return{root:rt(t),hip:[.012*n(t),-.036-.016*r,-.01-.01*f],pel:[-.02-.03*f,.05*sin(PI*b)*(1-f),-.035*l],bend:[.02-.035*f,-.04*sin(PI*b),-.05*l+.02*n(t)],look:at(q,[.03*n(t),s>0?1.50:1.60,s*D0]),F:[J(t),L(t)],H:kz.map(([i,p,d,w])=>({p:at(q,mul(p,1/k)),d:turnV(q,d),n:turnV(q,w),e:[i*.85,-.50,-.1],g:.014})),cape:[.04,0,0]}}}});
// --- körtánc: kézfogással, a kör közepe felé fordulva, lépve halad balra. R: a kör sugara az alak méretével osztva, n: hányan vannak
export const korlep=(R,n,L,sd,nez)=>({T:1,fps:32,L,g:1,o:{fem:1},f(){const rt=u=>{const a=u*L/R;return hely([R*sin(a),0,R-R*cos(a)],rot(0,-a))},J=talpak(1,rt,[[.5,1.10]],[-.030,.135,.42],{li:.05}),B=talpak(1,rt,[[0,.60]],[.100,-.030,.48],{li:.05}),h=R*sin(PI/n),hx=h*cos(PI/n),hz=h*sin(PI/n);
  return u=>{const c=cos(2*TAU*(u-.04)),s=sin(TAU*u);return{hip:[.018*s+.02,-.026-.014*c,.01],pel:[.02,.30+.05*cos(TAU*u),-.03*s],bend:[.015,-.24-.04*cos(TAU*u),.02*s],look:nez,F:[J(u),B(u)],H:[{p:[-hx,.985,hz],d:[-.50,-.80,.30],n:[.10,.25,-.96],e:[-.65,-.55,-.4],g:.010},{p:[hx,.985,hz],d:[.50,-.80,.30],n:[-.10,.25,.96],e:[.65,-.55,-.4],g:.010}]}}}});
// a pünkösdi kör: tíz leány, 1,66 m sugarú kör, az alakok mérete .98
export const KOR={n:10,R:1.66,s:.98,L:.84};CLIPS.korl=korlep(KOR.R/KOR.s,KOR.n,KOR.L,87,[.5,1.42,2.2]);CLIPS.korj=korlep(KOR.R/KOR.s,KOR.n,KOR.L,88,[-.9,1.45,2.0]);
const fut=(o,h)=>jaras({du:.44,z0:.26,aT:1.0,li:.14,hs:.13,y:-.050,bob:.026,fel:1,dol:.14,sz:.040,nd:7,nez:1.7,...o,H:v=>h(cos(TAU*(v-.02)),sin(TAU*(v-.02)))});
// arcához kapott kéz
const ARC=s=>({c:HE,p:[s*.062,1.565,.098],d:[-s*.10,.95,-.12],n:[-s*.62,.05,-.78],e:[s*.62,-.80,.25],g:.016});
// hegedű: a bal vállon, a mellkassal együtt mozog. HV a tengelye, HP a húr és a vonó találkozása, VO a vonó iránya a kápa felé
const HV=norm([.33,-.03,.94]),HO=[.078,1.462,.078],HP=add(add(HO,HV,.215),[-.006,.046,.002]),VO=norm([-.93,.02,.36]);
// bőgő: a zenész előtt áll, a húrok a túlsó oldalán
const BX=.17,BZ=.30,BP=[BX-.01,1.00,BZ+.135],BO=norm([-1,-.05,.06]);
// ütemre járó vonó: hosszú és rövid húzások
const vono=(T,a,b)=>track(T,[[0,a],[.60,b],[1.24,mix(a,b,.15)],[1.56,mix(a,b,.70)],[1.88,mix(a,b,.20)],[2.52,b],[3.16,a],[3.48,mix(a,b,.60)],[3.80,mix(a,b,.10)],[4.44,b]]);
Object.assign(CLIPS,{
  csf:paros(1,1,81,{}),csn:paros(-1,KN,82,{fem:1}),
  // jajgatva futkosók: karjuk az égnek, illetve kezük az arcukon
  futk:fut({L:1.58},(c,s)=>[{f:[2.38+.20*c,.34,.62+.16*s,.10,-.7,0]},{f:[2.30-.20*c,.36,.66-.16*s,.10,-.7,0]}]),
  futkn:fut({L:1.22,du:.50,li:.10,sz:.036,o:{fem:1},hs:.18},()=>[ARC(-1),ARC(1)]),
  hegedul:{T:5.12,fps:25,f(){const T=5.12,b=vono(T,.10,.52),r=track(T,[[0,.10],[1.2,-.12],[2.5,.06],[3.7,-.14]]),u=track(T,[[0,0],[1.28,.05],[1.6,.05],[2.56,0],[3.2,-.035],[4.4,.02]]),n=el(T,83);return t=>{const s=b(t),w=norm(add(VO,[0,1,0],r(t))),K=add(HP,w,s),V=M=>mm(M[CH],face(mul(w,-1),Y1,K)),h=add(add(HO,HV,.455+u(t)),[.012,-.012,0]),k=abs(sin(PI*t/.64));
    return{hip:[.030*sin(TAU*t/T),-.022-.012*k,0],pel:[.02,-.10+.06*sin(TAU*t/T),.02*sin(TAU*t/T)],bend:[.05+.03*k,.06+.10*sin(TAU*t/T+.6),.05*n(t)],hd:[.20+.05*n(t),.42,.20],F:[{p:[-.105,0,-.03],y:-.32},{p:[.115,.030*k*(k>.3?1:0),.09],y:.22}],T:V,A:M=>M[CH],
      H:[{c:CH,p:add(K,[.004,.018,-.004]),d:norm([.62,-.62,-.18]),n:norm([-.28,-.74,.20]),e:[-.95,-.25,-.10],g:.016},{c:CH,p:h,d:norm([-.40,.86,.22]),n:norm([-.86,-.36,-.10]),e:[.35,-1,.25],g:.014}]}}}},
  bogoz:{T:5.12,fps:25,f(){const T=5.12,b=vono(T,.12,.46),u=track(T,[[0,1.44],[1.1,1.44],[1.4,1.36],[2.5,1.36],[2.8,1.50],[3.7,1.50],[4.0,1.40],[4.9,1.40]]),n=el(T,84),I=hely([0,0,0]);return t=>{const s=b(t),K=add(BP,BO,s),k=abs(sin(PI*t/.64)),N=hely([BX,0,BZ-.01]);
    return{hip:[-.03+.015*sin(TAU*t/T),-.030-.010*k,.01],pel:[.05,.10,0],bend:[.13+.02*k,.20+.05*sin(TAU*t/T),-.02],look:[.35+.3*n(t),1.05,1.2],F:[{p:[-.13,0,-.02],y:-.30},{p:[.09,0,-.06],y:.35}],B:I,T:hely(K,face(mul(BO,-1),Y1,[0,0,0])),H:[{p:add(K,[.02,.020,-.010]),d:norm([.80,-.45,.30]),n:norm([-.30,-.85,-.25]),e:[-.75,-.55,-.1],g:.016},grip(N,[0,u(t),0],[0,1,0],{e:[.85,-.45,-.1],k:.2})]}}}},
  // néző: minden második ütemre tapsol, ringatózik
  tapsol:{T:5.12,fps:25,f(){const n=el(5.12,85),g=tart(5.12,[[0,[0,1.5]],[1.8,[.9,1.45]],[3.2,[-.7,1.5]]],.5);return t=>{const q=abs(sin(PI*t/.64)),x=.016+.115*pow(q,.8),[a,h]=g(t),s=sin(TAU*t/2.56),K=i=>({c:CH,p:[i*x,1.190+.02*q,.320-.02*q],d:[-i*(.12-.10*q),.62,.76],n:[-i,.10*q,.06],e:[i*.85,-.62,-.05],g:.012});return{hip:[.030*s,-.020-.008*(1-q),0],pel:[.01,.05*s,.028*s],bend:[.03,.06*s,-.03*s],look:[a,h,3],F:[{p:[-.090,0,.0],y:-.22,a:.18*max(0,s)},{p:[.090,0,.02],y:.22,a:.18*max(0,-s)}],H:[K(-1),K(1)],cape:[.03,0,.02*s]}}}},
  // gyerek: egyik lábáról a másikra ugrál, közben tapsol
  ugral:{T:2.56,fps:25,f(){return t=>{const b=t/.64,i=Math.floor(b)%2,q=b-Math.floor(b),f=sin(PI*clamp((q-.12)/.62)),h=.085*max(0,f),s=i?1:-1,v=x=>max(0,sin(PI*clamp((x-.05)/.9))),w=abs(sin(PI*b)),K=j=>({c:CH,p:[j*(.018+.12*pow(w,.8)),1.20,.31],d:[-j*.08,.66,.74],n:[-j,.05,.05],e:[j*.85,-.6,-.05],g:.012});return{hip:[s*.030*(1-2*sm(.3,.7,q)),-.045+h+.03*sm(.0,.2,q)*(1-sm(.75,1,q)),0],pel:[.03,.10*s*cos(PI*q),0],bend:[.05,0,0],look:[.4*sin(TAU*t/2.56),1.5,3],F:[-1,1].map(j=>({p:[j*.075,(j===s?.16:.05)*v(q),(j===s?-.10:.02)*v(q)],y:j*.15,a:(j===s?.75:.25)*v(q)})),H:[K(-1),K(1)]}}}},
  // céhmester az asztalon: elkiáltja magát, karját lengeti, aztán nevetve nézi a futkosókat
  kialt:allo(10.24,{s:86,fps:25,p:-.03,fw:.12,k:1.2,suly:[[0,-.6],[4.2,.7],[7.4,-.5]],b:[[0,[-.08,.05,0]],[3.6,[-.05,-.15,0]],[5.6,[.10,.20,.02]],[7.6,[.08,-.20,-.02]]],nez:[[0,[.10,.10]],[2.0,[-.55,.05]],[3.6,[.45,.05]],[5.4,[.70,-.22]],[7.6,[-.65,-.22]]],
    R:t=>{const x=sm(.06,.91,t)*(1-sm(3.9,4.8,t)),y=sm(4.9,5.5,t)*(1-sm(9.2,9.9,t)),s=sin(TAU*t*1.17);return{f:[mix(mix(JL[0],2.72,x),.95,y),mix(mix(JL[1],.24+.20*s,x),.62+.10*s,y),mix(mix(JL[2],.38+.22*sin(TAU*t*1.17+.8),x),.75+.12*s,y),mix(JL[3],.05,max(x,y)),mix(JL[4],-.9,max(x,y)),0]}},
    L:t=>{const x=sm(.2,.8,t)*(1-sm(3.6,4.2,t)),y=sm(5.0,5.7,t)*(1-sm(9.0,9.7,t)),s=sin(TAU*t*1.17+1.4);return x>.02?{c:HE,p:[.052,1.548,.122],d:[.10,.90,.35],n:[-.75,-.05,.62],e:[.80,-.70,.1],g:.012,_f:BL,_x:x}:{f:[mix(BL[0],.90,y),mix(BL[1],.66+.10*s,y),mix(BL[2],.70+.12*s,y),mix(BL[3],.05,y),mix(BL[4],-.9,y),0]}}})
});
// hangszerek
const VON=(S,L)=>{S.part=21;S.tube([[0,0,-.03],[0,.004,.06],[0,.016,L*.5],[0,.006,L-.02],[0,-.006,L]],[[.0045,.0045],[.0045,.0045],[.004,.004],[.0035,.0035],[.003,.003]],6,'#5a3220',WOOD,{ref:Y1,sub:2});S.tube([[0,-.016,.012],[0,-.012,L*.5],[0,-.010,L-.012]],[[.005,.0012],[.005,.0012],[.004,.0012]],5,'#e6dcc2',CLO,{ref:Y1});S.tube([[0,-.010,-.012],[0,-.010,.030]],[[.006,.010],[.006,.009]],6,'#241a14',WOOD,{ref:Y1})};
Object.assign(TOOLS,{
  hegedul(S){VON(S,.68);S.part=23;const P=(a,h=0)=>add(add(HO,HV,a),[0,h,0]),F='#8a4522',R=[[0,.030],[.02,.075],[.07,.098],[.12,.092],[.165,.062],[.205,.058],[.245,.078],[.295,.084],[.335,.066],[.352,.020]];S.tube(R.map(([a])=>P(a)),R.map(([,r],i)=>[r,i===0||i===R.length-1?.012:.020]),18,(a,v)=>[F,WOOD,.85+.2*abs(sin(a))],WOOD,{ref:Y1,sub:S.hi?3:1});S.tube([P(.32,.010),P(.42,.008),P(.55,.004)],[[.014,.012],[.012,.011],[.010,.010]],8,F,WOOD,{ref:Y1});S.tube([P(.55,.004),P(.60,-.004),P(.635,-.020),P(.640,-.035)],[[.010,.010],[.013,.014],[.012,.014],[.004,.006]],8,F,WOOD,{ref:Y1});S.tube([P(.19,.028),P(.36,.026),P(.55,.014)],[[.016,.003],[.013,.003],[.010,.003]],6,'#1c1613',WOOD,{ref:Y1});S.tube([P(.055,.024),P(.150,.044)],[[.013,.004],[.017,.003]],6,'#1c1613',WOOD,{ref:Y1});for(const x of[-1,1])S.tube([add(P(.150,.046),[x*.010,0,0]),add(P(.55,.018),[x*.005,0,0])],[[.0011,.0011],[.0011,.0011]],4,'#d8d0bc',MET)},
  bogoz(S){VON(S,.62);S.part=24;const F='#7a3d20',R=[[.09,.10],[.12,.24],[.24,.318],[.38,.318],[.52,.245],[.62,.212],[.72,.222],[.84,.246],[.96,.216],[1.06,.10],[1.09,.045]];S.tube(R.map(([y])=>[BX,y,BZ]),R.map(([,r],i)=>[r,i===0||i===R.length-1?.05:.098]),26,(a,v)=>[F,WOOD,.82+.22*abs(sin(a))],WOOD,{ref:[0,0,1],sub:S.hi?3:1});S.tube([[BX,0,BZ],[BX,.10,BZ]],[[.008,.008],[.012,.012]],6,'#3a2a20',MET);S.tube([[BX,1.05,BZ+.02],[BX,1.40,BZ],[BX,1.72,BZ-.03]],[[.034,.030],[.026,.024],[.022,.022]],10,F,WOOD,{ref:[0,0,1]});S.tube([[BX,1.70,BZ-.03],[BX,1.80,BZ-.05],[BX,1.86,BZ-.10],[BX,1.84,BZ-.14]],[[.024,.024],[.032,.034],[.030,.032],[.010,.012]],10,F,WOOD,{ref:[0,0,1]});S.tube([[BX,.86,BZ+.128],[BX,1.30,BZ+.058],[BX,1.70,BZ-.004]],[[.030,.006],[.024,.006],[.018,.006]],8,'#1c1613',WOOD,{ref:[0,0,1]});S.tube([[BX,.60,BZ+.10],[BX,.61,BZ+.150]],[[.055,.010],[.040,.006]],8,'#c9a878',WOOD,{ref:Y1});for(const x of[-.018,-.006,.006,.018])S.tube([[BX+x,.36,BZ+.105],[BX+x,.61,BZ+.152],[BX+x*.8,1.70,BZ+.004]],[[.0016,.0016],[.0016,.0016],[.0016,.0016]],4,'#cfc4a8',MET)}
});
