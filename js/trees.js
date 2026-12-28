// Fák: valódi ágrendszer, lombcsomók apró levélágakból. A távoli fák képe ugyanebből a hálóból készül, a felület irányával együtt.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {rng,lerp,clamp} from './util.js';
// h: teljes magasság, th/tr: törzs, cy/rx/ry: korona, nl: lombcsomók, lr: sugaruk, n: levélág csomónként, cs: méretük, cell: levélkép, col: lombszín, vr: változat
export const KIND={
  oak:{h:13.4,th:3.3,tr:.44,cy:8.2,rx:5.4,ry:4.5,nl:15,lr:[1.6,2.5],n:25,cs:1.75,cell:0,col:[.086,.118,.034],vr:2},
  willow:{h:10.8,th:2.2,tr:.46,cy:6.2,rx:4.6,ry:3.9,nl:13,lr:[1.4,2.1],n:25,cs:1.75,cell:1,col:[.142,.172,.076],vr:2},
  poplar:{h:20.6,th:5.2,tr:.50,cy:12.7,rx:4.5,ry:7.3,nl:20,lr:[1.6,2.4],n:22,cs:1.75,cell:0,col:[.098,.128,.038],vr:2},
  lomb:{h:22.6,th:1.5,tr:.36,cy:12.0,rx:1.55,ry:10.3,nl:22,lr:[.95,1.35],n:15,cs:1.35,cell:0,col:[.082,.118,.034],vr:1},
  fruit:{h:5.4,th:1.3,tr:.15,cy:3.5,rx:2.1,ry:1.75,nl:9,lr:[.70,1.05],n:15,cs:.95,cell:0,col:[.104,.142,.042],vr:1},
  bush:{h:2.6,th:.15,tr:.06,cy:1.2,rx:1.4,ry:1.1,nl:8,lr:[.50,.78],n:13,cs:.82,cell:1,col:[.128,.154,.062],vr:1}};
export const KN=Object.keys(KIND);
// a távoli fák képtárának oszlopai: fajta és változat; az utolsó oszlop a nádcsomó
export const CELL={};export const CELLS=[];for(const k of KN){CELL[k]=CELLS.length;for(let v=0;v<KIND[k].vr;v++)CELLS.push([k,v])}export const REED=CELLS.length;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// ág: sima, vékonyodó cső pontsoron
function limb(B,P,R,n,tint,L0=0){const id=B.id('log'),o=[],N=P.length;let len=L0;for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],t=V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),x=V3(1,0,.13).cross(t).normalize(),y=t.clone().cross(x);if(i)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]);
    for(let j=0;j<=n;j++){const q=j/n*Math.PI*2,c=Math.cos(q),s=Math.sin(q),f=typeof R[i]==='function'?R[i](q):R[i],nx=x.x*c+y.x*s,ny=x.y*c+y.y*s,nz=x.z*c+y.z*s;o.push(B.vtx(id,P[i][0]+nx*f,P[i][1]+ny*f,P[i][2]+nz*f,nx,ny,nz,q*Math.max(.12,typeof R[i]==='function'?R[i](0):R[i])*1.2,len,tint(P[i])))}}
  for(let i=0;i<N-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;B.i.push(o[a],o[a+1],o[b],o[a+1],o[b+1],o[b])}return len}
