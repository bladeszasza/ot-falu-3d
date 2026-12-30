// Látnivalók a valódi helyükön: templomok, keresztek, emlékművek, a pati Lourdes-i barlang. Mind saját rajz. A formájukat nyilvános fényképekről
// néztük meg, a helyüket az OpenStreetMap vagy a 2023-as szlovák légi felvétel adja (docs/kutatas.md, 12. szakasz). A méretek becslések.
// Helyi rendszer: a tárgy eleje +z felé néz (a templomoké és a kápolnáé az x tengelyen fekszik), y a talajtól.
import {walls,roof,win,door,side,church} from './houses.js';
import {LID} from './textures.js';
import {rng,lerp} from './util.js';
const {PI,cos,sin,abs,hypot,sqrt,min,max}=Math;
export {kk,korpusz,lep,sorok,virag};
const FEH=[1.02,1.0,.95],MESZ=[.93,.91,.85],GRANIT=[.17,.17,.18],ARANY=[.95,.70,.22],VAS=[.13,.14,.15];
// --- közös elemek
// a cseréptető színe: 1 narancs, 2 téglavörös, 3 sötétszürke, 4 világosszürke, 5 barna
export const cs=(B,id,f)=>{const o=B.l.length;f();for(let i=o;i<B.l.length;i+=2)if(B.l[i]===LID.tile)B.l[i+1]=10+id};
// domború sokszög a falsíkon: f(u,v,d) a fal síkjáról ad pontot; a körüljárás mindig kifelé néz
const lap=(B,m,f,P,d=.03)=>{const n=P.length,g=[0,0];for(const p of P){g[0]+=p[0]/n;g[1]+=p[1]/n}const s=(a,b)=>a.map((v,i)=>v-b[i]),c=f(...g,d),o=s(f(...g,d+1),c),a=s(f(...P[0],d),c),b=s(f(...P[1],d),c),k=(a[1]*b[2]-a[2]*b[1])*o[0]+(a[2]*b[0]-a[0]*b[2])*o[1]+(a[0]*b[1]-a[1]*b[0])*o[2],Q=k<0?[...P].reverse():P;Q.forEach((p,i)=>{const q=Q[(i+1)%n];B.tri(m,c,f(...p,d),f(...q,d),[g,p,q])})};
// íves nyílás, w széles, h magas, az alja v
const ivP=(u,v,w,h)=>{const g=w/2,P=[[u-g,v],[u+g,v]];for(let i=0;i<=10;i++){const a=PI*i/10;P.push([u+cos(a)*g,v+h-g+sin(a)*g])}return P};
const iv=(B,f,u,v,w,h,m='glass',t=[1,1,1],d=.03)=>B.with({w:0,tint:t},()=>lap(B,m,f,ivP(u,v,w,h),d));
const ivab=(B,f,u,v,w,h,k=FEH)=>{iv(B,f,u,v-.1,w+.34,h+.27,'plaster',k,.018);iv(B,f,u,v,w,h)};
const kor=(u,v,r,n=16)=>Array.from({length:n},(_,i)=>[u+cos(i/n*2*PI)*r,v+sin(i/n*2*PI)*r]);
const gula=(B,m,a,y,h,t,x=0,z=0)=>B.with({w:0,tint:t,o:.85},()=>{const K=[[1,1],[1,-1],[-1,-1],[-1,1]],S=hypot(a,h);K.forEach((p,i)=>{const q=K[(i+1)%4];B.tri(m,[x+p[0]*a,y,z+p[1]*a],[x+q[0]*a,y,z+q[1]*a],[x,y+h,z],[[0,0],[2*a,0],[a,S]])})});
// felfelé keskenyedő négyszög oszlop: fél szélesség alul a, fölül b
const hasab=(B,m,a,b,y0,y1,da=a,db=b)=>{const K=[[1,1],[1,-1],[-1,-1],[-1,1]];K.forEach((p,i)=>{const q=K[(i+1)%4];B.quad(m,[p[0]*a,y0,p[1]*da],[q[0]*a,y0,q[1]*da],[q[0]*b,y1,q[1]*db],[p[0]*b,y1,p[1]*db],[[0,y0],[2*a,y0],[a+b,y1],[a-b,y1]])});B.quad(m,[-b,y1,db],[b,y1,db],[b,y1,-db],[-b,y1,-db],[[0,0],[2*b,0],[2*b,2*db],[0,2*db]])};
// csúcskereszt: ax 'x' vagy 'z' irányú karral
const csk=(B,x,y,z,s=1,ax='z',t=[.62,.52,.30])=>B.with({w:0,tint:t,o:.9},()=>{B.pole('plain',[x,y-.3,z],[x,y+1.5*s,z],.05*s,.045*s,5);const q=.36*s;B.pole('plain',ax==='x'?[x-q,y+1.02*s,z]:[x,y+1.02*s,z-q],ax==='x'?[x+q,y+1.02*s,z]:[x,y+1.02*s,z+q],.042*s,.042*s,5)});
// lépcsős alap: n fok, a legfelső fok szélessége w, mélysége d; visszaadja a tetejét
const lep=(B,m,w,d,n,h,s,t,y=0)=>{B.with({w:0,tint:t},()=>{for(let i=0;i<n;i++){const k=(n-1-i)*s;B.box(m,-w/2-k,i?y+i*h:y-.6,-d/2-k,w/2+k,y+(i+1)*h,d/2+k,{bev:.02})}});return y+n*h};
// korpusz a kereszten: a váll magassága y, s a méret, z a test síkja
const korpusz=(B,y,z,s,t)=>B.with({w:0,tint:t},()=>{B.ball('plain',.02*s,y+.17*s,z+.03*s,.062*s,.085*s,.07*s,8);B.ball('plain',0,y-.10*s,z,.115*s,.20*s,.075*s,9);B.ball('plain',0,y-.34*s,z+.005*s,.105*s,.12*s,.08*s,8);for(const q of[-1,1]){B.pole('plain',[q*.09*s,y+.03*s,z],[q*.33*s,y+.12*s,z-.01*s],.034*s,.026*s,6);B.pole('plain',[q*.33*s,y+.12*s,z-.01*s],[q*.56*s,y+.20*s,z-.02*s],.026*s,.020*s,6);B.pole('plain',[q*.055*s,y-.40*s,z+.01*s],[q*.045*s,y-.72*s,z+.055*s],.052*s,.038*s,6);B.pole('plain',[q*.045*s,y-.72*s,z+.055*s],[q*.02*s,y-1.05*s,z],.038*s,.026*s,6)}});
// kőkereszt: szár a, vastagság v; y az alja, H a magassága, a karok fél hossza k, a kar magassága q
const kk=(B,m,y,H,a,v,k,t,q=.68)=>B.with({w:0,tint:t},()=>{B.box(m,-a/2,y,-v/2,a/2,y+H,v/2,{bev:.02});B.box(m,-k,y+H*q,-v/2,-a/2+.01,y+H*q+a,v/2,{bev:.02});B.box(m,a/2-.01,y+H*q,-v/2,k,y+H*q+a,v/2,{bev:.02})});
const virag=(B,x,z,r,c,y=0,n=7)=>{const q=rng(Math.round(x*31+z*17)+99);B.with({w:0},()=>{for(let i=0;i<n;i++){const a=q()*6.28,d=r*sqrt(q()),X=x+cos(a)*d,Z=z+sin(a)*d,h=.13+q()*.12,g=.75+q()*.5;B.t([.15*g,.30*g,.08*g],()=>{for(let k=0;k<8;k++){const b=q()*6.28,l=.05+q()*.08,w=.013+q()*.012,e=h*(.5+q()*.5),u=-sin(b)*w,v=cos(b)*w;B.tri('plain',[X-u,y-.02,Z-v],[X+u,y-.02,Z+v],[X+cos(b)*l,y+e,Z+sin(b)*l],[[0,0],[.05,0],[.02,.2]])}});B.t(c[q()*c.length|0],()=>{for(let k=0;k<3;k++){const b=q()*6.28,l=.02+q()*.05;B.ball('plain',X+cos(b)*l,y+h*(.85+q()*.35),Z+sin(b)*l,.024+.016*q(),.016+.010*q(),.024+.016*q(),5)}})}})};
const PIR=[[.80,.10,.10],[.92,.45,.52],[1,.96,.92]],SAR=[[1,.72,.12],[.95,.93,.88],[.55,.25,.62]],LILA=[[.42,.28,.72],[.55,.40,.82],[.94,.86,.62]];
// véset, felirat helyett: olvashatatlan sorok egy táblán. A valódi szöveget nem írjuk ki
const sorok=(B,x0,x1,y0,y1,z,n,t)=>{const r=rng(n*7+Math.round(x1*90));B.with({w:0,tint:t},()=>{for(let i=0;i<n;i++){const y=lerp(y1,y0,(i+.5)/n),h=(y1-y0)/n*.36,a=(x1-x0)*(.30+.18*r()),m=(x0+x1)/2;B.box('plain',m-a,y-h/2,z,m+a,y+h/2,z+.004)}})};
// szabálytalan, kidomborodó kő a z0 falsíkon (elöl): fél méretei w és h
const ko=(B,r,x,y,w,h,z0,d)=>{const n=7,P=[],Q=[];for(let i=0;i<n;i++){const a=(i+r()*.55)/n*2*PI,c=cos(a),s=sin(a),k=(.92+r()*.16)/max(abs(c),abs(s),.80);P.push([x+c*w*k,y+s*h*k,z0-.02]);Q.push([x+c*w*k*.80,y+s*h*k*.76,z0+d*(.7+r()*.6)])}const c=[x+(r()-.5)*w*.5,y+(r()-.5)*h*.5,z0+d*1.15],u=p=>[p[0],p[1]];for(let i=0;i<n;i++){const j=(i+1)%n;B.tri('render',c,Q[i],Q[j],[u(c),u(Q[i]),u(Q[j])]);B.tri('render',P[i],P[j],Q[j],[u(P[i]),u(P[j]),u(Q[j])]);B.tri('render',P[i],Q[j],Q[i],[u(P[i]),u(Q[j]),u(Q[i])])}};
// szabálytalan kőtömb, fél méretekkel
const kb=(B,r,x,y,z,w,h,d,m='render',j=.34)=>{const P=[],e=()=>1+(r()-.5)*j;for(const s of[-1,1])for(const[a,b]of[[-1,1],[1,1],[1,-1],[-1,-1]])P.push([x+a*w*e(),y+s*h*e(),z+b*d*e()]);const F=(a,b,c,q,U)=>{B.tri(m,P[a],P[b],P[c],[U(P[a]),U(P[b]),U(P[c])]);B.tri(m,P[a],P[c],P[q],[U(P[a]),U(P[c]),U(P[q])])},A=p=>[p[0],p[1]],C=p=>[p[2],p[1]],T=p=>[p[0],p[2]];F(0,1,5,4,A);F(1,2,6,5,C);F(2,3,7,6,A);F(3,0,4,7,C);F(4,5,6,7,T)};
// --- a pati Lourdes-i barlang: szabadon álló, fölfelé keskenyedő terméskő fal, zöld keretes, íves fülkével
export function barlang(B){const r=rng(77),TOP=3.56,ny0=1.26,nw=.45,nk=2.36,ZE=.40,K=[[0,1.72],[.7,1.66],[1.3,1.57],[1.87,1.44],[2.4,1.20],[2.9,.88],[3.3,.60],[3.56,.34],[9,.3]],HW=y=>{let i=0;while(y>K[i+1][0])i++;return lerp(K[i][1],K[i+1][1],max(0,(y-K[i][0])/(K[i+1][0]-K[i][0])))},ZH=y=>lerp(-.46,-.22,y/TOP);
  const ny=y=>y<ny0||y>nk+nw?0:y<nk?nw:sqrt(max(0,nw*nw-(y-nk)*(y-nk)));
  const szin=y=>{const q=r(),k=.82+r()*.34;return(y>2&&q<.26?[.40,.42,.30]:q<.34?[.97,.88,.80]:q<.56?[1.02,.98,.90]:q<.74?[.72,.70,.67]:q<.90?[.84,.73,.56]:[.55,.53,.50]).map(v=>v*k)};
  B.with({w:0},()=>{// habarcsmag vízszintes sávokban, a fülke helyén kihagyva
    B.t([.58,.55,.50],()=>{let y=-.6;for(const e of[0,.35,.7,1,ny0,1.55,1.85,2.1,nk,2.50,2.62,2.70,2.76,nk+nw,3.0,3.2,3.38,TOP-.06]){const h=HW(max(0,(y+e)/2))-.09,n=ny((y+e)/2),z=ZH(max(0,y));if(n>.03){for(const s of[-1,1])B.box('render',s<0?-h:n,y,z,s<0?-n:h,e,ZE);B.box('render',-n-.02,y,z,n+.02,e,-.08)}else B.box('render',-h,y,z,h,e,ZE);y=e}});
    // kövek soronként, elöl és hátul; a sorok és a kövek mérete változó
    const sor=(el)=>{for(let y=.0;y<TOP-.12;){const h=.17+r()*.13,m=y+h/2,nn=max(ny(y+.02),ny(m),ny(y+h-.02),y<nk&&y+h>nk?nw:0),g=el&&nn?nn+.10:0,pl=el&&m>.84&&m<1.14?.20:0,q=max(g,pl),H=HW(m)-.03;for(const[a,b]of q?[[-H,-q],[q,H]]:[[-H,H]]){for(let x=a;x<b-.05;){let w=min(b-x,.20+r()*.34);if(b-x-w<.12)w=b-x;B.t(szin(y),()=>ko(B,r,x+w/2,m+(r()-.5)*.03,w/2-.012,h/2-.010,el?ZE:-ZH(y),.035+r()*.045));x+=w}}y+=h}};sor(true);B.at(0,0,0,PI,()=>sor(false));
    // a két szél és a tető szabálytalan tömbjei
    for(let y=.10;y<TOP;y+=.21)for(const s of[-1,1])for(const z of[.24,-.14])B.t(szin(y),()=>kb(B,r,s*(HW(y)-.11+r()*.10),y,z*(1-.2*y/TOP),.12+r()*.07,.10+r()*.035,.19,'render',.62));
    for(let y=.2;y<TOP+.1;y+=.13){const a=HW(y);for(const s of[-1,1])if(y>1.6)B.t(szin(y),()=>kb(B,r,s*(a-.16),y+.05,.02,.17+r()*.05,.09+r()*.04,.34-.03*y))}for(const[x,y,w]of[[-.16,3.55,.17],[.15,3.57,.16],[0,3.66,.13]])B.t(szin(3),()=>kb(B,r,x,y,.04,w,.10,.24))});
  // a fülke belseje
  B.with({w:0},()=>{B.t([.42,.50,.56],()=>{const P=ivP(0,ny0,2*nw-.01,nk+nw-ny0);lap(B,'plaster',(u,v,d)=>[u,v,d],P,-.06);for(let i=1;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];B.quad('plaster',[a[0],a[1],ZE+.02],[b[0],b[1],ZE+.02],[b[0],b[1],-.07],[a[0],a[1],-.07],[[0,0],[.2,0],[.2,.5],[0,.5]])}});B.t([.86,.84,.80],()=>B.box('render',-nw,ny0-.03,-.07,nw,ny0+.03,ZE+.05));
    // zöld keret, a tetején kis lemezeresz
    B.t([.10,.33,.21],()=>{const z=ZE+.05,p=[[-nw,ny0],[-nw,nk]];for(let i=1;i<=12;i++){const a=PI-PI*i/12;p.push([cos(a)*nw,nk+sin(a)*nw])}p.push([nw,ny0]);for(let i=0;i<p.length-1;i++)B.beam('plain',[...p[i],z],[...p[i+1],z],.065,.08);B.beam('plain',[-nw-.03,ny0,z],[nw+.03,ny0,z],.075,.09);
      const e=[[-nw-.09,nk-.22]];for(let i=0;i<=12;i++){const a=PI-PI*i/12;e.push([cos(a)*(nw+.09),nk+sin(a)*(nw+.09)])}e.push([nw+.09,nk-.22]);for(let i=0;i<e.length-1;i++){const a=e[i],b=e[i+1];B.quad('plain',[a[0],a[1],ZE-.04],[a[0],a[1],ZE+.24],[b[0],b[1],ZE+.24],[b[0],b[1],ZE-.04],[[0,0],[0,.3],[.2,.3],[.2,0]])}});
    // Szűz Mária: fehér palást, halványkék ruha és öv, imára tett kéz
    B.t([1.0,.99,.95],()=>B.box('plain',-.24,ny0+.03,.02,.16,ny0+.16,.27,{bev:.015}));B.t([.55,.52,.40],()=>B.ball('render',-.04,ny0+.18,.14,.17,.05,.12,9));
    B.at(-.04,ny0+.20,.14,.06,()=>{const q=.88;B.t([.80,.93,1.02],()=>B.lathe('plain',0,0,[[.130*q,0],[.118*q,.30*q],[.098*q,.50*q],[.104*q,.62*q],[.110*q,.70*q],[.080*q,.78*q],[.036*q,.82*q],[0,.83*q]],14));B.t([1.05,1.04,1.02],()=>{B.surf('plain',(u,v)=>{const a=lerp(.50,2*PI-.50,u)+PI/2,R=(v<.12?lerp(.074,.096,v/.12):v<.34?lerp(.096,.148,(v-.12)/.22):lerp(.148,.168,(v-.34)/.66))*q*(1+.05*sin(a*7)*v);return[cos(a)*R,(.985-v*.975)*q,sin(a)*R*.92-.012]},22,10);B.ball('plain',0,.925*q,-.016,.074*q,.082*q,.066*q,10);for(const s of[-1,1]){B.pole('plain',[s*.105*q,.70*q,.02],[s*.112*q,.55*q,.085],.042*q,.040*q,7);B.pole('plain',[s*.112*q,.55*q,.085],[s*.020*q,.645*q,.135],.040*q,.024*q,7)}});B.t([.30,.62,.86],()=>{B.lathe('plain',0,0,[[.103*q,.50*q],[.110*q,.525*q],[.103*q,.55*q]],14);for(const s of[-1,1])B.box('plain',s*.024-.015,.12*q,.112,s*.024+.015,.51*q,.124)});B.t([.96,.77,.64],()=>{B.ball('plain',0,.890*q,.024,.050*q,.066*q,.052*q,10);B.ball('plain',0,.672*q,.142,.016,.046,.020,7)})});
    // a térdelő Bernadett: lila ruha, sötét kendő, fehér fejkendő
    B.at(-.30,ny0+.03,.22,1.15,()=>{B.t([.42,.29,.50],()=>{B.lathe('plain',0,0,[[.095,0],[.088,.07],[.060,.17],[.056,.24]],12);B.pole('plain',[0,.04,-.02],[0,.03,-.15],.046,.026,7)});B.t([.34,.13,.12],()=>{B.lathe('plain',0,0,[[.064,.17],[.070,.24],[.056,.31],[.026,.345],[0,.35]],12);for(const s of[-1,1])B.pole('plain',[s*.055,.29,.01],[s*.014,.26,.10],.022,.016,6)});B.t([1.04,1.03,1.0],()=>{B.ball('plain',0,.400,-.010,.050,.058,.050,9);B.surf('plain',(u,v)=>{const a=lerp(.75,2*PI-.75,u)+PI/2,R=lerp(.049,.076,v);return[cos(a)*R,.42-v*.20,sin(a)*R-.008]},10,3)});B.t([.95,.75,.61],()=>{B.ball('plain',0,.395,.020,.032,.042,.033,8);B.ball('plain',0,.262,.112,.012,.030,.014,6)})});
    // fehér liliomok
    B.t([.80,.84,.80],()=>B.lathe('plain',.27,.26,[[.035,ny0+.03],[.055,ny0+.20],[.060,ny0+.21]],10));for(const[x,z,h]of[[.21,.26,.42],[.29,.30,.36],[.35,.24,.45],[.17,.32,.30],[.27,.22,.52]]){B.t([.22,.42,.17],()=>{B.pole('plain',[.27,ny0+.16,.26],[x,ny0+h,z],.007,.006,4);B.ball('plain',lerp(.27,x,.6),ny0+h*.68,z,.035,.05,.012,6)});B.t([1.06,1.05,.99],()=>{for(let k=0;k<3;k++)B.ball('plain',x+(k-1)*.030,ny0+h+(k&1)*.022,z+.012,.026,.030,.026,6)})}});
  // ovális kőtábla a fülke alatt; hogy mi áll rajta, azt a szöveg mondja el
  B.with({w:0,tint:[1.05,1.04,1.0]},()=>{const g=kor(0,1.0,1,22).map(p=>[p[0]*.175,1+(p[1]-1)*.128]);lap(B,'plain',(u,v,d)=>[u,v,d],g,ZE+.085);g.forEach((a,i)=>{const b=g[(i+1)%22];B.quad('plain',[a[0],a[1],ZE-.02],[b[0],b[1],ZE-.02],[b[0],b[1],ZE+.085],[a[0],a[1],ZE+.085],[[0,0],[.1,0],[.1,.1],[0,.1]])})});
  B.with({w:0,tint:[.28,.28,.30]},()=>{[.075,.11,.13,.13,.11,.07].forEach((w,i)=>B.box('plain',-w,1.066-i*.027,ZE+.086,w,1.075-i*.027,ZE+.089))});
  // mohás betonsáv az elején, mécsesek, virág
  B.with({w:0,tint:[.46,.49,.36]},()=>B.box('render',-1.95,-.4,.30,1.95,.09,1.02,{bev:.02}));B.with({w:0},()=>{for(const[x,z]of[[.02,.62],[.13,.66],[-1.32,.60]]){B.t([.70,.08,.07],()=>B.lathe('plain',x,z,[[.032,.07],[.036,.16],[.0,.17]],8));B.t([.80,.66,.28],()=>B.lathe('plain',x,z,[[.036,.165],[.024,.20],[0,.205]],8))}for(const x of[-.34,1.28])B.t([.60,.36,.27],()=>B.lathe('plaster',x,.62,[[.07,.07],[.10,.24],[.108,.26]],10))});virag(B,-.34,.62,.09,LILA,.25,9);virag(B,1.28,.62,.09,PIR,.25,8);virag(B,-1.55,.72,.16,[[.30,.42,.18],[.36,.46,.2]],.05,6)}
