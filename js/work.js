// Munkamozdulatok: döngölés, lapátolás, sártaposás, tapasztás, falazás, téglaadogatás, sulykolás, öblítés, terítés.
// Minden mozdulatsor egy függvény: az időből testtartást, kéz- és lábhelyet, szerszámhelyzetet ad. A könyököt és a térdet két csontos
// ízületszámítás találja meg. A csontok helyét előre, képkockánként egy adatképbe írjuk; a csúcsponti árnyaló onnan olvassa (people.js, WORK).
// Az alak előre, a +z felé néz; jobb keze a -x, bal keze a +x oldalon van. Hossz méterben, szög radiánban, idő másodpercben.
import * as THREE from 'three';
const {sin,cos,abs,max,min,sqrt,atan2,asin,floor,round,pow,PI}=Math,G=9.81;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>sqrt(dot(a,a)),norm=a=>mul(a,1/(len(a)||1)),lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// helyzet: [x tengely, y tengely, z tengely, eltolás]
const turnV=(M,v)=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]],at=(M,p)=>add(turnV(M,p),M[3]),mm=(A,B)=>[turnV(A,B[0]),turnV(A,B[1]),turnV(A,B[2]),at(A,B[3])];
// előre hajlás, balra fordulás, jobbra dőlés
const rot=(p,y=0,r=0)=>{const a=cos(p),b=sin(p),c=cos(y),d=sin(y),e=cos(r),f=sin(r),Y=[[c,0,-d],[0,1,0],[d,0,c],[0,0,0]],X=[[1,0,0],[0,a,b],[0,-b,a],[0,0,0]],Z=[[e,f,0],[-f,e,0],[0,0,1],[0,0,0]];return mm(mm(Y,X),Z)};
const spin=w=>{const a=len(w);if(a<1e-6)return[[1,0,0],[0,1,0],[0,0,1],[0,0,0]];const[x,y,z]=mul(w,1/a),c=cos(a),s=sin(a),k=1-c;return[[c+x*x*k,y*x*k+z*s,z*x*k-y*s],[x*y*k-z*s,c+y*y*k,z*y*k+x*s],[x*z*k+y*s,y*z*k-x*s,c+z*z*k],[0,0,0]]};
const about=(c,R,to=c)=>[R[0],R[1],R[2],sub(to,turnV(R,c))];
// a nyugalmi tengelyek és pont áthelyezése az újba
const bind=(B0,o0,B,o)=>{const c=j=>[0,1,2].map(i=>B[0][i]*B0[0][j]+B[1][i]*B0[1][j]+B[2][i]*B0[2][j]),R=[c(0),c(1),c(2)];return[...R,sub(o,turnV(R,o0))]};
const basis=(u,h)=>[u,cross(h,u),h],ZERO=[[0,0,0],[0,0,0],[0,0,0],[0,-9,0]];
const scaled=(M,k)=>[mul(M[0],k[0]??k),mul(M[1],k[1]??k),mul(M[2],k[2]??k),M[3]];
// z irány és felfelé mutató segédirány
const face=(z,up,o)=>{z=norm(z);const x=norm(cross(up,z));return[x,cross(z,x),z,o]};
// időkulcsok: [idő, érték vagy értékek, 1 ha ütközés: gyorsulva érkezik]. A szélső helyzetekben megáll, köztük lendületes
export function track(T,k){const n=k.length,vec=Array.isArray(k[0][1]),v=(i,c)=>vec?k[i][1][c]:k[i][1],D=vec?k[0][1].length:1,h=k.map((_,i)=>((k[(i+1)%n][0]-k[i][0])%T+T)%T||T),I=[],O=[];
  for(let i=0;i<n;i++){I[i]=[];O[i]=[];const p=(i+n-1)%n,q=(i+1)%n;for(let c=0;c<D;c++){const a=(v(i,c)-v(p,c))/h[p],b=(v(q,c)-v(i,c))/h[i];if(k[i][2]){I[i][c]=2*a;O[i][c]=0}else I[i][c]=O[i][c]=a*b<=0?0:3*(h[p]+h[i])/((2*h[i]+h[p])/a+(h[i]+2*h[p])/b)}}
  return t=>{t=((t%T)+T)%T;let i=n-1;for(let j=0;j<n;j++)if(k[j][0]<=t+1e-9)i=j;let e=t-k[i][0];if(e<-1e-6)e+=T;const q=(i+1)%n,u=max(0,e)/h[i],u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=u3-2*u2+u,d=u3-u2,o=[];for(let c=0;c<D;c++)o[c]=a*v(i,c)+b*h[i]*O[i][c]+(1-a)*v(q,c)+d*h[i]*I[q][c];return vec?o:o[0]}}
// --- csontok
const R0=0,PEL=1,CH=2,HE=3,ARM=4,LEG=10,TO=16,PA=17,PB=18,SK=19,CL=21,NC=7,BN=CL+NC,CAPE=CL+NC-1;
// bőrözés: testrész, súlyok, hely -> [három csont, két súly]
// mode: ride a nyeregben, ul ülve. A köpeny alja külön csont, a háton és a csípőn fekszik
export function skin(pt,w1,w2,x,Y,kn,gown,mode){if(pt===0){return[PEL,CH,0,sm(.97,1.27,Y),0]}
  if(pt===1||pt===2){const t=pt===1?LEG:LEG+3;return[PEL,t,t,sm(.97,.80,Y),0]}
  if(pt===5||pt===6){const t=pt===5?LEG:LEG+3;return[PEL,t,t+1,w1,w2]}
  if(pt===7||pt===8){const t=pt===7?ARM:ARM+3;return[CH,t,t+1,w1,w2]}
  if(pt===9)return[CH,HE,HE,w1,0];
  if(pt===10)return[CH,CAPE,R0,sm(1.38,1.02,Y),mode==='ride'?0:.7*sm(1.0,.55,Y)];
  if(pt===25)return[CH,0,0,0,0];if(pt===27)return[PEL,0,0,0,0];
  if(pt===11||pt===12){if(kn)return[PEL,R0,R0,sm(.99,.72,Y),0];if(mode==='ride')return[PEL,0,0,0,0];if(mode==='ul')return[PEL,SK,SK+1,sm(1.0,.90,Y),sm(.60,.50,Y)];const w=gown?sm(.99,.62,Y):sm(.985,.87,Y),l=gown?sm(-.17,.17,x):sm(-.07,.07,x),q=w*l,b=gown?[SK,SK+1]:[LEG,LEG+3];return[PEL,...b,q<.999?w*(1-l)/(1-q):0,q]}
  if(pt===17||pt===18)return[pt===17?ARM+2:ARM+5,0,0,0,0];
  if(pt===19||pt===20)return[pt===19?LEG+2:LEG+5,0,0,0,0];
  if(pt===21)return[TO,0,0,0,0];if(pt===23)return[PA,0,0,0,0];if(pt===24)return[PB,0,0,0,0];
  if(pt===30){const i=min(NC-2,floor(w1*(NC-1)));return[CL+i,CL+i+1,0,w1*(NC-1)-i,0]}
  if(pt>30&&pt<31+NC)return[CL+pt-31,0,0,0,0];
  return[R0,0,0,0,0]}
