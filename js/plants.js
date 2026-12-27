// Fák, nád, fű. Közelről háló, távolról a fák saját, itt készített képe (mindig a néző felé fordul).
import * as THREE from 'three';
import {Builder} from './builder.js';
import {U,patch,depthMat,HAZE} from './materials.js';
import {L,rank,ground,SITE,SPOTS,shoreZ} from './land.js';
import {O,G,shore,height} from './geo.js';
import {rng,lerp,clamp,noise2} from './util.js';
export const PU={uLeaf:{value:1}};
// [törzs magassága, törzs sugara, korona közép y, sugár xz, sugár y, levélkártyák, kártyaméret, fajta kép]
const KIND={oak:[4.2,.42,8.6,5.4,4.6,84,3.3,'leaf',13.4],willow:[3.0,.42,6.6,4.6,4.0,80,3.2,'willow',10.8],poplar:[6.5,.5,13.0,4.8,7.2,96,3.3,'leaf',20.6],lomb:[3.0,.34,12.2,1.7,10,80,2.2,'leaf',22.6],fruit:[1.5,.16,3.3,2.1,1.8,40,1.7,'leaf',5.4],bush:[.3,.08,1.2,1.5,1.1,24,1.35,'willow',2.6]};
export const KN=Object.keys(KIND);
function treeGeo(k,q=1){const[th,tr,cy,rx,ry,n0,cs]=KIND[k],r=rng(k.length*31+7),B=new Builder(20);const n=Math.round(n0*q);
  B.t([.62,.58,.5],()=>{const lean=.25;B.pole('log',[0,-.4,0],[lean*.4,th,0],tr*1.15,tr*.72,8);const m=k==='lomb'?2:6;for(let i=0;i<m;i++){const a=i/m*6.283+r(),l=rx*(.45+r()*.3);B.pole('log',[lean*.3,th*(.75+.25*r()),0],[Math.cos(a)*l,cy+ry*(.1+r()*.45)-ry*.25,Math.sin(a)*l],tr*.5,tr*.12,5)}});
  const p=[],nn=[],uv=[],c=[],ix=[];for(let i=0;i<n;i++){const f=(i+.5)/n,y=1-2*f,a=i*2.39996+r()*.5,s=Math.sqrt(Math.max(0,1-y*y)),q=.62+.38*Math.sqrt(r()),dir=[Math.cos(a)*s,y,Math.sin(a)*s];let X=dir[0]*rx*q,Y=cy+dir[1]*ry*q,Z=dir[2]*rx*q;if(k==='willow'&&y<.1)Y-=.7*r();const S=cs*(.75+r()*.5)*(k==='lomb'?1:1);
    const N=new THREE.Vector3(dir[0]+(r()-.5)*.9,dir[1]*.8+(r()-.5)*.9+.15,dir[2]+(r()-.5)*.9).normalize(),T=new THREE.Vector3(-N.z,0,N.x).normalize(),B2=N.clone().cross(T),ro=r()*6.28,tx=T.clone().multiplyScalar(Math.cos(ro)).addScaledVector(B2,Math.sin(ro)),ty=N.clone().cross(tx),o=p.length/3,sh=.50+.5*q*(.62+.38*(y*.5+.5));
    for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(X+(tx.x*u+ty.x*v)*S*.5,Y+(tx.y*u+ty.y*v)*S*.5,Z+(tx.z*u+ty.z*v)*S*.5);nn.push(dir[0]*.85,dir[1]*.7+.45,dir[2]*.85);uv.push(u*.5+.5,v*.5+.5);c.push(sh,sh,sh)}ix.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nn),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c),3));g.setIndex(ix);return{wood:B.geo(),leaf:g}}