// --- keresztek
// a templom melletti fakereszt
export const fakereszt=B=>B.with({w:0,tint:[.46,.33,.23]},()=>{B.box('wood',-.10,-.4,-.08,.10,3.55,.08,{long:1,bev:.012});B.box('wood',-.88,2.42,-.075,.88,2.62,.075,{long:0,bev:.012});B.t([.74,.72,.68],()=>B.box('render',-.34,-.4,-.30,.34,.22,.30,{bev:.03}));B.t([.30,.22,.16],()=>B.box('wood',-.24,2.98,.08,.24,3.14,.10))});
// út menti kereszt a pati főútnál (1996): csiszolt műkő, aranyozott korpusszal, körülötte virágágyás
export function utkereszt(B){const T=[.60,.61,.62],y=lep(B,'render',1.65,1.35,2,.20,.24,[.66,.64,.58]);B.with({w:0,tint:T},()=>{B.box('render',-.62,y,-.48,.62,y+.33,.48,{bev:.02});B.box('render',-.40,y+.33,-.32,.40,y+.61,.32,{bev:.02});B.box('render',-.31,y+.61,-.25,.31,y+1.39,.25,{bev:.02});B.box('render',-.44,y+1.39,-.36,.44,y+1.53,.36,{bev:.03});B.box('render',-.16,y+1.53,-.13,.16,y+1.78,.13,{bev:.02})});const k=y+1.78;kk(B,'render',k,1.45,.21,.16,.37,T,.66);korpusz(B,k+1.09,.13,.62,ARANY);B.with({w:0,tint:GRANIT},()=>B.box('plain',-.22,y+.70,.25,.22,y+1.24,.262));sorok(B,-.18,.18,y+.76,y+1.18,.262,4,ARANY);B.with({w:0,tint:ARANY},()=>B.box('plain',-.06,k+1.32,.08,.06,k+1.42,.088));
  for(let i=0;i<11;i++)virag(B,-1.75+i*.35,1.35+.12*sin(i*2),.20,i%4===3?PIR:i%5===2?SAR:LILA,0,6);for(const s of[-1,1])for(let i=0;i<5;i++)virag(B,s*1.62,.95-i*.42,.18,i%2?LILA:SAR,0,5)}