const bez=(a,b,c,n)=>{const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([0,1,2].map(k=>u*u*a[k]+2*u*t*b[k]+t*t*c[k]))}return o};
export function buildTree(k,v,q){const K=KIND[k],r=rng(k.length*131+v*977+k.charCodeAt(1)),B=new Builder(20),hi=q>.6,cx=(r()-.5)*K.rx*.34,cz=(r()-.5)*K.rx*.34,bush=k==='bush',col=k==='lomb',LB=[];
  // lombcsomók a korona burkán, kissé szabálytalanul
  for(let i=0;i<K.nl;i++){const f=(i+.5)/K.nl,y=1-(bush?1.5:col?1.96:1.70)*f,a=i*2.39996+r()*1.1,s=Math.sqrt(Math.max(0,1-y*y)),R=lerp(K.lr[0],K.lr[1],r())*(col?1.1-.45*Math.abs(y):1),e=.88+r()*.2,rx=Math.max(.15,K.rx-R*.82),ry=Math.max(.1,K.ry-R*.80);LB.push({x:cx+Math.cos(a)*s*rx*e,y:K.cy+y*ry*e,z:cz+Math.sin(a)*s*rx*e,R,y0:y})}
  if(!col&&!bush)LB.push({x:cx*.5,y:K.cy+.3,z:cz*.5,R:K.lr[1]*1.05,in:1});
  // mennyi eget lát egy pont a koronában: sugarak a csomógömbökön át
  const DR=[];for(let i=0;i<14;i++){const y=.05+.92*(i+.5)/14,a=i*2.39996,s=Math.sqrt(1-y*y);DR.push([Math.cos(a)*s,y,Math.sin(a)*s])}
  const sky=(x,y,z)=>{let S=0,W=0;for(const d of DR){let c=0;for(const l of LB){const ox=x-l.x,oy=(y-l.y),oz=z-l.z,b=ox*d[0]+oy*d[1]+oz*d[2],q=ox*ox+oy*oy+oz*oz-l.R*l.R*.86,D=b*b-q;if(D<=0)continue;const s=Math.sqrt(D),t1=-b+s;if(t1<=0)continue;c+=t1-Math.max(0,-b-s)}const w=.35+.65*d[1];S+=w*Math.exp(-c*(bush?1.5:.62));W+=w}return S/W};
  const wt=p=>{const s=p[1]<K.th*.8?1:.42+.58*sky(p[0],p[1],p[2]);return[.60*s,.56*s,.48*s]};
  // törzs gyökérterpesszel, felfelé vékonyodó vezérággal
  const bx=(r()-.5)*.5*K.tr*4,bz=(r()-.5)*.5*K.tr*4,top=[cx*.6,K.cy+K.ry*.42,cz*.6],tp=y=>{const t=clamp(y/top[1]);return[lerp(0,top[0],t*t)+bx*Math.sin(t*Math.PI),y,lerp(0,top[2],t*t)+bz*Math.sin(t*Math.PI)]},trR=y=>K.tr*lerp(1,.16,Math.pow(clamp(y/top[1]),.8));
  if(!bush){const ys=hi?[-.45,.12,.55,K.th*.45,K.th,lerp(K.th,top[1],.35),lerp(K.th,top[1],.7),top[1]]:[-.45,.5,K.th,top[1]],ph=r()*6;limb(B,ys.map(tp),ys.map(y=>{const f=y<.3?1.75:y<1?1.22:1.02;return hi&&y<1?a=>trR(Math.max(0,y))*(f+(f-1)*.42*Math.sin(a*5+ph)):trR(Math.max(0,y))*f}),hi?11:6,wt)}
  for(const l of LB){if(l.in)continue;const d=Math.hypot(l.x,l.z),ys=bush?0:clamp(l.y-(col?1.6:.75+r()*.7)*d,K.th*(col?.6:.72),top[1]*.93),s=bush?[l.x*.12,-.1,l.z*.12]:tp(ys),e=[l.x,l.y-l.R*.15,l.z],m=[lerp(s[0],e[0],.48)+(r()-.5)*.4,lerp(s[1],e[1],bush?.4:.38)+(r()-.4)*.5*K.tr*2,lerp(s[2],e[2],.48)+(r()-.5)*.4],R0=bush?K.tr:Math.min(trR(ys)*.72,K.tr*(.30+.10*l.R)),P=bez(s,m,e,hi?4:2);
    limb(B,P,P.map((_,i)=>lerp(R0,R0*.28,i/(P.length-1))),hi?6:4,wt);
    const ns=hi?6:3;for(let i=0;i<ns;i++){const t=.45+.55*(i+.5)/ns,a=r()*6.283,y=lerp(-.35,.95,r()),h=Math.sqrt(1-y*y),p=P[Math.min(P.length-1,Math.round(t*(P.length-1)))],w=.80*l.R,z=[l.x+Math.cos(a)*h*w,l.y+y*w*.9,l.z+Math.sin(a)*h*w],c=[lerp(p[0],z[0],.5),lerp(p[1],z[1],.5)+.12*l.R,lerp(p[2],z[2],.5)],Q=bez(p,c,z,hi?2:1);limb(B,Q,Q.map((_,j)=>R0*lerp(.30,.07,j/(Q.length-1))),hi?4:3,wt)}}
  // levélágak: minden csomó külső felén sűrűbben; a szélük hajlik, a felület iránya a gömböket követi
  const p=[],nn=[],uv=[],c=[],ao=[],ix=[],rl=rng(v*31+k.length*7+3),n=Math.max(6,Math.round(K.n*(hi?1:.5))),cs=K.cs*(hi?1:1.42);
  for(const l of LB){const m=l.in?Math.round(n*.6):n;for(let i=0;i<m;i++){const f=(i+.5)/m,y=1-1.92*f,a=i*2.39996+rl()*.9,s=Math.sqrt(Math.max(0,1-y*y)),d=[Math.cos(a)*s,y,Math.sin(a)*s];const ox=l.x-cx,oy=(l.y-K.cy)*.8,oz=l.z-cz,ol=Math.hypot(ox,oy,oz)||1;if(!l.in&&(d[0]*ox+d[1]*oy+d[2]*oz)/ol<-.42&&rl()<.75)continue;
      const e=l.R*(.60+.42*Math.sqrt(rl())),X=l.x+d[0]*e,Y=l.y+d[1]*e*.92,Z=l.z+d[2]*e,wl=K.cell===1&&!bush,S=cs*(.72+rl()*.52);
      const N=V3(d[0]+(rl()-.5)*1.1,(wl?.15:d[1])+(rl()-.5)*(wl?.4:1.1)+.12,d[2]+(rl()-.5)*1.1).normalize();let tx,ty;if(wl){tx=V3(-N.z,0,N.x).normalize();ty=N.clone().cross(tx).normalize();if(ty.y<0)ty.negate();const q=(rl()-.5)*.5;tx.applyAxisAngle(N,q);ty.applyAxisAngle(N,q)}else{const T=V3(-N.z,.001,N.x).normalize(),U=N.clone().cross(T),q=rl()*6.283;tx=T.clone().multiplyScalar(Math.cos(q)).addScaledVector(U,Math.sin(q));ty=N.clone().cross(tx)}
      const vis=sky(X,Y,Z),A=clamp(.16+.94*vis),hu=(rl()-.5),br=(.86+.28*rl())*(.90+.16*vis),C=[K.col[0]*br*(1+.20*hu),K.col[1]*br,K.col[2]*br*(1-.34*hu)],hw=S*(wl?.36:.5),hh=S*(wl?.74:.5),bend=S*(wl?.05:.13),cl=K.cell,o=p.length/3,yo=wl?-hh*.45:0,fx=rl()<.5?-1:1;
      const row=hi?[-1,0,1]:[-1,1];for(const w of row)for(const u of[-1,1]){const b=w===0?bend:-bend*.4,P=[X+tx.x*hw*u+ty.x*hh*w+N.x*b,Y+tx.y*hw*u+ty.y*hh*w+N.y*b+yo,Z+tx.z*hw*u+ty.z*hh*w+N.z*b];p.push(...P);uv.push((cl+.5+.5*u*fx)/4,.5+.5*w);
        const g=V3((P[0]-cx)/K.rx,(P[1]-K.cy)/K.ry,(P[2]-cz)/K.rx).normalize().multiplyScalar(.55),h=V3(P[0]-l.x,P[1]-l.y,P[2]-l.z).normalize().multiplyScalar(.75);g.add(h);g.y+=.12;g.normalize();nn.push(g.x,g.y,g.z);c.push(...C);ao.push(A)}
      for(let j=0;j<row.length-1;j++)ix.push(o+j*2,o+j*2+1,o+j*2+3,o+j*2,o+j*2+3,o+j*2+2)}}
  const F=new THREE.BufferGeometry(),A=(g,n,a,s)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));A(F,'position',p,3);A(F,'normal',nn,3);A(F,'uv',uv,2);A(F,'color',c,3);A(F,'aAo',ao,1);F.setIndex(ix);return{wood:B.geo(),leaf:F}}
