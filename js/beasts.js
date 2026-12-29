// Állatok mozgása: ló, szarvasmarha, juh, kutya, lúd, tyúk. Ugyanabba az adatképbe kerül, mint az embereké (js/work.js).
// Lépésben a négy láb egymás után lép: bal hátsó, bal első, jobb hátsó, jobb első; a kutya ügetésénél a két átlós láb egyszerre.
// Járásnál T = 1 egy teljes lépéssor, amelyet a megtett út lapoz (folk.js), ezért a pata nem csúszik.
import {CLIPS,track,clamp,mix,sm,add,sub,mul,dot,norm,lerp,turnV,at,mm,rot,about,bind,basis,reach,BN} from './work.js';
import {tart,el} from './moves.js';
const {sin,cos,abs,max,min,PI,floor,round,pow,exp}=Math,TAU=2*PI,ZERO=[[0,0,0],[0,0,0],[0,0,0],[0,-9,0]];
// csontok: far, mell, nyak alul és felül, fej, farok két része, aztán lábanként három (jobb első, bal első, jobb hátsó, bal hátsó)
const HB=1,CB=2,N1=3,N2=4,HD=5,T1=6,T2=7,LB=8;
// ízületek a nyugalmi alakon (people.js): [magasság, z]. S: a láb forgáspontja, K: térd vagy csánk, A: csüd, c: a pata közepe a földön; mu: az orr hegye; lt: a láb teteje; bz: a törzs hajlása
const SP={
  lo:{ear:[.04,1.914,.915],pb:[0,1.15,-.45],pc:[0,1.15,.02],n1:[0,1.24,.46],n2:[0,1.56,.74],hd:[0,1.87,.95],mu:[0,1.60,1.32],t1:[0,1.30,-.76],t2:[0,.98,-.94],bz:[-.40,.25],lt:1.12,ty:[1.33,1.22,1.08,.82],f:{x:.125,S:[1.10,.40],K:[.56,.405],A:[.15,.405],c:.458},h:{x:.135,S:[1.13,-.50],K:[.60,-.56],A:[.15,-.56],c:-.507},r:1},
  marha:{ear:[.089,1.33,.88],pb:[0,1.02,-.55],pc:[0,1.02,.0],n1:[0,1.12,.58],n2:[0,1.24,.76],hd:[0,1.35,.88],mu:[0,1.05,1.30],t1:[0,1.17,-.91],t2:[0,.80,-.98],bz:[-.45,.25],lt:1.0,ty:[1.20,1.08,.90,.66],f:{x:.15,S:[.98,.42],K:[.55,.42],A:[.12,.425],c:.455},h:{x:.16,S:[1.0,-.61],K:[.55,-.62],A:[.12,-.615],c:-.585},r:.95},
  juh:{ear:[.053,.905,.515],pb:[0,.60,-.28],pc:[0,.60,.02],n1:[0,.68,.34],n2:[0,.78,.44],hd:[0,.88,.50],mu:[0,.755,.75],t1:[0,.63,-.48],t2:[0,.50,-.53],bz:[-.22,.16],lt:.50,ty:[.66,.60,.56,.46],f:{x:.105,S:[.50,.24],K:[.30,.24],A:[.06,.24],c:.252},h:{x:.11,S:[.50,-.32],K:[.30,-.32],A:[.06,-.32],c:-.308},r:.5},
  kutya:{ear:[.05,.83,.32],pb:[0,.52,-.22],pc:[0,.51,.0],n1:[0,.57,.21],n2:[0,.67,.29],hd:[0,.76,.31],mu:[0,.72,.55],t1:[0,.55,-.33],t2:[0,.66,-.43],bz:[-.18,.14],lt:.46,tz:[-.31,-.36,-.38,-.45],f:{x:.07,S:[.47,.18],K:[.27,.17],A:[.05,.18],c:.20},h:{x:.075,S:[.47,-.24],K:[.27,-.25],A:[.05,-.24],c:-.22},r:.45}};