// az 1950-es izsai út menti kereszt zöldes kerítésben
export function kereszt50(B){const T=[.70,.69,.66],y=lep(B,'render',1.0,.86,2,.17,.2,[.66,.65,.62]);B.with({w:0,tint:T},()=>{B.box('render',-.36,y,-.30,.36,y+.34,.30,{bev:.02});B.box('render',-.30,y+.34,-.25,.30,y+.92,.25,{bev:.02});B.box('render',-.40,y+.92,-.34,.40,y+1.02,.34,{bev:.02});hasabAt(B,'render',.38,.14,y+1.02,y+1.12,.32,.12)});B.with({w:0,tint:[.92,.91,.87]},()=>B.box('plain',-.22,y+.44,.25,.22,y+.84,.262));sorok(B,-.18,.18,y+.48,y+.80,.262,4,[.2,.2,.2]);kk(B,'render',y+1.10,1.52,.18,.15,.36,T,.72);korpusz(B,y+1.10+1.20,.12,.60,[.62,.61,.58]);
  B.with({w:0,tint:[.24,.52,.42]},()=>{for(const[a,b,n]of[[[-1.7,1.5],[-.45,1.5],6],[[.45,1.5],[1.7,1.5],6],[[1.7,1.5],[1.7,-1.3],12],[[1.7,-1.3],[-1.7,-1.3],14],[[-1.7,-1.3],[-1.7,1.5],12]]){for(const h of[.14,.92])B.beam('plain',[a[0],h,a[1]],[b[0],h,b[1]],.035);for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n),e=!i||i===n;B.pole('plain',[x,e?-.3:.14,z],[x,e?1.04:.92,z],e?.035:.009,e?.035:.009,4)}}});virag(B,-1.05,.7,.42,PIR,0,12);virag(B,1.05,.7,.42,SAR,0,12)}
const hasabAt=(B,m,a,b,y0,y1,da,db)=>hasab(B,m,a,b,y0,y1,da,db);
// a temető nagykeresztje (Izsa, 1788): barokk kereszt süttői márványból, fölötte későbbi vasív, előtte papi sírok kőlapjai
export function nagykereszt(B){const M=[.90,.62,.52],y=lep(B,'plaster',1.15,.95,2,.20,.24,[.84,.62,.54]);B.with({w:0,tint:M},()=>{B.box('plaster',-.46,y,-.38,.46,y+.24,.38,{bev:.03});B.box('plaster',-.36,y+.24,-.30,.36,y+1.30,.30,{bev:.03});B.box('plaster',-.46,y+1.30,-.38,.46,y+1.45,.38,{bev:.04});B.lathe('plaster',0,0,[[.30,y+1.45],[.18,y+1.65],[.15,y+1.82]],12)});const k=y+1.80;kk(B,'plaster',k,2.1,.19,.17,.62,M);B.with({w:0,tint:M},()=>{for(const s of[-1,1])B.ball('plaster',s*.65,k+2.1*.68+.095,0,.09,.09,.08,8);B.ball('plaster',0,k+2.14,0,.09,.09,.08,8)});korpusz(B,k+1.60,.13,.85,[.92,.88,.80]);
  B.with({w:0,tint:[.12,.33,.25]},()=>{const R=1.35,yc=k+1.10,p=i=>{const a=PI-PI*i/16;return[cos(a)*R,yc+sin(a)*R]};for(let i=0;i<16;i++){const a=p(i),b=p(i+1);B.quad('plain',[a[0],a[1],-.42],[a[0],a[1],.42],[b[0],b[1],.42],[b[0],b[1],-.42],[[0,0],[0,.8],[.3,.8],[.3,0]]);for(const z of[-.42,.42])B.beam('plain',[...a,z],[...b,z],.05,.06)}for(const s of[-1,1])for(const z of[-.38,.38])B.pole('plain',[s*R,-.3,z],[s*R,yc,z],.035,.035,6)});
  B.with({w:0},()=>{const r=rng(4);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const k=.90+r()*.16;B.t([.90*k,.78*k,.60*k],()=>B.box('render',-2.3+i*1.16,-.3,1.5+j*1.42,-1.2+i*1.16,.10+r()*.02,2.86+j*1.42,{bev:.02}))}});virag(B,-.6,2.0,.2,PIR,.1);virag(B,1.2,3.4,.2,SAR,.1)}
// --- szobor, emlékművek
// Nepomuki Szent János: vörösmárvány talapzat, festett szobor fekete birétummal, fehér karingben, kereszttel
export function nepomuk(B){const y=lep(B,'plaster',1.05,.98,1,.20,.2,[.80,.54,.46]),M=[.88,.58,.48];B.with({w:0,tint:M},()=>{B.box('plaster',-.46,y,-.43,.46,y+.24,.43,{bev:.03});B.box('plaster',-.36,y+.24,-.34,.36,y+1.74,.34,{bev:.02});B.box('plaster',-.48,y+1.74,-.45,.48,y+1.94,.45,{bev:.05})});
  B.at(0,y+1.94,0,0,()=>B.with({w:0},()=>{B.t([.20,.19,.24],()=>B.lathe('plain',0,0,[[.25,0],[.24,.10],[.20,.55],[.20,.75]],14));B.t([1.02,1.0,.95],()=>B.lathe('plain',0,0,[[.235,.44],[.225,.50],[.195,.90],[.175,1.05],[.19,1.22],[.15,1.33],[.06,1.40],[0,1.41]],14));B.t([.30,.24,.34],()=>B.surf('plain',(u,v)=>{const a=lerp(.95,2*PI-.95,u)+PI/2,R=lerp(.17,.285,min(1,v*1.4));return[cos(a)*R,1.37-v*.62,sin(a)*R]},14,5));B.t([.95,.76,.62],()=>B.ball('plain',0,1.53,.01,.085,.11,.095,10));B.t([.36,.24,.16],()=>{B.ball('plain',0,1.52,-.03,.092,.10,.085,9);B.ball('plain',0,1.455,.06,.052,.05,.04,7)});B.t([.09,.09,.11],()=>{B.box('plain',-.095,1.60,-.095,.095,1.69,.095,{bev:.015});for(const a of[0,PI/2])B.at(0,0,0,a,()=>B.box('plain',-.085,1.69,-.012,.085,1.735,.012))});
    B.t([1.0,.98,.92],()=>{for(const s of[-1,1]){B.pole('plain',[s*.17,1.24,.02],[s*.21,.98,.08],.065,.06,7);B.pole('plain',[s*.21,.98,.08],[s*.03,1.04+.04*s,.21],.06,.045,7)}});B.t([.34,.23,.14],()=>{B.beam('plain',[-.20,.88,.22],[.14,1.50,.24],.032);B.beam('plain',[-.05,1.42,.235],[.20,1.28,.235],.028)});B.t(ARANY,()=>{B.ball('plain',.055,1.30,.262,.022,.06,.018,6);B.ball('plain',.095,1.385,.265,.018,.020,.018,6)})}))}
// hősök emlékműve turulmadárral (Pat, 1940)
export function turul(B){const r=rng(12);let y=0;B.with({w:0,tint:MESZ},()=>{for(const[w,d,h]of[[1.6,1.45,.18],[1.2,1.08,.21],[.84,.74,.22]]){B.box('render',-w,y?y:-.5,-d,w,y+h,d,{bev:.02});y+=h}});B.with({w:0},()=>{B.t([.80,.78,.72],()=>B.box('render',-.40,y,-.36,.40,y+.38,.36));for(const a of[0,1,2,3])B.at(0,0,0,a*PI/2,()=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++)B.t([.92,.90,.83].map(v=>v*(.86+r()*.2)),()=>ko(B,r,-.27+i*.27+(j?.05:-.03),y+.10+j*.18,.13,.085,a&1?.40:.36,.05))})});
  const b=y+.38;B.with({w:0,tint:MESZ},()=>{B.box('plaster',-.38,b,-.34,.38,b+.20,.34,{bev:.02});B.box('plaster',-.32,b+.20,-.28,.32,b+.96,.28,{bev:.02});B.box('plaster',-.40,b+.96,-.36,.40,b+1.04,.36,{bev:.02});B.box('plaster',-.39,b+1.04,-.35,.39,b+1.16,.35,{bev:.02});hasab(B,'plaster',.38,.17,b+1.16,b+1.28,.34,.17);B.lathe('plaster',0,0,[[.16,b+1.28],[.125,b+1.34],[.108,b+2.12],[.13,b+2.17]],16);B.box('plaster',-.17,b+2.17,-.17,.17,b+2.28,.17,{bev:.02})});
  B.with({w:0,tint:GRANIT},()=>{B.box('plain',-.27,b+.27,.28,.27,b+.90,.292);B.box('plain',-.33,b+.04,.34,.33,b+.17,.352)});sorok(B,-.24,.24,b+.30,b+.87,.292,13,[.86,.84,.78]);sorok(B,-.29,.29,b+.05,b+.16,.352,3,[.86,.84,.78]);B.with({w:0,tint:[.55,.53,.48]},()=>B.box('plain',-.20,b+1.07,.35,.20,b+1.13,.356));
  const t=b+2.28;B.with({w:0,tint:[.86,.84,.78]},()=>{kb(B,r,0,t+.09,0,.19,.09,.18);kb(B,r,.02,t+.17,-.01,.14,.05,.13)});
  // a madár: félig leengedett szárnyakkal ül, kőből faragva
  B.at(0,t+.22,0,0,()=>B.with({w:0,tint:[.84,.83,.79]},()=>{B.ball('plaster',0,.21,.012,.090,.165,.100,12);B.ball('plaster',0,.335,.022,.066,.085,.070,10);B.ball('plaster',0,.440,.045,.050,.055,.062,10);B.pole('plaster',[0,.445,.085],[0,.428,.140],.025,.015,7);B.pole('plaster',[0,.430,.137],[0,.385,.147],.015,.003,6);
    for(let k=-1;k<2;k++)B.beam('plaster',[k*.02,.11,-.055],[k*.055,-.085,-.150],.022,.050);
    for(const s of[-1,1]){B.pole('plaster',[s*.045,.10,.03],[s*.052,-.03,.055],.038,.022,7);for(let k=-1;k<2;k++)B.pole('plaster',[s*.052,-.02,.055],[s*.052+k*.032,-.045,.110],.013,.008,5);B.ball('plaster',s*.074,.318,.004,.048,.062,.056,9);for(let i=0;i<8;i++)B.beam('plaster',[s*(.062+.013*i),.372-.012*i,.006-.010*i],[s*(.232-.024*i),.120-.024*i,-.030-.016*i],.024,.052);for(let i=0;i<5;i++)B.beam('plaster',[s*(.058+.018*i),.372-.010*i,.034-.011*i],[s*(.176-.018*i),.232-.018*i,.020-.012*i],.022,.046);for(let i=0;i<4;i++)B.beam('plaster',[s*(.060+.016*i),.375-.010*i,.050-.010*i],[s*(.140-.012*i),.300-.016*i,.044-.010*i],.020,.040)}}));
  B.with({w:0,tint:[.74,.73,.70]},()=>B.box('render',-2.7,-.5,-2.2,2.7,.035,2.8));for(const s of[-1,1]){B.with({w:0,tint:[.44,.20,.15]},()=>{B.box('wood',s*1.6-.75,.40,-1.95,s*1.6+.75,.45,-1.55);B.box('wood',s*1.6-.75,.62,-2.0,s*1.6+.75,.86,-1.95);for(const q of[-.6,.6])B.box('wood',s*1.6+q-.04,0,-1.9,s*1.6+q+.04,.42,-1.6)});virag(B,s*1.0,1.72,.22,PIR,.04)}}