let T=null,Q=1,GEOS={},LM={},ATL=null,BM=null,GM={};
const WIND=`{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
float a=uTime*1.1+ip.x*.13+ip.z*.17;float k=max(0.,position.y)*.012*uWind;transformed.x+=k*(sin(a)+.5*sin(a*2.3+position.z))*1.2;transformed.z+=k*.6*cos(a*.8+position.x*.4);}`;
export function initPlants(tex,ren,q){T=tex;Q=q;for(const k of KN)GEOS[k]=treeGeo(k,q);
  for(const n of['leaf','willow']){const m=new THREE.MeshLambertMaterial({map:T[n],alphaTest:.42,side:THREE.DoubleSide,vertexColors:true});patch(m,{key:'leaf'+n,leaf:1,un:{uFall:L.uFall,...PU},vpars:'uniform float uLeaf;',vert:'if(uLeaf<.5)transformed*=0.;'+WIND,fpars:'uniform float uFall;',frag:`{float h=texture2D(uNoise,vWp.xz*.013).g;diffuseColor.rgb*=.75+.5*texture2D(uNoise,vWp.xz*.05).r;diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.33))*mix(vec3(2.2,1.3,.35),vec3(1.9,1.65,.4),h),uFall*.85);}`,nrm:'normal=normalize(vNormal);',post:'outgoingLight+=diffuseColor.rgb*uSunC*.16*pow(max(dot(normalize(vWp-uCam),uSunD),0.),3.);'});LM[n]=m;LM[n+'D']=depthMat({key:'leaf'+n,map:T[n],un:PU,vpars:'uniform float uLeaf;',vert:'if(uLeaf<.5)transformed*=0.;'+WIND})}
  for(const[n,h]of[['tuft',1],['reed',1]]){const m=new THREE.MeshLambertMaterial({map:T[n],alphaTest:.36,side:THREE.DoubleSide,vertexColors:true});patch(m,{key:'g'+n,leaf:1,un:{uFall:L.uFall,uGold:L.uGold},vert:`{vec3 ip=instanceMatrix[3].xyz;float a=uTime*1.7+ip.x*.21+ip.z*.17;transformed.x+=position.y*.09*uWind*sin(a);transformed.z+=position.y*.05*uWind*cos(a*1.3);}`,fpars:'uniform float uFall,uGold;',nrm:'normal=normalize(vNormal);',frag:`${n==='tuft'?'{vec2 p=vWp.xz;vec3 n0=texture2D(uNoise,p*.00021).rgb,n1=((texture2D(uNoise,p*.0031).rgb+texture2D(uNoise,vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*.00117+.37).rgb)*.5-.5)*1.35+.5;vec3 md=mix(vec3(.150,.200,.062),vec3(.235,.235,.090),clamp(n1.r*.7+n0.g*.6-.15,0.,1.));float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(md*(.42+l*2.9),diffuseColor.rgb,.12);diffuseColor.rgb*=mix(vec3(.74,.80,.68),vec3(1.20,1.12,.98),smoothstep(.32,.70,texture2D(uNoise,p*.112+.21).g));}':''}diffuseColor.rgb*=.7+.6*texture2D(uNoise,vWp.xz*.031).r;diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.4))*vec3(1.75,1.35,.62),${n==='reed'?'clamp(uFall+uGold*.35,0.,.9)':'clamp(uGold*.7+uFall*.6,0.,.85)'});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.74),uSnow*.7);`});GM[n]=m}
  atlas(ren)}