SP.lof=SP.lo;SP.tarka=SP.marha;
// bőrözés a hely szerint: testrész (0 törzs, 1–4 lábak, 8 nyak, 9 fej, 10 farok) -> [három csont, két súly]
const bor4=s=>{const d=sub(s.hd,s.n1),dd=dot(d,d),r=s.r;return(pt,a,b,x,y,z)=>{
  if(pt>0&&pt<5){const g=pt<3?s.f:s.h,l=LB+(pt-1)*3,K=g.K[0],F=g.A[0];return y>K+.10*r?[pt<3?CB:HB,l,l,sm(s.lt,s.lt-.26*r,y),0]:[l,l+1,l+2,sm(K+.07*r,K-.07*r,y),sm(F+.03*r,F-.05*r,y)]}
  if(pt===8){const t=((y-s.n1[1])*d[1]+(z-s.n1[2])*d[2])/dd;return t<.5?[CB,N1,N2,sm(-.30,.24,t),sm(.26,.74,t)]:[N1,N2,HD,sm(.26,.74,t),sm(.84,1.06,t)]}
  if(pt===30||pt===31)return[20+pt-30,0,0,0,0];
  if(pt===9)return[HD,0,0,0,0];
  if(pt===10)return s.tz?[HB,T1,T2,sm(s.tz[0],s.tz[1],z),sm(.62,.70,y)]:[HB,T1,T2,sm(s.ty[0],s.ty[1],y),sm(s.ty[2],s.ty[3],y)];
  return[HB,CB,0,sm(s.bz[0],s.bz[1],z),0]}};
// két csont közt nyújtva is odaér: így a láb sosem válik el a patától
const csont=(o0,p0,h0,o,p,n)=>{const u0=norm(sub(p0,o0)),q=sub(p,o),l=Math.sqrt(dot(q,q)),u=mul(q,1/l),k=l/Math.sqrt(dot(sub(p0,o0),sub(p0,o0))),M=bind(basis(u0,h0),[0,0,0],basis(u,n),[0,0,0]),R=[0,1,2].map(j=>add(M[j],u,(k-1)*dot(M[j],u)));return[...R,sub(o,turnV([...R,[0,0,0]],o0))]};
// tartás: {p, r: a far helye és dőlése, ch: mell, n1, n2, hd, t1, t2: [előre, balra, dőlés], e: a nyak nyúlása, F: négy pata {z, y, x, a: sarokemelés}}
const negy=s=>(q,FAR)=>{const M=Array(BN).fill(ZERO),J=(A,o,r,e)=>mm(A,about(o,rot(...(r||[0])),e?add(o,e):o));M[0]=rot(0);M[HB]=about(s.pb,rot(...(q.r||[0])),add(s.pb,q.p||[0,0,0]));M[CB]=J(M[HB],s.pc,q.ch);const nd=norm(sub(s.hd,s.n1)),e=q.e?mul(nd,q.e/2):null;M[N1]=J(M[CB],s.n1,q.n1);M[N2]=J(M[N1],s.n2,q.n2,e);M[HD]=J(M[N2],s.hd,q.hd,e);M[T1]=J(M[HB],s.t1,q.t1);M[T2]=J(M[T1],s.t2,q.t2);
  // A két fül külön csonton fordul a fejjel együtt, a tövük a koponyán marad.
  for(let i=0;i<2;i++){
    const sign=i?1:-1,[x,y,z]=s.ear,t=q.phase||0;
    const flick=(start,dur)=>{const a=(t-start)/dur;return a<0||a>1?0:sin(a*PI)**2};
    const twitch=q.walk?0:flick(i?.25:.19,.04)+.67*flick(i?.78:.8,.032);
    const turn=(q.hd?.[1]||0)+(q.n1?.[1]||0);
    const tilt=.045*sin(TAU*t+i*2)+twitch*.28;
    M[20+i]=J(M[HD],[sign*x,y,z],[-tilt*.80,turn*.44+sign*tilt,-sign*tilt])
  }
  q.F.forEach((f,i)=>{const h=i>1,g=h?s.h:s.f,sx=i&1?1:-1,x=g.x*sx,P=(a)=>[x,a[0],a[1]],l=LB+i*3,c=[x,0,g.c],toe=[x,0,g.c+.055*s.r],pa=mm([[1,0,0],[0,1,0],[0,0,1],[f.x||0,f.y||0,f.z||0]],about(toe,rot(f.a||0,f.ki||0))),S1=at(M[h?HB:CB],add(P(g.S),[0,0,(f.z||0)*.42])),A1=at(pa,P(g.A)),S=P(g.S),K=P(g.K),A=P(g.A),n0=[h?-1:1,0,0],la=Math.hypot(...sub(K,S)),lb=Math.hypot(...sub(A,K)),k=reach(S1,A1,la,lb,[0,0,h?-1:1]);
    if(k.far>.05*(la+lb))FAR.push(['láb '+i,k.far]);const w=1+k.far/(la+lb),Kn=add(S1,sub(k.J,S1),w);M[l]=csont(S,K,n0,S1,Kn,k.n);M[l+1]=csont(K,A,n0,Kn,A1,k.n);M[l+2]=pa});return M};