// árvízi emlékmű a pati iskolaparkban: a leírás szerint betonlapokon a Duna hullámai és egy virág. Fényképet nem találtunk róla, a formája elképzelés
export function arvizpat(B){B.with({w:0,tint:[.80,.77,.69]},()=>B.box('render',-2.2,-.65,-2.6,2.2,.05,3.9,{bev:.032}));B.with({w:0,tint:[.68,.69,.69]},()=>{for(const[x,w,h,z]of[[-.82,1.25,1.75,0],[.42,1.15,2.15,-.16],[1.22,.45,1.35,.06]])B.box('render',x-w/2,-.3,z-.10,x+w/2,h,z+.10,{bev:.02})});
  B.with({w:0,tint:[.44,.47,.49]},()=>{for(let k=0;k<4;k++){const y=.42+k*.25,p=i=>[-1.38+i*.095,y+.055*sin(i*1.05+k*.9),.115];for(let i=0;i<12;i++)B.beam('plain',p(i),p(i+1),.035,.04)}for(let i=0;i<8;i++){const a=i/8*2*PI;B.ball('plain',.42+cos(a)*.18,1.68+sin(a)*.18,-.05,.09,.09,.025,7)}B.ball('plain',.42,1.68,-.04,.085,.085,.04,8);B.beam('plain',[.42,1.50,-.055],[.38,.70,-.055],.04,.03);B.ball('plain',.27,1.08,-.055,.15,.055,.02,7);B.ball('plain',.55,.96,-.055,.14,.055,.02,7)});virag(B,-.9,.75,.22,PIR,.05);virag(B,.8,.75,.22,SAR,.05)}
// izsai árvízi emlékmű: három magas, négyszögletes kőoszlop, derekukon dombormű-szalag, alattuk durva kőtömbök
export function arviziza(B){const r=rng(31),G=[.50,.49,.48];B.with({w:0,tint:[.66,.65,.63]},()=>{B.box('render',-1.6,-.5,-1.1,1.6,.06,1.35,{bev:.02});B.box('render',-1.25,-.4,1.35,1.25,.035,8.5);B.box('render',-5,-.4,-1.6,-1.6,.03,1.2);B.box('render',1.6,-.4,-1.6,5,.03,1.2)});B.with({w:0},()=>{B.t([.64,.60,.55],()=>kb(B,r,0,.24,0,1.08,.20,.46,'render',.05));B.t([.70,.65,.59],()=>{kb(B,r,0,.62,0,1.10,.19,.48,'render',.05);kb(B,r,0,.96,0,1.09,.16,.46,'render',.05)});
    B.t(G,()=>{for(const x of[-.63,0,.63])B.box('render',x-.165,1.0,-.165,x+.165,5.75,.165,{bev:.025})});B.t([.60,.53,.45],()=>B.box('render',-1.02,1.52,-.24,1.02,2.24,.24,{bev:.02}));B.t([.42,.37,.32],()=>{for(let k=0;k<4;k++)for(let i=0;i<16;i++){const p=j=>[-.94+j*.1175,1.64+k*.16+.035*sin(j*1.15+k*1.3),.245];B.beam('plain',p(i),p(i+1),.028,.03)}B.box('plain',-.012,1.54,.238,.012,2.22,.246)})});
  virag(B,-.5,.75,.2,PIR,.06);virag(B,.5,.75,.2,PIR,.06)}
// rácsos acélszalag az a irányú függőleges síkban: P a (sugár, magasság) pontok, w a szalag szélessége, n a húrok száma
const racs=(B,P,a,w,n=3,e=.36,v=.019)=>{const C=cos(a),S=sin(a),m=P.length,N=P.map((_,i)=>{const q=P[min(m-1,i+1)],o=P[max(0,i-1)],l=hypot(q[0]-o[0],q[1]-o[1]);return[-(q[1]-o[1])/l,(q[0]-o[0])/l]}),W=(i,k)=>{const r=P[i][0]+N[i][0]*k,y=P[i][1]+N[i][1]*k;return[C*r,y,S*r]};for(let c=0;c<n;c++){const k=(c/(n-1)-.5)*w;for(let i=0;i<m-1;i++)B.pole('plain',W(i,k),W(i+1,k),v,v,5)}let L=e*.5;for(let i=0;i<m-1;i++){const l=hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);while(L<l){const t=L/l,f=k=>W(i,k).map((q,j)=>lerp(q,W(i+1,k)[j],t));B.beam('plain',f(-w*.62),f(w*.62),.035,.022);L+=e}L-=l}};
const iveles=(K,n)=>{const o=[],g=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<K.length-1;i++){const p=[K[max(0,i-1)],K[i],K[i+1],K[min(K.length-1,i+2)]];for(let j=0;j<n;j++)o.push([0,1].map(k=>g(p[0][k],p[1][k],p[2][k],p[3][k],j/n)))}o.push(K[K.length-1]);return o};
// a zsitvatoroki béke emlékműve (2006): kerek mészkőasztal fölött háromlábú, rácsos acélív hat haranggal, a csúcsán félhold. A lábak iránya a légi felvételről
export function beke(B){const KO=[.95,.80,.70];B.with({w:0,tint:KO},()=>{B.lathe('render',0,0,[[1.02,-.5],[1.02,.04],[.92,.06],[.92,.13],[1,.16],[1,.39],[.99,.41],[0,.41]],36);B.lathe('render',0,0,[[.41,.41],[.41,.49],[.40,.50],[0,.50]],24)});
  B.with({w:0,tint:VAS},()=>{const oszlop=iveles([[4.25,0],[4.02,1.45],[3.92,2.95]],5),felso=iveles([[4.62,3.03],[3.6,2.95],[2.6,2.95],[1.55,3.28],[.76,3.98],[.30,4.70],[.12,5.20]],4),iv=iveles([[4.20,.05],[3.62,1.25],[2.86,2.28],[1.94,2.97],[.95,3.29],[.12,3.38]],4),kis=iveles([[.72,3.62],[.36,3.98],[.10,4.42]],3),Y=iveles([[.88,3.29],[.46,3.25],[.05,3.08]],4);for(const g of[-52,70,188]){const a=g*PI/180;racs(B,oszlop,a,.17);racs(B,felso,a,.17);racs(B,iv,a,.19);racs(B,kis,a,.10,2);for(let i=0;i<Y.length-1;i++){const p=q=>[cos(a)*q[0],q[1],sin(a)*q[0]];B.pole('plain',p(Y[i]),p(Y[i+1]),.035,.035,6)}B.lathe('plain',cos(a)*4.24,sin(a)*4.24,[[.13,-.2],[.13,.16],[0,.17]],10)}
    // Az acélváz a harangok fölött ér véget, alatta szabadon áll a kőasztal.
    B.box('plain',-.095,3.26,-.095,.095,5.22,.095,{bev:.015});
    B.lathe('plain',0,0,[[.05,5.2],[.075,5.27],[.13,5.40],[.12,5.49],[.05,5.60],[.02,5.66]],12);
    B.lathe('plain',0,0,[[.05,3.04],[.065,3.21],[.13,3.25],[.13,3.38]],8)
  });
  // Két hármas csoport. A harangokat a hullámosan hajlított vasak tartják.
  B.with({w:0},()=>{
    const pont=(i,R,y)=>{const a=i*PI/3+PI*.38;return[cos(a)*R,y,sin(a)*R]};
    for(let i=0;i<6;i+=2){
      const p=pont(i+1,.32,3.02);
      B.t(VAS,()=>{
        B.beam('plain',[0,3.11,0],p,.031);
        B.beam('plain',p,pont(i+1,.32,1.77),.022);
        B.beam('plain',[0,3.27,0],pont(i+1,.32,3.04),.024)
      });
      for(const [y,R,s] of [[2.55,.59,1],[1.94,.52,.9]]){
        const [x,,z]=pont(i,R,y),a=pont(i-1,.32,y-.13),b=pont(i+1,.32,y-.13);
        B.t(VAS,()=>{
          const q=k=>{const t=k/8;return[lerp(a[0],b[0],t)+(x-(a[0]+b[0])/2)*sin(t*PI),y-.13+.13*sin(t*PI),lerp(a[2],b[2],t)+(z-(a[2]+b[2])/2)*sin(t*PI)]};
          for(let k=0;k<8;k++)B.beam('plain',q(k),q(k+1),.027,.023);
          B.pole('plain',[x,y-.085,z],[x,y+.025,z],.029,.025)
        });
        B.at(x,y-.07-.31*s,z,0,()=>{
          const palast=P=>B.lathe('plain',0,0,P.map(([u,v])=>[u*s,v*s]),16);
          B.t([.76,.48,.17],()=>palast([[.193,0],[.19,.019],[.16,.045],[.125,.115],[.105,.269],[.096,.284],[.032,.31],[0,.31]]));
          B.t([.42,.25,.085],()=>palast([[.15,.058],[.155,.068],[.148,.074],[.14,.085]]));
          B.t([.225,.125,.055],()=>{
            palast([[0,.274],[.074,.243],[.094,.12],[.168,.002],[.193,0]]);
            B.lathe('plain',0,0,[[.014,-.067],[.023,-.053],[.023,.025],[.012,.045],[.012,.28]],7)
          })
        })
      }
    }
  });
  // félhold
  B.with({w:0,tint:[1.04,1.05,1.06]},()=>{const n=18,P=i=>{const u=i/n,a=PI+PI*u;return[[cos(a)*.40,6.04+sin(a)*.38],[cos(a)*.40*(1-.0*u),6.06+sin(a)*.20]]};for(let i=0;i<n;i++){const[a,b]=P(i),[c,d]=P(i+1);for(const s of[1,-1])B.quad('plain',...(s>0?[a,c,d,b]:[b,d,c,a]).map(p=>[p[0],p[1],s*.018]),[[0,0],[.1,0],[.1,.1],[0,.1]])}});
  // körben padok; a félkör alakú sövény a js/plants.js cserjéi közt van
  B.with({w:0},()=>{const q=rng(8);void q;B.t([.42,.20,.12],()=>{for(const g of[-42,8,64,118,206,254])B.at(cos(g*PI/180)*7.1,0,sin(g*PI/180)*7.1,PI/2-g*PI/180,()=>{B.box('wood',-.85,.40,-.16,.85,.47,.16);for(const s of[-1,1])B.box('wood',s*.62-.05,0,-.14,s*.62+.05,.40,.14)})})})}