// a távoli fák képe: a közeli hálót lefényképezzük
function atlas(ren){const S=256,n=KN.length+2,W=S*8,rt=new THREE.WebGLRenderTarget(W,S,{depthBuffer:true}),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);
  const lm=k=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{m:{value:T[KIND[k][7]]}},vertexShader:'attribute vec3 color;varying vec2 u;varying vec3 c;void main(){u=uv;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec2 u;varying vec3 c;void main(){vec4 t=texture2D(m,u);if(t.a<.4)discard;gl_FragColor=vec4(pow(t.rgb*c,vec3(.4545)),1.);}'}),wm=new THREE.ShaderMaterial({fragmentShader:'void main(){gl_FragColor=vec4(.36,.31,.25,1.);}',vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'});
  const oc=new THREE.Color();ren.getClearColor(oc);const oa=ren.getClearAlpha();ren.setClearColor('#000',0);ren.setRenderTarget(rt);ren.clear();ren.autoClear=false;
  KN.forEach((k,i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(GEOS[k].leaf,lm(k)),new THREE.Mesh(GEOS[k].wood,wm));sc.add(g);const h=KIND[k][8]*.5;cam.left=-h;cam.right=h;cam.top=h;cam.bottom=-h;cam.updateProjectionMatrix();cam.position.set(0,h+30,80);cam.lookAt(0,h,0);rt.viewport.set(i*S,0,S,S);rt.scissor.set(i*S,0,S,S);rt.scissorTest=true;ren.setRenderTarget(rt);ren.render(sc,cam);sc.remove(g)});
  const px=new Uint8Array(W*S*4);ren.readRenderTargetPixels(rt,0,0,W,S,px);ren.setRenderTarget(null);ren.autoClear=true;ren.setClearColor(oc,oa);rt.dispose();
  // nádcsomó képe a rajzból
  const d=T.reed.image.data;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=(y*W+x+S*KN.length)*4,b=(y*S+x)*4;for(let q=0;q<4;q++)px[a+q]=d[b+q]}
  for(let t=0;t<n;t++){let r=0,g=0,b=0,c=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*W+t*S+x)*4;if(px[i+3]>100){r+=px[i];g+=px[i+1];b+=px[i+2];c++}}if(!c)continue;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*W+t*S+x)*4;if(px[i+3]<100){px[i]=r/c;px[i+1]=g/c;px[i+2]=b/c;px[i+3]=0}else px[i+3]=255}}
  const t=new THREE.DataTexture(px,W,S);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;ATL=t;
  BM=new THREE.ShaderMaterial({uniforms:{...U,...L,...PU,uMap:{value:t},uHemA:{value:new THREE.Color()},uHemB:{value:new THREE.Color()},uSunI:{value:1}},side:THREE.DoubleSide,vertexShader:`attribute vec4 aI,aJ;attribute float aR;uniform vec3 uCam,uClear;uniform float uM,uF,uA,uWood,uTown,uDike,uMag,uTime,uWind,uLeaf;uniform vec3 uV[7];varying vec2 vU;varying vec3 vWp,vN,vR,vF;varying float vH,vK;
    void main(){float ty=aJ.y,pr=1.;vec3 ip=aI.xyz;float vd=1e9;for(int i=0;i<7;i++)vd=min(vd,distance(ip.xz,uV[i].xy)-uV[i].z);
      if(ty<.5)pr=smoothstep(0.,.05,uF-aJ.z)*smoothstep(-.01,.03,aJ.w-uA)*step(0.,vd);else if(ty<1.5)pr=step(aR,uWood);else if(ty<2.5)pr=step(aR,.85);else if(ty<3.5)pr=step(aR*.6+.4,uDike);else if(ty<4.5)pr=step(vd,20.)*step(aR,.8);else if(ty<5.5)pr=smoothstep(0.,.06,uM-aJ.z)*step(0.,vd);
      if(uClear.z>1.&&ty<.5)pr*=step(uClear.z,distance(ip.xz,uClear.xy));float dc=distance(uCam,ip);float s=aI.w*(.5+.5*pr)*(1.+uMag*.8*smoothstep(700.,5200.,dc));if(pr<.02||(uLeaf<.5&&aJ.x<5.5&&dc<0.)){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 f=normalize(uCam-ip-vec3(0.,s*.5,0.));vec3 r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);if(aR>.5)r*=-1.;vec2 q=position.xy;vec3 p=ip+vec3(0.,s*.5-.02*s,0.)+r*q.x*s*.5+u*q.y*s*.5;p.x+=(q.y+1.)*s*.008*uWind*sin(uTime*1.2+ip.x*.1);
      vU=vec2((aJ.x+q.x*.5+.5)/8.,q.y*.5+.5);vN=vec3(q,0.);vR=r;vF=f;vH=fract(aR*7.31);vK=aJ.x;vWp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform sampler2D uMap,uNoise;uniform vec3 uCam,uHemA,uHemB;uniform float uSunI,uFall,uSnow,uGold,uLeaf;varying vec2 vU;varying vec3 vWp,vN,vR,vF;varying float vH,vK;${HAZE}
    void main(){vec4 t=texture2D(uMap,vU);if(t.a<.34)discard;vec2 q=vN.xy;float z=sqrt(max(0.,1.-dot(q,q)*.8));vec3 u=cross(vF,vR);vec3 n=normalize(vR*q.x*.9+u*q.y*.9+vF*z+vec3(0.,.35,0.));vec3 c=t.rgb*vec3(.92,.90,.84)*(.62+.42*vH);
      bool rd=vK>5.5;c=mix(c,dot(c,vec3(.36))*mix(vec3(2.0,1.35,.42),vec3(2.1,1.05,.3),vH),(rd?uFall*.6+uGold*.3:uFall*.85));if(uLeaf<.5&&!rd){c=vec3(.20,.17,.145)*(.8+.4*vH);if(texture2D(uNoise,vU*vec2(26.,5.)+vH).b>.50)discard;}c=mix(c,vec3(.75,.80,.86),uSnow*(rd?.35:.45)*smoothstep(.2,.8,n.y));
      float d=max(dot(n,uSunD)*.8+.2,0.);vec3 L0=mix(uHemB,uHemA,n.y*.5+.5)*.3183+uSunC*uSunI*d*.3183;c*=L0*(.62+.38*smoothstep(-1.,.5,q.y));c+=t.rgb*uSunC*uSunI*.05*pow(max(dot(-vF,uSunD),0.),4.);gl_FragColor=vec4(haze(c,vWp,uCam),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`})}