// két csont: S-ből T-be, a hajlat a pole felé áll; n: a hajlás tengelye
function reach(S,T,a,b,pole){let u=sub(T,S),L=len(u);u=mul(u,1/L);const M=(a+b)*.9992,far=max(0,L-M);L=clamp(L,abs(a-b)+.002,M);const x=(a*a-b*b+L*L)/(2*L),h=sqrt(max(0,a*a-x*x)),p=norm(add(pole,u,-dot(pole,u)));return{J:add(add(S,u,x),p,h),E:add(S,u,L),n:cross(p,u),far}}
// nyugalmi méretek (people.js 'all' tartás)
function rest(o){const f=o.fem?.94:1,D=o.kneel?.44:0,z=o.fem?.90:1,side=s=>{const P=(x,y,zz)=>[x*f*s,y-D,zz],A=P(.172,1.395,-.006),E=P(.221,1.135,-.018),F=P(.232,1.0,.026),W=P(.236,.885,.074),d=norm(sub(W,F)),n0=[-s,0,0],n=norm(add(n0,d,-dot(n0,d))),th=mul(cross(d,n),-s),h=norm(cross(sub(E,A),sub(W,E))),H=[s*.082,.93-D,0],K=[s*.092,.52-D,.010],N=[s*.097,.06-D,-.004],hl=norm(cross(sub(K,H),sub(N,K)));
    return{s,A,E,W,d,n,th,B1:basis(norm(sub(E,A)),h),B2:basis(norm(sub(W,E)),h),B3:[d,n,th],a:len(sub(E,A)),b:len(sub(W,E)),H,K,N,L0:basis(norm(sub(N,H)),[1,0,0]),L1:basis(norm(sub(K,H)),hl),L2:basis(norm(sub(N,K)),hl),la:len(sub(K,H)),lb:len(sub(N,K))}};return{z,D,R:side(-1),L:side(1),hip:[0,.95-D,-.005],back:[0,1.08-D,-.02],neck:[0,1.47-D,-.015],eye:[0,1.62-D,.09]}}
// ízületi szögekkel megadott kar: [váll előre, váll oldalra, könyök, felkar befelé fordul, tenyér lefelé, csukló] -> váll, könyök, csukló, irányok
const szogek=(R,Ch,[a,b,c,v,w=.25,k=.08])=>{const s=R.s,ca=cos(a),sa=sin(a),V=(x,y,z)=>turnV(Ch,[x,y*ca+z*sa,z*ca-y*sa]),U=V(s*sin(b),-cos(b),0),I=V(-s*cos(b),-sin(b),0),Fo=add(mul(V(0,0,1),cos(v)),I,sin(v)),D=norm(add(mul(U,cos(c)),Fo,sin(c))),h=norm(cross(U,Fo)),n0=add(mul(h,s*cos(w)),cross(D,h),sin(w)),d=norm(add(mul(D,cos(k)),n0,sin(k))),n=norm(add(n0,d,-dot(n0,d))),S=at(Ch,add(R.A,[0,.05*max(0,U[1]+.15),0])),J=add(S,U,R.a);return{S,J,E:add(J,D,R.b),U,D,h,d,n}};
let FAR=[];// ahová a kéz vagy a láb nem ér el: ellenőrzéshez
// egy testtartás csontjai. p: {root, hip:[x,y,z], pel, bend:[előre, balra, dőlés], look|hd, F:[jobb, bal láb], H:[jobb, bal kéz], T, A, B, C}
function solve(p,r,kn){const M=Array(BN).fill(ZERO),root=p.root||about([0,0,0],rot(0));let Pe=mm(root,about(r.hip,rot(...(p.pel||[0])),add(r.hip,p.hip||[0,0,0]))),Ch=mm(Pe,about(r.back,rot(...(p.bend||[0]))));
  for(let j=0;j<12;j++){let w=[0,0,0];const c=at(Pe,r.hip);for(const i of[0,1]){const h=p.H?.[i];if(!h||h.f||h._f||h.c!=null)continue;const R=i?r.L:r.R,S=at(Ch,R.A),v=sub(h.p,S),L=len(v),e=L-(R.a+R.b)*.97-.075*r.z-.012;if(e>0){const q=sub(S,c);w=add(w,cross(q,v),.8*e/L/dot(q,q))}}if(len(w)<1e-5)break;const A=mm(about(c,spin(mul(w,.45))),Pe),B=mm(about(c,spin(mul(w,.45))),Ch);Pe=A;Ch=mm(about(at(A,r.back),spin(mul(w,.75))),B)}
  M[R0]=root;M[PEL]=Pe;M[CH]=Ch;
  // fej: egy pontra néz, a nyak határain belül
  {let h=p.hd||[0,0,0];if(p.look){const e=at(Ch,r.eye),q=sub(p.look,e),l=norm([dot(q,Ch[0]),dot(q,Ch[1]),dot(q,Ch[2])]);h=[clamp(-asin(l[1])*.9,-.65,.85),clamp(atan2(l[0],max(l[2],.12))*.85,-1.1,1.1),h[2]||0]}M[HE]=mm(Ch,about(r.neck,rot(...h)))}
  for(const i of[0,1]){const R=i?r.L:r.R,s=R.s,q=ARM+i*3;let h=p.H?.[i];
    if(h?.c!=null){const B=M[h.c];h={...h,p:at(B,h.p),d:h.d&&turnV(B,h.d),n:h.n&&turnV(B,h.n),ax:h.ax&&turnV(B,h.ax)}}
    // félúton a lógó kar és a célpont között
    if(h?._f){const f=szogek(R,Ch,h._f),x=h._x;h={...h,p:lerp(add(add(f.E,f.d,(h.u??.085)*r.z),f.n,(h.g??.018)*r.z),h.p,x),d:norm(lerp(f.d,h.d,x)),n:norm(lerp(f.n,h.n,x)),e:lerp([s*.62,-.70,-.35],h.e||[s*.62,-.70,-.35],x)}}
    if(h?.f){const{S,J,E,U,D,h:o,d,n}=szogek(R,Ch,h.f);M[q]=bind(R.B1,R.A,basis(U,o),S);M[q+1]=bind(R.B2,R.E,basis(D,o),J);M[q+2]=bind(R.B3,R.W,[d,n,mul(cross(d,n),-s)],E);h=0}
    if(h===0);else if(h){const t=[dot(sub(h.p,at(Ch,R.A)),Ch[0]),dot(sub(h.p,at(Ch,R.A)),Ch[1]),dot(sub(h.p,at(Ch,R.A)),Ch[2])],u=norm(t),o=[-s*.03*max(0,-s*u[0]),.05*max(0,u[1]+.15),.045*max(0,u[2])*sm(.3,.55,len(t))],S=at(Ch,add(R.A,o)),pole=turnV(Ch,h.e||[s*.62,-.70,-.35]);let d,n,th,W,k,f=norm(sub(h.p,S));
      for(let j=0;j<6;j++){if(h.d){d=norm(h.d);n=norm(add(h.n,d,-dot(h.n,d)));th=mul(cross(d,n),-s)}else{const a=norm(h.ax);d=norm(add(f,a,-dot(f,a)*(1-(h.k??.35))));th=norm(add(a,d,-dot(a,d)));n=mul(cross(th,d),-s)}
        W=add(add(h.p,d,-(h.d?h.u??.085:.076)*r.z),n,-(h.d?h.g??.018:.026)*r.z);k=reach(S,W,R.a,R.b,pole);if(h.d)break;f=norm(sub(k.E,k.J))}
      if(k.far>.004)FAR.push([i?'bal kéz':'jobb kéz',k.far]);M[q]=bind(R.B1,R.A,basis(norm(sub(k.J,S)),k.n),S);M[q+1]=bind(R.B2,R.E,basis(norm(sub(k.E,k.J)),k.n),k.J);M[q+2]=bind(R.B3,R.W,[d,n,th],k.E)}else M[q]=M[q+1]=M[q+2]=Ch;
    // láb: a talp helye, elfordulása, sarokemelése
    const F=p.F?.[i],l=LEG+i*3;if(kn||!F){M[l]=M[l+1]=M[l+2]=M[SK+i]=root;continue}const bx=[s*.097,0,.10],Fm=mm(root,mm(about([s*.097,0,0],rot(0,F.y||0),F.p),about(bx,rot(F.a||0)))),An=at(Fm,R.N),Hp=at(Pe,R.H),K=reach(Hp,An,R.la,R.lb,add(turnV(Fm,[0,0,1]),turnV(root,[s*(F.o??.12),0,0])));if(K.far>.004)FAR.push([i?'bal láb':'jobb láb',K.far]);M[l]=bind(R.L1,R.H,basis(norm(sub(K.J,Hp)),K.n),Hp);M[l+1]=bind(R.L2,R.K,basis(norm(sub(K.E,K.J)),K.n),K.J);M[l+2]=Fm;{const u=norm(add(norm(sub(K.E,Hp)),norm(sub(K.J,Hp)),.75)),x=norm(add(K.n,u,-dot(K.n,u)));M[SK+i]=bind(R.L0,R.H,basis(u,x),Hp)}}
  // köpeny: a nyaktól a derékig a háton fekszik; cape: [hátra lengés, oldalra]
  {const a=at(Ch,[0,1.42-r.D,-.03]),y=norm(sub(a,at(Pe,[0,.95-r.D,-.03]))),x=norm(add(Ch[0],y,-dot(Ch[0],y))),k=p.cape||[0,0];M[CAPE]=about([0,1.42-r.D,-.03],mm([x,y,cross(x,y),[0,0,0]],rot(...[k[0],0,k[1]])),a)}
  // ülő szoknya: a két comb és a két lábszár közepe
  if(p.ul){const m=(a,b)=>[0,1,2,3].map(j=>j<3?norm(lerp(a[j],b[j],.5)):null),t=m(M[LEG],M[LEG+3]),l=m(M[LEG+1],M[LEG+4]),c=(A,B,q)=>lerp(at(A,[-q[0],q[1],q[2]]),at(B,q),.5),h0=[.082,.93,0],k0=[.092,.52,.010];M[SK]=about([0,.93,0],t,c(M[LEG],M[LEG+3],h0));M[SK+1]=about([0,.52,.010],l,c(M[LEG+1],M[LEG+4],k0))}
  // szerszám: helyzet, vagy {h: melyik kéz markolja, m: helyzete a marokban}, vagy a kész csontokból számolva
  const put=(b,q)=>{if(!q)return;if(typeof q==='function')q=q(M);else if(q.h!=null){const R=q.h?r.L:r.R,g=[cross(R.th,R.d),R.th,R.d,add(add(R.W,R.d,.076*r.z),R.n,.026*r.z)];q=mm(mm(M[ARM+2+q.h*3],g),q.m||[[1,0,0],[0,1,0],[0,0,1],[0,0,0]])}M[b]=q};
  p.C?.forEach((c,j)=>M[CL+j]=c);put(TO,p.T);put(PA,p.A);put(PB,p.B);return M}
