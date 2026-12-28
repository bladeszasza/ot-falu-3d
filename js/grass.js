// Valódi fű a néző körül: szálanként a grafikus kártya ülteti, a talaj felülről lefényképezett színe, magassága és fűsűrűsége szerint.
// Ahol a jelenetben gödör, padló, út vagy tűzhely van, ott a jelenet maszkja ritkítja.
import * as THREE from 'three';
import {U,patch} from './materials.js';
import {L,GA,coverMat} from './land.js';
import {clamp,Ring} from './util.js';
const CH=14;
// szintek: [szálköz m, belső és külső távolság m, szálszélesség m]; távolabb ritkább és szélesebb szálak
const LVH=[[.095,0,13,.012],[.112,10.5,27,.0165],[.19,22,52,.029],[.35,43,98,.054],[.70,82,172,.10]],
// telefonra: feleannyi szintenként, szélesebb szálakkal, rövidebb távolságig
  LVL=[[.165,0,13,.017],[.20,10.5,27,.024],[.34,22,52,.043],[.62,43,96,.080]];
const MASKS=new Set();
// állandó tárgyak (emlékművek, burkolatok): alattuk nem nő fű
export const COVER=new Set();
export function grassMask(x,z,R,dens,hf,ok){const n=96,D=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=x+((i+.5)/n*2-1)*R,Z=z+((j+.5)/n*2-1)*R,k=(j*n+i)*4,d=Math.hypot(X-x,Z-z)/R,e=clamp((1-d)*7);D[k+3]=255*clamp(e*ok(X,Z)*dens+(1-e)*.92);D[k]=255*clamp((1+(hf-1)*e)/3)}
  const t=new THREE.DataTexture(D,n,n);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;const o=new THREE.Object3D();o.userData.gm={x,z,R,t};MASKS.add(o);Grass.dirty=true;return o}
const BLADE=(three)=>{const p=[],n=[],b=[],I=[];for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const o=b.length/4,V=three?[[-1,0],[1,0],[0,1]]:[[-1,0],[1,0],[-1,.52],[1,.52],[0,1]];for(const[s,t]of V){p.push(i,t,j);n.push(0,1,0);b.push(i,j,s,t)}if(three)I.push(o,o+1,o+2);else I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+4)}
  const g=new THREE.InstancedBufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),s));A('position',p,3);A('normal',n,3);A('aS',b,4);g.setIndex(I);return g};