export function syncPlants(sky){if(!BM)return;const u=BM.uniforms;u.uHemA.value.copy(sky.hemi.color).multiplyScalar(sky.hemi.intensity);u.uHemB.value.copy(sky.hemi.groundColor).multiplyScalar(sky.hemi.intensity);u.uSunI.value=sky.sunI}
// lista: [fajta, x, z, méretszorzó, típus, (y)]
export function billboards(list,{cull=false}={}){const g=new THREE.InstancedBufferGeometry(),n=list.length,I=new Float32Array(n*4),J=new Float32Array(n*4),R=new Float32Array(n),r=rng(n+3);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  list.forEach((t,i)=>{const kd=t[0]==='reed'?6:KN.indexOf(t[0]),k=rank(t[1],t[2]),h=t[0]==='reed'?3.2:KIND[t[0]][8];I.set([t[1],t[5]??height(t[1],t[2]),t[2],h*t[3]],i*4);J.set([kd,t[4],t[4]===5?k[0]:k[1],k[2]],i*4);R[i]=r()});
  g.setAttribute('aI',new THREE.InstancedBufferAttribute(I,4));g.setAttribute('aJ',new THREE.InstancedBufferAttribute(J,4));g.setAttribute('aR',new THREE.InstancedBufferAttribute(R,1));const m=new THREE.Mesh(g,BM);m.frustumCulled=false;return m}
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
export function forest(q){const r=rng(11),l=[],free=(x,z,m=6)=>shore(x,z,0)>m&&shore(x,z,1)>m&&shore(x,z,2)>m&&!SPOTS.some(s=>Math.hypot(x-s[0],z-s[1])<(s[3]??s[2]*.6)),S=Object.values(SITE);
  const pick=()=>{if(r()<.55){const s=S[r()*S.length|0],a=r()*6.283,d=200+2600*Math.sqrt(r());return[s[0]+Math.cos(a)*d,s[1]+Math.sin(a)*d]}return[(r()-.5)*O.W*.99,(r()-.5)*O.H*.99]};
  let n=Math.round(52000*q);while(n-->0){const[x,z]=pick();if(!free(x,z)||Math.abs(x)>10200||Math.abs(z)>5080)continue;const b=shore(x,z,0),k=rank(x,z);if(k[1]>.70)continue;l.push([b<300?(r()<.5?'willow':'poplar'):r()<.72?'oak':r()<.5?'poplar':'bush',x,z,.7+r()*.55,0])}
  // partmenti füzek, nyárfák
  n=Math.round(9000*q);while(n-->0){const x=(r()-.5)*O.W*.99,s=r()<.5?-1:1;let z=shoreZ(x);if(s>0){z+=200;while(shore(x,z,0)<0&&z<4800)z+=20}z+=s*(10+r()*r()*110)*(s<0?1:1);if(!free(x,z,7)||Math.abs(z)>5080)continue;l.push([r()<.62?'willow':r()<.5?'poplar':'bush',x,z,.65+r()*.6,2])}
  n=Math.round(3600*q);while(n-->0){const[x,z]=pick(),d=shore(x,z,1);if(d>70&&r()<.93)continue;if(!free(x,z,5)||Math.abs(x)>10200||Math.abs(z)>5080)continue;l.push([r()<.6?'willow':'bush',x,z,.6+r()*.5,2])}
  // mocsár: nád és fűzbokor
  n=Math.round(26000*q);while(n-->0){const[x,z]=pick();if(!free(x,z,3)||Math.abs(x)>10200||Math.abs(z)>5080)continue;const k=rank(x,z);if(k[0]>.62)continue;const b=r()<.9;l.push([b?'reed':'willow',x+(r()-.5)*20,z,b?.8+r()*.8:.5+r()*.5,5])}
  // mai erdőfoltok
  const W=G.map.wood.map(p=>{let a=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){a+=p[j]*p[i+1]-p[i]*p[j+1];x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1])}return{p,a:Math.abs(a/2),x0,x1,z0,z1}}),A=W.reduce((s,w)=>s+w.a,0);
  for(const w of W){let m=Math.min(2600,Math.round(w.a/A*15000*q));while(m-->0){const x=lerp(w.x0,w.x1,r()),z=lerp(w.z0,w.z1,r());if(!inPoly(w.p,x,z)||!free(x,z,4)||Math.abs(x)>10200||Math.abs(z)>5080)continue;l.push([r()<.55?'poplar':r()<.6?'oak':'willow',x,z,.65+r()*.45,1])}}
  // kerti fák a falvakban
  for(const s of S){let m=Math.round(620*q);while(m-->0){const a=r()*6.283,d=760*Math.sqrt(r()),x=s[0]+Math.cos(a)*d,z=s[1]+Math.sin(a)*d;if(free(x,z,14))l.push([r()<.7?'fruit':r()<.6?'oak':'lomb',x,z,.65+r()*.45,4])}}
  return billboards(l)}
