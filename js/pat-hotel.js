// Pat: a wellness szálló és a fürdőtelep délkeleti medencéi. Alaprajz: © OpenStreetMap közreműködői (ODbL),
// a tetők és a csúszdák a 2023-as ortofotó alapján (© GKÚ Bratislava, NLC). A magasságok és a homlokzat részletei becslések.
import {ground} from './land.js';
import {pool,shade,chute} from './pat-spa.js';
const {cos,sin,PI,hypot,floor,max,min}=Math;
export const HOTEL=[1512,-236],PARK=[1660,30];
const WALL=[.93,.73,.46],TRIM=[.93,.91,.86],GREY=[.66,.64,.60];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sub=(a,b)=>a.map((v,i)=>v-b[i]);
// négyszög, a lapja mindig az „out” irány felé néz
function face(B,m,P,out,uv){
  const a=sub(P[1],P[0]),b=sub(P[3],P[0]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const L=hypot(...a),H=hypot(...b);uv??=[[0,0],[L,0],[L,H],[0,H]];
  if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){P=[P[1],P[0],P[3],P[2]];uv=[uv[1],uv[0],uv[3],uv[2]]}
  B.quad(m,...P,uv);
}
// a z irányba néző ablak vagy üvegfal: világos keret, sötétkék osztás
function pane(B,w,y,h,div=0,frame=TRIM){
  B.t(frame,()=>B.box('plain',-w/2-.11,y-.11,-.05,w/2+.11,y+h+.11,.05));
  B.t([1,1,1],()=>B.box('glass',-w/2,y,-.02,w/2,y+h,.075));
  B.t([.16,.27,.42],()=>{for(let i=1;i<div;i++)B.box('plain',-w/2+w*i/div-.035,y,.07,-w/2+w*i/div+.035,y+h,.10)});
}
// fal két pont között, kifelé (nx,nz) néz; each: egy ablakmező rajza
function wall(B,a,b,h,out,step,each){
  const l=hypot(b[0]-a[0],b[1]-a[1]);
  B.t(WALL,()=>face(B,'render',[[a[0],-2.8,a[1]],[b[0],-2.8,b[1]],[b[0],h,b[1]],[a[0],h,a[1]]],[out[0],0,out[1]]));
  B.t(GREY,()=>face(B,'render',[[a[0]+out[0]*.03,-2.8,a[1]+out[1]*.03],[b[0]+out[0]*.03,-2.8,b[1]+out[1]*.03],[b[0]+out[0]*.03,.55,b[1]+out[1]*.03],[a[0]+out[0]*.03,.55,a[1]+out[1]*.03]],[out[0],0,out[1]]));
  const n=floor((l-1)/step);
  for(let i=0;i<n;i++){const t=.5+(i-(n-1)/2)*step/l;B.at(a[0]+(b[0]-a[0])*t,0,a[1]+(b[1]-a[1])*t,Math.atan2(out[0],out[1]),()=>each(i,n))}
}
const norm=(a,b,c)=>{let x=b[1]-a[1],z=a[0]-b[0];const l=hypot(x,z)||1;x/=l;z/=l;return(x*((a[0]+b[0])/2-c[0])+z*((a[1]+b[1])/2-c[1]))<0?[-x,-z]:[x,z]};
// szállodaszárny: két hosszanti fal töréspontjai, köztük a gerinc
function wing(B,E,W,h,rise,dormer){
  const R=E.map((e,i)=>mix(e,W[i],.5)),n=E.length;
  const room=()=>{for(let f=0;f<3;f++){
    pane(B,1.75,.95+f*2.95,1.75,2);
    if(f)B.t(TRIM,()=>{B.box('plain',-1.35,.62+f*2.95,.02,1.35,.76+f*2.95,.95);B.box('plain',-1.35,1.62+f*2.95,.88,1.35,1.69+f*2.95,.95);for(let k=0;k<=6;k++)B.box('plain',-1.33+k*.436,.76+f*2.95,.90,-1.29+k*.436,1.62+f*2.95,.94)});
  }};
  for(let i=0;i<n-1;i++){
    const c=mix(R[i],R[i+1],.5);
    for(const S of[E,W]){
      const out=norm(S[i],S[i+1],c);wall(B,S[i],S[i+1],h,out,3.55,room);
      // a tetősík fél méterrel túlnyúlik a falon
      const k=.56/hypot(S[i][0]-R[i][0],S[i][1]-R[i][1]),ev=j=>{const p=mix(R[j],S[j],1+k);return[p[0],h-rise*k,p[1]]};
      const a=ev(i),b=ev(i+1),L=hypot(b[0]-a[0],b[2]-a[2]),Q=hypot(hypot(S[i][0]-R[i][0],S[i][1]-R[i][1])*(1+k),rise*(1+k));
      B.with({w:11,tint:[1.02,.92,.86]},()=>face(B,'tile',[a,b,[R[i+1][0],h+rise,R[i+1][1]],[R[i][0],h+rise,R[i][1]]],[0,1,0],[[0,0],[L,0],[L,Q],[0,Q]]));
      B.t(TRIM,()=>B.beam('plain',[a[0],a[1]-.09,a[2]],[b[0],b[1]-.09,b[2]],.16,.22));
      if(dormer){// hosszú, lapos tetőablaksor
        const P=(t,q,y)=>{const e=mix(S[i],S[i+1],t),r=mix(R[i],R[i+1],t),p=mix(r,e,q);return[p[0],y,p[1]]},y0=h+rise*.36,y1=h+rise*.86;
        B.t(TRIM,()=>{face(B,'render',[P(.12,.64,y0),P(.86,.64,y0),P(.86,.64,y1),P(.12,.64,y1)],[out[0],0,out[1]]);for(const t of[.12,.86])B.tri('render',...(((t<.5)===(S===E))?[P(t,.64,y0),P(t,.64,y1),P(t,.14,y1)]:[P(t,.64,y0),P(t,.14,y1),P(t,.64,y1)]),[[0,0],[0,1],[1,1]])});
        B.with({w:11,tint:[1.02,.92,.86]},()=>face(B,'tile',[P(.11,.69,y1-.03),P(.87,.69,y1-.03),P(.87,0,h+rise+.03),P(.11,0,h+rise+.03)],[0,1,0]));
        for(let j=0;j<8;j++){const p=P(.175+j*.0905,.64,y0);B.at(p[0],0,p[2],Math.atan2(out[0],out[1]),()=>pane(B,1.7,y0+.22,(y1-y0)*.62,2))}
      }
    }
  }
  for(const i of[0,n-1]){
    const o=i?[R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]]:[R[0][0]-R[1][0],R[0][1]-R[1][1]],out=norm(E[i],W[i],[R[i][0]-o[0],R[i][1]-o[1]]);
    wall(B,E[i],W[i],h,out,4.2,room);
    B.t(WALL,()=>face(B,'render',[[E[i][0],h,E[i][1]],[W[i][0],h,W[i][1]],[R[i][0],h+rise,R[i][1]],[R[i][0],h+rise,R[i][1]]],[out[0],0,out[1]],[[0,0],[17,0],[8.5,rise],[8.5,rise]]));
  }
}
const at=p=>[p[0]-HOTEL[0],p[1]-HOTEL[1]];
export function hotel(B){
  // a telek északnyugat felé emelkedik, ezért a padló kissé magasabban van
  B.at(0,1.35,0,0,()=>B.with({w:0,o:.6},()=>{
    // a két vendégszárny
    wing(B,[[1480.7,-222.7],[1502.7,-258.6]].map(at),[[1465.5,-232.1],[1486.8,-266.9]].map(at),9.3,3.9,true);
    wing(B,[[1478.6,-219.3],[1469.5,-204.4],[1468.8,-181.8]].map(at),[[1463.3,-228.8],[1451.5,-209.7],[1450.8,-182.4]].map(at),9.3,3.5,false);
    // lapos tetős összekötő rész, dél felé ívelt üvegfallal
    const P=[[1511.1,-223.4],[1503.2,-220.9],[1498.9,-221.5],[1494.4,-223.4],[1489.3,-227.6],[1486.5,-232],[1502.7,-258.6],[1508.7,-260],[1512.9,-259.7],[1517.6,-252.6]].map(at),c=at([1504,-240]),H=4.6;
    P.forEach((a,i)=>{const b=P[(i+1)%P.length],o=norm(a,b,c);wall(B,a,b,H,o,2.55,()=>pane(B,2.05,.7,2.9,2));B.t([.50,.48,.44],()=>{face(B,'plain',[[c[0],H,c[1]],[a[0],H,a[1]],[b[0],H,b[1]],[b[0],H,b[1]]],[0,1,0],[[0,0],[1,0],[1,1],[1,1]]);B.beam('plain',[a[0],H+.12,a[1]],[b[0],H+.12,b[1]],.34,.42)})});
    for(const[x,z,s]of[[1499,-229,1.3],[1503,-246,1.7],[1507,-252,1.2]]){const p=at([x,z]);B.t(GREY,()=>B.box('plain',p[0]-s,H,p[1]-s*.7,p[0]+s,H+1.25,p[1]+s*.7))}
    // fedett fürdő: nyeregtető, a keleti végén félkör alaprajzú kúptetővel
    const r=15,e=15.7,h=5.7,T=12.9,[x,z]=at([1548.7,-230.9]),big=()=>{pane(B,2.7,.75,3.05,3,[.30,.24,.20]);pane(B,2.7,4.05,.95,3,[.30,.24,.20])};
    B.at(x,0,z,-.2078,()=>{
      wall(B,[-34.8,r],[0,r],h,[0,1],3.4,big);wall(B,[-34.8,-r],[0,-r],h,[0,-1],3.4,big);
      B.t(WALL,()=>{B.lathe('render',0,0,[[r,-2.8],[r,h]],30,{a0:-PI/2,a1:PI/2,smooth:false});face(B,'render',[[-34.8,-2.8,-r],[-34.8,-2.8,r],[-34.8,h,r],[-34.8,h,-r]],[-1,0,0]);face(B,'render',[[-34.8,h,-r],[-34.8,h,r],[-34.8,T,0],[-34.8,T,0]],[-1,0,0],[[0,0],[30,0],[15,7],[15,7]])});
      B.t(GREY,()=>B.lathe('render',0,0,[[r+.04,-2.8],[r+.04,.55]],30,{a0:-PI/2,a1:PI/2,smooth:false}));
      for(let i=0;i<13;i++){const a=(i-6)*PI/13.6;B.at(cos(a)*r*.997,0,sin(a)*r*.997,PI/2-a,big)}
      const Q=hypot(e,T-h);
      B.with({w:11,tint:[1.05,.88,.78]},()=>{
        for(const s of[-1,1])face(B,'tile',[[-35.4,h-.33,s*e],[0,h-.33,s*e],[0,T,0],[-35.4,T,0]],[0,1,0],[[0,0],[35.4,0],[35.4,Q],[0,Q]]);
        B.lathe('tile',0,0,[[e,h-.33],[0,T]],36,{a0:-PI/2,a1:PI/2,smooth:false});
      });
      B.t(TRIM,()=>{B.lathe('plain',0,0,[[r-.1,h-.36],[e,h-.36],[e,h-.10]],36,{a0:-PI/2,a1:PI/2,smooth:false});for(const s of[-1,1])B.beam('plain',[-35.4,h-.36,s*(e-.06)],[0,h-.36,s*(e-.06)],.14,.24)});
      // három-három tetőablak
      const k=(T-h+.33)/e;for(const s of[-1,1])for(let i=0;i<3;i++){const u=-26+i*5.8,y=q=>T-k*q+.05;B.t([1,1,1],()=>face(B,'glass',[[u-2,y(11.2),s*11.2],[u+2,y(11.2),s*11.2],[u+2,y(9.4),s*9.4],[u-2,y(9.4),s*9.4]],[0,1,0]))}
      // alacsonyabb előrész a nyugati oromfalnál
      const A=-40.4,D=7.6;B.t(WALL,()=>{for(const s of[-1,1])face(B,'render',[[A,-2.8,s*D],[-34.8,-2.8,s*D],[-34.8,5.6,s*D],[A,5.6,s*D]],[0,0,s]);face(B,'render',[[A,-2.8,-D],[A,-2.8,D],[A,5.6,D],[A,5.6,-D]],[-1,0,0])});
      B.with({w:11,tint:[1.1,.80,.68]},()=>face(B,'tile',[[A-.5,5.5,-D-.4],[A-.5,5.5,D+.4],[-34.7,8.1,D+.4],[-34.7,8.1,-D-.4]],[-.4,1,0]));
    });
    // kis kerek torony kúptetővel a park felől
    const t=at([1534,-215.3]);
    B.t(WALL,()=>B.cyl('render',t[0],-2.8,t[1],6.1,6.1,8.1,28,{top:false}));B.t(GREY,()=>B.cyl('render',t[0],-2.8,t[1],6.14,6.14,2.15,28,{top:false}));
    B.with({w:11,tint:[1.05,.88,.78]},()=>B.lathe('tile',t[0],t[1],[[6.8,6.2],[0,13]],28,{smooth:false}));
    B.t(TRIM,()=>B.lathe('plain',t[0],t[1],[[6,6.18],[6.8,6.18],[6.8,6.42]],28,{smooth:false}));
    for(let i=0;i<7;i++){const a=.2+(i-3)*.52+PI/2;B.at(t[0]+cos(a)*6.08,0,t[1]+sin(a)*6.08,PI/2-a,()=>{pane(B,2,.75,3.05,2,[.30,.24,.20]);pane(B,2,4.1,.95,2,[.30,.24,.20])})}
  }));
}
// a nagy úszómedence, a kismedence és a csúszdás medence
const stone='#cfc3aa',line='#b4a78d',white='#e9e9dc',chrome='#b2c5c6';
function deck(B,x0,z0,x1,z1,y){B.t(stone,()=>B.box('plain',x0,-2,z0,x1,y,z1));B.t(line,()=>{for(let x=x0+2.5;x<x1-.5;x+=2.5)B.box('plain',x,y,z0,x+.035,y+.006,z1);for(let z=z0+2.5;z<z1-.5;z+=2.5)B.box('plain',x0,y,z,x1,y+.006,z+.035)})}
export function park(B){
  const base=ground(...PARK)-.05,ry=.32,c=cos(ry),s=sin(ry);
  // a térszint legmagasabb pontja egy elforgatott téglalapon
  const lev=(X,Z,a,x0,z0,x1,z1)=>{let y=-9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const x=x0+(x1-x0)*i/4,z=z0+(z1-z0)*j/4;y=max(y,ground(X+x*cos(a)+z*sin(a),Z-x*sin(a)+z*cos(a))-base)}return y+.16};
  B.with({w:0,o:.8},()=>{
    const X=1650.4,Z=17.4,y=lev(X,Z,ry,-17.3,-30,17.3,31.2),y2=lev(X,Z,ry,-13,41,12.5,57);
    B.at(X-PARK[0],0,Z-PARK[1],ry,()=>{
      deck(B,-17.3,-30,17.3,31.2,y);
      pool(B,0,0,19.1,39.2,y,'#4aaed0',8,{steps:0,open:1});
      // az északi, szélesebb vége
      B.t('#4aaed0',()=>B.with({w:9},()=>B.quad('plain',[-12.45,y+.05,-19.6],[12.45,y+.05,-19.6],[12.45,y+.05,-24.4],[-12.45,y+.05,-24.4],[[0,0],[25,0],[25,5],[0,5]])));
      B.t(white,()=>{B.box('plain',-12.8,y,-24.75,12.8,y+.135,-24.4);for(const k of[-1,1]){B.box('plain',k*12.62-.18,y,-24.4,k*12.62+.18,y+.135,-19.4);B.box('plain',min(k*9.4,k*12.8),y,-19.78,max(k*9.4,k*12.8),y+.135,-19.42)}});
      for(let i=0;i<5;i++)shade(B,14.4,-13+i*8,y,i);for(let i=0;i<4;i++)shade(B,-14.4,-10+i*9,y,i+2);
      deck(B,-13,41,12.5,57,y2);pool(B,-.2,49,19.6,9.7,y2,'#7fd0e4',0,{steps:0});
      // járda a két medence között
      B.t(stone,()=>{for(const k of[-8.4,9])B.beam('plain',[k,y-.1,31],[k,y2-.1,41.2],1.3,.12)});
    });
    // csúszdás medence
    const U=1711.9,V=49.9,a=.486,y3=lev(U,V,a,-7.4,-21,7.6,6.4),W=p=>[p[0]-PARK[0],p[2]+y3,p[1]-PARK[1]];
    B.at(U-PARK[0],0,V-PARK[1],a,()=>{deck(B,-7.4,-21,7.6,6.4,y3);pool(B,0,0,11.8,9.1,y3,'#5cbfe0',0,{steps:0})});
    // kék, csavarodó csúszda: a nyomvonal a térképről
    const N=[[1703.7,27.6],[1703.6,33.2],[1702.4,34.6],[1700.7,35.1],[1699,34.4],[1698.4,32.7],[1698.9,31],[1700.4,30],[1701.8,30.2],[1703.9,31.4],[1705.6,34.8],[1707.4,36],[1709.1,35.6],[1710,34.5],[1710.1,33.2],[1709.8,31.7],[1707.5,29.2],[1706.4,27.4],[1706.8,25.5],[1708.6,24.2],[1710.9,24.6],[1711.7,26.5],[1710.9,28.4],[1710,29.2],[1708,30.1],[1706.4,31.1],[1705.2,33],[1705.3,34.8],[1708.6,37.4],[1710,38.5],[1712.9,46]];
    let d=0;const D=N.map((p,i)=>d+=i?hypot(p[0]-N[i-1][0],p[1]-N[i-1][1]):0),top=8.6;
    chute(B,N.map((p,i)=>W([p[0],p[1],top+(.75-top)*D[i]/d])),.62,'#2f74b8',150,[.04,.12,.22,.33,.44,.55,.66,.77,.88],y3-.3);
    // két egyenes csúszda egymás mellett
    const lane=(p,q,h,r,col)=>chute(B,[0,.12,.3,.5,.7,.88,1].map((t,i)=>W([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,[h,h-.1,h*.76,h*.56,h*.32,.85,.68][i]])),r,col,30,[.2,.5,.78],y3-.3);
    lane([1698.9,34.2],[1706.2,47.2],4.6,.85,'#e4c23c');lane([1700.9,33.2],[1708,46.2],4.6,.7,'#2f9c86');
    // indítótorony lépcsővel
    B.t('#79929a',()=>{for(const[x,z]of[[1702.3,24.6],[1705.1,24.6],[1702.3,27.6],[1705.1,27.6]])B.pole('plain',W([x,z,-.3]),W([x,z,10.9]),.1);
      const q=W([1702.1,24.4,8.35]),w=W([1705.3,27.8,8.55]);B.box('plain',...q,...w);
      const f=W([1698.4,32.4,4.3]),g=W([1701.6,34.4,4.5]);B.box('plain',...f,...g);for(const[x,z]of[[1698.6,32.6],[1701.4,32.6],[1698.6,34.2],[1701.4,34.2]])B.pole('plain',W([x,z,-.3]),W([x,z,5.5]),.08);
      for(const[A,E,n]of[[[1696.2,24.9,0],[1700.0,32.4,4.4],16],[[1700,32.2,4.4],[1703.2,27.7,8.45],15]]){const P=W(A),R=W(E);for(const k of[-.6,.6])B.beam('plain',[P[0]+k,P[1],P[2]],[R[0]+k,R[1],R[2]],.12);for(let i=0;i<n;i++){const m=mix(P,R,(i+.5)/n);B.box('plain',m[0]-.6,m[1],m[2]-.14,m[0]+.6,m[1]+.05,m[2]+.14)}}});
    B.t('#cc6940',()=>{const o=W([1703.7,26.1,12.1]),R=[[1702,24.3],[1705.4,24.3],[1705.4,27.9],[1702,27.9]].map(p=>W([...p,10.9]));for(let i=0;i<4;i++)B.tri('plain',R[(i+1)%4],R[i],o,[[0,0],[1,0],[.5,1]])});
    for(let i=0;i<3;i++)B.at(U-PARK[0],0,V-PARK[1],a,()=>shade(B,-5.6,-17+i*3.6,y3,i));
  });
}