// levélképek: r,g = a levél dőlése, b = árnyalat, a = alak. Oszlopok: széles levelű ág, fűzág, csupasz gally, csupasz vessző
export function leafTex(low){const S=low?256:512,C=document.createElement('canvas');C.width=S*4;C.height=S;const c=C.getContext('2d',{willReadFrequently:true}),k=S/512;
  const cell=(i,f)=>{c.save();c.beginPath();c.rect(i*S,0,S,S);c.clip();c.translate(i*S,0);c.scale(k,k);f();c.restore()},rgb=(x,y,s)=>`rgb(${128+x*110|0},${128+y*110|0},${clamp(s)*255|0})`;
  const leaf=(x,y,a,l,w,r,dep,serr)=>{const tx=(r()-.5)*1.2,ty=(r()-.5)*1.2,px=-Math.sin(a),py=-Math.cos(a),sh=(.42+.34*r())*(.55+.45*dep);c.save();c.translate(x,y);c.rotate(a);for(const s of[-1,1]){c.fillStyle=rgb(tx+px*.42*s,ty+py*.42*s,sh*(s>0?1.12:.92));c.beginPath();c.moveTo(0,0);if(serr){c.bezierCurveTo(l*.2,s*w*.9,l*.35,s*w*1.15,l*.5,s*w*.85);c.bezierCurveTo(l*.62,s*w*1.05,l*.78,s*w*.75,l,0)}else c.bezierCurveTo(l*.25,s*w*1.15,l*.7,s*w,l,0);c.fill()}c.strokeStyle=rgb(tx,ty,sh*1.35);c.lineWidth=Math.max(.8,w*.12);c.beginPath();c.moveTo(0,0);c.lineTo(l*.92,0);c.stroke();c.restore()};
  // elágazó gally: visszaadja a pontjait
  const twig=(r,x,y,a,l,w,d,out,sg=5,cu=.35,dr=0)=>{c.lineCap='round';for(let i=0;i<sg;i++){const X=x+Math.cos(a)*l/sg,Y=y+Math.sin(a)*l/sg;c.lineWidth=Math.max(.9,w*(1-.55*i/sg));c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();x=X;y=Y;out.push([x,y,a,d]);if(d>0&&i>0&&r()<.80)twig(r,x,y,a+(r()<.5?-1:1)*(.45+r()*.5),l*(.42+r()*.2),w*.55,d-1,out,sg-1,cu,dr);a+=(r()-.5)*cu+dr*Math.cos(a)}};
  cell(0,()=>{const r=rng(8),t=[];c.strokeStyle=rgb(0,0,.20);for(let b=0;b<7;b++)twig(r,256,256,b/7*6.283+r()*.5,150+r()*48,5,1,t);const L=[];for(let i=0;i<330;i++){const q=t[r()*t.length|0];L.push([q[0]+(r()-.5)*16,q[1]+(r()-.5)*16,q[2]+(r()<.5?-1:1)*(.35+r()*1.0)])}L.forEach((q,i)=>{const l=26+r()*20,e=Math.hypot(q[0]-256,q[1]-256);if(e+l>250)return;leaf(q[0],q[1],q[2],l,l*.30,r,i/L.length,1)})});
  cell(1,()=>{const r=rng(18),t=[];c.strokeStyle=rgb(0,0,.24);for(let b=0;b<11;b++){const x=70+r()*372;twig(r,x*.55+256*.45,14+r()*46,Math.PI/2+(x-256)*.0016,300+r()*150,3.4,1,t,8,.16)}const L=[];for(let i=0;i<400;i++){const q=t[r()*t.length|0];L.push([q[0],q[1],q[2]+(r()<.5?-1:1)*(.22+r()*.5)])}L.forEach((q,i)=>{const l=36+r()*26;if(q[1]+l>506||q[0]<l+4||q[0]>508-l)return;leaf(q[0],q[1],q[2],l,l*.12,r,i/L.length,0)})});
  cell(2,()=>{const r=rng(28);c.strokeStyle=rgb(0,.1,.62);for(let b=0;b<7;b++)twig(r,256,256,b/7*6.283+r()*.5,150+r()*40,5.4,3,[],5,.4)});
  cell(3,()=>{const r=rng(38);c.strokeStyle=rgb(0,.1,.66);for(let b=0;b<12;b++){const x=60+r()*392;twig(r,x*.6+256*.4,12+r()*40,Math.PI/2+(x-256)*.0014,300+r()*160,3.6,2,[],8,.14)}});
  const d=c.getImageData(0,0,S*4,S).data,W=S*4,D=new Uint8Array(W*S*4);for(let y=0;y<S;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((S-1-y)*W+x)*4,a=d[i+3];if(a<14){D[j]=D[j+1]=128;D[j+2]=x<S*2?96:150;D[j+3]=0}else{D[j]=d[i];D[j+1]=d[i+1];D[j+2]=d[i+2];D[j+3]=a}}
  // a kicsinyített képeken is ugyanannyi lomb maradjon: az átlátszóságot szintenként igazítjuk
  const cov=(a,w,h,k)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]*k>102)n++;return n/(w*h)},M=[{data:D,width:W,height:S}],c0=cov(D,W,S,1);let P=D,w=W,h=S;while(w>1||h>1){const w2=Math.max(1,w>>1),h2=Math.max(1,h>>1),E=new Uint8Array(w2*h2*4);for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){let R=0,G=0,B=0,A=0;for(let q=0;q<4;q++){const i=(Math.min(h-1,y*2+(q>>1))*w+Math.min(w-1,x*2+(q&1)))*4,a=P[i+3]+1;R+=P[i]*a;G+=P[i+1]*a;B+=P[i+2]*a;A+=a}const j=(y*w2+x)*4;E[j]=R/A;E[j+1]=G/A;E[j+2]=B/A;E[j+3]=A/4-1}
    let k0=1,k1=4;if(w2>4)for(let q=0;q<9;q++){const m=(k0+k1)/2;if(cov(E,w2,h2,m)<c0)k0=m;else k1=m}const kk=w2>4?k0:2;const F=E.slice();for(let i=3;i<F.length;i+=4)F[i]=Math.min(255,F[i]*kk);M.push({data:F,width:w2,height:h2});P=E;w=w2;h=h2}
  const t=new THREE.DataTexture(D,W,S);t.mipmaps=M;t.generateMipmaps=false;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=2;t.needsUpdate=true;return t}
