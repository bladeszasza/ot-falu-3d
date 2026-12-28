export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export function rng(s){s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// csempézhető, többoktávos színátmenet-zaj 0..1 (nincs benne rácsminta)
export function fbm(size,cells,oct,seed){const out=new Float32Array(size*size);let amp=.5,sum=0;for(let o=0;o<oct;o++){const n=cells<<o,r=rng(seed+o*101),gx=new Float32Array(n*n),gy=new Float32Array(n*n);for(let i=0;i<n*n;i++){const a=r()*6.2832;gx[i]=Math.cos(a);gy[i]=Math.sin(a)}const st=n/size,ox=r(),oy=r(),f=t=>t*t*t*(t*(t*6-15)+10);
    for(let y=0;y<size;y++){const fy=y*st+oy,y0=fy|0,v=fy-y0,wy=f(v),a=y0%n*n,b=(y0+1)%n*n;for(let x=0;x<size;x++){const fx=x*st+ox,x0=fx|0,u=fx-x0,wx=f(u),c=x0%n,d=(x0+1)%n,A=gx[a+c]*u+gy[a+c]*v,B=gx[a+d]*(u-1)+gy[a+d]*v,C=gx[b+c]*u+gy[b+c]*(v-1),D=gx[b+d]*(u-1)+gy[b+d]*(v-1),p=A+(B-A)*wx,q=C+(D-C)*wx;out[y*size+x]+=(p+(q-p)*wy)*amp}}
    sum+=amp;amp*=.5}for(let i=0;i<out.length;i++)out[i]=.5+out[i]/sum*.88;return out}
// rácsminta nélküli, csempézhető zaj: véletlen helyű, váltakozó előjelű puha foltok összege. sd: a kívánt szórás
export function soft(size,cells,oct,seed,sd=.13){const out=new Float32Array(size*size);let amp=1;for(let o=0;o<oct;o++){const n=cells<<o,R=Math.max(1,Math.round(size/n)),r=rng(seed+o*97),w=2*R+1,K=new Float32Array(w*w),N=Math.round(n*n*1.6);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const q=Math.max(0,1-(i*i+j*j)/(R*R+.5));K[(j+R)*w+i+R]=q*q*q*amp}
    for(let b=0;b<N;b++){const x=r()*size|0,y=r()*size|0,s=b&1?1:-1;for(let j=0;j<w;j++){const Y=((y+j-R)%size+size)%size*size,k=j*w;let X=((x-R)%size+size)%size;for(let i=0;i<w;i++){out[Y+X]+=s*K[k+i];if(++X===size)X=0}}}amp*=.52}
  let m=0,v=0;for(const q of out)m+=q;m/=out.length;for(const q of out)v+=(q-m)*(q-m);const k=sd/Math.sqrt(v/out.length);for(let i=0;i<out.length;i++)out[i]=.5+(out[i]-m)*k;return out}
// képkockánként változó adat több, felváltva használt tárolóban: így a gépnek nem kell megvárnia, amíg az előző kép elkészül
export class Ring{constructor(a,n=4){this.r=[a];for(let i=1;i<n;i++)this.r.push(a.clone());this.k=0;this.d=a.array}
  // a legfrissebb adat (this.d) a következő tárolóba kerül; count: hány elem érvényes
  next(count){this.k=(this.k+1)%this.r.length;const a=this.r[this.k];if(a.array!==this.d){const n=count!=null?count*a.itemSize:this.d.length;a.array.set(n<this.d.length?this.d.subarray(0,n):this.d)}a.needsUpdate=true;return a}}
const P=(()=>{const r=rng(77),a=new Float32Array(4096);for(let i=0;i<4096;i++)a[i]=r();return a})();
export function noise2(x,y){const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,h=(i,j)=>P[((i*73+j*179)%4096+4096)%4096];
  const a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(h(xi,yi),h(xi+1,yi),a),lerp(h(xi,yi+1),h(xi+1,yi+1),a),b)}