// markolás a szerszám egy pontján: hely, nyélirány (a hüvelykujj felé), ferdeség
const grip=(T,p,ax,o={})=>({p:at(T,p),ax:turnV(T,ax),...o});
const HID=[[0,0,0],[0,0,0],[0,0,0],[0,.02,.3]];
// lengő anyag: a kéztől induló láncszemek. c: {T, L hossz, hold(t) a kézben fogott él, drag, water a víz színe, flow az áramlás, floor a talaj, rub, air(t) légmozgás}. Egy teljes kör a bemelegítés, a második marad meg
function chain(c,n){const L=c.L/(NC-1),dt=1/120,N=round(c.T*30),out=[],F=NC*3,P=new Float64Array(F),Q=new Float64Array(F),k1=c.drag??.962,air=c.air,wl=c.water??-9;
  for(let k=-N;k<N;k++)for(let j=0;j<4;j++){const t=((k+(j+1)/4)/30%c.T+c.T)%c.T,h=c.hold(t).p;if(k===-N&&!j)for(let i=0;i<NC;i++)for(let a=0;a<3;a++)P[i*3+a]=Q[i*3+a]=h[a]-(a===1?L*i:0)+(a===2?.02*i:0);
    const A=air?.(t),gx=A?A[1]:0;for(let a=0;a<3;a++){Q[a]=P[a];P[a]=h[a]}
    for(let i=3;i<F;i+=3){let vx=P[i]-Q[i],vy=P[i+1]-Q[i+1],vz=P[i+2]-Q[i+2];Q[i]=P[i];Q[i+1]=P[i+1];Q[i+2]=P[i+2];let x=P[i]-P[i-3],y=P[i+1]-P[i-2],z=P[i+2]-P[i-1];const l=1/(sqrt(x*x+y*y+z*z)||1);x*=l;y*=l;z*=l;const b=(vx*x+vy*y+vz*z)*(.996-k1);vx=vx*k1+x*b;vy=vy*k1+y*b;vz=vz*k1+z*b;
      if(P[i+1]<wl+.03){vx+=(c.flow[0]*dt-vx)*.10;vy+=(c.flow[1]*dt-vy)*.10+(wl+.012-P[i+1])*.05;vz+=(c.flow[2]*dt-vz)*.10}else{vy-=G*dt*dt;if(gx){vx+=(A[0][0]*dt-vx)*gx;vy+=(A[0][1]*dt-vy)*gx;vz+=(A[0][2]*dt-vz)*gx}}P[i]+=vx;P[i+1]+=vy;P[i+2]+=vz}
    for(let q=0;q<10;q++){for(let i=3;i<F;i+=3){const x=P[i]-P[i-3],y=P[i+1]-P[i-2],z=P[i+2]-P[i-1],l=sqrt(x*x+y*y+z*z)||1e-6,e=(l-L)/l*(i===3?1:.5);P[i]-=x*e;P[i+1]-=y*e;P[i+2]-=z*e;if(i>3){P[i-3]+=x*e;P[i-2]+=y*e;P[i-1]+=z*e}}
      for(let i=3;i<F;i+=3){if(P[i+1]<c.floor){P[i+1]=c.floor;if(c.rub){Q[i]+=(P[i]-Q[i])*c.rub;Q[i+2]+=(P[i+2]-Q[i+2])*c.rub}}if(c.body&&P[i+1]<1&&abs(P[i])<.30&&P[i+2]<c.body)P[i+2]=c.body}}
    if(k>=-1&&k<N-1&&j===3)out[k+1]=Array.from({length:NC},(_,i)=>[P[i*3],P[i*3+1],P[i*3+2]]);if(k===N-1&&j===3)c.gap=max(...out[0].map((p,i)=>len(sub(p,[P[i*3],P[i*3+1],P[i*3+2]]))))}
  // csontok: a láncszemek helye, a szélesség iránya a kézben fogott él iránya
  return out.map((P,k)=>{const h=c.hold(k/30);return P.map((p,i)=>{const z=norm(sub(P[min(NC-1,i+1)],P[max(0,i-1)]));let x=c.side?c.side(h.x,i/(NC-1)):h.x;x=norm(add(x,z,-dot(x,z)));return[x,cross(z,x),z,p]})})}