const VERT=`{float lv=aI.z;vec4 q=uLv4[int(lv+.5)];vec2 cell=aI.xy+aS.xy;uvec2 hu=uvec2(ivec2(cell)+200000)*uvec2(1597334677u,3812015801u);uint h=(hu.x^hu.y^uint(lv*7.+3.))*1597334677u;h^=h>>15;h*=2246822519u;h^=h>>13;
 vec4 r=vec4(uvec4(h,h*16807u,h*48271u,h*69621u)>>8)/16777216.;vec4 r2=fract(r*vec4(37.1,53.7,71.3,91.9));
 vec2 p=(cell+r.xy)*q.x,uv=(p-uCb.xy)*uCb.z;vec4 c=textureLod(uCv,uv,0.),d=textureLod(uCh,uv,0.);float D=distance(uCam,vec3(p.x,d.x,p.y));
 float in1=max(q.y,.01),f=smoothstep(q.y*.92,q.y*1.12+.01,D)*(1.-smoothstep(q.z*.80,q.z,D+(r2.x-.5)*q.z*.12));vec2 e=min(uv,1.-uv);f*=smoothstep(0.,.03,min(e.x,e.y))*uGk;
 float pat=textureLod(uNoise,p*.061,0.).g,den=pow(c.a,1.15)*(1.35-.6*step(.5,uSnow))*mix(.72,1.2,pat),H=(.13+.19*r.w)*d.a*mix(.62,1.32,textureLod(uNoise,p*.021+.4,0.).r)*f*(1.-.35*uSnow);
 if(r.z>den||H<.012||uGk<.01){transformed=vec3(0.,-9999.,0.);vB=vec3(0.);vT=0.;vGn=vec3(0.,1.,0.);}
 else{float t=aS.w,a=r2.y*6.2832,gu=textureLod(uNoise,p*.0085-uTime*vec2(.031,.012),0.).r,w=(gu-.30)*1.25*uWind+.05*sin(uTime*2.6+r2.z*20.)*uWind;vec2 ld=vec2(cos(a),sin(a)),bd=normalize(ld*(.35+.5*r2.w)+vec2(.92,.38)*w*1.6+1e-4);float bn=.30+.45*r2.w+abs(w)*.8;
  vec3 b=vec3(p.x,d.x-.015,p.y);vec2 vw=normalize(uCam.xz-p),sd=vec2(-vw.y,vw.x);sd=normalize(mix(sd,vec2(-ld.y,ld.x),.38));
  // vadvirág: közelről ötszögű virágfej a szálvégek magasságában, a néző felé fordulva, távolabb kiszélesedő szálvég; érett gabonánál kalász
  float ripe=smoothstep(1.35,1.9,d.a)*uGold,fk=textureLod(uNoise,p*.017+.2,0.).g,fl=step(r2.x,.034*uFl*smoothstep(.50,.78,fk))*step(d.a,1.35)*(1.-uSnow)*step(D,95.);if(fl>.5)t=t<.3?0.:t<.9?.80:1.;float wd=q.w*(1.-.28*t)*(1.+.5*r2.z);if(aS.w>.3&&aS.w<.8){wd*=1.+ripe*.9;}
  b.xz+=bd*bn*H*t*t;b.y+=H*t*(1.-.32*bn*t)*(1.+fl*.30);b.xz+=sd*aS.z*(fl>.5?(t<.3?wd*.22:.011+D*.00036):wd*.5);transformed=b;
  vec3 g=c.rgb*c.rgb;float l=dot(g,vec3(.33));vec3 tip=mix(g*vec3(1.10,1.16,.86),vec3(l)*vec3(1.75,1.52,.72),.18+.42*r2.z*r2.z);g=mix(g*.80,tip,t);g=mix(g,vec3(.50,.36,.14)*(.7+.5*r2.z),ripe*(.35+.5*t));
  if(fl>.5&&t>.3){float k=fract(floor(textureLod(uNoise,p*.0043+.6,0.).b*9.)*.37+r2.z*.32);g=k<.38?vec3(.78,.76,.68):k<.62?vec3(.74,.56,.07):k<.80?vec3(.62,.07,.04):vec3(.20,.20,.55);}
  g=mix(g,vec3(.52,.47,.36),uSnow*.75);vB=g*(.86+.28*r2.w);vT=t;vGn=normalize(vec3(-bd.x*bn*t+sd.x*aS.z*.45,1.,-bd.y*bn*t+sd.y*aS.z*.45));
  if(fl>.5&&lv<2.5){vec3 o=vec3(p.x+bd.x*bn*H,d.x-.015+H*(1.08-.35*bn),p.y+bd.y*bn*H),V=normalize(uCam-o),S=vec3(sd.x,0.,sd.y),Q=normalize(cross(S,V));if(Q.y<0.)Q=-Q;float an=aS.w>.9?1.5708:aS.w>.3?(aS.z<0.?2.8274:.3142):(aS.z<0.?4.0841:5.3407);transformed=o+(S*cos(an)+Q*sin(an))*(.0105+.0065*r2.w+D*.00042);vGn=normalize(vec3(0.,1.,0.)+V*.5);if(aS.w<.3){vB=g*.62;vT=.8;}}}}`;
