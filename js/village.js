// Falusi munkák a 18–20. századból és a mai napokból: kútmerítés, vödörlánc, baromfietetés, dohányfűzés, talicskázás, festés, padon ülés, kerékpár.
// Tengelyek, csontok, segédek: js/work.js, js/moves.js, js/crafts.js. Források és bizonyosság: docs/kutatas.md, „Mozdulatok”.
import {CLIPS,TOOLS,G,track,clamp,mix,sm,add,sub,mul,cross,len,norm,lerp,at,rot,scaled,face,feet,grip,HID,box,lumps,WOOD,MET,CLO,PEL,ARM,NC} from './work.js';
import {tart,el,allo,seta,JL,BL} from './moves.js';
import {hely,at2,rogok,rudz,ulo} from './crafts.js';
const {sin,cos,abs,max,min,PI,floor,pow}=Math,TAU=2*PI,X1=[1,0,0],Y1=[0,1,0],Z1=[0,0,1];
// amikor nincs mit mutatni, mind a hét darab rejtve van (az utolsó különben a köpeny csontjával mozogna)
const REJT=Array(NC).fill(HID);
// egy kéz fogásai: [mettől, meddig, t -> kézhely]; közben átnyúl a következőre, egy kis ívvel (iv)
const fogo=(T,L,iv=[0,0,-.05])=>t=>{let p=0,q=0,tp=-1e9,tq=1e9;for(const g of L)for(const k of[-T,0,T]){const s=g[0]+k,e=g[1]+k;if(t>=s&&t<=e)return g[2](t-k);if(e<t&&e>tp){tp=e;p=g}if(s>t&&s<tq){tq=s;q=g}}
  const x=sm(tp,tq,t),o=at2(p[2](p[1]),q[2](q[0]),x);o.p=add(o.p,iv,sin(PI*x));return o};