// --- mozdulatsorok. f() egyszer fut le, és egy t -> testtartás függvényt ad vissza
const feet=(w,a,b,ya=.25,yb=ya)=>[{p:[-w,0,a],y:-ya},{p:[w,0,b],y:yb}];
export const CLIPS={
  // döngölő a zsaludeszkák között: két kézzel felemeli, majd leejti a bunkós fát; közben lép vele odébb
  dongol:{T:5.2,f(){const T=5.2,P=[[-.03,.53],[-.09,.61],[.01,.60],[-.05,.52]],a=[],b=[];for(let i=0;i<4;i++){const t=i*1.3;a.push([t,0],[t+.62,.38],[t+.74,.40],[t+1.02,0,1],[t+1.10,.016],[t+1.17,0,1]);b.push([t+.16,P[(i+3)%4]],[t+.80,P[i]])}const h=track(T,a),p=track(T,b);
    return t=>{const y=h(t),l=clamp(h(t+.09)/.40),b=1-l,[x,z]=p(t),M=about([0,0,0],rot(.05*b-.02*l,0,x*.2),[x,y,z]);return{hip:[x*.35,-.165*b-.012*l,-.075*b],pel:[.21*b+.02,0],bend:[.26*b-.07*l,x*.8],look:[x,.30,1.25],F:feet(.10,-.13,.10,.12),T:M,H:[grip(M,[0,1.16,0],[0,1,0],{e:[-.85,-.45,-.15]}),grip(M,[0,.86,0],[0,1,0],{e:[.85,-.5,-.15]})]}}}},
  // lapátolás: beleszúr a kupacba, kiemeli, elfordul és balra eldobja; a föld röptében szétesik
  lapat:{T:3.8,f(){const T=3.8,L=1.19,b=track(T,[[0,[-.02,.40,.92]],[.42,[.0,.27,1.20],1],[.95,[.06,.58,1.10]],[1.36,[.26,.86,1.06]],[1.74,[.94,1.22,.72]],[2.02,[1.10,1.30,.46]],[2.85,[.42,.82,1.0]],[3.42,[.0,.60,.84]]]),h=track(T,[[0,[-.28,.95,-.04]],[.42,[-.25,.80,.16]],[.95,[-.26,.76,.03]],[1.36,[-.25,.90,.0]],[1.76,[-.02,1.02,.14]],[2.08,[.05,1.04,.12]],[2.85,[-.18,1.03,.0]],[3.42,[-.28,1.04,-.10]]]),ro=track(T,[[0,0],[1.50,0],[1.80,-.85],[2.1,-1.2],[2.9,-.25],[3.4,0]]),
      bo=track(T,[[0,[-.10,.30,.40,-.10,-.06]],[.42,[-.155,.40,.52,-.10,-.08]],[.95,[-.165,.30,.42,-.02,0]],[1.36,[-.08,.15,.27,.16,.16]],[1.76,[-.035,.05,.12,.46,.60]],[2.1,[-.04,.04,.12,.52,.66]],[2.9,[-.05,.12,.20,.16,.14]],[3.42,[-.08,.24,.34,-.10,-.08]]]),dx=track(T,[[0,-.03],[.42,.0],[.95,-.02],[1.85,.07],[2.3,.07],[3.2,-.05]]);
    const tool=t=>{const B=b(t),H=h(t),z=norm(sub(B,H)),M=face(z,[0,1,0],add(B,z,-L)),r=ro(t),c=cos(r),s=sin(r);return[add(mul(M[0],c),M[1],s),add(mul(M[1],c),M[0],-s),M[2],M[3]]},rel=1.72,FL=.56,on=(M,o)=>at(M,[o[0],.024+o[1],L+o[2]]),Mr=tool(rel),v0=add(mul(sub([2.0,1.32,.30],on(Mr,[0,0,0])),1/FL),[0,G*FL/2,0]);
    // hét csomó: a lapáton egy halom, a levegőben mind a maga útján száll, így szétterül
    const cs=Array.from({length:NC},(_,j)=>{const a=j*PI/3+.3,h=k=>{const x=sin(j*12.9+k*78.2)*4375.5;return x-floor(x)-.5};return{o:j?[.062*cos(a),0,.070*sin(a)]:[0,.016,0],v:[.60*h(1),.70*h(2),.50*h(3)]}});
    return t=>{const M=tool(t),[dy,pp,bp,py,by]=bo(t),q=t-rel,C=cs.map(({o,v})=>t>.38&&t<=rel?scaled([M[0],M[1],M[2],on(M,o)],sm(.36,.62,t)):q>0&&q<FL?scaled([Mr[0],Mr[1],Mr[2],add(add(on(Mr,o),add(v0,v),q),[0,-G/2*q*q,0])],(1+.7*q)*(1-sm(FL-.07,FL,q))):HID);
      return{hip:[dx(t),dy,-.02],pel:[pp,py],bend:[bp,by,-.05],look:lerp(b(t),[2.2,1.1,.4],sm(1.3,1.7,t)*(1-sm(2.1,2.6,t))),F:feet(.19,-.17,.20,.35,.45),T:M,C,H:[grip(M,[0,0,.07],[0,0,1],{e:[-.7,-.3,-.65],k:.5}),grip(M,[0,0,.54],[0,0,1],{e:[.75,-.6,-.1],k:.4})]}}}},
  // sártaposás: mezítláb körbejár a gödörben, magasra húzza ki a lábát
  tapos:{T:9.6,f(){const T=9.6,N=12,D=T/N,r=.52,TH=t=>t/T*2*PI,pos=t=>[r*cos(TH(t)),0,-r*sin(TH(t))],yaw=t=>TH(t)+PI,spot=(t,s)=>{const y=yaw(t);return add(pos(t),turnV(rot(0,y),[s*.105,-.05,.02]))};
    // a jobb láb a páros, a bal a páratlan lépésben lendül; k: hányadik kör
    const foot=(t,i)=>{const C=2*D,o=i*D,k=floor((t-o)/C),u=(t-o)/C-k,sw=.44,s=i?1:-1,m=j=>o+j*C+C*(sw+1)/2,a=spot(m(k-1),s),b=spot(m(k),s),ya=yaw(m(k-1)),yb=yaw(m(k));if(u>=sw)return{p:b,y:yb+s*.12};const w=u/sw,e=sm(.12,.92,w),p=lerp(a,b,e);p[1]+=.21*pow2(sin(PI*clamp(w*1.04)));return{p,y:mix(ya,yb,e)+s*.12,a:.55*sin(PI*clamp(w*1.5))*(w<.67?1:0)}};
    return t=>{const c=t/(2*D),q=2*PI*(c-.22),y=yaw(t),sway=cos(q),root=about([0,0,0],rot(0,y),pos(t)),lift=.5-.5*cos(2*q),X=v=>at(root,v),V=v=>turnV(root,v);const F=[foot(t,0),foot(t,1)].map(f=>f);const inv=[0,1].map(i=>{const f=F[i],p=sub(f.p,root[3]);return{p:[dot(p,root[0]),f.p[1],dot(p,root[2])],y:f.y-y,a:f.a,o:.3}});
      return{root,hip:[.055*sway,-.075-.025*lift,-.01],pel:[.10,-.10*sway,.05*sway],bend:[.13+.03*lift,.14*sway,-.07*sway],look:X([0,0,.95]),F:inv,H:[0,1].map(i=>{const s=i?1:-1,w=sway*s;return{p:X([s*(.31+.03*w),.93+.04*w,.20-.13*w]),d:V([-s*.12,-.62,.78]),n:V([-s*.85,-.5,-.2]),e:[s*.42,-.75,-.6]}})}}}},
  // tapasztás: puszta kézzel, ívekben keni fel a pelyvás sarat; bal kezében a sárgombóc. A fal síkja: z=.50
  tapaszt:{T:7.4,o:{fem:1},f(){const T=7.4,Z=.488,h=track(T,[[0,[-.02,.96,0]],[.95,[-.42,1.40,0]],[1.15,[-.40,1.42,-.035]],[1.75,[.05,1.07,-.035]],[1.9,[.06,1.06,0]],[2.75,[-.14,1.50,0]],[2.95,[-.12,1.50,-.035]],[3.5,[.13,1.12,-.035]],[3.65,[.14,1.11,0]],[4.5,[.16,1.48,0]],[4.75,[.12,1.42,-.06]],[5.3,[.09,1.15,-.215]],[5.6,[.09,1.12,-.215]],[6.15,[-.14,1.20,-.11]],[6.38,[-.16,1.12,0],1],[6.75,[-.14,1.08,0]]]),an=track(T,[[0,.15],[.95,.75],[1.75,.05],[2.75,.35],[3.5,-.2],[4.5,-.05],[5.3,-.95],[5.6,-.95],[6.3,.2]]),fl=track(T,[[0,1],[4.75,1],[5.25,0],[5.65,0],[6.25,1]]);
    return t=>{const[x,y,dz]=h(t),a=an(t),f=fl(t),low=clamp((1.35-y)/.4),L=[.20,1.05+.01*sin(t*2),.245],p=[x,y,Z+dz],n=norm(lerp([.15,-.75,.65],[0,0,1],f)),d=lerp([.75,-.25,.55],[-sin(a),cos(a),.05],f);const dab=t>5.45&&t<6.38?scaled([[1,0,0],[0,1,0],[0,0,1],add(p,n,.03)],sm(5.45,5.6,t)):t>=6.38&&t<7.3?scaled([[1,0,0],[0,1,0],[0,0,1],[-.16,1.12,.492]],[1.5*(1+sm(6.38,6.6,t)*.5),1.5*(1-sm(6.6,7.3,t)*.6),.28*(1-sm(6.7,7.3,t))]):HID;
      return{hip:[x*.28,-.02-.05*low,-.02],pel:[.05+.07*low,x*-.25],bend:[.08+.17*low,-x*.45,-x*.12],look:[x,y+.04,.5],F:feet(.13,-.05,.07,.25),A:[[1,0,0],[0,1,0],[0,0,1],add(L,[0,.055,0])],B:dab,H:[{p,d,n,e:[-.75,-.65,-.15],g:.012},{p:L,d:[-.55,.05,.85],n:[.1,1,0],e:[.65,-.75,-.2]}]}}}},
  // falazás: jobbról a ládából habarcsot vesz, elteríti, balról téglát emel, leteszi, megkocogtatja, lehúzza a habarcsot. A fal síkja z=.46, a teteje y=.86
  falaz:{T:8.4,f(){const T=8.4,p=track(T,[[0,[-.36,.95,.34]],[.75,[-.60,.50,.20]],[1.0,[-.58,.36,.14]],[1.25,[-.52,.40,.24]],[2.0,[-.30,1.02,.46]],[2.2,[-.24,.95,.52]],[2.95,[.14,.945,.52]],[3.3,[.0,1.06,.40]],[4.0,[-.24,1.06,.32]],[5.5,[-.24,1.12,.36]],[5.95,[-.07,1.20,.44]],[6.10,[-.06,1.095,.48],1],[6.28,[-.06,1.19,.46]],[6.43,[-.05,1.095,.48],1],[6.61,[-.05,1.19,.46]],[6.76,[-.04,1.095,.48],1],[7.1,[-.20,1.02,.30]],[7.3,[-.22,.90,.27]],[7.9,[.12,.90,.27]]]),
      z=track(T,[[0,[.35,-.2,.9]],[.75,[.25,-.85,.35]],[1.0,[.55,-.45,.6]],[1.25,[.75,.0,.55]],[2.0,[.8,.05,.55]],[2.95,[.85,-.12,.4]],[4.0,[.45,.1,.9]],[5.5,[.35,.6,.6]],[5.95,[.1,.9,.35]],[6.8,[.1,.9,.35]],[7.3,[.55,-.15,.8]],[7.9,[.75,-.15,.6]]]),up=track(T,[[0,[0,1,0]],[2.0,[0,1,0]],[2.5,[0,.75,-.65]],[2.95,[0,.6,-.8]],[3.6,[0,1,0]],[5.5,[0,.6,-.8]],[6.8,[0,.4,-.9]],[7.3,[0,.3,1]],[7.9,[0,.3,1]]]),
      q=track(T,[[0,[.30,1.04,.40]],[.9,[.22,.96,.42]],[2.2,[.34,1.02,.40]],[3.1,[.44,.98,.30]],[3.75,[.60,.68,.12]],[3.95,[.60,.625,.12]],[4.45,[.50,.86,.24]],[5.05,[.10,1.16,.50]],[5.45,[.02,1.02,.525]],[5.75,[.02,1.02,.525]],[6.2,[.18,1.04,.47]],[7.0,[.24,1.03,.42]]]),bd=track(T,[[0,[.12,0,0]],[.95,[.52,-.42,.18]],[1.35,[.48,-.36,.14]],[2.2,[.22,-.05,0]],[2.95,[.24,.12,0]],[3.85,[.52,.43,-.18]],[4.4,[.34,.28,-.10]],[5.4,[.26,.03,0]],[6.5,[.20,.0,0]],[7.4,[.30,-.08,0]]]);
    return t=>{const H=p(t),M=face(z(t),up(t),[0,0,0]);M[3]=sub(H,mul(M[2],.05));const Q=q(t),b=bd(t),hold=t>3.9&&t<5.75,down=t>=5.75||t<1,br=down?[.02,.95-(t<1?.18*sm(.25,.95,t):0),.525]:[...Q],mo=t>1.02&&t<2.95?sm(1.02,1.12,t)*(1-sm(2.2,2.95,t)):0;if(hold)br[1]=Q[1]-.07;const cr=clamp((.9-min(H[1],Q[1]))/.5);
      return{hip:[-.02-.10*b[1]*-1,-.03-.10*cr,-.03-.06*b[0]],pel:[b[0]*.55,b[1]*.45],bend:[b[0]*.75,b[1]*.75,b[2]],look:lerp(lerp([.02,.95,.53],H,sm(.12,.60,t)*(1-sm(1.35,1.9,t))),Q,sm(2.9,3.5,t)*(1-sm(4.9,5.5,t))),F:feet(.15,-.08,.10,.30),T:M,A:hold||down?[[1,0,0],[0,1,0],[0,0,1],br]:HID,B:mo?scaled([M[0],M[1],M[2],at(M,[0,-.015,.225])],mo):HID,H:[grip(M,[0,0,.05],[0,0,1],{e:[-.8,-.5,-.25],k:.5}),{p:Q,d:[-.30,-.35,.9],n:[0,-1,-.15],e:[.8,-.5,-.2]}]}}}},
  // téglaadogatás: a lenti ember kétkézről feldobja, az állványon álló elkapja és a rakásra teszi. A két sor ugyanarra az ütemre jár
  ad:{T:4.2,f(){const T=4.2,R=1.25,FL=.40,v=[0,4.2,.95],c=track(T,[[0,[-.46,.40,.36]],[.12,[-.46,.41,.36]],[.55,[-.24,.66,.40]],[.86,[0,.80,.36]],[R,[0,1.62,.42],1],[1.46,[0,1.80,.50]],[2.0,[0,1.30,.40]],[2.5,[-.06,.98,.32]],[3.1,[-.22,.88,.34]],[3.8,[-.46,.44,.36]]]),w=track(T,[[0,.127],[R,.127],[1.5,.17],[2.4,.22],[3.2,.20],[4.0,.128]]),bd=track(T,[[0,[.95,-.30,-.16]],[.55,[.60,-.16,-.06]],[.86,[.40,0,-.17]],[R,[-.10,0,-.0]],[1.5,[-.14,0,0]],[2.4,[.06,0,0]],[3.0,[.20,-.10,-.03]],[3.8,[.90,-.30,-.15]]]);
    return t=>{const C=c(t),W=w(t),b=bd(t),q=t-R,A=q<0?[[1,0,0],[0,1,0],[0,0,1],C]:q<FL?[...rot(q*.9).slice(0,3),add(add([0,1.62,.42],v,q),[0,-G/2*q*q,0])]:HID,n=s=>[-s,0,0],d=lerp([0,-.55,.85],[0,.85,.45],sm(.85,1.7,C[1]));
      return{hip:[C[0]*.12,b[2]-.03,-.05*max(0,b[0])],pel:[b[0]*.5,b[1]*.6],bend:[b[0]*.62,b[1]*.6],look:lerp(add(C,[C[0]*.6,-.45,.30]),[0,2.9,1.4],sm(.60,1.15,t)*(1-sm(1.8,2.5,t))),F:feet(.17,-.10,.12,.25),A,H:[-1,1].map(s=>({p:add(C,[s*W,0,0]),d,n:n(s),e:[s*.6,-.7,-.3],g:.012}))}}}},
  vesz:{T:4.2,f(){const T=4.2,K=1.65,c=track(T,[[0,[.10,.92,.36]],[.7,[0,.86,.42]],[1.35,[0,.70,.50]],[K,[0,.66,.50]],[1.85,[0,.57,.47]],[2.25,[.30,.72,.36]],[2.70,[.60,.50,.12]],[2.95,[.60,.50,.12]],[3.4,[.40,.84,.28]]]),w=track(T,[[0,.20],[1.45,.19],[K,.127],[2.95,.127],[3.3,.20]]),bd=track(T,[[0,[.10,.05,-.02]],[.8,[.28,0,-.05]],[K,[.62,0,-.12]],[1.88,[.72,0,-.17]],[2.25,[.46,.45,-.08]],[2.7,[.58,1.10,-.13]],[2.95,[.56,1.10,-.12]],[3.5,[.18,.42,-.03]]]);
    return t=>{const C=c(t),W=w(t),b=bd(t),y=b[1],R=rot(0,y*PI/2.2),le=[...rot(0,PI/2).slice(0,3),[.60,.50,.12]],A=t>=K&&t<2.7?[...R.slice(0,3),C]:le,B=t>=K&&t<2.66?le:HID;const X=turnV(R,[1,0,0]),d=norm(add(turnV(R,[0,-.55,.85]),[0,0,0]));
      return{hip:[C[0]*.15,b[2]-.02,-.07*b[0]],pel:[b[0]*.55,y*.55],bend:[b[0]*.68,y*.55],look:lerp(C,lerp([0,.0,1.2],[0,.3,.7],sm(1.0,K,t)),sm(.05,.6,t)*(1-sm(1.45,1.8,t))),F:feet(.16,-.08,.10,.3),A,B,H:[-1,1].map(s=>({p:add(C,X,s*W),d,n:mul(X,-s),e:[s*.7,-.6,-.3],g:.012}))}}}},
  // sulykolás a mosószéken, állva a sekély vízben: hat ütés, aztán a bal kezével megmártja a vásznat. A szék lapja y=.62, a víz színe .22
  sulykol:{T:8.6,o:{fem:1},f:()=>beat({T:8.6,n:6,P:.76,y:.62,z:.58,up:[-.38,1.60,.28],lift:[-.45,1.12,.60],fall:[-.36,1.20,.62],dip:1})},
  // ugyanez térdelve a pallón, alacsony padon: öt ütés, aztán megfordítja a vásznat. A pad lapja y=.24
  sulykolt:{T:7.0,o:{fem:1,kneel:1},f:()=>beat({T:7.0,n:5,P:.80,y:.24,z:.62,up:[-.38,1.20,.32],lift:[-.44,.74,.64],fall:[-.36,.80,.66]})},
  // öblítés térdig érő vízben: jobbra-balra húzza a vásznat, kiemeli, lecsorgatja. A víz színe y=.46
  oblit:{T:7.6,o:{fem:1},f(){const T=7.6,m=track(T,[[0,[-.20,.58,.46]],[1.15,[.08,.55,.55]],[1.7,[-.22,.59,.47]],[2.85,[.08,.55,.56]],[3.4,[-.16,.59,.46]],[4.4,[.0,1.24,.40]],[4.75,[.0,1.16,.42]],[5.05,[.0,1.25,.40]],[5.6,[.02,1.20,.42]],[6.6,[-.08,.67,.46]],[7.0,[-.16,.58,.47]]]),bd=track(T,[[0,[.84,-.14]],[1.15,[.92,.12]],[1.7,[.82,-.16]],[2.85,[.92,.12]],[3.4,[.82,-.12]],[4.4,[.22,0]],[5.6,[.24,0]],[6.8,[.82,-.06]]]);
    const f=t=>{const p=m(t),[a,y]=bd(t),k=clamp((1.2-p[1])/.6),d=norm([0,-.35-.4*k,.8]);return{hip:[p[0]*.18,-.03-.17*k,-.12*k],pel:[a*.52,y],bend:[a*.50,y*.9,-y*.3],look:add(p,[p[0]*.5,-.1,.25]),F:feet(.17,-.06,.10,.25),H:[-1,1].map(s=>({p:add(p,[s*.115,0,0]),d,n:[-s,0,0],e:[s*.65,-.55,-.4],g:.022}))}};
    f.chain={T,L:1.2,drag:.975,water:.46,flow:[.55,0,.14],floor:.06,body:.22,side:(x,u)=>norm(lerp(x,[-.05,.12,1],sm(.05,.5,u))),grab:.086,hold:t=>{const p=m(t);return{p:add(p,[0,-.035,.015]),x:norm(lerp([.72,0,.62],[.50,.04,.86],sm(1.15,.72,p[1])))}}};return f}},
  // terítés: a vászon szélét meglendíti, hagyja leereszkedni a fűre, elengedi, majd újra felveszi
  terit:{T:8.4,o:{fem:1},f(){const T=8.4,m=track(T,[[0,[0,.98,.46]],[.55,[0,1.52,.50]],[1.0,[0,1.06,.66]],[2.2,[0,.42,.62]],[2.6,[0,.36,.60]],[3.4,[0,.66,.36]],[4.2,[0,.80,.09]],[5.8,[0,.80,.09]],[6.8,[0,.30,.60]],[7.1,[0,.26,.60]],[7.9,[0,.78,.46]]]),w=track(T,[[0,.35],[2.6,.36],[3.3,.30],[4.2,.24],[5.8,.24],[6.8,.36]]),e=track(T,[[0,[0,.98,.46]],[.55,[0,1.52,.50]],[1.0,[0,1.06,.66]],[2.2,[0,.42,.62]],[2.6,[0,.34,.60]],[2.95,[0,.07,.58]],[7.0,[0,.07,.58]],[7.2,[0,.22,.60]],[7.9,[0,.78,.46]]]),bd=track(T,[[0,[.10]],[.55,[-.10]],[1.0,[.20]],[2.4,[1.05]],[2.7,[1.05]],[4.2,[.06]],[5.8,[.06]],[6.9,[1.18]],[7.15,[1.15]],[8.0,[.22]]]);
    const f=t=>{const p=m(t),W=w(t),[a]=bd(t),k=clamp((.95-p[1])/.6),free=sm(2.65,3.2,t)*(1-sm(6.2,6.8,t)),d=norm(lerp([0,-.45-.35*k,.8],[0,-.95,.25],free));return{hip:[.02*sin(t*1.5),-.02-.17*k,-.13*k],pel:[a*.52,0],bend:[a*.50,.06*free*sin(t*1.7)],look:[0,.1,1.25-.35*k],F:feet(.14,-.07,.09,.22),H:[-1,1].map(s=>({p:add(p,[s*W,0,0]),d,n:norm(lerp([0,-1,-.2],[-s,0,0],free)),e:[s*.7,-.5,-.4],g:.015}))}};
    f.chain={T,L:1.55,drag:.93,floor:.055,rub:.35,air:t=>[[0,.25,3.4],.10*sm(.45,.8,t)*(1-sm(1.5,2.1,t))],hold:t=>({p:add(e(t),[0,-.012,.01]),x:[1,0,0]})};return f}}
};
// sulykolás: P: egy ütés ideje, y: az asztal lapja, z: a vászon helye, up: a kéz a legmagasabb ponton, lift, fall: útközben felfelé és lefelé, a válltól távol
function beat({T,n,P,y,z,up,lift,fall,dip}){const X=-.03,Y=y+.052,a=[],b=[],u=[],hit=[];const hc=[-.20,Y+.10,z-.17],zc=[.62,-.18,.74],zu=[.30,.86,-.42];for(let i=0;i<n;i++){const t=i*P;hit.push(t+P);a.push([t+.10,add(hc,[0,.012,0])],[t+P*.38,lift],[t+P*.64,up],[t+P*.86,fall],[t+P-.001,hc,1]);b.push([t+.06,zc],[t+P*.60,zu],[t+P-.001,zc,1]);u.push([t+.06,[0,1,0]],[t+P*.60,[.1,.45,.85]],[t+P-.001,[0,1,0],1])}
  const E=n*P,rest=[-.33,Y+.16,z-.22];a.push([E+.5,rest],[T-.35,rest]);b.push([E+.5,[.35,-.25,.9]],[T-.35,[.45,-.25,.86]]);u.push([E+.5,[0,1,0]],[T-.35,[0,1,0]]);const H=track(T,a),Z=track(T,b),U=track(T,u),dr=Array.from({length:NC},(_,j)=>{const a=j*2.4+.6,h=.5+.5*sin(j*12.7),q=.7+.5*h;return{o:[.15*cos(a),.03,.08*sin(a)],v:[1.25*cos(a)*q,1.15+.75*h,.95*sin(a)*q]}});
  // bal kéz: a vászon bal végét fogja; mártásnál a vízbe viszi, térdelve megemeli és átfordítja
  const L0=[X+.25,Y+.035,z+.01],lk=dip?[[0,L0],[E+.25,L0],[E+.85,[.24,Y+.42,z+.04]],[E+1.25,[.52,Y+.18,z-.02]],[E+1.6,[.56,Y-.13,z-.04]],[E+1.95,[.50,Y-.07,z+.06]],[E+2.3,[.60,Y-.13,z-.08]],[E+2.65,[.53,Y-.10,z+.04]],[E+3.05,[.40,Y+.38,z+.04]],[T-.25,L0]]:[[0,L0],[E+.25,L0],[E+.8,[.24,Y+.24,z+.03]],[E+1.5,[.20,Y+.22,z+.0]],[E+2.1,L0],[E+2.4,add(L0,[.05,0,.03])],[T-.1,L0]],LH=track(T,lk),ph=track(T,dip?[[0,0],[E+.25,0],[E+.85,1.05],[E+1.3,1.4],[E+3.05,1.35],[T-.25,0]]:[[0,0],[E+.3,0],[E+.8,.42],[E+1.5,.40],[E+2.1,0]]),fl=t=>dip?0:PI*sm(E+.65,E+1.65,t);
  return t=>{const h=H(t),l=LH(t),q=ph(t),M=face(Z(t),U(t),[0,0,0]);M[3]=sub(h,mul(M[2],.06));const up1=clamp((h[1]-hc[1])/(up[1]-hc[1])),mv=sm(E+.05,E+.45,t)*(1-sm(T-.42,T-.06,t)),since=min(...hit.map(k=>t>=k?t-k:9)),sq=1-.22*Math.exp(-since*9)*(t<E+.3?1:0);
    // a vászon: a padon fekszik, vagy a bal kézben lóg
    const R=rot(0,0,q),W=mm(R,spin([fl(t),0,0])),o=lerp([X,Y,z],sub(l,turnV(R,[.24,.02,0])),mv),B=[W[0],mul(W[1],sq),W[2],o];const sp=since<.34&&t<E+.34?since:9,C=dr.map(({o,v})=>sp<9?scaled([[1,0,0],[0,1,0],[0,0,1],add(add([X,Y,z],o),add(v,[0,-G/2*sp,0]),sp)],sm(0,.03,sp)*(1-sm(.24,.34,sp))):HID),k=dip?clamp((Y+.02-l[1])/.18):0,bent=dip?.30:.50;
    return{hip:[-.02+.05*mv*(dip?1:0),(dip?-.05-.05*k:0),dip?-.05:-.05*up1],pel:[(dip?.24:.42)+.20*k-.10*up1,.10*up1+.12*mv],bend:[bent+.18*k-.22*up1,-.16*up1+.16*mv,.05*up1],look:lerp([X,Y,z],add(l,[0,-.2,.05]),mv),F:feet(.15,-.09,.11,.25),T:M,B,C,H:[grip(M,[0,0,.06],[0,0,1],{e:[-.85,-.35,-.35],k:.45}),{p:l,d:norm(lerp([-.55,-.35,.70],dip?[-.35,-.55,.6]:[-.55,-.35,.70],mv)),n:norm(lerp([0,-1,0],[-.70,-.70,.13],mv)),e:[.75,-.5,-.35],g:.02}]}}}

