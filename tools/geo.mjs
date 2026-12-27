// A sütés segédei: vetület, PNG olvasás és írás, sokszög-raszter. Csak a tools/bake.mjs használja.
import fs from 'node:fs';import zlib from 'node:zlib';
// 1 egység = 1 m. x kelet, z dél. A kivágat 20,48 × 10,24 km.
export const O={lat:47.7455,lon:18.288,W:20480,H:10240};
const MX=111320*Math.cos(O.lat*Math.PI/180),MY=111195;
export const xz=(lat,lon)=>[(lon-O.lon)*MX,(O.lat-lat)*MY];
export const ll=(x,z)=>[O.lat-z/MY,O.lon+x/MX];
export function readPNG(f){const b=fs.readFileSync(f);let p=8,w,h,bd,ct,D=[];while(p<b.length){const n=b.readUInt32BE(p),t=b.toString('latin1',p+4,p+8),d=b.subarray(p+8,p+8+n);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bd=d[8];ct=d[9]}if(t==='IDAT')D.push(d);p+=12+n}
  const ch={0:1,2:3,6:4}[ct];if(bd!==8||!ch)throw Error('png '+bd+' '+ct);const r=zlib.inflateSync(Buffer.concat(D)),s=w*ch,o=Buffer.alloc(s*h);
  for(let y=0;y<h;y++){const f=r[y*(s+1)];for(let i=0;i<s;i++){const v=r[y*(s+1)+1+i],a=i>=ch?o[y*s+i-ch]:0,u=y?o[(y-1)*s+i]:0,c=y&&i>=ch?o[(y-1)*s+i-ch]:0;let q=0;if(f===1)q=a;else if(f===2)q=u;else if(f===3)q=(a+u)>>1;else if(f===4){const e=a+u-c,A=Math.abs(e-a),B=Math.abs(e-u),C=Math.abs(e-c);q=A<=B&&A<=C?a:B<=C?u:c}o[y*s+i]=v+q&255}}return{w,h,ch,d:o}}
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0}),crc=b=>{let c=~0>>>0;for(const x of b)c=crcT[(c^x)&255]^c>>>8;return~c>>>0};
export function writePNG(f,w,h,ch,d){const ct={1:0,3:2,4:6}[ch],s=w*ch,r=Buffer.alloc((s+1)*h);for(let y=0;y<h;y++){const o=y*(s+1);r[o]=y?2:0;for(let i=0;i<s;i++)r[o+1+i]=d[y*s+i]-(y?d[(y-1)*s+i]:0)&255}
  const C=(t,b)=>{const q=Buffer.concat([Buffer.from(t,'latin1'),b]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(b.length);c.writeUInt32BE(crc(q));return Buffer.concat([l,q,c])},H=Buffer.alloc(13);H.writeUInt32BE(w,0);H.writeUInt32BE(h,4);H[8]=8;H[9]=ct;
  fs.writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),C('IHDR',H),C('IDAT',zlib.deflateSync(r,{level:9})),C('IEND',Buffer.alloc(0))]))}
// páros-páratlan kitöltés; rings: [[x,z]...] világkoordinátában; cell: képpont mérete
export function fill(G,w,h,cell,rings,val=1){const E=[];for(const r of rings)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];if(a[1]!==b[1])E.push(a[1]<b[1]?[a,b]:[b,a])}
  for(let y=0;y<h;y++){const z=(y+.5)*cell-O.H/2,X=[];for(const[a,b]of E)if(z>=a[1]&&z<b[1])X.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]));X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2){const s=Math.max(0,Math.ceil((X[i]+O.W/2)/cell-.5)),e=Math.min(w-1,Math.floor((X[i+1]+O.W/2)/cell-.5));for(let x=s;x<=e;x++)G[y*w+x]=val}}}
// vastag vonal
export function line(G,w,h,cell,P,rad,val=1){for(let i=0;i+1<P.length;i++){const[a,b]=[P[i],P[i+1]],x0=Math.min(a[0],b[0])-rad,x1=Math.max(a[0],b[0])+rad,z0=Math.min(a[1],b[1])-rad,z1=Math.max(a[1],b[1])+rad,dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;
  for(let y=Math.max(0,Math.floor((z0+O.H/2)/cell));y<Math.min(h,(z1+O.H/2)/cell);y++)for(let x=Math.max(0,Math.floor((x0+O.W/2)/cell));x<Math.min(w,(x1+O.W/2)/cell);x++){const X=(x+.5)*cell-O.W/2,Z=(y+.5)*cell-O.H/2,t=Math.max(0,Math.min(1,((X-a[0])*dx+(Z-a[1])*dz)/L));if(Math.hypot(X-a[0]-t*dx,Z-a[1]-t*dz)<=rad)G[y*w+x]=val}}}
// előjeles távolság (m), belül negatív – kétmenetes pontos (Felzenszwalb)
export function sdf(M,w,h,cell){const F=v=>{const f=new Float64Array(w*h);for(let i=0;i<w*h;i++)f[i]=(M[i]?1:0)===v?0:1e12;const n=Math.max(w,h),d=new Float64Array(n),q=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);
  const run=(o,st,m)=>{for(let i=0;i<m;i++)g[i]=f[o+i*st];let k=0;q[0]=0;z[0]=-1e20;z[1]=1e20;for(let i=1;i<m;i++){let s;do{s=((g[i]+i*i)-(g[q[k]]+q[k]*q[k]))/(2*i-2*q[k]);if(s<=z[k])k--;else break}while(k>=0);k++;q[k]=i;z[k]=s;z[k+1]=1e20}k=0;for(let i=0;i<m;i++){while(z[k+1]<i)k++;d[i]=(i-q[k])**2+g[q[k]]}for(let i=0;i<m;i++)f[o+i*st]=d[i]};
  for(let x=0;x<w;x++)run(x,w,h);for(let y=0;y<h;y++)run(y*w,1,w);return f};const a=F(1),b=F(0),o=new Float32Array(w*h);for(let i=0;i<w*h;i++)o[i]=(Math.sqrt(a[i])-Math.sqrt(b[i]))*cell;return o}
export function blur(A,w,h,r,n=3){let a=Float32Array.from(A),b=new Float32Array(w*h);const pass=(s,d,N,st,M,so)=>{for(let j=0;j<M;j++){let S=0;const o=j*so,g=i=>s[o+Math.max(0,Math.min(N-1,i))*st];for(let i=-r;i<=r;i++)S+=g(i);for(let i=0;i<N;i++){d[o+i*st]=S/(2*r+1);S+=g(i+r+1)-g(i-r)}}};for(let k=0;k<n;k++){pass(a,b,w,1,h,w);pass(b,a,h,w,w,1)}return a}