// egy láb járás közben: p = 0-nál ér földet, du-ig áll a földön. -> eltérés a nyugalmi helytől
const pata=(p,{L,du,li,ar=.9})=>{p-=floor(p);const h=L*du/2;if(p<du){const t=max(0,(p/du-.80)/.20);return{z:h-L*p,y:0,a:.32*t*t}}const q=(p-du)/(1-du),m=-L*(1-du)*.8,q2=q*q,q3=q2*q;return{z:(2*q3-3*q2+1)*-h+(q3-2*q2+q)*m+(3*q2-2*q3)*h+(q3-q2)*m,y:li*pow(sin(PI*pow(q,.85)),1.1),a:q<.30?mix(.32,ar,sm(0,.30,q)):mix(ar,-.10,sm(.30,.80,q))*(1-sm(.88,1,q))}};
// lépés. off: melyik láb mikor ér földet, b: a hát hullámzása, nk: a nyak alaptartása [alul, felül, fej], bol: bólintás
const jar4=(k,o)=>{const s=SP[k],{L,du=.63,off=[.75,.25,.5,0],b=.014,nk=[0,0,0],bol=.05,li=[.10,.08],yb=-.02}=o,D=s.f.S[1]-s.h.S[1],mh=off[3]+du/2,mf=off[1]+du/2;return{T:1,fps:32,L,g:1,solve:negy(s),f:()=>u=>{
  const F=off.map((f,i)=>pata(u-f,{L,du,li:li[i>>1],ar:o.ar})),yh=b*cos(2*TAU*(u-mh)),yf=b*cos(2*TAU*(u-mf)),c=cos(TAU*u),v=sin(TAU*u),n=cos(2*TAU*(u-mf));
  return{phase:u,walk:true,p:[.012*s.r*v,yb+yh,0],r:[(yh-yf)/D+(o.dol||0),-(o.csav??.03)*c,-.030*v],ch:[0,(o.csav??.03)*1.7*c,.045*sin(TAU*(u-.25))],n1:[nk[0]-bol*n,-.03*c,-.02*v],n2:[nk[1]-bol*.3*n,.02*c,0],hd:[nk[2]+bol*.8*n,.02*v,.02*v],t1:[.05+.02*n,.05*v,(o.fr??.05)*v],t2:[-.03,0,(o.fr??.05)*1.6*sin(TAU*(u-.12))],e:o.e||0,F}}}};
