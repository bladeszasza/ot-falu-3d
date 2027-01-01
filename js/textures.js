// Minden textúra kódból készül. A házak, hajók, eszközök egyetlen rétegezett textúrát használnak:
// rétegenként egy anyag, az alfa csatorna a felület magassága (ebből lesz a dombormű hatás).
import * as THREE from 'three';
import {rng,fbm,soft,clamp} from './util.js';
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
const wrap=(S,x,y,r,f)=>{for(const ox of[0,-S,S])for(const oy of[0,-S,S])if(x+ox>-r&&x+ox<S+r&&y+oy>-r&&y+oy<S+r)f(x+ox,y+oy)};
// an: lapos szögben éles szűrés; a lágy zajnak nem kell, és nagyon lassít
export function tex(c,srgb=true,rep=true,an=1){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;return t}
export function bleed(c,rgb){const w=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,w,h).data,d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4,a=s[i+3];if(a<20){d[j]=rgb[0];d[j+1]=rgb[1];d[j+2]=rgb[2];d[j+3]=0}else{d[j]=s[i];d[j+1]=s[i+1];d[j+2]=s[i+2];d[j+3]=Math.min(255,a*1.4)}}
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
const blot=(c,S,r,n,R0,R1,cols)=>{for(let i=0;i<n;i++)wrap(S,r()*S,r()*S,R1,(x,y)=>{const R=R0+r()*(R1-R0),g=c.createRadialGradient(x,y,0,x,y,R),k=cols[i%cols.length];g.addColorStop(0,`rgba(${k})`);g.addColorStop(1,`rgba(${k.split(',').slice(0,3).join(',')},0)`);c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)})};
const straw=(c,h,S,r,n,l0,l1,col)=>{for(let i=0;i<n;i++)wrap(S,r()*S,r()*S,l1,(x,y)=>{const a=r()*6.28,l=l0+r()*(l1-l0);c.strokeStyle=col(r());c.lineWidth=1+r();c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();h.strokeStyle='rgba(190,190,190,.3)';h.stroke?.();})};
// név: [méret méterben, zajosság, rajz(szín, magasság, véletlen, S)]
export const LAYERS={
  plaster:[3,.05,(c,h,r,S)=>{c.fillStyle='#efe9dc';c.fillRect(0,0,S,S);blot(c,S,r,60,30,90,['196,178,146,.16','255,254,250,.25','178,166,140,.12']);blot(h,S,r,40,20,70,['190,190,190,.4','70,70,70,.4']);h.lineCap='round';for(let i=0;i<260;i++)wrap(S,r()*S,r()*S,40,(x,y)=>{const a=r()*3,l=10+r()*24;h.strokeStyle=`rgba(${r()<.5?'90,90,90':'170,170,170'},.25)`;h.lineWidth=2+r()*4;h.beginPath();h.moveTo(x,y);h.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);h.stroke()})}],
  daub:[2,.12,(c,h,r,S)=>{c.fillStyle='#ac9777';c.fillRect(0,0,S,S);blot(c,S,r,60,20,80,['124,102,72,.3','206,186,150,.28','150,128,96,.2']);blot(h,S,r,60,12,50,['200,200,200,.5','60,60,60,.5']);straw(c,h,S,r,900,5,16,q=>hsl(42,38,48+q*28,.55));c.strokeStyle='rgba(70,50,30,.35)';for(let i=0;i<16;i++){let x=r()*S,y=r()*S;c.lineWidth=1+r();c.beginPath();c.moveTo(x,y);for(let q=0;q<7;q++){x+=(r()-.5)*30;y+=(r()-.3)*22;c.lineTo(x,y)}c.stroke()}}],
  wattle:[1.6,.12,(c,h,r,S)=>{c.fillStyle='#4a3824';c.fillRect(0,0,S,S);h.fillStyle='#202020';h.fillRect(0,0,S,S);const n=24,g=S/n,m=6,w=S/m;for(let j=0;j<n;j++)for(let i=0;i<m;i++){const up=(i+j)%2,y=(j+.5)*g,x=i*w;for(let q=0;q<w;q+=2){const t=q/w,b=Math.sin(t*Math.PI)*(up?1:-1),L=38+b*12+((j*7)%5)*2;c.fillStyle=hsl(33+((j*13)%9),19,L+3);c.fillRect(x+q,y-g*.44,2.2,g*.88);h.fillStyle=`rgb(${120+b*90|0},0,0)`;h.fillRect(x+q,y-g*.4,2.2,g*.8)}}for(let i=0;i<m;i++){c.fillStyle='rgba(70,50,30,.75)';for(let j=0;j<n;j++)if((i+j)%2===0)c.fillRect(i*w-4,j*g,8,g)}}],
  // zsúp: hosszú, egymásra boruló szálak; a sorok széle szabálytalan, nem fut végig egyenes vonal
  thatch:[3.6,.10,(c,h,r,S)=>{c.fillStyle='#8f7d5a';c.fillRect(0,0,S,S);h.fillStyle='#606060';h.fillRect(0,0,S,S);const R=7,n=9800,W=[];for(let j=0;j<R;j++){const p=[2,3,5,7,11].map(k=>[k,r()*6.28,(.5+r())*.085/Math.sqrt(k)]);W.push(x=>p.reduce((s,[k,f,a])=>s+a*Math.sin(x/S*6.2832*k+f),0))}for(let i=0;i<n;i++){const t=i/n,x=r()*S,row=Math.floor(r()*R),y=(row+W[row](x)+.42*r()*r()+.05)*S/R,l=S/R*(.75+r()*.55),L=r(),k=(r()-.5)*7,gr=r()<.16;const f=(X,Y)=>{c.strokeStyle=hsl(gr?44:35+r()*9,gr?8:15+r()*17,(gr?44:32)+L*36+t*5,.62);c.lineWidth=.8+r()*1.1;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+k*.2,Y+l*.5,X+k,Y+l);c.stroke();h.strokeStyle=`rgba(${40+L*205|0},0,0,.55)`;h.lineWidth=1.3;h.beginPath();h.moveTo(X,Y);h.quadraticCurveTo(X+k*.2,Y+l*.5,X+k,Y+l);h.stroke()};f(x,y);if(y+l>S)f(x,y-S)}
    // árnyék a sorok töredezett alsó széle alatt
    for(let j=0;j<R;j++)for(let x=0;x<S;x+=2){if(r()<.22)continue;const y=(j+.06+W[j](x)+.10*r())*S/R,d=2+r()*r()*15;for(const o of[0,S]){c.fillStyle='rgba(44,33,17,.23)';c.fillRect(x,y+o,2,d);h.fillStyle='rgba(14,14,14,.34)';h.fillRect(x,y+o,2,d*.8)}}for(let i=0;i<26;i++)wrap(S,r()*S,r()*S,60,(x,y)=>{const R=22+r()*38,g=c.createRadialGradient(x,y,0,x,y,R),k=r()<.5?'92,96,70':'70,58,40';g.addColorStop(0,`rgba(${k},.20)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)})}],
  wood:[1.2,.1,(c,h,r,S)=>{c.fillStyle='#94836c';c.fillRect(0,0,S,S);h.fillStyle='#909090';h.fillRect(0,0,S,S);for(let i=0;i<320;i++){const x=r()*S,w=.6+r()*3,d=(r()-.5)*12;for(const o of[-S,0,S]){c.strokeStyle=`rgba(${r()<.55?'52,38,24':'206,184,152'},${.07+r()*.2})`;c.lineWidth=w;c.beginPath();c.moveTo(x+o,0);c.bezierCurveTo(x+o+d,S*.3,x+o-d,S*.7,x+o,S);c.stroke();h.strokeStyle=`rgba(${r()<.6?'40,40,40':'190,190,190'},.13)`;h.lineWidth=w;h.beginPath();h.moveTo(x+o,0);h.bezierCurveTo(x+o+d,S*.3,x+o-d,S*.7,x+o,S);h.stroke()}}}],
  brick:[1.2,.14,(c,h,r,S)=>{c.fillStyle='#b9ab93';c.fillRect(0,0,S,S);h.fillStyle='#505050';h.fillRect(0,0,S,S);const R=16,rh=S/R,w=S/4;for(let j=0;j<R;j++)for(let i=-1;i<5;i++){const x=(i+(j%2)*.5)*w,q=((i+8)%4*31+j*17)%14;c.fillStyle=hsl(14+((i+5)%4*7+j*13)%9,29,42+q);c.fillRect(x+1.5,j*rh+1.5,w-3,rh-3);h.fillStyle='#b8b8b8';h.fillRect(x+2,j*rh+2,w-4,rh-4)}}],
  tile:[2,.1,(c,h,r,S)=>{c.fillStyle='#74402e';c.fillRect(0,0,S,S);h.fillStyle='#303030';h.fillRect(0,0,S,S);const R=10,rh=S/R,n=11,w=S/n;for(let j=R;j>=0;j--)for(let i=-1;i<=n;i++){const x=(i+(j%2)*.5)*w,y=j*rh,q=((i+n)%n*37+(j%R)*23)%17;c.fillStyle=hsl(14+q*.5,36,37+q);c.beginPath();c.moveTo(x+1,y-rh*.6);c.lineTo(x+w-1,y-rh*.6);c.lineTo(x+w-1,y+rh*.62);c.quadraticCurveTo(x+w/2,y+rh*1.12,x+1,y+rh*.62);c.fill();c.strokeStyle='rgba(50,20,10,.55)';c.lineWidth=1.4;c.stroke();const g=h.createLinearGradient(0,y-rh*.6,0,y+rh);g.addColorStop(0,'#404040');g.addColorStop(1,'#d8d8d8');h.fillStyle=g;h.beginPath();h.moveTo(x+1.5,y-rh*.6);h.lineTo(x+w-1.5,y-rh*.6);h.lineTo(x+w-1.5,y+rh*.62);h.quadraticCurveTo(x+w/2,y+rh*1.1,x+1.5,y+rh*.62);h.fill();
    // A cserép két széle befordul, a következő sor alatt árnyék húzódik.
    const rib=h.createLinearGradient(x,0,x+w,0);
    rib.addColorStop(0,'rgba(8,8,8,.50)');rib.addColorStop(.14,'rgba(26,26,26,.14)');
    rib.addColorStop(.5,'rgba(252,252,252,.31)');rib.addColorStop(.86,'rgba(26,26,26,.14)');
    rib.addColorStop(1,'rgba(8,8,8,.50)');h.fillStyle=rib;h.fill();
    c.strokeStyle='rgba(53,26,18,.30)';c.lineWidth=3.1;c.stroke();
  }}],
  stone:[2.2,.13,(c,h,r,S)=>{c.fillStyle='#a99c84';c.fillRect(0,0,S,S);h.fillStyle='#484848';h.fillRect(0,0,S,S);const n=9,g=S/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5+(j%2)*.5+(r()-.5)*.2)*g,y=(j+.5+(r()-.5)*.16)*g,a=g*(.44+r()*.1),b=g*(.36+r()*.1),m=6+(r()*3|0),L=52+r()*20,s=8+r()*12,q=[];for(let e=0;e<m;e++){const f=e/m*6.283+(r()-.5)*.4;q.push([Math.cos(f)*a*(.9+r()*.2),Math.sin(f)*b*(.9+r()*.2)])}wrap(S,x,y,g,(X,Y)=>{const P=(G,z,dy=0)=>{G.beginPath();q.forEach((v,e)=>G[e?'lineTo':'moveTo'](X+v[0]*z,Y+v[1]*z+dy));G.closePath();G.fill()};c.fillStyle='rgba(60,48,34,.45)';P(c,1.05,1.5);c.fillStyle=hsl(36,s,L);P(c,1);c.fillStyle=hsl(38,s,L+7,.5);P(c,.68,-1.5);for(let e=0;e<3;e++){h.fillStyle=`rgb(${110+e*45},0,0)`;P(h,1-e*.09)}})}}],
  ash:[2.4,.09,(c,h,r,S)=>{c.fillStyle='#d2c7b0';c.fillRect(0,0,S,S);h.fillStyle='#b0b0b0';h.fillRect(0,0,S,S);const R=5,rh=S/R;for(let j=0;j<R;j++){let x=-(j%2)*S*.14;for(let i=0;i<4;i++){const w=S/3.5*(1+((i*7+j*3)%5-2)*.06),L=70+((i*31+j*17)%13);c.fillStyle=hsl(38,17,L,.8);c.fillRect(x+1,j*rh+1,w-2,rh-2);for(const[G,k]of[[c,'rgba(110,96,74,.7)'],[h,'#303030']]){G.strokeStyle=k;G.lineWidth=2.4;G.strokeRect(x,j*rh,w,rh)}x+=w}}for(let i=0;i<500;i++)wrap(S,r()*S,r()*S,6,(x,y)=>{c.fillStyle='rgba(120,100,72,.25)';c.beginPath();c.ellipse(x,y,1+r()*4,1+r()*2,0,0,7);c.fill()})}],
  earth:[2.4,.14,(c,h,r,S)=>{c.fillStyle='#a8946f';c.fillRect(0,0,S,S);const n=6;for(let j=0;j<n;j++){c.fillStyle=`rgba(${j%2?'136,114,80':'196,176,140'},.35)`;c.fillRect(0,j*S/n,S,S/n);c.fillStyle='rgba(84,62,36,.4)';c.fillRect(0,j*S/n,S,2);h.fillStyle='rgba(20,20,20,.6)';h.fillRect(0,j*S/n,S,3)}for(let i=0;i<1300;i++)wrap(S,r()*S,r()*S,7,(x,y)=>{c.fillStyle=hsl(33,20,30+r()*42,.4);c.beginPath();c.ellipse(x,y,1+r()*3.4,1+r()*2,0,0,7);c.fill()})}],
  cloth:[.6,.05,(c,h,r,S)=>{c.fillStyle='#f2efe8';c.fillRect(0,0,S,S);for(let i=0;i<S;i+=8){c.fillStyle='rgba(120,110,90,.10)';c.fillRect(i,0,3,S);c.fillRect(0,i,S,3);h.fillStyle='rgba(60,60,60,.11)';h.fillRect(i,0,4,S);h.fillRect(0,i,S,4)}}],
  log:[1.4,.14,(c,h,r,S)=>{c.fillStyle='#7d6f5d';c.fillRect(0,0,S,S);for(let i=0;i<700;i++){const x=r()*S,y=r()*S,l=20+r()*60;for(const o of[0,-S]){c.strokeStyle=`rgba(${r()<.5?'44,35,26':'166,150,126'},${.15+r()*.3})`;c.lineWidth=1+r()*3;c.beginPath();c.moveTo(x,y+o);c.lineTo(x+(r()-.5)*8,y+l+o);c.stroke();h.strokeStyle=`rgba(${r()<.5?'20,20,20':'220,220,220'},.4)`;h.lineWidth=2;h.beginPath();h.moveTo(x,y+o);h.lineTo(x,y+l+o);h.stroke()}}}],
  dark:[1,0,(c,h,r,S)=>{const g=c.createLinearGradient(0,0,0,S);g.addColorStop(0,'#2c3a42');g.addColorStop(1,'#161d22');c.fillStyle=g;c.fillRect(0,0,S,S)}],
  plain:[1,.04,(c,h,r,S)=>{c.fillStyle='#ffffff';c.fillRect(0,0,S,S)}],
  glass:[1,.05,(c,h,r,S)=>{const g=c.createLinearGradient(0,0,0,S);g.addColorStop(0,'#26343b');g.addColorStop(1,'#12191d');c.fillStyle=g;c.fillRect(0,0,S,S)}],
  reed:[1.2,.12,(c,h,r,S)=>{c.fillStyle='#8c7a4e';c.fillRect(0,0,S,S);const n=46;for(let i=0;i<n;i++){const x=i*S/n,L=44+((i*29)%17)*1.6;const g=h.createLinearGradient(x,0,x+S/n,0);g.addColorStop(0,'#202020');g.addColorStop(.5,'#e0e0e0');g.addColorStop(1,'#202020');h.fillStyle=g;h.fillRect(x,0,S/n,S);c.fillStyle=hsl(42,32,L);c.fillRect(x+1,0,S/n-1.6,S);for(let q=0;q<2;q++){c.fillStyle='rgba(60,46,20,.5)';c.fillRect(x+1,((i*53+q*131)%S),S/n-1.6,2)}}for(const y of[.2,.7]){c.fillStyle='rgba(74,54,30,.85)';c.fillRect(0,y*S,S,6);h.fillStyle='#ffffff';h.fillRect(0,y*S,S,6)}}],
  shingle:[1.6,.14,(c,h,r,S)=>{c.fillStyle='#4e4438';c.fillRect(0,0,S,S);h.fillStyle='#202020';h.fillRect(0,0,S,S);const R=8,rh=S/R,n=12,w=S/n;for(let j=0;j<R;j++)for(let i=-1;i<=n;i++){const x=(i+(j%2)*.5)*w,q=((i+n)%n*41+j*19)%23;c.fillStyle=hsl(32,12+q*.3,34+q);c.fillRect(x+1,j*rh,w-2,rh-2);const g=h.createLinearGradient(0,j*rh,0,j*rh+rh);g.addColorStop(0,'#404040');g.addColorStop(1,'#d0d0d0');h.fillStyle=g;h.fillRect(x+1,j*rh,w-2,rh-2)}}],
  render:[3,.05,(c,h,r,S)=>{c.fillStyle='#ebe7de';c.fillRect(0,0,S,S);blot(c,S,r,30,40,120,['170,160,140,.10','255,255,252,.2']);for(let i=0;i<5000;i++){h.fillStyle=`rgba(${r()*255|0},0,0,.4)`;h.fillRect(r()*S,r()*S,2,2)}}]};
export const LID=Object.fromEntries(Object.keys(LAYERS).map((k,i)=>[k,i]));
export const LM=Object.values(LAYERS).map(l=>1/l[0]);
function array(S){const K=Object.values(LAYERS),D=new Uint8Array(S*S*4*K.length),N16=[0,1,2,3].map(i=>fbm(S,16,3,i+7)),N3=[0,1,2].map(i=>fbm(S,3,3,i+9));K.forEach(([m,gr,draw],l)=>{const C=cv(S),H=cv(S),c=C.getContext('2d',{willReadFrequently:true}),h=H.getContext('2d',{willReadFrequently:true});const k=S/512;h.fillStyle='#808080';h.fillRect(0,0,S,S);c.save();h.save();c.scale(k,k);h.scale(k,k);draw(c,h,rng(l*17+3),512);c.restore();h.restore();
    const a=c.getImageData(0,0,S,S).data,b=h.getImageData(0,0,S,S).data,n=N16[l%4],q=N3[l%3],o=l*S*S*4,E=new Uint8ClampedArray(D.buffer,o,S*S*4),nz=gr>0?60:0;for(let y=0,i=0;y<S;y++){let j=(S-1-y)*S*4;for(let x=0;x<S;x++,i++,j+=4){const m=n[i]-.5,f=1+(m*2.4+(q[i]-.5)*2)*gr,k=i*4;E[k]=a[j]*f;E[k+1]=a[j+1]*f;E[k+2]=a[j+2]*f;E[k+3]=b[j]+m*nz}}});
  const t=new THREE.DataArrayTexture(D,S,S,K.length);t.format=THREE.RGBAFormat;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
// A színképhez pontosan illeszkedő felülettérkép, fele akkora szélességben.
// RG: az érintőtérbeli normális két összetevője, B: érdesség, A: üregárnyék.
// A magasságot szűrjük a lejtés kiszámítása előtt, hogy a vékony fugák
// és a deszkák erezete ferdén nézve se villogjon.
function surfaceMap(base){
  const {width:W,depth:layers,data:src}=base.image,N=W/2,mask=N-1;
  const pixels=new Uint8ClampedArray(N*N*layers*4),height=new Float32Array(N*N);
  // A mélység méterben, az érdesség a kiemelkedéseken és a mélyedésekben.
  const profile={
    tile:[.032,.47,.82],shingle:[.024,.62,.86],wood:[.014,.49,.8],log:[.02,.58,.85],
    brick:[.016,.71,.95],stone:[.034,.63,.94],ash:[.019,.69,.93],
    plaster:[.009,.8,.96],render:[.014,.79,.96],plain:[0,.94,.94],
    glass:[0,.24,.24],dark:[0,1,1],cloth:[.003,.94,1]
  };
  for(const [name,l] of Object.entries(LID)){
    const [depth,lo,hi]=profile[name]||[.016,.8,.98],g=.5*N*LM[l]*depth;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const i=((l*W+2*y)*W+2*x)*4+3;
      height[y*N+x]=(src[i]+src[i+4]+src[i+4*W]+src[i+4*W+4])/1020;
    }
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const i=y*N+x,j=4*(l*N*N+i),z=height[i];
      const a=height[y*N+((x-1)&mask)],b=height[y*N+((x+1)&mask)];
      const c=height[((y-1)&mask)*N+x],d=height[((y+1)&mask)*N+x];
      const dx=(a-b)*g,dy=(c-d)*g,k=127/Math.sqrt(1+dx*dx+dy*dy);
      const recess=depth?clamp((a+b+c+d)*.25-z,0,.4):0;
      pixels[j]=128+dx*k;pixels[j+1]=128+dy*k;
      pixels[j+2]=255*(lo+(hi-lo)*clamp(1.19-1.42*z+recess));
      pixels[j+3]=255*(1-.82*recess);
    }
  }
  const t=new THREE.DataArrayTexture(new Uint8Array(pixels.buffer),N,N,layers);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  t.needsUpdate=true;
  return t;
}
export function makeTextures(low){const T={};T.arr=array(low?256:512);T.surface=surfaceMap(T.arr);
  // R: lágy folt, G: finomabb folt, B: apró szemcse
  {const S=low?256:512,n=soft(S,4,5,5,.12),m=soft(S,9,4,55,.12),g=soft(S,48,2,77,.12),C=cv(S),c=C.getContext('2d'),I=c.createImageData(S,S);for(let i=0;i<S*S;i++){I.data[i*4]=clamp((n[i]-.5)*2.2+.5)*255;I.data[i*4+1]=clamp((m[i]-.5)*2.2+.5)*255;I.data[i*4+2]=clamp((g[i]-.5)*2.4+.5)*255;I.data[i*4+3]=255}c.putImageData(I,0,0);T.noise=tex(C,false)}
  {const S=256,n=fbm(S,8,4,91),C=cv(S),c=C.getContext('2d'),I=c.createImageData(S,S),b=9;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,dx=(n[y*S+(x+1)%S]-n[y*S+(x+S-1)%S])*b,dy=(n[((y+1)%S)*S+x]-n[((y+S-1)%S)*S+x])*b;I.data[i*4]=clamp(dx*.5+.5)*255;I.data[i*4+1]=clamp(dy*.5+.5)*255;I.data[i*4+2]=n[i]*255;I.data[i*4+3]=255}c.putImageData(I,0,0);T.wave=tex(C,false)}
  // erdő felülről: fakoronák. rg: a lejtés, b: a fa árnyalata, a: magasság
  {const S=512,n=low?150:190,D=new Uint8Array(S*S*4),H=new Float32Array(S*S),B=new Float32Array(S*S),r=rng(44),R0=S/22,LB=fbm(S,64,2,45),LK=fbm(S,20,2,46);const P=[];for(let i=0;i<n*5;i++)P.push([r()*S,r()*S,R0*(.55+r()*.75),r(),r()*6]);const OL=new Float32Array(256);for(const[x,y,R,b,q]of P){for(let i=0;i<256;i++){const a=i/256*6.2832;OL[i]=1/(R*(1+.10*Math.sin(a*5+q)+.07*Math.sin(a*9+q*2)))}const RR=R*1.17,sc=.55+.45*R/(R0*1.3);for(let j=-RR|0;j<=RR;j++)for(let i=-RR|0;i<=RR;i++){const r2=i*i+j*j;if(r2>RR*RR)continue;const d=Math.sqrt(r2)*OL[(Math.atan2(j,i)*40.744|0)+256&255];if(d>=1)continue;const X=((x+i|0)+S)%S,Y=((y+j|0)+S)%S,k=Y*S+X,h=Math.sqrt(1-d*d)*sc+.15*(LB[k]-.5)+.16*(LK[k]-.5);if(h>H[k]){H[k]=h;B[k]=b}}}
   for(let y=0;y<S;y++)for(let x=0;x<S;x++){const k=y*S+x,hx=H[y*S+(x+1)%S]-H[y*S+(x+S-1)%S],hy=H[((y+1)%S)*S+x]-H[((y+S-1)%S)*S+x];D[k*4]=clamp(.5-hx*2.2)*255;D[k*4+1]=clamp(.5-hy*2.2)*255;D[k*4+2]=B[k]*255;D[k*4+3]=clamp(H[k])*255}const t=new THREE.DataTexture(D,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=2;t.needsUpdate=true;T.canopy=t}
  // talaj közelről. r: gyepszálak árnyalata, b: föld (göröngy, kavics, repedés) árnyalata, a: a föld magassága
  {const S=low?512:1024,k=S/1024,C=cv(S),c=C.getContext('2d',{willReadFrequently:true}),r=rng(61);c.fillStyle='#5c5c5c';c.fillRect(0,0,S,S);for(let i=0;i<(low?11000:34000);i++){const x=r()*S,y=r()*S,a=r()*6.3,l=(8+r()*20)*k,t=i/(low?11000:34000),L=.35+.65*t*(.5+.5*r());wrap(S,x,y,30*k,(X,Y)=>{const v=50+L*165|0;c.strokeStyle=`rgba(${v},${v},${v},.72)`;c.lineWidth=(1+r()*1.9)*k;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+Math.cos(a)*l*.6+Math.sin(a)*l*.25,Y+Math.sin(a)*l*.6-Math.cos(a)*l*.25,X+Math.cos(a)*l,Y+Math.sin(a)*l);c.stroke()})}
   const E=cv(S),e=E.getContext('2d',{willReadFrequently:true}),q=rng(62);e.fillStyle='#787878';e.fillRect(0,0,S,S);for(let i=0;i<(low?1400:4200);i++){const x=q()*S,y=q()*S,R=(1.2+q()*q()*q()*11)*k,v=70+q()*120|0,a=q()*3;wrap(S,x,y,14*k,(X,Y)=>{e.fillStyle='rgba(38,38,38,.42)';e.beginPath();e.ellipse(X+R*.22,Y+R*.30,R*1.08,R*.86,a,0,7);e.fill();e.fillStyle=`rgb(${v},${v},${v})`;e.beginPath();e.ellipse(X,Y,R,R*.78,a,0,7);e.fill();e.fillStyle='rgba(235,235,235,.22)';e.beginPath();e.ellipse(X-R*.25,Y-R*.28,R*.5,R*.35,a,0,7);e.fill()})}
   const A=c.getImageData(0,0,S,S).data,B=e.getImageData(0,0,S,S).data,n=soft(S,12,4,63,.12),m=soft(S,5,4,64,.12),D=new Uint8Array(S*S*4);let sa=0,sb=0;for(let i=0;i<S*S;i++){sa+=A[i*4];sb+=B[i*4]}sa/=S*S;sb/=S*S;for(let i=0;i<S*S;i++){const g=A[i*4]-sa,cr=Math.max(0,1-Math.abs(m[i]-.5)*46)*.55,h=(n[i]-.5)*250+(B[i*4]-sb)*.75-cr*70;D[i*4]=clamp(128+g*1.15+(n[i]-.5)*60,0,255);D[i*4+1]=D[i*4];D[i*4+2]=clamp(128+h*.62,0,255);D[i*4+3]=clamp(128+h*.9,0,255)}
   const t=new THREE.DataTexture(D,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;T.grass=t}
  // nádcsomó, bugával
  {const S=256,C=cv(S,256),c=C.getContext('2d'),r=rng(9);for(let i=0;i<54;i++){const x=14+r()*228,h=120+r()*126,b=(r()-.5)*40,L=r();c.strokeStyle=hsl(58+r()*22,30,34+L*24);c.lineWidth=2+r()*1.6;c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x+b*.2,256-h*.6,x+b,256-h);c.stroke();for(let q=0;q<4;q++){const t=.25+r()*.6,X=x+b*t*t,Y=256-h*t,d=r()<.5?1:-1;c.fillStyle=hsl(66+r()*20,30,36+L*20);c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+d*12,Y-16,X+d*(20+r()*18),Y-4+r()*16);c.quadraticCurveTo(X+d*10,Y-9,X,Y+4);c.fill()}if(r()<.6){c.fillStyle=hsl(32,26,44+r()*14);c.beginPath();c.ellipse(x+b,256-h+4,4,15,b*.01,0,7);c.fill()}}T.reed=bleed(C,[134,124,78])}
  {const S=256,C=cv(S,128),c=C.getContext('2d'),r=rng(29);for(let i=0;i<120;i++){const x=22+r()*212,e=Math.abs(x-128)/106,h=(26+r()*94)*(1-.55*e*e),b=(r()-.5)*54+(x-128)*.22,L=r();c.fillStyle=hsl(62+r()*24,L>.86?26:32,34+L*34);const w=1.5+r()*1.9;c.beginPath();c.moveTo(x-w,128);c.quadraticCurveTo(x+b*.2-w*.6,128-h*.6,x+b,128-h);c.quadraticCurveTo(x+b*.2+w*.6,128-h*.6,x+w,128);c.fill()}T.tuft=bleed(C,[108,118,62])}
  {const S=128,C=cv(S),c=C.getContext('2d'),r=rng(10);for(let i=0;i<30;i++){const x=40+r()*48,y=40+r()*48,R=18+r()*24,g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,255,255,.17)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,S,S)}T.puff=tex(C,false,false)}
  return T}