// partraszállási emlékmű: karcsú, fehéres obeliszk vésett horgonnyal és csillaggal; elöl széles út, mögötte alacsony lépcsők
export function partra(B){B.with({w:0,tint:[.62,.62,.60]},()=>{B.box('render',-6.2,-.5,-3.4,6.2,.05,11.5);B.box('render',-3.3,-.5,11.5,3.3,.04,21)});B.with({w:0,tint:[.78,.76,.70]},()=>{B.box('render',-3.6,-.3,-2.4,3.6,.22,5.8,{bev:.02});B.box('render',-3.3,.2,-2.1,3.3,.38,5.4,{bev:.02});for(let i=0;i<3;i++){B.box('render',-6.4,-.4,-3.5-i*.55,6.4,.16+i*.15,-3.0-i*.55+(i<2?0:0),{bev:.015});B.box('render',-6.4-i*.55,-.4,-4.6,-5.9-i*.55,.16+i*.15,3.2,{bev:.015})}});
  B.with({w:0,tint:[.95,.93,.87]},()=>{hasab(B,'render',.66,.62,.34,.62);hasab(B,'render',.48,.055,.60,5.6);gula(B,'render',.055,5.6,.22,[.9,.88,.82])});const z=y=>lerp(.48,.055,(y-.60)/5)+.006;
  // vésett rajz a ferde lapon
  B.with({w:0,tint:[.15,.15,.16]},()=>{const L=(a,b,w=.022)=>B.beam('plain',[a[0],a[1],z(a[1])],[b[0],b[1],z(b[1])],w,.012),S=[];for(let i=0;i<10;i++){const a=PI/2+i*PI/5,R=i%2?.055:.13;S.push([cos(a)*R,2.42+sin(a)*R])}S.forEach((p,i)=>L(p,S[(i+1)%10]));for(const s of[-1,1]){L([s*.035,2.24],[s*.035,1.72]);L([s*.12,2.24],[s*.035,2.24]);L([s*.12,2.24],[s*.12,2.31]);L([s*.035,1.72],[s*.16,1.70]);L([s*.16,1.70],[s*.27,1.86]);L([s*.27,1.86],[s*.29,1.72]);L([s*.29,1.72],[s*.16,1.60]);L([s*.16,1.60],[0,1.53])}});sorok(B,-.24,.24,1.36,1.44,z(1.38)+.004,1,[.2,.2,.2]);
  // koszorú
  B.with({w:0},()=>{const q=rng(3);for(let i=0;i<30;i++){const a=i/30*2*PI,c=q()<.35?[.72,.08,.10]:[.09,.20,.09];B.t(c,()=>B.ball('thatch',cos(a)*.27,.94+sin(a)*.27,.52+q()*.04,.075,.075,.06,6))}});virag(B,-1.0,1.3,.22,PIR,.38);virag(B,1.0,1.3,.22,PIR,.38)}
// faragott kopjafa két gránittábla között a radványi parton (1994)
export function kopjafa(B){const r=rng(6);B.with({w:0,tint:[.72,.70,.66]},()=>B.box('render',-1.7,-.6,-.8,1.7,.08,1.2,{bev:.02}));B.with({w:0,tint:[.92,.52,.32]},()=>{const h=.14;B.box('wood',-h,-.3,-h,h,1.45,h,{long:1,bev:.03});hasab(B,'wood',h,.085,1.45,1.58);const X=y=>{B.box('wood',-.115,y,-.115,.115,y+.23,.115,{long:1});for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{for(const s of[-1,1])B.beam('wood',[-s*.135,y,.118],[s*.135,y+.23,.118],.055,.045)})};X(1.60);hasab(B,'wood',.140,.100,1.86,2.14);B.box('wood',-.14,1.84,-.14,.14,1.88,.14);X(2.16);B.box('wood',-.085,2.39,-.085,.085,2.50,.085);B.box('wood',-.135,2.41,-.135,.135,2.45,.135);B.box('wood',-.145,2.49,-.145,.145,2.53,.145);gula(B,'wood',.150,2.53,.17,[.62,.40,.27])});
  for(const s of[-1,1])B.at(s*.98,0,.10,-s*.42,()=>{B.with({w:0,tint:[.36,.36,.37]},()=>B.box('render',-.27,.02,-.085,.27,1.20,.075));B.with({w:0,tint:[.46,.45,.44]},()=>{for(let i=0;i<7;i++)kb(B,r,-s*.30+(r()-.5)*.03,.14+i*.17,-.01,.055,.095,.085);for(let i=0;i<4;i++)kb(B,r,-.20+i*.135,1.22+(r()-.5)*.05,-.01,.075,.05,.08)});B.with({w:0,tint:GRANIT},()=>B.box('plain',-.245,.10,.075,.245,1.16,.082));sorok(B,-.22,.22,.14,1.12,.082,13,[.84,.66,.28])});virag(B,-.4,.62,.18,PIR,.08);virag(B,.4,.62,.18,SAR,.08)}
// „török híd": kétnyílású kis kőhíd, a tetejét fű nőtte be. A környező árok nincs a felszínmodellben, ezért a talajszinten áll, két földfeljáróval
export function hid(B){const L=8.4,W=3.6,r=rng(5),T=[.80,.76,.68],A=[-1.45,1.45],R=1.12,yk=.62,top=x=>2.12-.024*x*x,lo=x=>{for(const a of A){const d=abs(x-a);if(d<R)return yk+sqrt(R*R-d*d)}return -.7};
  B.with({w:0,tint:T},()=>{for(const s of[-1,1])B.at(0,0,0,s>0?0:PI,()=>{const z=W/2,n=48;for(let i=0;i<n;i++){const x0=lerp(-L/2,L/2,i/n),x1=lerp(-L/2,L/2,(i+1)/n),m=(x0+x1)/2,l=lo(m)<0?()=>-.7:lo;const a=max(l(x0),l(m)<0?-.7:yk),b=max(l(x1),l(m)<0?-.7:yk);B.quad('stone',[x0,a,z],[x1,b,z],[x1,top(x1),z],[x0,top(x0),z],[[x0,a],[x1,b],[x1,top(x1)],[x0,top(x0)]],[0,0,1])}});
    // boltkövek és középpillér
    for(const s of[-1,1])for(const a of A)for(let i=0;i<13;i++){const p=j=>{const q=PI*j/13;return[a+cos(q),sin(q)]},g=(j,R)=>{const q=PI*j/13;return[a+cos(q)*R,yk+sin(q)*R,s*(W/2+.03)]},c=[g(i+.06,R),g(i+.94,R),g(i+.94,R+.34),g(i+.06,R+.34)];void p;B.t(T.map(v=>v*(.94+r()*.22)),()=>B.quad('render',...(s>0?[c[0],c[3],c[2],c[1]]:[c[0],c[1],c[2],c[3]]),[[0,0],[0,.34],[.3,.34],[.3,0]]))}B.box('render',-.36,-.5,-W/2-.10,.36,yk+.10,W/2+.10,{bev:.02})});
  B.with({w:0,tint:[.50,.44,.38]},()=>{for(const a of A){for(let i=0;i<14;i++){const p=j=>{const q=PI*j/14;return[a+cos(q)*R,yk+sin(q)*R]},b=p(i),c=p(i+1);B.quad('brick',[...b,-W/2],[...b,W/2],[...c,W/2],[...c,-W/2],[[0,0],[W,0],[W,.3],[0,.3]])}for(const s of[-1,1])B.box('brick',a+s*(R+.02)-.02,-.5,-W/2,a+s*(R+.02)+.02,yk,W/2)}});
  // fű a tetején, földfeljáró a két végén, omladék az egyik nyílásban
  B.with({w:0,tint:[.245,.31,.13]},()=>{B.surf('earth',(u,v)=>{const x=(u-.5)*L,z=(v-.5)*(W+.1);return[x,top(x)+.05+.14*sin(v*PI)+r()*.03,z]},16,5,{uv:[5,2],flip:true});const sm=t=>{t=max(0,min(1,t));return t*t*(3-2*t)};for(const s of[-1,1])B.surf('earth',(u,v)=>{const x=s*(L/2-.04+u*8.5),h0=top(L/2)+.06,h=h0*(1-sm(u*1.02))-.12*u,q=v*2-1,t=abs(q),k=.10+.90*sm(u*3.4),sl=max(.05,h)*2.5*k;const z=(t<.5?t/.5*(W/2+.03):W/2+.03+(t-.5)/.5*sl)*Math.sign(q||1);const y=t<.5?h+.10*cos(t*PI)*(1-u):h-(h+.45)*sm((t-.5)/.5);return[x,y,z]},18,16,{uv:[5,3],flip:s>0})});
  B.with({w:0},()=>{for(let i=0;i<40;i++){const x=(r()-.5)*L*1.5,z=(r()-.5)*W,k=.7+r()*.5,y=abs(x)<L/2?top(x):top(L/2)*max(0,1-(abs(x)-L/2)/5);B.t([.26*k,.36*k,.14*k],()=>B.ball('thatch',x,y+.08,z,.20+r()*.20,.13+r()*.14,.20+r()*.18,6))}for(let i=0;i<18;i++)B.t([.70,.67,.60].map(v=>v*(.8+r()*.3)),()=>kb(B,r,-1.45+(r()-.5)*1.7,.08+r()*.22,W/2-.2+(r()-.3)*1.1,.12+r()*.14,.09+r()*.08,.12+r()*.1))})}