function pow2(x){return x>0?Math.pow(x,1.15):0}
// --- szerszámok és tárgyak a saját helyükön (a csontjuk viszi őket). S: Sculpt, o: az alak leírása
const WOOD=5,MET=3,CLO=0,box=(S,a,b,col,m)=>{const c=lerp(a,b,.5);for(let k=0;k<3;k++)for(const s of[0,1]){const i=(k+1)%3,j=(k+2)%3;S.patch((u,v)=>{const p=[0,0,0];p[k]=s?b[k]:a[k];p[i]=mix(a[i],b[i],u);p[j]=mix(a[j],b[j],v);return p},1,1,col,m,{ctr:()=>c})}};
const lumps=(S,n,r,q,col,m,sd=1)=>{let x=sd*7919;const R=()=>((x=x*16807%2147483647)/2147483647);for(let i=0;i<n;i++){const a=R()*6.283,d=sqrt(R())*q;S.ball([cos(a)*d,(R()-.4)*q*.5,sin(a)*d*.9],[r*(.7+R()*.7),r*(.55+R()*.5),r*(.7+R()*.7)],col,m,5)}};
const brick=(S,p)=>{S.part=p;box(S,[-.125,-.07,-.06],[.125,.07,.06],'#a5705b',CLO)};
// vászon hét láncszemen: a hossza a z, a szélessége az x irányban
const linen=(S,L,w,h)=>{S.part=30;S.patch((u,v)=>[(u*2-1)*w(v),h(u,v),v*L],S.hi?26:12,S.hi?24:12,(u,v)=>['#f2efe6',CLO,.90+.10*sin(u*19+v*3)],CLO,{keep:true,w:(u,v)=>[v,0],uv:(u,v)=>[u*w(v)*2,v*L],fo:.45,ctr:()=>[0,-1,L/2]})};
// sulyok (két arasznyi, nyeles, lapát alakú), összehajtott vizes vászon, felcsapó víz
function laundry(S){S.part=21;S.tube([[0,0,-.01],[0,0,0],[0,0,.07],[0,0,.125]],[[.010,.010],[.0165,.0155],[.0145,.0135],[.0165,.0135]],8,'#a58157',WOOD,{ref:[0,1,0]});S.tube([[0,0,.115],[0,0,.135],[0,0,.165],[0,0,.30],[0,0,.445],[0,0,.455]],[[.016,.012],[.040,.014],[.054,.015],[.060,.015],[.066,.0135],[.060,.006]],12,'#bd9c72',WOOD,{ref:[0,1,0]});
  S.part=24;const H=(x,z)=>.040+.010*sin(x*21+z*9)+.007*sin(z*37-x*5);S.patch((u,v)=>{const a=u*2*PI,r=min(1,sin(v*PI)*1.25),c=cos(a),d=sin(a),q=pow(abs(c)**3.4+abs(d)**3.4,-1/3.4),x=c*q*.255*r,z=d*q*.150*r,top=v>.5;return[x,(top?H(x,z):-H(x,-z))*sqrt(1-pow(r,6)*.96),z]},S.hi?32:16,S.hi?14:8,(u,v,p)=>['#e9e7de',CLO,.88+.11*abs(sin(p[2]*34+p[0]*9+1.3*sin(p[0]*17)))],CLO,{wrap:true,fo:.5,uv:(u,v,p)=>[p[2]*1.3+p[0]*.25,p[0]*.9],ctr:()=>[0,0,0]});
  for(let j=0;j<NC;j++){S.part=31+j;for(let i=0;i<3;i++){const a=i*2.1+j;S.ball([.030*cos(a)*(i+.4),.022*sin(a*1.7),.026*sin(a)*(i+.4)],.0045+.0016*((i+j)%3),'#d5e3e8',CLO,4)}}}