const lep=(k,sp,o)=>{CLIPS[k]=jar4(sp,o);CLIPS[k+'_']=jar4(sp,{...o,L:.14*SP[sp].r,b:.004,li:[.07*SP[sp].r,.06*SP[sp].r],csav:.01,ar:.35,bol:.02})};
// farokcsapás: hirtelen indul, lengve elhal
const csap=(T,L)=>t=>L.reduce((s,[a,k])=>{const x=((t-a)%T+T)%T;return s+(x<2.4?k*sm(0,.22,x)*sin(x*5.2)*exp(-x*1.25)*(1-sm(1.9,2.4,x)):0)},0);
// mekkora nyakhajlásnál ér az orr y magasságba; ab: a fej ennyivel fordul lefelé a nyugalmihoz képest
const keres=(s,{y,ab,e=0,p=[0,0,0],r=0,ch=0,m=.62})=>{let a=0,b=3.0;const v=negy(s),f=x=>{const h=ab-(x+r+ch),q={p,r:[r],ch:[ch],n1:[x*m],n2:[x*(1-m)],hd:[h],e,F:[]};return[at(v(q,[])[HD],s.mu)[1],q]};for(let i=0;i<26;i++){const c=(a+b)/2;f(c)[0]>y?a=c:b=c}return f((a+b)/2)[1]};
// állás. pih: a hátsó láb pihentetése, nez: [idő, [balra, le]], cs: farokcsapások
const all4=(k,o)=>{const s=SP[k],T=o.T,r=s.r;return{T,fps:o.fps||12,solve:negy(s),f(){const g=tart(T,o.nez,o.dn||.7),W=tart(T,o.suly||[[0,1],[T*.5,-1]],1.5),c=csap(T,o.cs||[]),n1=el(T,o.s),n2=el(T,o.s+4),nk=o.nk||[0,0,0],br=round(T/(o.lel||3.4));return t=>{const[a,e]=g(t),w=W(t),x=c(t),h=sin(TAU*br*t/T),pih=o.pih??.5,R=max(0,w)*pih,Lh=max(0,-w)*pih;
  const q={phase:t/T,p:[.022*r*w,-.006*r-.004*r*abs(w)*pih*4+.002*r*h,0],r:[.004*h,.012*n1(t),.050*w*pih*2],ch:[-.006*h,.02*n2(t),-.045*w*pih*2],n1:[nk[0]+e*.45+.02*n1(t),a*.40,0],n2:[nk[1]+e*.3+.015*n2(t),a*.32,0],hd:[nk[2]+e*.25-.02*n1(t),a*.28,.05*a],t1:[.03,.5*x,.35*x],t2:[.10*abs(x),.35*x,.55*x],e:o.e||0,F:[{z:.02*r,x:0},{z:-.05*r},{z:(.05+.07*Lh)*r,a:.75*Lh},{z:(-.04+.10*R)*r,a:.75*R}]};o.m?.(t,q,h,x);return q}}}};
// legelés és ivás: az orr a fű fölött jár, apró rántásokkal tép; közben egyszer fölnéz és kérődzik
const leg4=(k,o)=>{const s=SP[k],T=o.T,r=s.r;return{T,fps:o.fps||14,solve:negy(s),f(){const D=keres(s,o.le),K=tart(T,o.fel||[[0,1],[T*.70,.30],[T*.86,1]],1.3),x=tart(T,o.old||[[0,.30],[T*.2,-.12],[T*.4,.22],[T*.58,-.30],[T*.86,.10]],1.1),c=csap(T,o.cs||[]),n1=el(T,o.s),N=round(T*(o.tep||1.15)),W=tart(T,[[0,1],[T*.5,-1]],1.6);return t=>{const d=K(t),a=x(t)*(.35+.65*d),b=sin(TAU*N*t/T),j=pow(max(0,b),3)*(o.rant??1)*mix(.35,1,sm(.67,.92,d)),w=W(t),v=c(t),m=(p,i)=>D[p][i||0]*d;
  return{phase:t/T,p:[.018*r*w,D.p[1]*d-.004*r,0],r:[m('r'),.01*n1(t),.030*w],ch:[m('ch'),.03*n1(t),-.03*w],n1:[m('n1')-.020*j,a*.55,0],n2:[m('n2')-.015*j,a*.30,0],hd:[m('hd')+.075*j+.018*b*(1-sm(.68,.88,d)),a*.15,.10*a+.05*b*(1-j)],e:(o.le.e||0)*d,t1:[.03,.5*v,.35*v],t2:[.10*abs(v),.35*v,.55*v],F:[{z:-.13*r*(o.ter??1)},{z:.17*r*(o.ter??1)},{z:.09*r},{z:-.10*r}]}}}}};