// korlátos kőgát a pati parton (1901): terméskő fal, rajta vaskorlát. p: [x,z] pontok a tárgy helyéhez képest, y(x,z): a talaj ugyanitt
export function kogat(B,p,y){B.with({w:0},()=>{for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(l/3));for(let k=0;k<n;k++){const q=u=>[lerp(a[0],b[0],(k+u)/n),lerp(a[1],b[1],(k+u)/n)],ry=-Math.atan2(b[1]-a[1],b[0]-a[0]),m=q(.5),ym=(y(...q(0))+y(...q(1)))/2;B.at(m[0],ym,m[1],ry,()=>{const h=l/n/2;B.t([.92,.88,.80],()=>B.box('stone',-h,-1.2,-.28,h,.80,.28));B.t([.80,.77,.71],()=>B.box('render',-h,.80,-.34,h,.92,.34,{bev:.015}));B.t([.22,.30,.28],()=>{for(const v of[1.22,1.58])B.beam('plain',[-h,v,0],[h,v,0],.045);for(const u of[-h,0])B.pole('plain',[u,.9,0],[u,1.66,0],.032,.032,6)})})}}})}
// az izsai római erőd ma: szabadtéri bemutató. A déli falvonal a kapuval, közbenső és saroktornyokkal, az északi kapu és az északi saroktornyok alaprajza,
// egy barakk alapfala, kút és víztartály (a Szlovák Tudományos Akadémia régészeinek leírása szerint). A falak mai magassága becslés
export function erod(B,y){const r=rng(71),R=86,fal=(x0,z0,x1,z1,w,h,dh=.22)=>{const l=hypot(x1-x0,z1-z0),n=max(1,Math.round(l/4.6)),ry=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<n;i++){const a=(i+.5)/n,X=lerp(x0,x1,a),Z=lerp(z0,z1,a),k=.84+r()*.2,H=h+(r()-.5)*dh;B.at(X,y(X,Z),Z,ry,()=>B.t([.95*k,.91*k,.83*k],()=>B.box('ash',-l/n/2-.02,-1.2,-w/2,l/n/2+.02,H,w/2,{bev:.04})))}},
  ker=(x,z,L,W,w,h,q=0)=>{const c=cos(q),s=sin(q),p=(u,v)=>[x+u*c+v*s,z+v*c-u*s],K=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>p(a*(L-w)/2,b*(W-w)/2));K.forEach((a,i)=>fal(...a,...K[(i+1)%4],w,h,.12))},
  iv4=(sx,sz,h)=>{const cx=sx*(R-7),cz=sz*(R-7);let a=[cx+sx*6.05,cz];for(let i=1;i<=5;i++){const t=PI/2*i/5,b=[cx+sx*cos(t)*6.05,cz+sz*sin(t)*6.05];fal(...a,...b,1.9,h);a=b}};
  B.with({w:0},()=>{
    // déli fal a sarkokkal; a kapunál magasabbra rakott körvonal
    for(const s of[-1,1]){fal(s*(R-7),R-.95,s*10,R-.95,1.9,.80);iv4(s,1,.72);fal(s*(R-.95),R-7,s*(R-.95),R-24,1.9,.42);ker(s*42,R-4.4,5.4,5.0,.8,.62);ker(s*(R-6.2),R-6.2,5.4,5.0,.8,.62,s*PI/4);ker(s*7.2,R-.4,5.6,6.2,.95,1.55)}
    B.at(0,y(0,R-1),R-1,0,()=>B.t([.92,.88,.80],()=>B.box('ash',-.6,-1,-2.1,.6,1.5,2.1,{bev:.05})));
    // északi kapu és saroktornyok: csak alaprajz
    for(const s of[-1,1]){ker(s*6.0,-R+.6,5.2,6.0,.9,.34);fal(s*9,-R+.95,s*17,-R+.95,1.9,.26);iv4(s,-1,.34);ker(s*(R-6.2),-R+6.2,5.4,5.0,.8,.34,s*PI/4);ker(s*(R+.4),-R-.4,8.4,7.4,1.1,.26,s*PI/4)}
    ker(-44,48,30,8,.55,.36);for(let i=1;i<5;i++)fal(-59+i*6,44.4,-59+i*6,51.6,.45,.30,.08);
    // kút és víztartály
    B.at(14,y(14,-8),-8,0,()=>{B.t([.90,.86,.78],()=>B.lathe('stone',0,0,[[1.35,-.6],[1.35,.82],[1.28,.88],[.88,.88],[.86,.80],[.86,-.2]],16));B.t([.05,.06,.07],()=>B.lathe('dark',0,0,[[.87,.1],[0,.1]],14))});ker(27,8,4.6,3.4,.5,.46);
    // ismertető táblák
    for(const[u,v,q]of[[5,R-13,.1],[-6,8,0],[19,-13,.4],[6,-R+13,PI]])B.at(u,y(u,v),v,q,()=>{B.t([.42,.29,.19],()=>{for(const s of[-1,1])B.box('wood',s*.82-.06,-.4,-.06,s*.82+.06,2.05,.06)});B.t([.93,.91,.84],()=>B.box('plain',-.76,.85,-.03,.76,1.85,.03));B.t([.34,.42,.44],()=>{for(const s of[-1,1]){B.box('plain',-.66,1.32,s*.032-.004,.02,1.74,s*.032+.004);for(let i=0;i<5;i++)B.box('plain',.12,1.66-i*.09,s*.032-.004,.64,1.69-i*.09,s*.032+.004)}});B.t([.46,.31,.20],()=>B.box('wood',-1.05,2.05,-.34,1.05,2.12,.34))})})}
// --- templomok
const torony=(B,x,w,h,{wall='plaster',t=[1,1,1],par=[],ab=null,ora=0,fed}={})=>B.at(x,0,0,0,()=>{walls(B,wall,{L:w,W:w,h,t,w:1,base:.7,bt:[.62,.58,.52]});B.with({w:0,tint:FEH,o:.5},()=>{for(const y of par)B.box('plaster',-w/2-.14,y,-w/2-.14,w/2+.14,y+.28,w/2+.14)});for(const k of'fbsn'){const f=side(w,w,k);if(ab)ivab(B,f,0,ab[0],ab[1],ab[2]);if(ora)B.with({w:0},()=>{const R=w*.13;B.t([.20,.19,.18],()=>lap(B,'plain',f,kor(0,ora,R*1.12),.045));B.t([1,1,.97],()=>lap(B,'plain',f,kor(0,ora,R),.06));B.t([.1,.1,.1],()=>{B.beam('plain',f(0,ora,.075),f(0,ora+R*.72,.075),.05,.02);B.beam('plain',f(0,ora,.075),f(R*.5,ora+R*.12,.075),.06,.02)})})}fed?.()});
// izsai Szent Mihály-templom: a torony a keleti homlokzatba épült, a szentély nyugaton áll. Helyi −x = kelet
export function mihaly(B){const L=27,W=13.4,h=9.4,r=5.4,C=[1,1,1];walls(B,'plaster',{L,W,h,t:C,w:1,base:.95,bt:[.98,.95,.88]});B.with({w:1,tint:C,o:.4},()=>B.tri('plaster',[L/2,h,W/2],[L/2,h,-W/2],[L/2,h+r,0],[[-W/2,h],[W/2,h],[0,h+r]]));cs(B,2,()=>{roof(B,'tile',{L:L-.6,W,h,r,ov:.35,ovx:.1,th:.12,t:[1,.95,.9]});B.at(16.4,0,0,0,()=>roof(B,'tile',{L:12,W:9,h:7.8,r:3.9,ov:.3,th:.1,hip:.8,t:[1,.95,.9]}))});B.at(17.6,0,0,0,()=>walls(B,'plaster',{L:8.4,W:9,h:7.8,t:C,w:1,base:.95,bt:[.98,.95,.88]}));B.at(16.2,0,-5.7,0,()=>{walls(B,'plaster',{L:7.4,W:4.8,h:3.5,t:C,w:1,base:.6});cs(B,4,()=>roof(B,'tile',{L:7.4,W:4.8,h:3.5,r:1.1,ov:.2,th:.08,hip:.3,q:.3}));win(B,side(7.4,4.8,'n'),0,1.2,.9,1.3)});
  for(const k of'sn'){const f=side(L,W,k);for(const u of[-8.6,-2.9,2.9,8.6])ivab(B,f,u,3.3,1.35,3.7)}ivab(B,(u,v,d)=>{const p=side(8.4,9,'s')(u,v,d);return[p[0]+17.6,p[1],p[2]]},.4,3.2,1.1,3.0);
  B.with({w:0,tint:FEH,o:.45},()=>{for(const s of[-1,1])B.box('plaster',-L/2-.1,h-.42,s*(W/2+.12)-.12,L/2,h-.05,s*(W/2+.12)+.12);for(const s of[-1,1])for(const z of[W/2-.35,3.1])B.box('plaster',-L/2-.10,.95,s*z-.30,-L/2+.02,h-.4,s*z+.30);B.box('plaster',-L/2-.2,h-.42,-W/2-.12,-L/2+.05,h-.02,W/2+.12)});
  // ívelt oromfal a torony két oldalán
  for(const s of[-1,1]){const Y=u=>h+.1+4.0*u*u*(1.6-.6*u),n=9;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,z0=s*lerp(W/2,2.7,a),z1=s*lerp(W/2,2.7,b),y0=Y(a),y1=Y(b),X=-L/2;B.with({w:1,tint:C,o:.5},()=>{for(const q of[X,X+.55])lap(B,'plaster',(u,v,d)=>[q+(q===X?-d:d),v,u],[[z0,h-.3],[z1,h-.3],[z1,y1],[z0,y0]],0)});B.with({w:0,tint:FEH,o:.5},()=>B.beam('plaster',[X+.27,y0+.05,z0],[X+.27,y1+.05,z1],.72,.16))}}
  torony(B,-L/2+2.35,5.7,18.8,{t:C,par:[h-.42,13.3,18.5],ab:[14.3,1.3,2.5],ora:17.65,fed:()=>{const w=5.7,f=side(w,w,'b');door(B,w,w,'b',0,1.9,3.1,[.24,.40,.62],.15);iv(B,f,0,3.45,1.9,1.05);ivab(B,f,0,5.6,1.15,2.3);B.with({w:0,tint:FEH},()=>{for(const s of[-1,1])B.box('plaster',-w/2-.10,.95,s*(w/2-.32)-.28,-w/2+.02,13.2,s*(w/2-.32)+.28)});gula(B,'plain',w/2+.28,18.78,4.9,[.52,.13,.10]);csk(B,0,23.7,0,1.1,'z',ARANY)}})}
