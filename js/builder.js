// Geometria-gyűjtő: egy tárgy minden eleme egyetlen hálóba kerül, az anyagot csúcsonként a textúraréteg sorszáma adja.
// Minden csúcs ismeri annak az elemnek a közepét és építési sorrendjét (aC): ettől tud egy ház felépülni és összedőlni.
import * as THREE from 'three';
import {clamp,rng,lerp} from './util.js';
import {LID} from './textures.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),t1=V(),t2=V(),t3=V(),t4=V();
export const M4=(x,y,z,ry=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
const CC=new Map();export const col=h=>{let c=CC.get(h);if(!c){const q=new THREE.Color(h);CC.set(h,c=[q.r,q.g,q.b])}return c};
export class Builder{
  constructor(H=5){this.p=[];this.n=[];this.u=[];this.c=[];this.l=[];this.q=[];this.i=[];this.tint=[1,1,1];this.M=null;this.C=null;this.o=null;this.H=H;this.r=rng(5);this.w=0}
  with(o,f){const s={};for(const k in o){s[k]=this[k];this[k]=o[k]}const r=f();for(const k in s)this[k]=s[k];return r}
  at(x,y,z,ry,f){const m=M4(x,y,z,ry);if(this.M)m.premultiply(this.M);return this.with({M:m},f)}
  t(c,f){return this.with({tint:typeof c==='string'?col(c):c},f)}
  part(cx,cy,cz,f){if(this.C)return f();t4.set(cx,cy,cz);if(this.M)t4.applyMatrix4(this.M);const o=this.o??clamp(t4.y/this.H*.8+(this.r()-.5)*.06,0,.95);return this.with({C:[t4.x,t4.y,t4.z,o]},f)}
  vtx(L,x,y,z,nx,ny,nz,u,v,c){if(this.M){t1.set(x,y,z).applyMatrix4(this.M);t2.set(nx,ny,nz).transformDirection(this.M);x=t1.x;y=t1.y;z=t1.z;nx=t2.x;ny=t2.y;nz=t2.z}this.p.push(x,y,z);this.n.push(nx,ny,nz);this.u.push(u,v);const t=c||this.tint;this.c.push(t[0],t[1],t[2]);this.l.push(L,this.w);if(this.C)this.q.push(...this.C);else this.q.push(x,y,z,this.o??clamp(y/this.H*.8,0,.95));return this.p.length/3-1}
  id(m){const l=LID[m];if(l==null)throw Error('nincs anyag: '+m);return l}
  quad(m,a,b,c,d,uv,n,cs){const L=this.id(m);if(!n){t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(t3.lengthSq()<1e-9)t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);t2.cross(t3).normalize();n=[t2.x,t2.y,t2.z]}const i=[a,b,c,d].map((p,k)=>this.vtx(L,...p,...(Array.isArray(n[0])?n[k]:n),uv[k][0],uv[k][1],cs?.[k]));this.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  tri(m,a,b,c,uv){const L=this.id(m);t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);t2.cross(t3).normalize();const n=[t2.x,t2.y,t2.z];this.i.push(...[a,b,c].map((p,k)=>this.vtx(L,...p,...n,uv[k][0],uv[k][1])))}
  box(m,x0,y0,z0,x1,y1,z1,{bev=0,long=null,skip=''}={}){if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;const S=[x1-x0,y1-y0,z1-z0],L=long??S.indexOf(Math.max(...S)),wd=/wood|log|reed/.test(m),ou=this.r()*3,ov=this.r()*3;
    this.part((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,()=>{const uv=(p,ax)=>{const o=[0,1,2].filter(i=>i!==ax);let[a,b]=o;if(wd&&a===L)[a,b]=[b,a];else if(!wd&&b!==1&&a===1)[a,b]=[b,a];return[p[a]+ou,p[b]+ov]};
      const F=(k,ax,s,q)=>{if(skip.includes(k))return;const n=[0,0,0];n[ax]=s;const P=q.map(p=>p.map((v,i)=>i===ax?v:v+(v===[x0,y0,z0][i]?bev:-bev)));this.quad(m,...P,P.map(p=>uv(p,ax)),n)};
      F('s',2,1,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]);F('n',2,-1,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]);F('e',0,1,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]);F('w',0,-1,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]);F('t',1,1,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]);F('b',1,-1,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]);
      if(bev){const X=[x0,x1],Y=[y0,y1],Z=[z0,z1],g=i=>i?-bev:bev,s=i=>i?1:-1,k=.7071;const e=(a,b,c,d,n)=>{t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(t2.cross(t3).dot(t1.set(...n))<0)[b,d]=[d,b];this.quad(m,a,b,c,d,[a,b,c,d].map(p=>uv(p,L===0?1:0)),n)};
        for(let i=0;i<2;i++)for(let j=0;j<2;j++){e([X[i]+g(i),Y[j],z0+bev],[X[i]+g(i),Y[j],z1-bev],[X[i],Y[j]+g(j),z1-bev],[X[i],Y[j]+g(j),z0+bev],[s(i)*k,s(j)*k,0]);e([x0+bev,Y[i]+g(i),Z[j]],[x1-bev,Y[i]+g(i),Z[j]],[x1-bev,Y[i],Z[j]+g(j)],[x0+bev,Y[i],Z[j]+g(j)],[0,s(i)*k,s(j)*k]);e([X[i]+g(i),y0+bev,Z[j]],[X[i]+g(i),y1-bev,Z[j]],[X[i],y1-bev,Z[j]+g(j)],[X[i],y0+bev,Z[j]+g(j)],[s(i)*k,0,s(j)*k]);
          // a sarkok háromszögei
          for(let l=0;l<2;l++){const a=[X[i],Y[j]+g(j),Z[l]+g(l)];let b=[X[i]+g(i),Y[j],Z[l]+g(l)],c=[X[i]+g(i),Y[j]+g(j),Z[l]];if(s(i)*s(j)*s(l)<0)[b,c]=[c,b];this.tri(m,a,b,c,[a,b,c].map(p=>uv(p,1)))}}}})}
  lathe(m,x,z,prof,n=16,{smooth=true,a0=0,a1=Math.PI*2}={}){const ys=prof.map(p=>p[1]);this.part(x,(Math.min(...ys)+Math.max(...ys))/2,z,()=>{const Q=this.id(m);let L=0;for(let j=0;j<prof.length-1;j++){const[r0,y0]=prof[j],[r1,y1]=prof[j+1],h=Math.hypot(r1-r0,y1-y0);if(h<1e-5)continue;const nr=(y1-y0)/h,ny=(r0-r1)/h,ids=[];
      const N=k=>{if(!smooth)return[nr,ny];const p=k===0?j-1:j+1,q=prof[p],w=prof[p+1];if(!q||!w)return[nr,ny];const l=Math.hypot(w[0]-q[0],w[1]-q[1])||1,a=(w[1]-q[1])/l,b=(q[0]-w[0])/l;if(a*nr+b*ny<.5)return[nr,ny];const s=Math.hypot(a+nr,b+ny);return[(a+nr)/s,(b+ny)/s]},n0=N(0),n1=N(1);
      for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=Math.cos(a),s=Math.sin(a);ids.push(this.vtx(Q,x+c*r0,y0,z+s*r0,c*n0[0],n0[1],s*n0[0],a*Math.max(r0,r1,.05),L),this.vtx(Q,x+c*r1,y1,z+s*r1,c*n1[0],n1[1],s*n1[0],a*Math.max(r0,r1,.05),L+h))}
      for(let i=0;i<n;i++){const k=i*2;this.i.push(ids[k],ids[k+1],ids[k+2],ids[k+1],ids[k+3],ids[k+2])}L+=h}})}
  cyl(m,x,y0,z,r0,r1,h,n=10,o={}){this.lathe(m,x,z,[[r0,y0],[r1,y0+h],...(o.top===false?[]:[[0,y0+h]])],n,{smooth:false,...o})}
  beam(m,a,b,w,h=w){const A=V(...a),D=V(...b).sub(A),l=D.length();if(l<1e-4)return;D.normalize();const up=Math.abs(D.y)>.98?V(1,0,0):V(0,1,0),X=up.clone().cross(D).normalize(),Y=D.clone().cross(X),M=new THREE.Matrix4().makeBasis(X,Y,D).setPosition(A);if(this.M)M.premultiply(this.M);this.with({M},()=>this.box(m,-w/2,-h/2,0,w/2,h/2,l,{long:2}))}
  // kerek rúd két pont között
  pole(m,a,b,r0,r1=r0,n=6){const A=V(...a),D=V(...b).sub(A),l=D.length();if(l<1e-4)return;D.normalize();const up=Math.abs(D.y)>.98?V(1,0,0):V(0,1,0),X=up.clone().cross(D).normalize(),Z=X.clone().cross(D),M=new THREE.Matrix4().makeBasis(X,D,Z).setPosition(A);if(this.M)M.premultiply(this.M);this.with({M},()=>this.cyl(m,0,0,0,r0,r1,l,n))}
  poly(m,pts,h0,h1,{top=true}={}){for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);this.quad(m,[b[0],h0,b[1]],[a[0],h0,a[1]],[a[0],h1,a[1]],[b[0],h1,b[1]],[[0,h0],[l,h0],[l,h1],[0,h1]])}}
  geom(m,g,{M=null,uv=1}={}){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,sv=this.M;if(M)this.M=sv?sv.clone().multiply(M):M;g.computeBoundingBox();const k=g.boundingBox.getCenter(V());this.part(k.x,k.y,k.z,()=>{const L=this.id(m),o=this.p.length/3;for(let i=0;i<p.count;i++)this.vtx(L,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),u?u.getX(i)*uv:0,u?u.getY(i)*uv:0);if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(o+g.index.getX(i));else for(let i=0;i<p.count;i++)this.i.push(o+i)});this.M=sv}
  ball(m,x,y,z,rx,ry=rx,rz=rx,n=10){const g=new THREE.SphereGeometry(1,n,Math.max(4,n*.6|0));this.geom(m,g,{M:new THREE.Matrix4().makeScale(rx,ry,rz).setPosition(x,y,z)});g.dispose()}
  extrude(m,shape,depth,M,seg=8){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:seg});this.geom(m,g,{M});g.dispose()}
  surf(m,f,nu,nv,{uv=[1,1],flip=false,col=null}={}){const L=this.id(m),P=[],id=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const g=(i,j)=>P[Math.min(nv,Math.max(0,j))*(nu+1)+Math.min(nu,Math.max(0,i))];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=g(i+1,j),b=g(i-1,j),c=g(i,j+1),d=g(i,j-1);t2.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);t3.set(c[0]-d[0],c[1]-d[1],c[2]-d[2]);t2.cross(t3).normalize();if(flip)t2.negate();const n=t2.lengthSq()<.1?[0,1,0]:[t2.x,t2.y,t2.z];id.push(this.vtx(L,...g(i,j),...n,i/nu*uv[0],j/nv*uv[1],col?col(i/nu,j/nv):null))}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=id[j*(nu+1)+i],b=id[j*(nu+1)+i+1],c=id[(j+1)*(nu+1)+i],d=id[(j+1)*(nu+1)+i+1];flip?this.i.push(a,c,b,b,c,d):this.i.push(a,b,c,b,d,c)}}
  geo(){const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));A('position',this.p,3);A('normal',this.n,3);A('uv',this.u,2);A('color',this.c,3);A('aL',this.l,2);A('aC',this.q,4);g.setIndex(new THREE.BufferAttribute(this.p.length/3>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));return g}
}
export {lerp};