export const TOOLS={
  dongol(S){S.part=21;S.tube([[0,.26,0],[0,.8,0],[0,1.46,0]],[[.022,.022],[.020,.020],[.018,.018]],8,'#8a6a45',WOOD);S.tube([[0,0,0],[0,.012,0],[0,.10,0],[0,.27,0],[0,.31,0],[0,.315,0]],[[.055,.055],[.074,.074],[.079,.079],[.071,.071],[.045,.045],[.018,.018]],12,(a,v)=>[v<.5?'#5a4934':'#80613d',WOOD],WOOD)},
  lapat(S,o){const fe=o.fe;S.part=21;S.tube([[0,0,-.02],[0,0,-.015],[0,0,.5],[0,0,1.04]],[[.010,.010],[.018,.018],[.017,.017],[.016,.016]],8,fe?'#a8875a':'#84643f',WOOD,{ref:[0,1,0]});S.tube([[0,.002,1.0],[0,0,1.05],[0,-.004,1.16],[0,.004,1.30],[0,.012,1.37],[0,.014,1.38]],fe?[[.02,.012],[.09,.006],[.122,.005],[.105,.005],[.04,.004],[.01,.003]]:[[.025,.014],[.090,.012],[.102,.011],[.106,.010],[.100,.005],[.09,.003]],12,(a,v)=>fe||v>.55?['#6c6f72',MET]:['#7a5c3a',WOOD],WOOD,{ref:[0,1,0]});for(let j=0;j<NC;j++){S.part=31+j;lumps(S,S.hi?(fe?6:4):2,fe?.021:.029,fe?.040:.036,o.load||'#5b4835',CLO,j+3)}},
  falaz(S,o){S.part=21;S.tube([[0,0,0],[0,0,.012],[0,0,.07],[0,0,.115]],[[.012,.012],[.0165,.0165],[.0155,.0155],[.012,.012]],8,'#8a6238',WOOD,{ref:[0,1,0]});S.tube([[0,0,.11],[0,-.006,.135],[0,-.034,.150]],[[.005,.005],[.005,.005],[.006,.004]],6,'#8f959a',MET,{ref:[1,0,0]});S.tube([[0,-.035,.140],[0,-.035,.150],[0,-.035,.200],[0,-.035,.300],[0,-.035,.318]],[[.012,.002],[.058,.003],[.054,.0025],[.016,.002],[.002,.001]],10,'#9aa0a4',MET,{ref:[0,1,0]});brick(S,23);S.part=24;S.ball([0,0,0],[.045,.020,.060],'#a9a49a',CLO,8)},
  ad:S=>brick(S,23),vesz:S=>{brick(S,23);brick(S,24)},sulykol:laundry,sulykolt:laundry,
  oblit(S){linen(S,1.2,v=>mix(.090,.30,pow(v,.6)),(u,v)=>.030*sin(u*17+.6)*(1-.45*v)+.018*sin(u*7-v*6)*v)},
  terit(S){linen(S,1.55,()=>.43,(u,v)=>.012*sin(u*23)*(1-sm(0,.25,v))+.007*sin(u*9+v*11)-.045*sin(u*PI)*(1-sm(0,.12,v)))},
  tapaszt(S,o){S.part=23;S.ball([0,0,0],[.085,.062,.080],(u,v)=>[o.load||'#7d6243',CLO,.9+.2*sin(u*19+v*13)],CLO,10);S.part=24;S.ball([0,0,0],[.045,.045,.032],o.load||'#7d6243',CLO,7)}
};
// --- képkockák egy adatképben: soronként egy pillanat, csontonként három képpont (3×4-es helyzet). 2048 sor után új oszlop kezdődik,
// mert ennél magasabb képet nem minden telefon tud. Egy sor akkor foglal helyet, amikor először kell.
export const COL=2048;let ROWS=0;
export const uClip={value:null};
// fps: ennyi kép másodpercenként; a járásoknál T = 1 egy teljes lépéspár, és a megtett út lapozza
export function frames(k){const c=CLIPS[k];c.fps||=30;c.n||=round(c.T*c.fps);if(!c.M){const o=c.o||{},r=rest(o),f=c.f();c.M=[];c.far=[];const L=f.chain?chain(f.chain,c.n):null;c.gap=f.chain?.gap||0;for(let i=0;i<c.n;i++){FAR=[];const q=f(i/c.fps);if(c.solve){c.M.push(c.solve(q,FAR));for(const[a,b]of FAR)c.far.push((i/c.fps).toFixed(2)+' '+a+' '+(b*100).toFixed(1));continue}if(f.chain?.grab){const[x,,z,p]=L[i][0];q.H.forEach((h,j)=>{h.p=add(add(p,z,.02),x,(j?1:-1)*f.chain.grab);h.n=mul(x,j?-1:1)})}const m=solve(q,r,o.kneel);for(const[a,b]of FAR)c.far.push((i/c.fps).toFixed(2)+' '+a+' '+(b*100).toFixed(1));if(L)for(let j=0;j<NC;j++)m[CL+j]=L[i][j].length===4?[...L[i][j].slice(0,3),sub(L[i][j][3],mul(L[i][j][2],f.chain.L*j/(NC-1)))]:m[CL+j];c.M.push(m)}}return c}
// az adatkép oszloponként nő; feltölteni mindig csak az új sorokat kell
function grow(n){const w=BN*3,o=uClip.value,c=Math.max(2,Math.ceil(n/COL));if(o&&o.image.width>=c*w)return;const a=new Float32Array(w*c*COL*4),t=new THREE.DataTexture(a,w*c,COL,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;
  if(o){const W=o.image.width*4,b=o.image.data;for(let y=0;y<COL;y++)a.set(b.subarray(y*W,(y+1)*W),y*w*c*4);o.dispose()}t.full=true;t.onUpdate=()=>{t.full=false};uClip.value=t}
export function clip(k){const c=CLIPS[k];if(!c)throw Error('nincs mozdulat: '+k);if(c.row==null){frames(k);grow(ROWS+c.n);c.row=ROWS;ROWS+=c.n;const t=uClip.value,a=t.image.data,W=t.image.width*4;c.M.forEach((m,i)=>{const y=c.row+i,p=(y%COL)*W+floor(y/COL)*BN*12;m.forEach((q,b)=>{for(let r=0;r<3;r++){const e=p+b*12+r*4;a[e]=q[0][r];a[e+1]=q[1][r];a[e+2]=q[2][r];a[e+3]=q[3][r]}});if(!t.full)t.addUpdateRange(p,BN*12)});
    t.needsUpdate=true;c.M=null}return c}
export const clipRows=()=>ROWS;
export{G,clamp,mix,sm,add,sub,mul,dot,cross,len,norm,lerp,turnV,at,mm,rot,spin,about,bind,basis,scaled,face,feet,grip,reach,HID,box,lumps,WOOD,MET,CLO,R0,PEL,CH,HE,ARM,LEG,TO,PA,PB,SK,CL,NC,BN};