// --- gémeskút. A kút közepe az alakhoz képest KP, a gém forgáspontja és hossza a js/props.js kútja szerint; az ostor a gém végén lóg, alján a vödör
export const KUT_T=12.4,KP=[-.50,0,.80];
const GEM=[KP[0]-3.4,4.136,KP[2]],GL=3.875,OST=4.85,kutJ=track(KUT_T,[[0,[-.42,1.12,.72]],[.9,[-.22,1.12,.62]],[3.9,[-.20,-1.25,.62]],[4.4,[-.20,-1.40,.62]],[4.9,[-.20,-1.30,.62]],[8.4,[-.18,1.40,.62]],[9.3,[.56,1.36,.70]],[10.9,[.58,1.33,.70]],[11.8,[-.36,1.32,.70]]]);
// a gém dőlése, hogy az ostor alja a vödörnél legyen
const dol=J=>{let a=-.8,b=.8;for(let i=0;i<26;i++){const m=(a+b)/2;len(sub([GEM[0]+GL*cos(m),GEM[1]+GL*sin(m),GEM[2]],J))<OST?a=m:b=m}return(a+b)/2};
export const KUT=t=>dol(kutJ(t));
const ostor=t=>{const J=kutJ(t),a=dol(J),y=norm(sub([GEM[0]+GL*cos(a),GEM[1]+GL*sin(a),GEM[2]],J)),x=norm(cross(y,Z1));return[x,y,cross(x,y),J]};
const kutF=(()=>{const L=[[],[]],y=t=>kutJ(t)[1],be=(i,a,b,h)=>L[i].push([a,b,t=>grip(ostor(t),[0,h-y(a),0],Y1,{e:[i?.85:-.85,-.50,-.15],k:.3})]),sor=(t0,t1,h,i)=>{let a=t0,y0=y(t0);for(let t=t0;t<=t1+.001;t+=.02)if(abs(y(t)-y0)>=.60||t>t1-.015){be(i,a-.08,t,h);a=t;y0=y(t);i=1-i}return i};let i=sor(.9,4.35,1.62,1);i=sor(4.9,8.3,1.06,i);return L})();
kutF[0]=kutF[0].filter(g=>g[1]<8.1);kutF[1]=kutF[1].filter(g=>g[1]<8.4);
const KT=track(KUT_T,[[0,0],[3.95,0],[4.3,.7],[4.8,0],[9.35,0],[9.9,1.05],[10.45,1.95],[10.8,1.85],[11.3,0]]),vod=t=>{const J=kutJ(t);return hely(add(J,[0,-.15,0]),rot(0,0,-KT(t)))};
kutF[0].push([8.35,12.1,t=>grip(ostor(t),[0,.26,0],Y1,{e:[-.85,-.5,-.15],k:.3})]);kutF[1].push([9.0,11.2,t=>grip(vod(t),[-.165,-.24,-.03],Z1,{e:[.60,-.75,-.25],k:.3})]);
// --- vödörlánc: jobbról kapja, balra adja, 1,2 méterre állnak egymástól
export const VOD_T=2.4,VOD_D=1.2;
const vp=track(VOD_T,[[0,[-.60,.99,.17]],[.26,[-.44,.94,.29]],[.60,[0,.91,.37]],[.94,[.44,.94,.29]],[1.2,[.60,.99,.17]],[1.8,[0,1.02,.3]]]),vM=t=>hely(vp(t),rot(0,0,.10*sin(TAU*t/1.2)));
const vedF=(s,M,z)=>t=>grip(M(t),[0,0,z],Z1,{e:[s*.85,-.45,-.25],k:.35});
const all0=(s,p)=>()=>({p,ax:[0,.15,1],e:[s*.85,-.45,-.25],k:.35});
// loccsantás: átveszi a vödröt, alányúl, hátralendíti, a vizet a tűzre önti
const lp=track(VOD_T,[[0,[-.60,.99,.17]],[.40,[-.20,.93,.34]],[.72,[-.20,.90,.24]],[.88,[-.12,1.02,.38]],[1.02,[.02,1.22,.62],1],[1.22,[.05,1.30,.68]],[1.62,[.26,.92,.34]],[1.95,[.42,.49,.06]],[2.2,[-.2,.9,.2]]]),lt=track(VOD_T,[[0,0],[.45,.05],[.72,-.25],[1.02,1.15],[1.22,1.50],[1.60,.3],[1.95,0]]),lM=t=>hely(lp(t),rot(lt(t),PI/2*(1-sm(.1,.5,t)),0));
const viz=(t0,FL,v0,sz)=>t=>{const q=t-t0;return q>0&&q<FL?Array.from({length:NC},(_,j)=>{const h=k=>{const x=sin(j*12.9+k*78.2)*4375.5;return x-floor(x)-.5},v=add(v0,[1.3*h(1),1.2*h(2),1.8*h(3)]),p=add(add(at(lM(t0),[0,-.18,.05]),v,q),[0,-G/2*q*q,0]);return scaled([X1,norm([0,v[1]-G*q,v[2]]),norm(cross(X1,norm([0,v[1]-G*q,v[2]]))),p],sz*sm(0,.10,q))}):REJT};
const locs=viz(1.03,.86,[0,2.9,6.0],1);
// --- baromfietetés: bal karján lapos kosár, jobbjával marokszámra szórja a szemet
const ETK=[.235,1.055,.175],etS=track(6.2,[[0,[.10,1.13,.23]],[.55,[.10,1.09,.25]],[1.0,[-.10,1.20,.42]],[1.35,[-.52,1.06,.44]],[1.7,[-.60,1.0,.30]],[2.6,[.08,1.16,.24]],[3.15,[.10,1.09,.25]],[3.6,[.02,1.25,.42]],[3.95,[-.12,1.10,.66]],[4.3,[-.30,1.02,.60]],[5.2,[.06,1.17,.26]]]);
const szem=t=>{for(const[t0,v0]of[[1.20,[-1.9,1.0,.9]],[3.80,[-.6,1.0,2.1]]]){const q=t-t0;if(q>0&&q<.62){const p0=etS(t0);return Array.from({length:NC},(_,j)=>{const h=k=>{const x=sin(j*12.9+k*78.2)*4375.5;return x-floor(x)-.5},v=add(v0,[.9*h(1),.5*h(2),.9*h(3)]),p=add(add(p0,v,q),[0,-G/2*q*q,0]);return scaled(hely([p[0],max(.02,p[1]),p[2]]),1-sm(.52,.62,q))})}}return REJT};
// --- dohány: levelet vesz a kupacból, hosszú tűvel a zsinegre fűzi, odébb húzza. A zsineg z=.42, y=1.42
const doL=track(9,[[0,[-.40,.40,.34]],[.5,[-.42,.30,.23]],[1.1,[-.32,.70,.38]],[2.0,[.0,1.36,.34]],[2.6,[.04,1.42,.38]],[3.1,[.05,1.42,.42]],[4.0,[.22,1.42,.42]],[4.95,[.56,1.42,.42]],[7.9,[.56,1.42,.42]]]);
// A levél a kupacon fekszik. A száránál emelve fordul függőlegesre,
// majd a bal kéz a már felfűzött levelek közé csúsztatja.
const leafPose=t=>{
  const lift=sm(.53,1.65,t),thread=sm(2.0,3.15,t);
  const tilt=-1.38*(1-lift)-.07*sin(8*t)*(1-thread)*lift;
  const M=hely(doL(t),rot(tilt,.32*(1-lift)+.43*sm(4,5.25,t),.12*sin(t*2.2)*(1-thread)));
  return scaled(M,sm(.22,.48,t)*(1-sm(6.75,7.35,t)))
};
// --- talicska: a két szarva a kezekben, a kerék a megtett úttal forog (a kerülete kétharmada egy lépéspár)
export const TAL=.2435;const TM=u=>hely([0,0,0],rot(-.004*sin(2*TAU*u),0,.012*sin(TAU*u))),TK=(M,s)=>grip(M,[s*.275,.725,.16],Z1,{e:[s*.75,-.55,-.45],k:.2});
const fv=f=>(f.u=1,f);
seta('talicska',{L:1.02,sz:.062,dol:.12,csav:.45,nez:.9,nd:4.5,y:-.034,bob:.012,ring:1.05,H:u=>[TK(TM(u),-1),TK(TM(u),1)],T:fv(TM),A:fv(u=>hely([0,TAL,1.34],rot(u*TAU*2/3)))});
// merítés: a jobb keze ügyében álló üres vödröt a vályúba nyomja, tele kiemeli, balra továbbadja. A vályú közepe z=.62
const mp=track(VOD_T,[[0,[.02,.585,.60]],[.22,[.05,.60,.58]],[.55,[.14,.93,.47]],[.86,[.42,1.0,.33]],[1.2,[.60,.99,.17]],[1.68,[-.52,.475,.20]],[1.80,[-.50,.52,.24]],[2.05,[-.30,.80,.52]],[2.27,[-.06,.60,.62],1]]),mt=track(VOD_T,[[0,.35],[.16,0],[.55,.04],[1.2,0],[1.70,0],[1.95,-.25],[2.27,1.12]]),mM=t=>hely(mp(t),rot(0,0,mt(t)));
// tűzoltó futás: üres vödör a jobb kézben, a karral lóg
const G0=[-.212,.815,.103];
seta('vodfut',{L:1.46,du:.50,z0:.27,li:.09,dol:.13,bob:.022,y:-.040,fel:1,nez:1.5,kar:.9,T:M=>hely(at(M[ARM+2],G0),rot(.12,0,0))});
// --- festés: a kereszt törzse z=.50 körül, a jobb kézben ecset, a balban vödör
const FEV=[.30,.90,.25],feB=track(9.6,[[0,[-.03,1.52,.50]],[.55,[-.03,1.10,.50]],[1.1,[-.01,1.56,.50]],[1.7,[.0,1.06,.50]],[2.3,[.02,1.60,.50]],[2.95,[.02,1.02,.50]],[3.6,[.04,1.42,.50]],[4.2,[.03,.94,.50]],[4.7,[.02,1.15,.50]],[5.4,[.26,.92,.36]],[5.8,[.29,.76,.28]],[6.2,[.29,.75,.27]],[6.5,[.27,.84,.29]],[6.8,[.29,.78,.28]],[7.3,[.24,.98,.34]],[8.1,[-.05,1.30,.49]],[8.6,[-.05,1.18,.50]],[9.1,[-.04,1.42,.50]]]),feD=t=>{const v=(feB(t+.04)[1]-feB(t-.04)[1])/.08,k=sm(4.8,5.4,t)*(1-sm(7.3,8.0,t));return norm(lerp(norm([.20,.10+.22*clamp(v,-1.5,1.5),1]),[.10,-1,.12],k))};
// --- kerékpár: a pedál egy fordulata alatt a kerekek kettőt fordulnak
const KR=.335,HT=[0,.32,-.05],KA=.17;
Object.assign(CLIPS,{
  kut:{T:KUT_T,fps:20,o:{fem:1},f(){const n=el(KUT_T,91),R=fogo(KUT_T,kutF[0],[-.06,0,-.06]),L=fogo(KUT_T,kutF[1],[.06,0,-.06]);return t=>{const r=R(t),l=L(t),h=min(r.p[1],l.p[1]),q=sm(8.4,9.3,t)*(1-sm(11.0,11.9,t)),D=ostor(t),d=(t-9.95)/.62;return{hip:[-.05+.13*q,-.025-.03*(1-sm(.95,1.35,h)),.02],pel:[.05,-.10+.35*q,0],bend:[.10+.34*(1-sm(1.0,1.55,h))-.03*q,-.20+.42*q+.02*n(t),0],look:lerp([-.25,h-.35,.75],[.62,.75,.85],q),F:[{p:[-.13+.05*q,0,-.10],y:-.30,a:.35*q},{p:[.13,0,.06],y:.24}],T:D,A:vod(t),B:t>4.4&&t<10.5?scaled(vod(t),1-sm(9.8,10.45,t)*.9):HID,H:[r,l],
    C:d>0&&d<1.75?Array.from({length:NC},(_,j)=>{const f=(d*1.62+j/NC)%1,e=d-f/1.62;if(e<0||e>1.05)return HID;const o=9.95+e*.62,M=vod(o),p=at(M,[.15,.01,0]),y=f*.38;return scaled(hely([p[0]+.25*y,p[1]-G/2*y*y,p[2]]),[1,1+3.2*f,1])}):REJT}}}},
  vodor:{T:VOD_T,f(){const R=fogo(VOD_T,[[2.28,3.08,vedF(-1,vM,.034)],[3.55,3.85,all0(-1,[-.44,1.04,.24])]]),L=fogo(VOD_T,[[.44,1.30,vedF(1,vM,-.034)],[1.75,2.05,all0(1,[.26,1.03,.30])]]);return t=>{const c=cos(TAU*t/VOD_T),s=sin(TAU*(t-.1)/VOD_T);return{hip:[-.062*c,-.040-.012*abs(s),.01],pel:[.03,-.20*c,-.03*c],bend:[.10+.03*(1-abs(c)),-.36*c,-.04*c],look:[-1.1*c,.92,.75],F:[{p:[-.19,0,.0],y:-.34,a:.35*max(0,-c)},{p:[.19,0,.0],y:.34,a:.35*max(0,c)}],T:t<=1.22||t>2.385?vM(t>2?0:min(t,1.2)):HID,H:[R(t),L(t)]}}}},
  loccs:{T:VOD_T,f(){const R=fogo(VOD_T,[[2.28,4.32,vedF(-1,lM,.034)]]),L=fogo(VOD_T,[[.56,1.55,t=>grip(lM(t),[.05,-.40,-.10],X1,{e:[.8,-.55,-.2],k:.4})],[1.9,2.2,all0(1,[.30,1.0,.24])]]),b=track(VOD_T,[[0,[.05,-.45]],[.45,[.12,-.12]],[.74,[.14,-.30]],[1.04,[.20,.02]],[1.24,[.24,.04]],[1.8,[.16,.30]]]);return t=>{const[a,y]=b(t),k=sm(.7,1.05,t)*(1-sm(1.4,2.0,t));return{hip:[-.05+.05*k,-.075,-.05+.15*k],pel:[a*.3,y*.4,0],bend:[a*.7,y*.6,0],look:[.1,1.2,3],F:[{p:[-.16,0,-.20],y:-.40,a:.75*k},{p:[.15,0,.24],y:.18,a:.35*max(0,1-k*2)*sm(.5,.72,t)}],T:t<1.95||t>2.385?lM(t>2.3?0:t):HID,H:[R(t),L(t)],C:locs(t)}}}},
  merit:{T:VOD_T,f(){const R=fogo(VOD_T,[[1.70,3.32,vedF(-1,mM,.034)]],[-.05,.02,0]),L=fogo(VOD_T,[[.34,1.30,vedF(1,mM,-.034)],[1.80,2.28,all0(1,[.30,.60,.40])]]),b=track(VOD_T,[[0,[.62,.02]],[.25,[.52,.0]],[.7,[.16,.20]],[1.2,[.08,.42]],[1.68,[.58,-.42]],[1.95,[.34,-.22]],[2.25,[.66,-.02]]]);return t=>{const[a,y]=b(t),k=sm(.5,.95,t)*(1-sm(1.3,1.65,t));return{hip:[-.04+.09*k-.03*sm(1.4,1.7,t),-.05-.10*clamp(a*1.5,0,1),-.06*a],pel:[a*.42,y*.45,0],bend:[a*.62,y*.55,0],look:[k*1.0-.3*(1-k)*sm(1.3,1.7,t),mix(.45,.95,k),.8],F:[{p:[-.17,0,-.06],y:-.32,a:.3*k},{p:[.18,0,.06],y:.32}],T:t<=1.22||t>1.69?mM(t):HID,A:t<=1.22||t>2.30?mM(t):HID,H:[R(t),L(t)]}}}},
  vodall:allo(6,{s:98,p:.05,lel:2,b:[[0,[.10,0,0]],[3,[.16,.05,0]]],T:M=>hely(at(M[ARM+2],G0),rot(.05,0,0))}),
  // csobbanás előtt és után: a kiürült vödröt nem viszi vissza senki, a futók hozzák az újat
  etet:{T:6.2,fps:25,o:{fem:1},f(){const n=el(6.2,92),g=track(6.2,[[0,[.10,.7,.5]],[1.2,[-.7,.35,1.0]],[2.2,[-.7,.2,1.1]],[3.1,[.12,.8,.5]],[3.9,[-.1,.3,1.3]],[5.0,[-.1,.15,1.3]]]);return t=>{const p=etS(t),k=sm(1.0,1.35,t)*(1-sm(1.8,2.6,t)),q=sm(3.6,3.95,t)*(1-sm(4.5,5.1,t)),be=1-max(sm(.7,1.1,t)*(1-sm(2.1,2.6,t)),sm(3.3,3.7,t)*(1-sm(4.7,5.2,t)));return{hip:[.012-.03*k+.006*n(t),-.018-.012*max(k,q),.01],pel:[.03,-.16*k,0],bend:[.07+.10*max(k,q),.10-.40*k-.12*q,-.04*k],look:g(t),F:[{p:[-.075,0,.0],y:-.20,a:.2*q},{p:[.085,0,.03],y:.22}],A:M=>hely(at(M[PEL],ETK),rot(.02,.2,.04)),H:[{p,d:norm(lerp([-.15,-.30,.94],[.45,-.72,.52],be)),n:norm(lerp([.25,.80,.45],[-.20,-.75,-.55],be)),e:[-.85,-.40,-.25],g:.012},{c:PEL,p:add(ETK,[.150,.025,.075]),d:[-.35,-.05,.93],n:[-.92,.05,-.30],e:[.75,-.65,-.45],g:.010}],C:szem(t)}}}},
  dohany:{T:9,fps:24,o:{fem:1},f(){
    const n=el(9,93);
    const reach=track(9,[[0,[-.4,.4,.34]],[.5,[-.42,.30,.23]],[3.55,[.11,1.42,.42]],[4.65,[-.13,1.15,.29]],[6.3,[-.20,1.06,.25]],[8.6,[-.40,.46,.34]]]);
    return t=>{
      const k=1-sm(.7,1.8,t)*(1-sm(5.6,8.2,t)),p=doL(t);
      const hand=lerp(reach(t),p,sm(0,.35,t)*(1-sm(3.2,3.82,t)));
      const r=sm(.7,1.9,t)*(1-sm(3.7,5.3,t));
      const R={p:add(hand,[-.015,.03,-.02]),d:norm(lerp([-.30,-.70,.62],[.35,.45,.80],r)),n:norm(lerp([.30,-.60,-.70],[.75,-.35,-.50],r)),e:[-.85,-.50,-.15],g:.012};
      const slide=sm(2.9,4.95,t)*(1-sm(5.15,6.35,t));
      const guide=sm(2.84,3.54,t)*(1-sm(4.95,5.63,t));
      const L={p:[mix(.16+.38*slide,p[0]+.019-.044*slide,guide),1.44-.34*(1-sm(.7,1.8,t)*(1-sm(6.4,8.4,t))),.4],d:norm([-.55+.3*slide,.35,.75]),n:norm([-.55,-.40,-.70]),e:[.85,-.50,-.15],g:.012};
      return{hip:[.01*n(t)-.02*k,-.03-.10*k,-.04*k],pel:[.03+.22*k,-.10*k,0],bend:[.02+.40*k,.18*slide-.10*k+.02*n(t),0],look:lerp([.10+.42*slide,1.42,.55],[-.45,.3,.5],k),F:feet(.10,-.05,.05,.18),A:leafPose(t),H:[R,L]}
    }
  }},
  talall:allo(9,{s:94,p:.07,b:[[0,[.10,0,0]]],R:()=>TK(TM(0),-1),L:()=>TK(TM(0),1),T:fv(()=>TM(0)),A:fv(()=>hely([0,TAL,1.34],rot(0)))}),
  festo:{T:9.6,fps:25,o:{fem:1},f(){const n=el(9.6,95),M=t=>{const d=feD(t),B=feB(t);return face(d,Y1,add(B,d,-.27))};return t=>{const B=feB(t),k=sm(4.8,5.6,t)*(1-sm(7.1,7.9,t)),m=M(t);return{hip:[.012*n(t),-.018-.05*(1-sm(1.0,1.4,B[1]))*(1-k),.01],pel:[.03,.06*k,0],bend:[.05+.22*(1-sm(1.0,1.5,B[1]))*(1-k*.6),.05+.16*k,-.03],look:lerp([B[0],B[1]*.6+.55,.60],[.32,.80,.32],k),F:[{p:[-.085,0,-.05],y:-.22},{p:[.090,0,.04],y:.20}],T:m,A:hely(add(FEV,[.006*n(t),0,.006*n(t+2)]),rot(0,.3,.02*n(t))),H:[grip(m,[0,0,.03],Z1,{e:[-.85,-.50,-.20],k:.5}),grip(hely(FEV),[0,0,0],Z1,{e:[.65,-.70,-.40],k:.3})]}}}},
  // padon ülve: férfi hátradől, karba tett kézzel; asszony ölbe tett kézzel; a gyerek a lábát lóbálja
  padf:ulo(15,{s:96,ho:.10,pd:-.08,nez:[[0,[.3,.04]],[3.8,[-.5,.02]],[7.4,[.1,-.10]],[10.2,[.8,.03]]],b:[[0,[-.10,0,0]],[7.4,[.06,.03,0]],[10.2,[-.09,0,0]]]}),
  padn:ulo(14,{s:97,ho:.10,pd:-.05,o:{fem:1},nez:[[0,[-.4,.02]],[3.4,[-.75,.0]],[6.6,[.1,-.20]],[9.6,[.5,.04]]],b:[[0,[-.05,0,0]],[6.6,[.05,0,0]]],R:()=>({c:PEL,p:[-.03,1.075,.290],d:[.75,-.12,.65],n:[-.05,-1,-.1],e:[-.95,-.35,-.3],g:.014}),L:()=>({c:PEL,p:[.05,1.050,.275],d:[-.75,-.12,.65],n:[.05,-1,-.1],e:[.95,-.35,-.3],g:.014})}),
  bicaj:{T:1,fps:32,L:2*TAU*KR,g:1,f:()=>u=>{const F=[-1,1].map(s=>{const f=TAU*u+(s>0?PI:0),p=[s*.115,HT[1]+KA*cos(f),HT[2]+KA*sin(f)];return{p:[p[0],p[1]+.012,p[2]-.10],y:s*.05,a:.18+.22*sin(f+.5),o:.05}}),c=cos(TAU*u);return{hip:[.010*c,.062,-.215],pel:[.12,.02*c,.018*c],bend:[.40,-.02*c,-.010*c],look:[0,1.35,6],F,H:[-1,1].map(s=>({p:[s*.245,.985,.335],ax:[-s*1,0,.12],e:[s*.70,-.70,-.25],k:.6})),T:hely([0,0,0]),A:hely([0,KR,.52],rot(2*TAU*u)),B:hely([0,KR,-.52],rot(2*TAU*u)),C:[hely(HT,rot(TAU*u)),...[-1,1].map((s,i)=>hely(add(F[i].p,[0,-.012,.10])))]}}}
});
// --- tárgyak
const vodorT=(S,p,o)=>{S.part=p;S.tube([[0,-.45,0],[0,-.445,0],[0,-.14,0],[0,-.135,0],[0,-.14,0],[0,-.43,0]],[[.02,.02],[.108,.108],[.142,.142],[.138,.138],[.128,.128],[.098,.098]],S.hi?18:12,(a,v)=>[o.fem2||o.bad?'#8d9498':'#7d6444',o.bad?MET:WOOD,.86+.16*abs(sin(a*7))],o.bad?MET:WOOD,{ref:X1});for(const y of[-.39,-.21]){const r=mix(.108,.142,(y+.445)/.305)+.003;S.tube([[0,y-.012,0],[0,y-.011,0],[0,y+.011,0],[0,y+.012,0]],[[r-.004,r-.004],[r+.003,r+.003],[r+.003,r+.003],[r-.004,r-.004]],S.hi?18:12,'#4d4b48',MET,{ref:X1})}};
const ful=(S,p)=>{S.part=p;const P=[];for(let i=0;i<=10;i++){const a=PI*i/10;P.push([0,-.15+.15*sin(a),.138*cos(a)])}S.tube(P,P.map(()=>[.0052,.0052]),5,'#4d4b48',MET,{ref:X1})};
const csepp=(S,r=.030)=>{for(let j=0;j<NC;j++){S.part=31+j;S.ball([0,0,0],[r*(1+.35*sin(j*2.4)),r*(1.2+.3*cos(j*1.7)),r],'#cfe0e6',CLO,6);S.ball([r*1.1*sin(j*3.1),r*1.3,r*cos(j*2.2)],r*.45,'#dfeaee',CLO,4)}};
Object.assign(TOOLS,{
  kut(S,o){S.part=21;S.tube([[0,.02,0],[0,.03,0],[0,2.4,0],[0,OST,0]],[[.012,.012],[.019,.019],[.021,.021],[.024,.024]],8,'#7a6042',WOOD,{ref:X1});ful(S,21);vodorT(S,23,o);S.part=24;S.ball([0,-.165,0],[.126,.012,.126],'#7d97a0',CLO,14);csepp(S,.026)},
  vodor(S,o){vodorT(S,21,o);ful(S,21);S.ball([0,-.165,0],[.126,.012,.126],'#7d97a0',CLO,14)},
  // a kiloccsanó víz: elnyúlt csíkok és szétszakadó cseppek
  loccs(S,o){vodorT(S,21,o);ful(S,21);for(let j=0;j<NC;j++){S.part=31+j;const h=k=>{const x=sin(j*7.3+k*31.7)*4375.5;return x-floor(x)-.5};S.ball([0,0,0],[.034,.15,.024],'#cfe0e6',CLO,7);for(let i=0;i<(S.hi?9:5);i++)S.ball([.26*h(i),.50*h(i+20),.16*h(i+40)],[.010+.010*abs(h(i+60)),.022+.03*abs(h(i+70)),.010],'#dbe8ec',CLO,4)}},
  vodfut(S,o){vodorT(S,21,o);ful(S,21)},
  merit(S,o){vodorT(S,21,o);ful(S,21);S.part=23;S.ball([0,-.165,0],[.126,.012,.126],'#7d97a0',CLO,14)},
  etet(S){S.part=23;S.patch((u,v)=>{const a=u*TAU,T=[[0,-.075],[.8,-.075],[1,-.01],[1.05,.02],[1.0,.024],[.93,-.01],[.75,-.045],[0,-.045]],x=v*7,i=min(6,floor(x)),f=x-i,r=mix(T[i][0],T[i+1][0],f)*.155;return[cos(a)*r*1.15,mix(T[i][1],T[i+1][1],f),sin(a)*r]},S.hi?22:12,[0,1/7,2/7,3/7,4/7,5/7,6/7,1],(u,v)=>['#a07e4c',WOOD,.8+.3*abs(sin(u*60+v*8))],WOOD,{wrap:true,ctr:()=>[0,.0,0]});S.ball([0,-.034,0],[.128,.026,.112],(u,v)=>['#d6b25c',CLO,.86+.2*sin(u*71+v*53)],CLO,12);for(let j=0;j<NC;j++){S.part=31+j;for(let i=0;i<5;i++)S.ball([.05*sin(i*2.3+j),.035*cos(i*1.7+j*2),.05*cos(i*3.1+j)],.0085,'#d6b25c',CLO,4)}},
  // dohánylevél, a szára a zsinegnél
  dohany(S){S.part=23;S.tube([[0,.02,0],[0,-.03,.0],[0,-.08,.004],[0,-.18,.016],[0,-.30,.022],[0,-.42,.012],[0,-.50,-.006],[0,-.53,-.016]],[[.004,.004],[.006,.005],[.045,.004],[.098,.004],[.108,.004],[.080,.004],[.034,.003],[.003,.002]],12,(a,v)=>['#8c9341',CLO,.85+.22*abs(cos(a))],CLO,{ref:Z1,sub:2,fold:(a,v)=>.07*sin(v*28+a*2)});
    S.tube([[0,.018,.006],[0,-.08,.009],[0,-.18,.023],[0,-.30,.029],[0,-.42,.019],[0,-.51,-.003]],[[.006,.005],[.006,.005],[.005,.004],[.004,.003],[.003,.002],[.001,.001]],5,'#c7bd69',CLO,{sub:2})
  },
  talicska(S,o){const F='#7d6444';S.part=21;for(const s of[-1,1])S.tube([[s*.275,.725,.06],[s*.275,.725,.08],[s*.27,.70,.30],[s*.22,.49,.75],[s*.09,TAL+.01,1.34],[s*.085,TAL+.01,1.40]],[[.010,.010],[.017,.017],[.021,.024],[.024,.028],[.022,.026],[.012,.014]],8,F,WOOD,{ref:Y1});for(const s of[-1,1])S.tube([[s*.215,.44,.62],[s*.26,.20,.56],[s*.27,.13,.54]],[[.020,.020],[.017,.017],[.015,.015]],6,F,WOOD,{ref:Z1});
    S.patch((u,v)=>{const a=u*TAU,c=cos(a),d=sin(a),q=pow(pow(abs(c),5)+pow(abs(d),5),-.2),T=[[0,.43],[.72,.43],[1,.69],[1.03,.695],[.95,.685],[.68,.46],[0,.46]],x=v*6,i=min(5,floor(x)),f=x-i,r=mix(T[i][0],T[i+1][0],f),y=mix(T[i][1],T[i+1][1],f);return[c*q*.31*r,y+.05*(d*r),.80+d*q*.37*r]},S.hi?28:16,[0,1/6,2/6,3/6,4/6,5/6,1],(u,v)=>['#8a7048',WOOD,.85+.12*sin(u*50)],WOOD,{wrap:true,ctr:()=>[0,.4,.8]});if(o.load!==0)S.patch((u,v)=>{const a=-u*TAU,k=1-v*v;return[cos(a)*.285*v,.64+.15*k+.02*sin(a*5)*v*(1-v)*4,.80+sin(a)*.345*v]},S.hi?22:12,6,(u,v)=>[o.load||'#6d5842',CLO,.88+.2*sin(u*40+v*23)],CLO,{wrap:true});
    S.part=23;const ker=(R,w,c,m)=>{const P=[];for(let i=0;i<=20;i++){const a=TAU*i/20;P.push([0,R*cos(a),R*sin(a)])}S.tube(P,P.map(()=>[w,.016]),6,c,m,{ref:X1})};ker(TAL-.020,.022,'#6f5a3f',WOOD);ker(TAL-.004,.023,'#4d4b48',MET);for(let i=0;i<6;i++){const a=TAU*i/6;S.tube([[0,0,0],[0,(TAL-.02)*cos(a),(TAL-.02)*sin(a)]],[[.014,.014],[.012,.012]],5,'#6f5a3f',WOOD,{ref:X1})}S.tube([[-.10,0,0],[-.05,0,0],[.05,0,0],[.10,0,0]],[[.012,.012],[.034,.034],[.034,.034],[.012,.012]],8,'#5a4a35',WOOD,{ref:Y1})},
  festo(S){S.part=21;S.tube([[0,0,-.07],[0,0,-.06],[0,0,.05],[0,0,.15],[0,0,.16]],[[.005,.005],[.011,.008],[.012,.009],[.014,.010],[.016,.011]],8,'#b8905a',WOOD,{ref:Y1});S.tube([[0,0,.150],[0,0,.155],[0,0,.185],[0,0,.19]],[[.018,.012],[.024,.014],[.026,.015],[.024,.013]],8,'#9aa0a4',MET,{ref:Y1});S.tube([[0,0,.185],[0,0,.225],[0,0,.262],[0,0,.272]],[[.024,.013],[.027,.013],[.026,.008],[.022,.003]],8,(a,v)=>[v>.45?'#f4f2ec':'#c9b48a',CLO],CLO,{ref:Y1});ful(S,23);vodorT(S,23,{bad:1});S.ball([0,-.185,0],[.122,.010,.122],'#f4f2ec',CLO,14)},
  bicaj(S,o){const c=o.bc||'#b23a2c',K='#22242a',V=(a,b,r=.014,k=c,m=MET)=>S.tube([a,b],[[r,r],[r,r]],7,k,m,{ref:X1});S.part=21;const E=[0,KR,-.52],U=[0,HT[1],HT[2]],N=[0,.80,.36],P=[0,.80,-.19],Q=[0,.76,.37];
    V(U,Q);V(U,[0,.86,-.215]);V([0,.77,-.18],[0,.81,.35]);for(const s of[-1,1]){V([s*.055,KR,-.52],[s*.03,HT[1],-.09],.008);V([s*.055,KR,-.52],[s*.02,.76,-.18],.007);V([s*.055,KR,.52],[s*.045,.68,.41],.009)}V([-.045,.68,.41],[.045,.68,.41],.010);V([0,.68,.41],[0,.94,.345],.013);
    S.tube([[-.29,.975,.30],[-.24,.985,.335],[-.10,.965,.375],[0,.955,.355],[.10,.965,.375],[.24,.985,.335],[.29,.975,.30]],[[.011,.011],[.011,.011],[.011,.011],[.013,.013],[.011,.011],[.011,.011],[.011,.011]],7,'#aeb3b7',MET,{ref:Y1,sub:2});S.tube([[0,.880,-.36],[0,.890,-.33],[0,.888,-.22],[0,.875,-.10],[0,.870,-.07]],[[.03,.012],[.078,.024],[.070,.022],[.026,.016],[.012,.010]],10,K,5,{ref:X1,sub:2});
    for(const p of[23,24]){S.part=p;const ker=(R,r,k,m)=>{const L=[];for(let i=0;i<=(S.hi?28:18);i++){const a=TAU*i/(S.hi?28:18);L.push([0,R*cos(a),R*sin(a)])}S.tube(L,L.map(()=>[r,r]),7,k,m,{ref:X1})};ker(KR-.018,.017,K,CLO);ker(KR-.038,.008,'#c4c8cc',MET);for(let i=0;i<(S.hi?18:10);i++){const a=TAU*i/(S.hi?18:10),s=i&1?.022:-.022;S.tube([[s,0,0],[0,(KR-.04)*cos(a),(KR-.04)*sin(a)]],[[.0016,.0016],[.0016,.0016]],3,'#c4c8cc',MET,{ref:X1})}S.tube([[-.05,0,0],[-.028,0,0],[.028,0,0],[.05,0,0]],[[.008,.008],[.020,.020],[.020,.020],[.008,.008]],8,'#aeb3b7',MET,{ref:Y1})}
    S.part=31;const L=[];for(let i=0;i<=18;i++){const a=TAU*i/18;L.push([-.045,.085*cos(a),.085*sin(a)])}S.tube(L,L.map(()=>[.004,.012]),5,'#8f959a',MET,{ref:X1});for(let i=0;i<5;i++){const a=TAU*i/5;S.tube([[-.045,0,0],[-.045,.08*cos(a),.08*sin(a)]],[[.004,.008],[.003,.006]],4,'#8f959a',MET,{ref:X1})}S.tube([[-.07,0,0],[.07,0,0]],[[.014,.014],[.014,.014]],7,'#8f959a',MET,{ref:Y1});for(const s of[-1,1])S.tube([[s*.065,0,0],[s*.072,s*-1*KA,0]],[[.007,.013],[.006,.010]],6,'#8f959a',MET,{ref:X1});
    for(const p of[32,33]){S.part=p;box(S,[-.045,-.010,-.035],[.045,.010,.035],K,CLO)}}
});