lep('lojar','lo',{L:1.72,li:[.13,.10],nk:[.16,.06,-.04],b:.016});
lep('majar','marha',{L:1.36,du:.66,li:[.09,.07],nk:[.10,.04,.02],b:.012,bol:.06,fr:.09});
lep('jujar','juh',{L:.80,du:.62,li:[.06,.05],nk:[-.02,0,0],b:.010,bol:.07,fr:.03});
lep('kufut','kutya',{L:.94,du:.46,off:[.5,0,0,.5],li:[.07,.06],nk:[.18,.05,-.10],b:.017,bol:.04,yb:-.012,fr:.18,csav:.035});
Object.assign(CLIPS,{
  loall:all4('lo',{T:16,s:21,pih:.55,nk:[.14,.05,0],nez:[[0,[.05,.02]],[3.4,[.75,-.05]],[6.0,[.10,.10]],[9.2,[-.62,-.02]],[11.6,[-.10,.16]],[14,[0,.02]]],cs:[[1.2,1],[5.1,-.8],[8.4,1.1],[12.6,-.9]]}),
  loleg:leg4('lo',{T:15,s:22,ter:.55,le:{y:.055,ab:.62,e:.16,p:[0,-.008,0],r:.015,ch:.03},cs:[[.8,1],[4.2,-1],[7.7,.8],[11.9,1.1]],tep:1.05}),
  maall:all4('marha',{T:15,s:23,pih:.35,nk:[.08,.03,0],nez:[[0,[0,.05]],[3.0,[.62,0]],[5.8,[.08,.12]],[8.6,[-.70,.02]],[11.4,[-.05,.08]]],cs:[[.6,1.2],[3.9,-1.1],[7.4,1.2],[10.8,-1]],m(t,q,h){q.hd[2]+=.045*sin(TAU*round(15*1.1)*t/15)*sm(4,5,t)*(1-sm(12,13,t))}}),
  maleg:leg4('marha',{T:16,s:24,ter:.55,le:{y:.06,ab:.55,e:.34,p:[0,-.01,0],r:.015,ch:.035},cs:[[1.5,1.2],[5.0,-1.2],[8.8,1.1],[13.0,-1]],tep:.95}),
  mainni:leg4('marha',{T:14,s:25,ter:.6,le:{y:-.02,ab:.50,e:.36,p:[0,-.02,0],r:.02,ch:.06},cs:[[2.0,1],[6.4,-1.1],[10.4,1]],tep:.7,rant:.35,old:[[0,.05],[7,-.06]],fel:[[0,1],[9.2,.35],[12.0,1]]}),
  juall:all4('juh',{T:12,s:26,pih:.15,nez:[[0,[.1,0]],[2.2,[.8,-.05]],[4.0,[.1,.1]],[6.4,[-.75,0]],[8.8,[-.1,.12]]],dn:.4,cs:[],m(t,q,h,x){q.hd[2]+=.04*sin(TAU*round(12*1.6)*t/12)}}),
  juleg:leg4('juh',{T:13,s:27,le:{y:.035,ab:.62,e:.19,p:[0,-.012,0],r:.03,ch:.10},tep:1.7,ter:.6,old:[[0,.35],[2.4,-.25],[5.0,.30],[7.4,-.35],[11.4,.15]]}),
  // kutya: figyel, liheg, csóválja a farkát
  kuall:all4('kutya',{T:11,s:28,pih:.05,lel:1,nez:[[0,[.1,-.1]],[1.8,[.85,-.05]],[3.6,[-.05,.15]],[5.4,[-.9,-.05]],[7.6,[.3,-.2]],[9.4,[0,0]]],dn:.3,m(t,q){const w=sin(TAU*round(11*2.6)*t/11)*(.35+.65*sm(3.4,4,t)*(1-sm(7.6,8.4,t)));q.t1=[0,.55*w,.10*w];q.t2=[0,.45*w,.2*w];q.r[1]+=.02*w;q.hd[0]+=.018*sin(TAU*round(11*2.2)*t/11)}})
});
// --- madarak. A lábszáruk egyenes, a talp a földön marad
const MD={lud:{pb:[0,.27,0],n1:[0,.345,.17],n2:[0,.50,.20],hd:[0,.605,.225],mu:[0,.612,.35],x:.05,H:[.21,0],A:[.02,.01],w:[.325,.45,.43,.585,.575,.605]},tyuk:{pb:[0,.215,0],n1:[0,.255,.095],n2:[0,.315,.128],hd:[0,.352,.137],mu:[0,.360,.212],x:.031,H:[.155,.02],A:[.02,.025],w:[.235,.285,.30,.335,.340,.358]}};
const borM=s=>(pt,a,b,x,y,z)=>{const w=s.w;if(pt===1||pt===2){const l=LB+(pt-1)*3;return[l,l+1,0,y<.026?1:0,0]}if(pt===9)return y<(w[2]+w[3])/2?[HB,N1,N2,sm(w[0],w[1],y),sm(w[2],w[3],y)]:[N1,N2,HD,sm(w[2],w[3],y),sm(w[4],w[5],y)];if(pt===8)return[HD,0,0,0,0];return[HB,0,0,0,0]};
const madar=s=>(q,FAR)=>{const M=Array(BN).fill(ZERO),J=(A,o,r,e)=>mm(A,about(o,rot(...(r||[0])),e?add(o,e):o)),nd=norm(sub(s.hd,s.n1)),e=q.e?mul(nd,q.e/2):null;M[0]=rot(0);M[HB]=about(s.pb,rot(...(q.r||[0])),add(s.pb,q.p||[0,0,0]));M[N1]=J(M[HB],s.n1,q.n1);M[N2]=J(M[N1],s.n2,q.n2,e);M[HD]=J(M[N2],s.hd,q.hd,e);
  (q.F||[]).forEach((f,i)=>{const sx=i?1:-1,x=s.x*sx,l=LB+i*3,H=[x,...s.H],A=[x,...s.A],pa=mm([[1,0,0],[0,1,0],[0,0,1],[f.x||0,f.y||0,f.z||0]],about([x,0,.05],rot(f.a||0,f.ki||0))),H1=at(M[HB],H),A1=at(pa,A);M[l]=csont(H,A,[1,0,0],H1,A1,[1,0,0]);M[l+1]=pa});return M};