export class Grass{static dirty=true;
  constructor(ren,ter,q,ground){const E=this.E=q<1?104:176,N=this.N=q<1?384:640,LV=this.LV=q<1?LVL:LVH;this.ground=ground;this.cut=1;this.ren=ren;this.q=q;this.g=new THREE.Group();this.c=new THREE.Vector3(1e9,0,E);this.k=[];const rt=this.rt=new THREE.WebGLRenderTarget(N,N,{count:2,depthBuffer:true,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false});rt.textures[1].type=THREE.HalfFloatType;
    // a talaj képe: ugyanaz a felszín, felülről
    this.s=new THREE.Scene();this.cam=new THREE.Camera();const cm=this.cm=coverMat();this.ck=[];for(const[a,,x,z]of ter.userData.CK){const m=new THREE.Mesh(a.geometry,cm);m.frustumCulled=false;this.s.add(m);this.ck.push([m,x,z])}{const m=new THREE.Mesh(ter.userData.dike.geometry,cm);m.frustumCulled=false;this.s.add(m)}
    // maszkok és a jelenetek tárgyai: csak a sűrűséget szorozzák
    this.ms=new THREE.Scene();const bl={transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.SrcAlphaFactor},quad=new THREE.PlaneGeometry(2,2);
    this.mm=(t)=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{t:{value:t},r:{value:new THREE.Vector3()},uCc:cm.uniforms.uCc},vertexShader:'uniform vec3 r,uCc;out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4((r.xy+position.xy*r.z-uCc.xy)/uCc.z,0.,1.);}',fragmentShader:'layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D t;in vec2 v;void main(){vec4 c=texture(t,v);o0=vec4(0.,0.,0.,c.a);o1=vec4(0.,0.,0.,c.r*3.);}',...bl});
    this.om=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:{uCc:cm.uniforms.uCc},vertexShader:'uniform vec3 uCc;void main(){vec4 p=modelMatrix*vec4(position,1.);gl_Position=vec4((p.xz-uCc.xy)/uCc.z,0.,1.);}',fragmentShader:'layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){o0=vec4(0.);o1=vec4(0.,0.,0.,1.);}',...bl});this.quad=quad;this.obj=[];
    const un={uCv:{value:rt.textures[0]},uCh:{value:rt.textures[1]},uCb:{value:new THREE.Vector3()},uLv4:{value:[0,1,2,3,4].map(i=>new THREE.Vector4(...(LV[i]||[1,0,0,0])))},uGold:L.uGold,uFl:{value:1},uGk:{value:1}};this.un=un;
    const mt=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});patch(mt,{key:'blade',leaf:1,un,vpars:'attribute vec4 aS;attribute vec3 aI;uniform sampler2D uCv,uCh,uNoise;uniform vec3 uCb;uniform vec4 uLv4[5];uniform float uGold,uFl,uGk,uSnow;varying vec3 vB,vGn;varying float vT;',vert:VERT,fpars:'varying vec3 vB,vGn;varying float vT;',frag:'diffuseColor.rgb=vB;',nrm:'normal=normalize((viewMatrix*vec4(vGn,0.)).xyz);',
      post:'{vec3 Ld=directionalLights[0].direction,V=normalize(vViewPosition);float nl=dot(normal,Ld),b=pow(clamp(dot(-V,Ld),0.,1.),3.);vec3 am=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,dot(normal,hemisphereLights[0].direction)*.5+.5);outgoingLight=.3183*diffuseColor.rgb*(directionalLights[0].color*gSh*(clamp(nl,0.,1.)*mix(.62,1.12,vT)+vec3(1.25,1.2,.6)*b*vT*.75)+am*mix(.40,1.08,vT));}'});
    this.m=[BLADE(false),BLADE(true)].map(g=>{g.setAttribute('aI',new THREE.InstancedBufferAttribute(new Float32Array(3*2600),3).setUsage(THREE.DynamicDrawUsage));const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.receiveShadow=true;m.visible=false;this.g.add(m);return m});this.ri=this.m.map(m=>new Ring(m.geometry.attributes.aI));this.fr=new THREE.Frustum();this.pm=new THREE.Matrix4();this.sp=new THREE.Sphere();
    // próba: jó magasságot ad-e a felülnézeti kép; ha nem, a hívó a régi fűcsomókat használja
    this.shoot({x:307,z:634},392,0);const gl=ren.getContext(),h=new Float32Array(4),p=ren.getRenderTarget();ren.setRenderTarget(rt);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.readBuffer(gl.COLOR_ATTACHMENT1);gl.readPixels(N>>1,N>>1,1,1,gl.RGBA,gl.FLOAT,h);gl.readBuffer(gl.COLOR_ATTACHMENT0);ren.setRenderTarget(p);while(gl.getError());if(!ok||!(Math.abs(h[0]-ground(this.c.x,this.c.y))<1.5))throw Error('fű próba '+ok+' '+h[0]);Grass.dirty=true}
  // a talaj újrafényképezése, ha a néző messzebb ment, vagy változott az idő, az évszak
  shoot(cam,S,now){const E=this.E,N=this.N,k=[S,L.uGold.value,L.uFall.value,U.uSnow.value],o=this.k,far=Math.hypot(cam.x-this.c.x,cam.z-this.c.y)>26,ch=!o.length||Math.abs(k[0]-o[0])>.35||Math.abs(k[1]-o[1])>.03||Math.abs(k[2]-o[2])>.03||Math.abs(k[3]-o[3])>.05;if(!(far||Grass.dirty||ch&&now-this.t0>.18))return;Grass.dirty=false;this.k=k;this.t0=now;const st=E*2/N;this.c.set(Math.round(cam.x/st)*st,Math.round(cam.z/st)*st,E);this.cm.uniforms.uCc.value.copy(this.c);
    for(const[m,x,z]of this.ck)m.visible=Math.abs(x-this.c.x)<E+660&&Math.abs(z-this.c.y)<E+660;const r=this.ren,p=r.getRenderTarget(),a=r.autoClear,sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.autoClear=false;r.setRenderTarget(this.rt);r.setClearColor('#000',0);r.clear();r.render(this.s,this.cam);
    while(this.ms.children.length)this.ms.remove(this.ms.children[0]);let any=false;for(const o of MASKS){let v=true;for(let q=o;q;q=q.parent)if(!q.visible)v=false;if(!v||!o.parent)continue;const g=o.userData.gm;if(Math.hypot(g.x-this.c.x,g.z-this.c.y)>E*1.5+g.R)continue;let m=o.userData.m;if(!m){m=o.userData.m=new THREE.Mesh(this.quad,this.mm(g.t));m.material.uniforms.r.value.set(g.x,g.z,g.R);m.frustumCulled=false}this.ms.add(m);any=true;
      // a jelenet épített tárgyai alatt nem nő fű
      const sc=o.parent;for(const c of sc.children)if(c.type==='Group')for(const b of c.children)if(b.isMesh&&!b.isInstancedMesh&&!b.material.transparent){let q=b.userData.gc;if(!q){q=b.userData.gc=new THREE.Mesh(b.geometry,this.om);q.frustumCulled=false;q.matrixAutoUpdate=false}q.matrix.copy(b.matrixWorld);this.ms.add(q)}}
    for(const c of COVER){const s=c.userData.s;if(!c.visible||Math.hypot(s[0]-this.c.x,s[1]-this.c.y)>E*1.5)continue;let q=c.userData.gc;if(!q){q=c.userData.gc=new THREE.Mesh(c.geometry,this.om);q.frustumCulled=false;q.matrixAutoUpdate=false;c.getMatrixAt(0,q.matrix)}this.ms.add(q);any=true}
    if(any)r.render(this.ms,this.cam);r.setRenderTarget(p);r.autoClear=a;r.shadowMap.autoUpdate=sh;this.un.uCb.value.set(this.c.x-E,this.c.y-E,1/(E*2))}
  tick(cam,S,now,calm){const LV=this.LV,p=cam.position,H=p.y-20;if(p.y>165||Math.abs(p.x)>1e4||Math.abs(p.z)>5e3){for(const m of this.m)m.visible=false;GA.value=0;return}GA.value=1;this.un.uGk.value=1-clamp((p.y-110)/50);this.un.uFl.value=L.uFall.value>.4?0:1;this.shoot(p,S,now);
    cam.updateMatrixWorld();this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const A=this.ri.map(r=>r.d),n=[0,0],gy=this.gy(p),dy=Math.max(0,p.y-gy-1);
    LV.forEach(([c,r0,r1],l)=>{if(dy>r1||l&&l===LV.length-1&&this.cut<.6)return;const s=c*CH,R=Math.sqrt(r1*r1-dy*dy),i0=Math.floor((p.x-R)/s),i1=Math.floor((p.x+R)/s),j0=Math.floor((p.z-R)/s),j1=Math.floor((p.z+R)/s),k=l<3?0:1,a=A[k],rd=s*.71;for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+.5)*s,z=(j+.5)*s,d=Math.hypot(x-p.x,z-p.z,dy);if(d>r1+rd||d<r0*.92-rd)continue;this.sp.center.set(x,gy+.2,z);this.sp.radius=rd+1.2;if(!this.fr.intersectsSphere(this.sp)||n[k]>=2600)continue;{const o=n[k]++*3;a[o]=i*CH;a[o+1]=j*CH;a[o+2]=l}}});
    this.m.forEach((m,k)=>{m.geometry.instanceCount=n[k];m.visible=n[k]>0;if(n[k])m.geometry.setAttribute('aI',this.ri[k].next(n[k]))});void H;void calm}
  gy(p){return this.ground?this.ground(p.x,p.z):0}
}