// izsai református templom (1871): torony a déli végén, sötétszürke tető
export function izref(B){const L=17.4,W=11.2,h=6.8,r=4.4,C=[1,1,1];walls(B,'plaster',{L,W,h,r:0,t:C,w:1,base:.7,bt:[.64,.60,.55]});cs(B,3,()=>roof(B,'tile',{L,W,h,r,ov:.35,th:.1,hip:.55}));for(const k of'sn'){const f=side(L,W,k);for(const u of[-3.6,.8,5.2])ivab(B,f,u,2.3,1.25,3.2)}torony(B,-L/2+1.6,4.7,14.6,{t:C,par:[6.6,11.0,14.3],ab:[11.7,1.0,2.0],fed:()=>{const w=4.7,f=side(w,w,'b');door(B,w,w,'b',0,1.5,2.6,[.36,.27,.19],.1);ivab(B,f,0,4.0,.9,1.6);gula(B,'plain',w/2+.26,14.58,1.5,[.44,.42,.40]);hasabTorony(B,1.55,.0,15.0,22.8);csk(B,0,22.7,0,.6,'z')}})}
const hasabTorony=(B,a,b,y0,y1)=>B.with({w:0,tint:[.44,.42,.40],o:.9},()=>B.lathe('plain',0,0,[[a,y0],[max(.03,b),y1]],8,{smooth:false}));
// Íves ablak kőkerettel, osztókkal vagy fa zsalugáterrel. Az ív lehet lapos szegmens is.
function egyhaziAblak(B,f,u,v,w,h,ivh=w/2,zsalu=0){
  const fej=(a,b,t)=>{const p=[[u-a,v-t],[u+a,v-t]];for(let i=0;i<=10;i++)p.push([u+a*cos(i*PI/10),v+h-ivh+b*sin(i*PI/10)]);return p};
  B.with({w:0},()=>{
    B.t(FEH,()=>lap(B,'plaster',f,fej(w/2+.065,ivh+.075,.065),.03));
    B.t([1,1,1],()=>lap(B,zsalu?'dark':'glass',f,fej(w/2,ivh,0),.048));
    B.t([.13,.105,.085],()=>{
      const vonal=(x0,y0,x1,y1,q)=>B.beam('plain',f(u+x0,v+y0,.072),f(u+x1,v+y1,.072),q,q);
      if(zsalu){
        for(let i=0;i<zsalu;i++){const y=h*(i+.54)/zsalu,a=w*.5*sqrt(1-Math.pow(max(0,(y-h+ivh)/ivh),2));vonal(-a,y,a,y,min(.075,h/zsalu*.48))}
      }else{
        vonal(0,0,0,h,.046);
        for(let i=1;i<=3;i++)vonal(-w/2,(h-ivh)*i/3,w/2,(h-ivh)*i/3,.038);
        for(const s of[-1,1])vonal(0,h-ivh,s*w*.35,h-ivh*.3,.035)
      }
    })
  })
}
const toronyParkany=(B,w,h)=>B.with({w:0,tint:FEH},()=>{
  for(const [d,y,t] of [[.06,-.32,.11],[.145,-.21,.13],[.23,-.08,.08]]){
    const a=w/2+d;B.box('plaster',-a,h+y,-a,a,h+y+t,a)
  }
});
function eresz(B,L,W,h,t=[.27,.23,.20]){
  B.with({w:0},()=>{for(const s of[-1,1]){
    const z=s*(W/2+.18);
    B.t(FEH,()=>B.box('plaster',-L/2-.02,h-.32,z-.204,L/2+.02,h-.16,z+.204));
    B.t(t,()=>{
      B.pole('plain',[-L/2,h-.17,z],[L/2,h-.17,z],.085,.085,6);
      const x=(L/2-.19)*s;B.pole('plain',[x,.16,z],[x,h-.18,z],.065,.065,7);
      B.pole('plain',[x,.21,z],[x,.08,z+s*.24],.064,.064,6)
    })
  }})
}
// Dunaradvány, református templom. A torony északon áll, a déli vég sokszögű.
export function radref(B){
  const L=14.6,W=9.1,h=6.6,r=3.35,C=[1,.94,.76],alap=[.81,.72,.61],eros=[.94,.83,.62];
  walls(B,'plaster',{L,W,h,r,t:C,w:1,base:.99,bt:alap});
  const veg={a0:-PI/2,a1:PI/2,smooth:false};
  B.with({tint:C,w:1,o:.25},()=>B.lathe('plaster',L/2,0,[[W/2,-.7],[W/2,h]],4,veg));
  B.with({tint:alap,w:0},()=>B.lathe('plaster',L/2,0,[[W/2+.04,-.7],[W/2+.04,.99],[W/2,.99]],4,veg));
  B.with({tint:FEH,w:0},()=>B.lathe('plaster',L/2,0,[[W/2,h-.35],[W/2+.25,h-.22],[W/2+.25,h]],4,veg));
  cs(B,2,()=>{
    roof(B,'tile',{L,W,h,r,ov:.3,ovx:0,th:.1,t:[.88,.89,.92]});
    B.with({w:0,o:.6,tint:[.88,.89,.92]},()=>B.lathe('tile',L/2,0,[[W/2+.30,h-.12],[.01,h+r+.1]],4,veg))
  });
  eresz(B,L,W,h);
  for(const s of[-1,1]){
    const f=side(L,W,s>0?'s':'n');
    for(const u of[-4.8,0,4.8])egyhaziAblak(B,f,u,2.1,1.08,2.91);
    B.at(0,0,0,s>0?0:PI,()=>B.with({w:0},()=>{
      for(const x of[-6.93,-2.4,2.4,6.93]){
        B.t(eros,()=>B.box('plaster',x-.28,.99,W/2-.02,x+.28,h-.77,W/2+.13));
        B.t(FEH,()=>B.box('plaster',x-.32,h-.77,W/2,x+.32,h-.69,W/2+.19))
      }
      B.t(FEH,()=>B.box('plaster',-L/2,h-.58,W/2,L/2,h-.5,W/2+.11))
    }))
  }
  // Ablakok az oldalfal folytatásában, a két ferdén álló falszakaszon.
  for(const s of[-1,1]){
    const a=s*3*PI/8,R=W/2*cos(PI/8);
    egyhaziAblak(B,(u,v,d)=>[L/2+(R+d)*cos(a)-u*sin(a),v,(R+d)*sin(a)+u*cos(a)],0,2.1,1.08,2.91)
  }
  const w=4.3,H=13.7;
  torony(B,-L/2+1.5,w,H,{t:C,fed:()=>{
    door(B,w,w,'b',0,1.55,2.56,[.32,.22,.15],.18);
    B.with({w:0,tint:[.73,.63,.54]},()=>{
      for(const s of[-1,1])B.box('plaster',-2.33,.16,s*.93-.09,-2.13,2.83,s*.93+.09);
      B.box('plaster',-2.34,2.8,-1.03,-2.14,2.97,1.03);
      B.box('render',-2.74,-.45,-1.06,-2.14,.18,1.06)
    });
    for(const k of 'fbsn')egyhaziAblak(B,side(w,w,k),0,10.47,1.13,2.19,.56,10);
    toronyParkany(B,w,H);
    B.with({w:0,tint:FEH},()=>{for(const sx of[-1,1])for(const sz of[-1,1])B.box('plaster',sx*2.08-.11,h-.22,sz*2.08-.11,sx*2.08+.11,H-.3,sz*2.08+.11)});
    // Világos bádogsisak keskeny, nyolcszögű csúccsal és gömbdísszel.
    B.with({w:0,tint:[.51,.49,.48]},()=>hasab(B,'plain',2.37,1.44,H,H+.57));
    B.with({w:0,tint:[.79,.79,.80]},()=>B.lathe('plain',0,0,[[1.55,H+.46],[1.53,H+.73],[.15,H+4.4]],8,{smooth:false}));
    B.with({w:0,tint:[.33,.29,.22]},()=>B.lathe('plain',0,0,[[.2,H+4.34],[.24,H+4.48],[.055,H+4.55],[.055,H+4.75],[.23,H+4.89],[.24,H+5.06],[.055,H+5.22],[.025,H+5.57]],10))
  }})
}
// Virt, Szentháromság-templom. A ma látható, oldalról nyitott tornyot 1945 után építették hozzá.
export function virtt(B,mai=true){
  const C=[.94,.93,.91],alap=[.96,.97,.99],fem=[.38,.38,.38],L=8.5,W=8.6,h=5.75,r=3.6,X=-5.15;
  const epulet=(x,z,L,W,h,r,konty=0)=>B.at(x,0,z,0,()=>{
    walls(B,'render',{L,W,h,r,hip:konty,t:C,w:1,base:.58,bt:alap});
    cs(B,2,()=>roof(B,'tile',{L,W,h,r,ov:.29,ovx:.15,th:.105,hip:konty,t:[1,.94,.87]}));
    eresz(B,L,W,h,fem)
  });
  epulet(X+L/2,0,L,W,h,r);
  epulet(5.58,0,4.84,6.8,5.48,2.92);
  for(const s of[-1,1])egyhaziAblak(B,side(L,W,s>0?'s':'n'),-1.08,2,1.26,2.05,.21);
  // A sekrestye és a kisebb mellékkápolna a két oldalon.
  epulet(4.39,4.51,3.98,2.75,3.32,1.36,.96);
  egyhaziAblak(B,side(16,6.8,'f'),0,2,.81,1.31,.16);
  egyhaziAblak(B,side(12.76,2.75,'f'),4.63,1.24,.53,1.1,.12);
  if(!mai){door(B,-2*X,W,'b',0,1.46,2.43);csk(B,X+.28,h+r,0,.65);return}
  epulet(4.9,-4.23,3.74,2.15,3.6,1.03,.86);
  egyhaziAblak(B,side(3.74,10.61,'n'),4.88,1.35,.86,1.36,.14);
  // A sekrestye falának világos mezője a háromszögbe foglalt jelekkel.
  B.with({w:0,tint:FEH},()=>{
    B.box('plaster',3.57,1.02,5.88,5.24,2.65,5.91);
    B.t([.76,.62,.34],()=>{for(const s of[-1,1])B.beam('plain',[4.405,2.51,5.92],[4.405+s*.71,1.16,5.92],.045);B.beam('plain',[3.7,1.16,5.92],[5.11,1.16,5.92],.045)});
    B.t([.31,.27,.25],()=>{B.box('plain',3.99,1.24,5.92,4.025,1.71,5.94);B.box('plain',3.87,1.54,5.92,4.14,1.58,5.94);
      for(const [a,b,R,n] of [[4.4,2.05,.14,16],[4.8,1.5,.15,8]])for(let i=0;i<n;i++){
        const p=j=>[a+cos(j*PI/8)*R,b+(n===16?1:-1)*sin(j*PI/8)*R,5.93];B.beam('plain',p(i),p(i+1),.023)
      }
    })
  });
  const w=3.4,H=11.6;
  // A torony mögötti íves vállak.
  for(const s of[-1,1]){
    const P=[[1.63,8.48],[2.12,8.48],[2.12,8.05],[2.21,7.53],[2.45,7.12],[2.86,6.82],[3.46,6.69],[4.28,6.69]];
    for(let i=1;i<P.length;i++){
      const [a,b]=P[i-1],[u,v]=P[i];
      B.with({w:1,tint:C},()=>{if(a!==u)for(const d of[-.19,.23])lap(B,'render',(z,y,t)=>[X+d+Math.sign(d)*t,y,z],[[s*a,h-.16],[s*u,h-.16],[s*u,v],[s*a,b]],0)});
      B.with({w:0,tint:fem},()=>B.beam('plain',[X,b,s*a],[X,v,s*u],.54,.085))
    }
    B.with({w:1,tint:C},()=>B.box('render',X-.195,h-.14,s*3.94-.36,X+.22,6.68,s*3.94+.36))
  }
  B.at(X-w/2+.03,0,0,0,()=>{
    walls(B,'render',{L:w,W:w,h:H,t:C,w:1,y0:2.86});toronyParkany(B,w,H);
    for(const k of 'fbsn')egyhaziAblak(B,side(w,w,k),0,10.17,.98,.79,.18,4);
    egyhaziAblak(B,side(w,w,'b'),0,5.62,.93,.85,.16,3);
    // A kapurács mögött mély, boltíves előtér van.
    const f=side(w,w,'s'),a=.81,d=1.7,y0=2.47;
    B.with({w:1,tint:C},()=>{
      for(const s of[-1,1]){
        const u=s<0?-d:a,v=s<0?-a:d;
        B.box('render',u,-.7,-d,v,2.86,d);
        B.t(alap,()=>B.box('render',u+(s<0?-.026:0),-.7,-d-.026,v+(s>0?.026:0),.58,d+.026))
      }
      B.box('render',-a,-.7,-d,a,2.86,.34);
      B.t(alap,()=>B.box('render',-a,-.7,-d-.026,a,.58,-d));
      const p=i=>[a*cos(i*PI/12),y0+.28*sin(i*PI/12)];
      for(let i=0;i<12;i++){
        const [u,h0]=p(i),[v,h1]=p(i+1);
        lap(B,'render',f,[[u,h0],[v,h1],[v,2.86],[u,2.86]],0);
        B.t([.56,.54,.51],()=>B.quad('render',[u,h0,.34],[u,h0,d],[v,h1,d],[v,h1,.34],[[u,.34],[u,d],[v,d],[v,.34]]))
      }
      B.t([.26,.24,.20],()=>B.box('wood',-.71,.08,.32,.71,2.35,.37,{long:1}))
    });
    B.with({w:0,tint:FEH},()=>{
      for(const s of[-1,1])B.box('plaster',s*.845-.035,0,1.687,s*.845+.035,y0,1.742);
      const p=i=>[.843*cos(i*PI/12),y0+.31*sin(i*PI/12),1.713];
      for(let i=0;i<12;i++)B.beam('plaster',p(i),p(i+1),.072,.066);
      B.t(VAS,()=>{for(let i=-5;i<=5;i++)B.beam('plain',f(i*.141,.09,-.12),f(i*.141,2.46+.26*sqrt(1-(i*.141/.81)**2),-.12),.026);for(const y of[.35,1.41,2.35])B.beam('plain',f(-.82,y,-.1),f(.82,y,-.1),.041)});
      B.box('render',-1,-.38,.31,1,.088,2.48)
    });
    gula(B,'plain',1.93,H,3.42,[.39,.12,.08]);csk(B,0,H+3.4,0,.72,'z',[.35,.34,.31])
  })
}
// Dunaradvány, Magyarok Nagyasszonya-templom. A homlokzat három íve fölött kis harangtorony.
export function nagyasszony(B){
  const L=8.6,W=5.8,h=4.2,r=2.83,f=side(L,W,'b'),fem=[.31,.135,.105],sz=[.82,.73,.60];
  cs(B,2,()=>church(B,{L,W,h,r,tw:0,apse:1,tur:0,wn:2,ww:.75,rt:[1,.95,.9]}));
  B.at(3.2,0,-W/2-1.2,0,()=>{
    walls(B,'plaster',{L:2.8,W:2.6,h:2.5,r:.9,t:[1,1,1],w:1,base:.4});
    cs(B,2,()=>roof(B,'tile',{L:2.8,W:2.6,h:2.5,r:.9,ov:.15,th:.08,q:.3}));
    win(B,side(2.8,2.6,'n'),0,1.03,.62,.94)
  });
  B.with({w:0},()=>{
    for(const s of[-1,1]){
      iv(B,f,1.65*s,.52,1.17,2.73,'plaster',[.56,.54,.51],.05);
      iv(B,f,1.65*s,.54,1.08,2.61,'plaster',[.98,.97,.96],.072);
      B.t(sz,()=>B.box('plaster',-4.46,0,.81*s-.11,-4.28,2.54,.81*s+.11));
      B.t(fem,()=>{
        B.beam('plain',f(s*3.11,h-.15,.37),f(0,h+r+.18,.37),.12,.1);
        B.pole('plain',f(s*2.83,h-.02,.34),f(s*2.83,h+.41,.34),.043,.05)
      })
    }
    B.t(sz,()=>B.box('plaster',-4.46,2.49,-.93,-4.28,2.66,.93));
    B.t(FEH,()=>B.box('plaster',-4.63,h-.28,-3.04,-4.28,h-.11,3.04));
    B.t(fem,()=>B.box('plain',-4.73,h-.16,-3.12,-4.28,h-.07,3.12));
    B.t([.57,.47,.33],()=>B.box('plaster',-4.38,2.72,-.44,-4.29,3.01,.44));
    B.at(-4.38,0,0,-PI/2,()=>sorok(B,-.4,.4,2.76,2.98,.004,4,[.18,.13,.09]));
    // Félköríves, osztott ablak, alatta a bejárat bádog előteteje.
    B.t(FEH,()=>lap(B,'plaster',f,kor(0,3.15,.62,24).slice(0,13),.04));
    B.t([1,1,1],()=>lap(B,'glass',f,kor(0,3.15,.55,24).slice(0,13),.062));
    B.t(VAS,()=>{for(const u of[-.205,.205])B.beam('plain',f(u,3.15,.08),f(u,3.66,.08),.035)});
    B.t(fem,()=>{B.beam('plain',f(0,3.125,.03),f(0,2.76,1.02),2.54,.073);
      for(const s of[-1,1])B.beam('plain',f(s*1.08,2.43,.04),f(s*1.08,2.79,.9),.048)});
    B.t([.67,.65,.61],()=>{
      B.box('render',-5.5,-.4,-1.23,-4.24,.14,1.23);
      B.box('render',-5.18,.14,-1.12,-4.24,.25,1.12)
    })
  });
  door(B,L,W,'b',0,1.37,2.18,[.27,.19,.15],.25);
  B.at(-3.11,0,0,0,()=>{
    const w=2.25,H=8.82;
    walls(B,'plaster',{L:w,W:w,h:H,t:[1,1,1],w:1,y0:5.72});toronyParkany(B,w,H);
    for(const k of 'fbsn'){
      const g=side(w,w,k);
      B.with({w:0,tint:[.065,.052,.04]},()=>{
        lap(B,'plain',g,[[-.32,7.28],[.32,7.28],[.32,8.27],[-.32,8.27]],.041);
        B.t([.28,.19,.15],()=>{for(let i=0;i<5;i++)B.beam('wood',g(-.32,7.33+i*.206,.07),g(.32,7.33+i*.206,.07),.13,.07)})
      })
    }
    gula(B,'plain',1.35,H,.35,fem);gula(B,'plain',.86,H+.12,2.27,fem);csk(B,0,H+2.35,0,.58,'z',[.69,.67,.62])
  })
}
// izsai evangélikus templom (1997–2012): lekerekített középrész, hosszú keleti szárny, lapos torony ferde tetővel. Itt x kelet, z dél
export function evang(B){const C=[1,1,1];cs(B,1,()=>{B.at(-5.3,0,-.9,.14,()=>{walls(B,'render',{L:8.6,W:7.8,h:4.3,r:4.6,t:C,w:1,base:.5});roof(B,'tile',{L:8.6,W:7.8,h:4.3,r:4.6,ov:.45,th:.12});for(const k of'sn'){const f=side(8.6,7.8,k);for(const u of[-2.4,0,2.4])win(B,f,u,1.2,.8,2.2,{t:[.42,.30,.22],cross:0})}});
    B.with({w:1,tint:C},()=>B.lathe('render',.4,-.2,[[4.7,-.7],[4.7,4.6]],22));B.with({w:0,o:.6},()=>B.lathe('tile',.4,-.2,[[5.2,4.35],[1.1,9.4],[.0,9.7]],22));
    B.at(9.3,0,1.7,PI/2+.18,()=>{walls(B,'render',{L:16.6,W:4.2,h:3.9,r:3.0,t:C,w:1,base:.5});roof(B,'tile',{L:16.6,W:4.2,h:3.9,r:3.0,ov:.4,th:.12});for(const k of'sn'){const f=side(16.6,4.2,k);for(const u of[-6,-3,3,6])win(B,f,u,1.1,1.1,1.4,{t:[.42,.30,.22]})}win(B,side(16.6,4.2,'f'),0,1.2,1.2,1.5,{t:[.42,.30,.22]})});B.at(5.2,0,-.2,.0,()=>{walls(B,'render',{L:6.5,W:4.4,h:3.7,t:C,w:1});roof(B,'tile',{L:7.6,W:4.4,h:3.7,r:2.4,ov:.3,th:.1,q:.3})})});
  // ablakok és a bejárat a lekerekített részen
  const K=a=>(u,v,d)=>[.4+cos(a)*(4.72+d)-sin(a)*u,v,-.2+sin(a)*(4.72+d)+cos(a)*u];for(let i=0;i<5;i++)if(i!==2)win(B,K(PI*(.24+.13*i)),0,1.2,.7,2.4,{q:.3});B.with({w:0,tint:[.42,.30,.22]},()=>lap(B,'wood',K(PI*.5),[[-.85,0],[.85,0],[.85,2.5],[-.85,2.5]],.05));B.with({w:0,tint:[.72,.70,.66]},()=>B.box('render',-1.1,-.5,4.3,1.9,.06,6.2));
  // torony: lapos test, ferde tetővel, kereszttel; a falu utcája felőli nyugati végén
  B.at(-10.4,0,-1.7,.14,()=>{const a=.75,b=1.75,y0=15.2,y1=17.6;B.with({w:1,tint:C,o:.4},()=>{const q=(p,n)=>B.quad('render',...p,p.map(v=>[abs(n[0])>.5?v[2]:v[0],v[1]]));q([[-a,-.7,b],[a,-.7,b],[a,y0,b],[-a,y0,b]],[0,0,1]);q([[a,-.7,-b],[-a,-.7,-b],[-a,y1,-b],[a,y1,-b]],[0,0,-1]);q([[a,-.7,b],[a,-.7,-b],[a,y1,-b],[a,y0,b]],[1,0,0]);q([[-a,-.7,-b],[-a,-.7,b],[-a,y0,b],[-a,y1,-b]],[-1,0,0])});B.with({w:0,tint:[.62,.30,.18],o:.8},()=>B.quad('plain',[-a-.1,y0+.02,b+.12],[a+.1,y0+.02,b+.12],[a+.1,y1+.06,-b-.12],[-a-.1,y1+.06,-b-.12],[[0,0],[1,0],[1,3],[0,3]]));for(const s of[-1,1])iv(B,(u,v,d)=>[s*(a+d),v,u],0,12.0,1.1,1.9,'dark');csk(B,0,y1+.1,-b+.3,1.2,'z',[.86,.86,.88])})}