const keresM=(s,{y,ab,e=0,p=[0,0,0],r=0,m=.55})=>{let a=0,b=3.2;const v=madar(s),f=x=>{const q={p,r:[r],n1:[x*m],n2:[x*(1-m)],hd:[ab-(x+r)],e};return[at(v(q)[HD],s.mu)[1],q]};for(let i=0;i<26;i++){const c=(a+b)/2;f(c)[0]>y?a=c:b=c}return f((a+b)/2)[1]};
// totyogás: a súly mindig a talajon lévő láb fölé billen, a fej közben egyenesen marad; a tyúk feje lépésenként előrelök, majd megáll a levegőben
const jarM=(k,{L,du=.62,li,rl,yw,lok=0,y=0})=>{const s=MD[k];return{T:1,fps:24,L,g:1,solve:madar(s),f:()=>u=>{const F=[0,1].map(i=>{const p=pata(u-i*.5,{L,du,li,ar:.9});return{z:p.z,y:p.y,a:p.a,x:(i?-1:1)*s.x*.35}}),v=sin(TAU*(u-.05)),c=cos(TAU*u),h=(u*2+.12)%1,z=lok*(h<.35?mix(-.5,.5,sm(0,.35,h)):mix(.5,-.5,(h-.35)/.65));return{p:[-.012*v*(rl/.12),y+.006*cos(2*TAU*(u-.3)),0],r:[0,yw*c,-rl*v],n1:[.5*z/.1*.3,-yw*.6*c,rl*.6*v],n2:[-.5*z/.1*.3,-yw*.4*c,rl*.4*v],hd:[0,0,0],e:0,F}}}};
CLIPS.lujar=jarM('lud',{L:.40,li:.035,rl:.12,yw:.13});CLIPS.lujar_=jarM('lud',{L:.05,li:.025,rl:.08,yw:.05});CLIPS.tyjar=jarM('tyuk',{L:.27,li:.040,rl:.05,yw:.06,lok:.045});CLIPS.tyjar_=jarM('tyuk',{L:.04,li:.025,rl:.03,yw:.03,lok:.02});
const allM=(k,o)=>{const s=MD[k],T=o.T;return{T,fps:o.fps||12,solve:madar(s),f(){const g=tart(T,o.nez,o.dn||.3),D=o.le&&keresM(s,o.le),K=D?tart(T,o.fel,o.df||.4):()=>0,n1=el(T,o.s),N=round(T*(o.tep||2)),x=o.old?tart(T,o.old,.5):()=>0;return t=>{const[a,e]=g(t),d=K(t),b=pow(max(0,sin(TAU*N*t/T)),2)*(d>.85?1:0),q={p:[.004*n1(t),(D?D.p[1]*d:0),0],r:[(D?D.r[0]*d:0)+.01*n1(t),x(t)*.3,.015*n1(t)],n1:[(D?D.n1[0]*d:0)+e*.4-b*(o.cs??.12),a*.45*(1-d)+x(t)*.6*d,0],n2:[(D?D.n2[0]*d:0)+e*.3-b*(o.cs??.12)*.6,a*.35*(1-d)+x(t)*.3*d,0],hd:[(D?D.hd[0]*d:0)+e*.3+b*.1,a*.35,0],e:(o.le?.e||0)*d,F:[{},{}]};o.m?.(t,q);return q}}}};
Object.assign(CLIPS,{
  luall:allM('lud',{T:12,s:31,nez:[[0,[.2,0]],[1.7,[1.0,.05]],[3.5,[-.2,-.1]],[5.2,[-1.1,.05]],[7.4,[.1,.1]],[9.2,[.7,-.05]]],dn:.35}),
  luleg:allM('lud',{T:12,s:32,fps:16,nez:[[0,[0,0]],[8.4,[.6,-.1]],[9.7,[-.5,0]]],le:{y:.025,ab:.55,e:.03,r:.16,p:[0,-.01,0]},fel:[[0,1],[8.0,0],[10.9,1]],old:[[0,.3],[2.0,-.3],[4.1,.4],[6.2,-.2],[10.9,.1]],tep:2.4,cs:.07}),
  // vízen: ringatózik, néha a csőrét a vízbe mártja
  luusz:allM('lud',{T:12,s:33,nez:[[0,[.1,0]],[2.2,[.9,.02]],[4.4,[0,.05]],[8.6,[-.9,0]],[10.6,[-.1,0]]],dn:.5,le:{y:.10,ab:.45,r:.10,p:[0,0,0]},fel:[[0,0],[5.6,1],[6.5,0]],tep:2,cs:.05,m(t,q){q.p[1]+=.008*sin(TAU*4*t/12);q.r[0]+=.03*sin(TAU*4*t/12+1);q.r[2]+=.04*sin(TAU*3*t/12);q.r[1]+=.12*sin(TAU*t/12)}}),
  tyall:allM('tyuk',{T:10,s:34,fps:16,nez:[[0,[.3,0]],[.9,[-.6,.05]],[1.8,[.8,0]],[2.6,[.2,-.2]],[3.9,[-1.0,.05]],[4.8,[-.2,0]],[5.9,[.9,.1]],[7.0,[-.4,-.1]],[8.4,[.1,.1]]],dn:.12}),
  // kapar egyet-kettőt, hátralép, aztán csipeget
  tykap:allM('tyuk',{T:9,s:35,fps:20,nez:[[0,[.2,0]],[1.0,[-.7,0]],[4.9,[.8,0]],[5.7,[-.3,0]]],dn:.12,le:{y:.012,ab:.75,e:.05,r:.50,p:[0,-.012,0]},fel:[[0,0],[1.5,1],[4.7,0],[6.4,1],[8.6,0]],df:.22,old:[[0,.1],[2.6,-.35],[6.4,.3]],tep:2.7,cs:.30,m(t,q){for(const[a,i]of[[.35,0],[.80,0],[5.35,1],[5.85,1]]){const x=(t-a)/.40;if(x>0&&x<1){const f=q.F[i],v=sin(PI*x);f.z=x<.35?.06*sm(0,.35,x):mix(.06,-.07,sm(.35,.75,x))*(1-sm(.85,1,x));f.y=.04*(x<.35?sin(PI*x/.35*.5):max(0,1-(x-.35)/.2))+.02*sm(.75,.9,x)*(1-sm(.9,1,x));f.a=.4*v;q.p[0]+=(i?-1:1)*.008*v;q.r[0]+=.12*v}}}})
});
// melyik fajta melyik mozdulattal áll, legel, jár
export const ALLAT={lo:['loall','loleg','lojar'],lof:['loall','loleg','lojar'],marha:['maall','maleg','majar'],tarka:['maall','maleg','majar'],juh:['juall','juleg','jujar'],kutya:['kuall','kuall','kufut'],lud:['luall','luleg','lujar'],tyuk:['tyall','tykap','tyjar']};
export const bor=k=>MD[k]?borM(MD[k]):bor4(SP[k]);