// közeli fák: [fajta,x,z,méret]
const col=new THREE.Color();
export function trees(list,{seed=3,y=ground}={}){const g=new THREE.Group(),r=rng(seed),by={};for(const t of list)(by[t[0]]||=[]).push(t);for(const k in by){const a=by[k],W=new THREE.InstancedMesh(GEOS[k].wood,M.solid,a.length),F=new THREE.InstancedMesh(GEOS[k].leaf,LM[KIND[k][7]],a.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();a.forEach((t,i)=>{const s=t[3]||1;e.set((r()-.5)*.08,r()*6.28,(r()-.5)*.08);m.compose(new THREE.Vector3(t[1],y(t[1],t[2])-.1,t[2]),q.setFromEuler(e),new THREE.Vector3(s,s*(.92+r()*.16),s));W.setMatrixAt(i,m);F.setMatrixAt(i,m);const v=.85+r()*.3;F.setColorAt(i,col.setRGB(v*(.94+r()*.14),v,v*.95))});
    W.customDepthMaterial=M.solidD;F.customDepthMaterial=LM[KIND[k][7]+'D'];for(const o of[W,F]){o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o)}}return g}
let M=null;export const setMats=m=>{M=m};
const TG=(()=>{let g={};return(w,h,n)=>{const k=w+'_'+h+n;if(g[k])return g[k];const p=[],u=[],nn=[],c=[],I=[];for(let i=0;i<n;i++){const a=i/n*Math.PI,x=Math.cos(a)*w/2,z=Math.sin(a)*w/2,o=p.length/3;p.push(-x,0,-z,x,0,z,x,h,z,-x,h,-z);u.push(0,0,1,0,1,1,0,1);for(let q=0;q<4;q++)nn.push(0,1,0);c.push(.55,.55,.52,.55,.55,.52,1.05,1.05,1,1.05,1.05,1);I.push(o,o+1,o+2,o,o+2,o+3)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nn),3));q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c),3));q.setIndex(I);return g[k]=q}})();
// fű vagy nád egy kör mentén: ok(x,z) dönti el, hová kerülhet (0..1 sűrűség)
export function scatter(kind,cx,cz,R,n,ok=()=>1,{seed=5,s0=.7,s1=1.3,pw=.62}={}){n=Math.round(n*(kind==='tuft'?(Q<1?.8:2.1):Q<1?.4:1));const r=rng(seed),rd=kind==='reed',G1=rd?TG(1.7,2.7,3):TG(.74,.34,2),L0=[];let tr=n*3;while(tr-->0&&L0.length<n){const a=r()*6.283,d=R*Math.pow(r(),pw),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(r()>ok(x,z))continue;const y=ground(x,z);if(y<(rd?-.7:.12))continue;L0.push([x,y,z,lerp(s0,s1,r()),r()*3.14,.78+r()*.4])}
  const m=new THREE.InstancedMesh(G1,GM[kind],Math.max(1,L0.length)),e=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);m.count=L0.length;L0.forEach((t,i)=>{m.setMatrixAt(i,e.compose(new THREE.Vector3(t[0],t[1]-.03,t[2]),q.setFromAxisAngle(up,t[4]),new THREE.Vector3(t[3],t[3]*(rd?.8+.4*t[5]:1),t[3])));m.setColorAt(i,col.setRGB(t[5],t[5],t[5]*.95))});m.receiveShadow=true;m.computeBoundingSphere();return m}
export{clamp,noise2};