// temetőkápolna Izsán: oromfalas homlokzat (+x), íves kapuzat fél oszlopokkal, fölötte kis torony vöröses sisakkal
export function kapolna(B){const L=5.6,W=4.2,h=3.2,r=1.5,F=[.96,.98,.90],RO=[.84,.68,.68],f=side(L,W,'f');cs(B,3,()=>{walls(B,'plaster',{L,W,h,r,t:F,w:0,base:.72,bt:RO});roof(B,'tile',{L,W,h,r,ov:.28,ovx:.14,th:.1})});for(const k of'sn')for(const u of[-1.4,1.2])ivab(B,side(L,W,k),u,1.2,.6,1.3);
  iv(B,f,0,0,3.1,3.55,'plaster',FEH,.05);iv(B,f,0,.0,2.55,3.18,'plaster',[.90,.92,.84],.065);iv(B,f,0,.72,.0,.0);B.with({w:0,tint:RO},()=>{lap(B,'plaster',f,[[-1.27,0],[1.27,0],[1.27,.72],[-1.27,.72]],.075);for(const s of[-1,1])for(const u of[1.42,1.86])B.pole('plaster',f(s*u,0,.12),f(s*u,1.86,.12),.095,.095,10)});B.with({w:0,tint:FEH},()=>{for(const s of[-1,1])B.box('plaster',L/2,1.86,min(s*1.24,s*2.06),L/2+.26,2.02,max(s*1.24,s*2.06),{bev:.02});B.box('plaster',L/2,h-.06,-W/2-.05,L/2+.06,h+.04,-1.5);B.box('plaster',L/2,h-.06,1.5,L/2+.06,h+.04,W/2+.05)});iv(B,f,0,.05,1.06,2.32,'plain',[.52,.57,.58],.085);iv(B,f,0,.45,.72,1.78,'dark',[1,1,1],.095);B.with({w:0,tint:GRANIT},()=>{for(const s of[-1,1])lap(B,'plain',f,ivP(s*.92,1.12,.42,.95),.085);lap(B,'plain',f,[[-.22,3.86],[.22,3.86],[.22,4.08],[-.22,4.08]],.03)});
  B.at(L/2-.42,0,0,0,()=>{const w=1.05,t=h+r;walls(B,'plaster',{L:w,W:w,h:t+1.18,t:F,w:0,y0:t-.7});B.with({w:0,tint:FEH},()=>{B.box('plaster',-w/2-.06,t-.02,-w/2-.06,w/2+.06,t+.08,w/2+.06);B.box('plaster',-w/2-.07,t+1.10,-w/2-.07,w/2+.07,t+1.20,w/2+.07)});for(const k of'fbsn'){const g=side(w,w,k);B.with({w:0},()=>{B.t([.30,.42,.38],()=>lap(B,'wood',g,[[-.17,t+.36],[.17,t+.36],[.17,t+.82],[0,t+.98],[-.17,t+.82]],.03));B.t(F,()=>lap(B,'plaster',g,[[-w/2,t+1.15],[w/2,t+1.15],[0,t+1.82]],.04));B.t([.74,.40,.38],()=>{for(const s of[-1,1])B.beam('plain',g(s*(w/2+.08),t+1.12,.07),g(0,t+1.90,.07),.14,.05)})})}gula(B,'plain',w/2+.04,t+1.18,2.0,[.72,.36,.35]);B.with({w:0,tint:[.3,.3,.3]},()=>{B.pole('plain',[0,t+3.05,0],[0,t+3.42,0],.03,.02,5);B.ball('plain',0,t+3.26,0,.07,.07,.07,7)})})}
