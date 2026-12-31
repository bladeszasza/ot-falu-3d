// Növényzet: közeli fák hálóból, távoliak a saját képükkel (a felület irányával együtt, ezért jól veszik a fényt), nád, fű.
import * as THREE from 'three';
import {U,patch,depthMat,HAZE,CLOUDSH} from './materials.js';
import {L,GA,rank,ground,wooded,SITE,SPOTS,shoreZ} from './land.js';
import {SIGHTS} from './data.js';
import {izaTowers} from './iza-towers.js';
import {grassMask} from './grass.js';
import {O,G,shore,pond,height} from './geo.js';
import {plots,taken} from './plots.js';
import {rng,lerp,clamp,noise2,smooth} from './util.js';
import {KIND,KN,CELL,CELLS,REED,buildTree,leafTex} from './trees.js';
import {toS} from './time.js';
export{KN};
export const PU={uLeaf:{value:1},uNear:{value:0}};
const NC=CELLS.length+1;
let T=null,Q=1,ATL=null,BM=null,SM=null;const GEOS=[],GM={};let LEAF=null,LEAFD=null;
const WIND=`{vec3 ip=vec3(0.);
#ifdef USE_INSTANCING
ip=instanceMatrix[3].xyz;
#endif
vTr=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);
float a=uTime*1.05+ip.x*.13+ip.z*.17,k=max(0.,position.y)*.010*uWind;transformed.x+=k*(sin(a)+.5*sin(a*2.3+position.z*.7))*1.2;transformed.z+=k*.6*cos(a*.8+position.x*.4);
transformed+=vec3(sin(uTime*3.1+position.x*3.+position.y*2.1),sin(uTime*2.7+position.z*3.3),cos(uTime*3.4+position.y*2.7))*.022*uWind;}`;
// levél fényben: a Nap felől világos, ellenfényben átüt rajta a fény, a korona mélye sötétebb
const LEAFLIT=`vec3 leafLit(vec3 k,vec3 n,vec3 l,vec3 v,vec3 sun,vec3 amb,float ao,float lf){float nl=dot(n,l),d=clamp(nl*.74+.26,0.,1.),b=clamp(.42-nl*.58,0.,1.)*(.30+.90*pow(clamp(dot(-v,l),0.,1.),3.));float o=mix(.42,1.,ao);vec3 h=normalize(l+v);return .3183*(k*(sun*d*o+amb*ao)+k*vec3(1.45,1.40,.50)*sun*b*o*.85*lf)+sun*.010*o*lf*pow(clamp(dot(n,h),0.,1.),14.);}`;
const LCOL=`vec3 leafCol(vec3 k,float b,float h,float fall,float leaf){vec3 a=h<.34?vec3(.40,.285,.050):h<.72?vec3(.37,.205,.040):vec3(.30,.120,.032);float l=clamp(dot(k,vec3(.34))*11.,.55,1.5);k=mix(k,a*mix(1.,l,.6),clamp(fall*1.05-.12*h,0.,.92));return mix(vec3(.118,.100,.084)*(.55+.8*b),k*(.42+1.12*b),leaf);}`;
export function initPlants(tex,ren,q){T=tex;Q=q;T.spray=leafTex(q<1);CELLS.forEach(([k,v],i)=>GEOS[i]=buildTree(k,v,q));
  const vp='attribute float aAo;uniform float uLeaf;varying float vAo,vTr;',vt='vAo=aAo;'+WIND+'\n#if defined(USE_MAP)\nif(uLeaf<.5)vMapUv.x+=.5;\n#endif\n',un={uFall:L.uFall,...PU};
  const m=new THREE.MeshLambertMaterial({map:T.spray,alphaTest:.4,side:THREE.DoubleSide,vertexColors:true,alphaToCoverage:true});
  LEAF=patch(m,{key:'spray',leaf:1,un,vpars:vp,vert:vt,fpars:'uniform float uFall,uLeaf;varying float vAo,vTr;vec4 lt;'+LEAFLIT+LCOL,frag:'lt=texture2D(map,vMapUv);diffuseColor.rgb=leafCol(vColor.rgb*(.86+.28*vTr),lt.b,vTr,uFall,uLeaf);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.76,.82),uSnow*mix(.30,.62,uLeaf)*smoothstep(.45,.8,lt.b+.25*vAo));',
    nrm:'normal=normalize(vNormal);normal=normalize(normal+vec3((lt.rg-.5)*1.25*(.35+.65*uLeaf),0.));',
    post:'{HemisphereLight hl=hemisphereLights[0];vec3 am=mix(hl.groundColor,hl.skyColor,dot(normal,hl.direction)*.5+.5);outgoingLight=leafLit(diffuseColor.rgb,normal,directionalLights[0].direction,normalize(vViewPosition),directionalLights[0].color*gSh,am,vAo,uLeaf);}'});
  LEAFD=depthMat({key:'spray',map:T.spray,un:PU,vpars:vp,vert:vt});
  for(const[n,h]of[['tuft',1],['reed',1]]){const m=new THREE.MeshLambertMaterial({map:T[n],alphaTest:.36,side:THREE.DoubleSide,vertexColors:true,alphaToCoverage:true});patch(m,{key:'g'+n,leaf:1,un:{uFall:L.uFall,uGold:L.uGold},vert:`{vec3 ip=instanceMatrix[3].xyz;float a=uTime*1.7+ip.x*.21+ip.z*.17;transformed.x+=position.y*.09*uWind*sin(a);transformed.z+=position.y*.05*uWind*cos(a*1.3);}`,fpars:'uniform float uFall,uGold;',nrm:'normal=normalize(vNormal);',frag:`${n==='tuft'?'{vec2 p=vWp.xz;vec3 n0=texture2D(uNoise,p*.00021).rgb,n1=((texture2D(uNoise,p*.0031).rgb+texture2D(uNoise,vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8)*.00117+.37).rgb)*.5-.5)*1.35+.5;vec3 md=mix(vec3(.150,.200,.062),vec3(.235,.235,.090),clamp(n1.r*.7+n0.g*.6-.15,0.,1.));float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(md*(.42+l*2.9),diffuseColor.rgb,.12);diffuseColor.rgb*=mix(vec3(.74,.80,.68),vec3(1.20,1.12,.98),smoothstep(.32,.70,texture2D(uNoise,p*.112+.21).g));}':''}diffuseColor.rgb*=.7+.6*texture2D(uNoise,vWp.xz*.031).r;diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.4))*vec3(1.75,1.35,.62),${n==='reed'?'clamp(uFall+uGold*.35,0.,.9)':'clamp(uGold*.7+uFall*.6,0.,.85)'});diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.74),uSnow*.7);`});GM[n]=m}
  atlas(ren)}
// a távoli fák képtára: a közeli hálót lefényképezzük két magasságból, lombosan és csupaszon. A: szín + alak, B: a felület iránya + árnyékoltság
const EL=[7,40,16];// sorok: alacsony nézet, magas nézet, csupasz fa
function atlas(ren){const S=Q<1?192:384,W=S*NC,H=S*3,mk=()=>new THREE.WebGLRenderTarget(W,H,{depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,samples:4}),A=mk(),B=mk(),sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,300);
  const VS='attribute vec3 color;attribute float aAo;varying vec2 u;varying vec3 c,n;varying float a;uniform float bare;void main(){u=uv;u.x+=bare*.5;c=color;a=aAo;n=(viewMatrix*vec4(normal,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',mat=(vs,fs,u)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:u,vertexShader:vs,fragmentShader:fs,toneMapped:false}),un={m:{value:T.spray},bare:{value:0},rd:{value:T.reed}};
  // a színt gyök alatt tároljuk (sötétben pontosabb); csupasz fánál csak az árnyalat kell
  const M=[[mat(VS,'uniform sampler2D m;uniform float bare;varying vec2 u;varying vec3 c;void main(){vec4 t=texture2D(m,u);if(t.a<.4)discard;gl_FragColor=vec4(sqrt(mix(c*(.42+1.12*t.b),vec3(.118,.100,.084)*(.55+.8*t.b),bare)),1.);}',un),mat('varying vec3 c;attribute vec3 color;void main(){c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec3 c;void main(){gl_FragColor=vec4(sqrt(c*vec3(.30,.245,.185)),1.);}',{})],
    [mat(VS,'uniform sampler2D m;uniform float bare;varying vec2 u;varying vec3 n;varying float a;void main(){vec4 t=texture2D(m,u);if(t.a<.4)discard;vec3 N=normalize(normalize(n)+vec3((t.rg-.5)*1.1,0.));gl_FragColor=vec4(N*.5+.5,mix(a,.75,bare));}',un),mat('varying vec3 n,c;attribute vec3 color;void main(){c=color;n=(viewMatrix*vec4(normal,0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec3 n,c;void main(){vec3 N=normalize(n);if(N.z<0.)N=-N;gl_FragColor=vec4(N*.5+.5,clamp(c.g*1.7,.2,1.));}',{})]];
  const rm=[mat('varying vec2 u;varying float y;void main(){u=uv;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','uniform sampler2D rd;varying vec2 u;varying float y;void main(){vec4 t=texture2D(rd,u);if(t.a<.36)discard;gl_FragColor=vec4(sqrt(t.rgb*(.45+.55*smoothstep(0.,1.6,y))),1.);}',un),mat('varying vec2 u;varying float y;varying vec3 n;void main(){u=uv;y=position.y;n=(viewMatrix*vec4(normalize(vec3(position.x*.5,.8,position.z*.5)),0.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','uniform sampler2D rd;varying vec2 u;varying vec3 n;varying float y;void main(){if(texture2D(rd,u).a<.36)discard;gl_FragColor=vec4(normalize(n)*.5+.5,.35+.65*smoothstep(0.,1.8,y));}',un)];
  const rg=(()=>{const p=[],u=[],I=[],r=rng(3);for(let i=0;i<9;i++){const a=i/9*Math.PI+r()*.3,x=(r()-.5)*.9,z=(r()-.5)*.9,w=.8+r()*.3,h=2.2+r()*.8,c=Math.cos(a)*w,s=Math.sin(a)*w,o=p.length/3;p.push(x-c,0,z-s,x+c,0,z+s,x+c,h,z+s,x-c,h,z-s);u.push(0,0,1,0,1,1,0,1);I.push(o,o+1,o+2,o,o+2,o+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2));g.setIndex(I);return g})();
  const gl=ren.getContext(),oc=new THREE.Color();ren.getClearColor(oc);const oa=ren.getClearAlpha(),ac=ren.autoClear;ren.autoClear=false;const grp=CELLS.map((_,i)=>[new THREE.Mesh(GEOS[i].leaf),new THREE.Mesh(GEOS[i].wood)]),rq=new THREE.Mesh(rg);
  // háttér: a fajta átlagszíne átlátszóan, így a szélek kicsiben sem sötétednek
  [A,B].forEach((rt,p)=>{for(let i=0;i<NC;i++)for(let j=0;j<3;j++){const reed=i===REED,k=reed?null:KIND[CELLS[i][0]],h=(reed?3.2:k.h)*.5,e=(reed?[4,34,4]:EL)[j]*Math.PI/180;while(sc.children.length)sc.remove(sc.children[0]);if(reed){rq.material=rm[p];sc.add(rq)}else{const[l,w]=grp[i];l.material=M[p][0];w.material=M[p][1];sc.add(l,w)}un.bare.value=j===2&&!reed?1:0;
      cam.left=-h;cam.right=h;cam.top=h;cam.bottom=-h;cam.position.set(0,h+Math.sin(e)*80,Math.cos(e)*80);cam.lookAt(0,h,0);cam.updateProjectionMatrix();
            rt.viewport.set(i*S,j*S,S,S);rt.scissor.set(i*S,j*S,S,S);rt.scissorTest=true;ren.setRenderTarget(rt);const c=p?[.5,.70,.80,.72]:[...(reed?[.30,.27,.13]:j===2?[.10,.085,.07]:k.col).map(v=>Math.sqrt(v*.95)),0];gl.clearColor(...c);gl.clearDepth(1);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);ren.render(sc,cam)}});ren.resetState();
  ren.setRenderTarget(null);ren.autoClear=ac;ren.setClearColor(oc,oa);ATL=[A.texture,B.texture];
  const VTX=(dep)=>`attribute vec4 aI,aJ;attribute float aR;uniform vec4 uRing;uniform vec3 uCam,uClear,uGlade,uSunD;uniform float uS,uM,uF,uA,uWood,uTown,uDike,uMag,uTime,uWind,uLeaf,uNear;uniform vec3 uV[7];varying vec4 vU;varying float vH,vK,vW,vY;${dep?'':'varying vec3 vWp,vR,vP,vF;'}
    void main(){float ty=aJ.y,pr=1.;vec3 ip=aI.xyz;float vd=1e9;for(int i=0;i<7;i++)vd=min(vd,distance(ip.xz,uV[i].xy)-uV[i].z);
      if(ty<.5)pr=smoothstep(0.,.05,uF-aJ.z)*smoothstep(-.01,.03,aJ.w-uA)*step(0.,vd);else if(ty<1.5)pr=step(aR,uWood);else if(ty<2.5)pr=step(aR,.85);else if(ty<3.5)pr=step(aR*.6+.4,uDike);else if(ty<4.5)pr=step(vd,20.)*step(aR,.8);else if(ty<5.5)pr=smoothstep(0.,.06,uM-aJ.z)*step(0.,vd);else if(ty<6.5)pr=smoothstep(aJ.z,aJ.z+3.,uS);else{float q=distance(ip.xz,uGlade.xy);pr=step(aR,uWood)*uRing.w*(1.-smoothstep(uRing.z*.84,uRing.z,distance(ip.xz,uRing.xy)))*(uGlade.z>0.?smoothstep(uGlade.z-5.,uGlade.z+5.,q):1.);}
      if(uClear.z>1.&&ty<.5)pr*=step(uClear.z,distance(ip.xz,uClear.xy));
      // a kidolgozott táj szélén az erdő fokozatosan ritkul, nem egyenes vonalban ér véget
      pr*=step(fract(aR*13.7),smoothstep(0.,1700.,min(10200.-abs(ip.x),5080.-abs(ip.z))));float dc=distance(uCam,ip),s=aI.w*(.5+.5*pr)*(1.+uMag*.6*smoothstep(900.,6000.,dc));vK=ty>6.5?.25:step(${REED}.-.5,aJ.x);
      if(pr<.02||(dc<uNear&&vK<.5)){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec3 f=${dep?'uSunD':'normalize(uCam-ip-vec3(0.,s*.5,0.))'},r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);float sg=fract(aR*37.)>.5?-1.:1.;vec2 q=position.xy;vec3 p=ip+vec3(0.,s*.5-.02*s,0.)+r*q.x*s*.5+u*q.y*s*.5;p.x+=(q.y+1.)*s*.008*uWind*sin(uTime*1.2+ip.x*.1);
      vec2 a=vec2((aJ.x+q.x*sg*.496+.5)/${NC}.,(q.y*.496+.5)/3.);float bare=(uLeaf<.5&&vK<.5)?1.:0.;vU=vec4(a.x,a.y+bare*.66667,a.x,a.y+(bare>.5?.66667:.33333));vW=smoothstep(.22,.50,f.y);vH=fract(aR*7.31);vY=q.y;${dep?'':'vR=r*sg;vP=u;vF=f;vWp=p;'}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const ub={...U,...L,...PU,uA0:{value:ATL[0]},uB0:{value:ATL[1]},uHemA:{value:new THREE.Color()},uHemB:{value:new THREE.Color()},uSunI:{value:1}};
  BM=new THREE.ShaderMaterial({uniforms:ub,side:THREE.DoubleSide,alphaToCoverage:true,vertexShader:VTX(0),
    fragmentShader:`uniform sampler2D uA0,uB0,uNoise;uniform vec3 uCam,uHemA,uHemB;uniform float uSunI,uFall,uSnow,uGold,uLeaf,uTime;varying vec4 vU;varying vec3 vWp,vR,vP,vF;varying float vH,vK,vW,vY;${HAZE}${CLOUDSH}${LEAFLIT}
    vec3 leafFall(vec3 k,float h,float fall){vec3 a=h<.34?vec3(.40,.285,.050):h<.72?vec3(.37,.205,.040):vec3(.30,.120,.032);float l=clamp(dot(k,vec3(.34))*13.,.35,1.7);return mix(k,a*l,clamp(fall*1.05-.12*h,0.,.92)*smoothstep(.96,1.12,k.g/max(k.r,.004)));}
    void main(){vec4 t=texture2D(uA0,vU.xy),g=texture2D(uB0,vU.xy);if(vW>.01){t=mix(t,texture2D(uA0,vU.zw),vW);g=mix(g,texture2D(uB0,vU.zw),vW);}
      vec2 tx=vU.xy*vec2(${W}.,${H}.);float lod=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));float al=t.a*(1.+lod*.30);al=(al-.42)/max(fwidth(al),.0001)+.5;if(al<=0.02)discard;
      vec3 c=t.rgb*t.rgb*(.86+.28*vH),n0=g.rgb*2.-1.;vec3 n=normalize(vR*n0.x+vP*n0.y+vF*n0.z);bool rd=vK>.5;float lf=uLeaf;
      if(rd){c=mix(c,dot(c,vec3(.36))*vec3(1.9,1.30,.50),clamp(uFall*.7+uGold*.3,0.,.9));lf=.6;}else if(uLeaf>.5)c=leafFall(c,vH,uFall);
      c=mix(c,vec3(.72,.78,.84),uSnow*(rd?.4:.62)*smoothstep(.15,.75,n.y));vec3 v=normalize(uCam-vWp),am=mix(uHemB,uHemA,n.y*.5+.5);float ao=g.a*(vK>.1&&vK<.5?.30+.70*smoothstep(-.95,.35,vY):.72+.28*smoothstep(-1.,.2,vY));
      c=leafLit(c,n,uSunD,v,uSunC*uSunI*cloudSh(vWp),am,ao,lf);gl_FragColor=vec4(haze(c,vWp,uCam),min(al,1.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  SM=new THREE.ShaderMaterial({uniforms:ub,side:THREE.DoubleSide,vertexShader:VTX(1),fragmentShader:'uniform sampler2D uA0;varying vec4 vU;varying float vH,vK,vW,vY;void main(){if(texture2D(uA0,vU.xy).a<.38)discard;gl_FragColor=vec4(1.);}'})}
export function syncPlants(sky){if(!BM)return;const u=BM.uniforms;u.uHemA.value.copy(sky.hemi.color).multiplyScalar(sky.hemi.intensity);u.uHemB.value.copy(sky.hemi.groundColor).multiplyScalar(sky.hemi.intensity);u.uSunI.value=sky.sunI}
// lista: [fajta, x, z, méretszorzó, típus, (y)]
export function billboards(list){const g=new THREE.InstancedBufferGeometry(),n=list.length,I=new Float32Array(n*4),J=new Float32Array(n*4),R=new Float32Array(n),r=rng(n+3);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  list.forEach((t,i)=>{const rd=t[0]==='reed',k=rank(t[1],t[2]);R[i]=r();const kd=rd?REED:CELL[t[0]]+Math.floor(fr(R[i]*91.7)*KIND[t[0]].vr);I.set([t[1],t[5]??height(t[1],t[2]),t[2],(rd?3.2:KIND[t[0]].h)*t[3]],i*4);J.set([kd,t[4],t[4]===5?k[0]:t[4]>5?t[6]:k[1],k[2]],i*4)});
  g.setAttribute('aI',new THREE.InstancedBufferAttribute(I,4));g.setAttribute('aJ',new THREE.InstancedBufferAttribute(J,4));g.setAttribute('aR',new THREE.InstancedBufferAttribute(R,1));const m=new THREE.Mesh(g,BM);m.customDepthMaterial=SM;m.frustumCulled=false;m.userData={I,J,R,n};return m}
const fr=x=>x-Math.floor(x);
// a néző körüli fák képe helyére valódi háló kerül
export function nearTrees(bb,cap,rad,ring){const{I,J,R,n}=bb.userData,g=new THREE.Group(),CS=80,H=new Map(),key=(i,j)=>i*4096+j,M4=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),c=new THREE.Color();for(let i=0;i<n;i++){if(J[i*4]>REED-.5)continue;const k=key(Math.floor(I[i*4]/CS)+512,Math.floor(I[i*4+2]/CS)+512);let a=H.get(k);if(!a)H.set(k,a=[]);a.push(i)}
  const ms=GEOS.map(G=>{const W=new THREE.InstancedMesh(G.wood,M.solid,cap),F=new THREE.InstancedMesh(G.leaf,LEAF,cap);W.customDepthMaterial=M.solidD;F.customDepthMaterial=LEAFD;F.setColorAt(0,c.set('#fff'));for(const o of[W,F]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.count=0;o.visible=false;g.add(o)}return[W,F]}),at=new THREE.Vector3(1e9,0,0);let s0=-1e9,o0=0;
  // ugyanaz a szabály, mint az árnyalóban: áll-e most ott fa
  const here=(i,S)=>{const x=I[i*4],z=I[i*4+2],ty=J[i*4+1],a=J[i*4+2],b=J[i*4+3];let vd=1e9;for(const v of L.uV.value)vd=Math.min(vd,Math.hypot(x-v.x,z-v.y)-v.z);let p=1;if(ty<.5)p=smooth(0,.05,L.uF.value-a)*smooth(-.01,.03,b-L.uA.value)*(vd>=0?1:0);else if(ty<1.5)p=R[i]<=L.uWood.value?1:0;else if(ty<2.5)p=R[i]<=.85?1:0;else if(ty<3.5)p=R[i]*.6+.4<=L.uDike.value?1:0;else if(ty<4.5)p=vd<=20&&R[i]<=.8?1:0;else if(ty<5.5)p=smooth(0,.06,L.uM.value-a)*(vd>=0?1:0);else p=smooth(a,a+3,S);const cl=L.uClear.value;if(cl.z>1&&ty<.5&&Math.hypot(x-cl.x,z-cl.y)<cl.z)p=0;if(fr(R[i]*13.7)>smooth(0,1700,Math.min(10200-Math.abs(x),5080-Math.abs(z))))p=0;return p};
  g.userData.tick=(cam,S)=>{if(cam.y>rad*1.5){if(PU.uNear.value){PU.uNear.value=0;for(const m of ms)m[0].visible=m[1].visible=false;at.x=1e9}return}const on=ring.visible?L.uRing.value.w:0;if(at.distanceTo(cam)<3&&Math.abs(S-s0)<.4&&on===o0)return;at.copy(cam);s0=S;o0=on;const N=[],i0=Math.floor((cam.x-rad)/CS)+512,i1=Math.floor((cam.x+rad)/CS)+512,j0=Math.floor((cam.z-rad)/CS)+512,j1=Math.floor((cam.z+rad)/CS)+512;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const t of H.get(key(i,j))||[]){const d=Math.hypot(I[t*4]-cam.x,I[t*4+1]-cam.y,I[t*4+2]-cam.z);if(d<rad){const p=here(t,S);if(p>.02)N.push([d,t,p,I,J,R])}}
    if(ring.visible){const{I,J,R}=ring.userData;for(let t=ring.count_;t--;){const d=Math.hypot(I[t*4]-cam.x,I[t*4+1]-cam.y,I[t*4+2]-cam.z);if(d<rad){const p=ring.userData.here(t);if(p>.02)N.push([d,t,p,I,J,R])}}}
    N.sort((a,b)=>a[0]-b[0]);const k=N.length>cap?cap:N.length;PU.uNear.value=N.length>cap?N[cap-1][0]:rad;const ct=ms.map(()=>0);for(let a=0;a<k;a++){const[,t,p,I,J,R]=N[a],cl=J[t*4],s=I[t*4+3]/KIND[CELLS[cl][0]].h*(.5+.5*p),m=ms[cl],i=ct[cl]++;M4.compose(new THREE.Vector3(I[t*4],I[t*4+1]-.1,I[t*4+2]),q.setFromAxisAngle(up,R[t]*6.283),new THREE.Vector3(s,s,s));m[0].setMatrixAt(i,M4);m[1].setMatrixAt(i,M4);const v=.9+.2*fr(R[t]*7.31);m[1].setColorAt(i,c.setRGB(v,v,v))}
    ms.forEach((m,i)=>{for(const o of m){o.count=ct[i];o.visible=ct[i]>0;o.instanceMatrix.needsUpdate=true}if(m[1].instanceColor)m[1].instanceColor.needsUpdate=true})};return g}
// a mai erdő közelről: a néző körül sűrűn álló fák. A helyük a tájhoz kötött, kissé elmozdított rácson van, így haladás közben nem ugrálnak.
// Alacsony nézőpontnál tisztás nyílik a néző és a nézett hely körül (uGlade), hogy a fák ne takarjanak.
// Csak a szabad bejárásban és csak a mai időben: a történet képein eltakarná a Dunát és a gátat, régebbre pedig nem tudjuk, hol állt sűrű erdő
export function woodRing(low){const C=low?10:7.6,B=10,R=low?190:320,W=C*B,N=low?2500:9200,I=new Float32Array(N*4),J=new Float32Array(N*4),A=new Float32Array(N),BK=new Map(),UR=L.uRing.value,UG=L.uGlade.value;
  const h=(i,j,k)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1103515245)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
  const free=(x,z)=>wooded(x,z)&&shore(x,z,0)>5&&shore(x,z,1)>5&&pond(x,z)>4&&!taken(x,z,3.4)&&!SPOTS.some(s=>Math.hypot(x-s[0],z-s[1])<(s[3]??s[2]*.6))&&!SIGHTS.some(s=>Math.hypot(x-s.x,z-s.z)<24);
  const block=(a,b)=>{const key=a*8192+b;let o=BK.get(key);if(o)return o;BK.set(key,o=[]);for(let j=b*B;j<b*B+B;j++)for(let i=a*B;i<a*B+B;i++){const x=(i+1.1*h(i,j,1)-.05)*C,z=(j+1.1*h(i,j,2)-.05)*C;if(!free(x,z))continue;const u=h(i,j,3),k=h(i,j,7)<.15?'bush':shore(x,z,0)<300?(u<.5?'poplar':u<.86?'willow':'oak'):u<.68?'oak':u<.90?'poplar':'willow';o.push([x,ground(x,z),z,KIND[k].h*(k==='bush'?1+.9*h(i,j,4):k==='poplar'?.62+.44*h(i,j,4):.80+.48*h(i,j,4)),CELL[k]+Math.floor(h(i,j,5)*KIND[k].vr),h(i,j,6)])}return o};
  const g=new THREE.InstancedBufferGeometry(),at=(n,a,s)=>{const b=new THREE.InstancedBufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b};g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const P=[at('aI',I,4),at('aJ',J,4),at('aR',A,1)],m=new THREE.Mesh(g,BM);m.customDepthMaterial=SM;m.frustumCulled=false;m.visible=false;m.count_=0;let x0=1e9,z0=0,fd=0;
  const here=t=>{const x=I[t*4],z=I[t*4+2];return A[t]<=L.uWood.value?UR.w*(1-smooth(R*.84,R,Math.hypot(x-UR.x,z-UR.y)))*(UG.z>0?smooth(UG.z-5,UG.z+5,Math.hypot(x-UG.x,z-UG.y)):1):0};
  m.userData={I,J,R:A,here,tick(v,cam,D,free,dt){const to=free&&L.uWood.value>.9?1:0;fd+=Math.max(-dt*1.5,Math.min(dt*1.5,to-fd));const on=fd*(1-smooth(R*1.3,R*1.75,D));UR.w=on;if(on<=0){m.visible=false;x0=1e9;return}const e=Math.hypot(cam.x-v.x,cam.z-v.z),H=cam.y-Math.max(ground(v.x,v.z),ground(cam.x,cam.z));UG.set(v.x,v.z,H<36?(e+10)*(1-smooth(20,36,H)):0);const s=Math.min(.42,R*.8/Math.max(1,e));UR.set(v.x+(cam.x-v.x)*s,v.z+(cam.z-v.z)*s,R,on);
    if(Math.hypot(UR.x-x0,UR.y-z0)>R*.12){x0=UR.x;z0=UR.y;const q=R*1.12,l=[];for(let a=Math.floor((x0-q)/W);a<=Math.floor((x0+q)/W);a++)for(let b=Math.floor((z0-q)/W);b<=Math.floor((z0+q)/W);b++){const X=(a+.5)*W,Z=(b+.5)*W;if(Math.hypot(X-x0,Z-z0)<q+W*.71)l.push([Math.hypot(X-cam.x,Z-cam.z),a,b])}l.sort((a,b)=>a[0]-b[0]);let n=0;for(const[,a,b]of l)for(const t of block(a,b)){if(n>=N)break;I[n*4]=t[0];I[n*4+1]=t[1];I[n*4+2]=t[2];I[n*4+3]=t[3];J[n*4]=t[4];J[n*4+1]=7;A[n]=t[5];n++}g.instanceCount=m.count_=n;for(const p of P){p.clearUpdateRanges();p.addUpdateRange(0,n*p.itemSize);p.needsUpdate=true}}
    m.visible=m.count_>0}};return m}
const PARK=[[226.7,804.5,6],[227.3,813.3,4.5],[222.8,828.6,5.5],[209.6,829.2,4.5],[200.7,831,3],[202,826.4,4],[175,833.3,3],[163.3,827.3,4],[158.9,815.9,4],[155.1,804.5,4],[154.4,799.4,3],[147.5,785.5,4],[144.3,769,4],[143.7,761.4,3],[207,798,5],[210.8,804,3],[199.4,790.5,4],[219.7,786.7,6],[214.6,780.4,4],[209.6,784.2,3],[214,758.9,4.5],[168.4,763.3,2],[180.4,775.3,3],[181,791,3],[242.5,853.9,7],[227.9,860.2,4.5]];
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>z)!==(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c};
export function forest(q){const r=rng(11),l=[],free=(x,z,m=6)=>shore(x,z,0)>m&&shore(x,z,1)>m&&pond(x,z)>m&&!SPOTS.some(s=>Math.hypot(x-s[0],z-s[1])<(s[3]??s[2]*.6)),S=Object.values(SITE);
  const pick=()=>{if(r()<.55){const s=S[r()*S.length|0],a=r()*6.283,d=200+2600*Math.sqrt(r());return[s[0]+Math.cos(a)*d,s[1]+Math.sin(a)*d]}return[(r()-.5)*O.W*.99,(r()-.5)*O.H*.99]};
  let n=Math.round(52000*q);while(n-->0){const[x,z]=pick();if(!free(x,z)||Math.abs(x)>10200||Math.abs(z)>5080)continue;const b=shore(x,z,0),k=rank(x,z);if(k[1]>.70)continue;l.push([b<300?(r()<.5?'willow':'poplar'):r()<.72?'oak':r()<.5?'poplar':'bush',x,z,.7+r()*.55,0])}
  // partmenti füzek, nyárfák
  n=Math.round(9000*q);while(n-->0){const x=(r()-.5)*O.W*.99,s=r()<.5?-1:1;let z=shoreZ(x);if(s>0){z+=200;while(shore(x,z,0)<0&&z<4800)z+=20}z+=s*(10+r()*r()*110)*(s<0?1:1);if(!free(x,z,7)||Math.abs(z)>5080)continue;l.push([r()<.62?'willow':r()<.5?'poplar':'bush',x,z,.65+r()*.6,2])}
  n=Math.round(3600*q);while(n-->0){const[x,z]=pick(),d=shore(x,z,1);if(d>70&&r()<.93)continue;if(!free(x,z,5)||Math.abs(x)>10200||Math.abs(z)>5080)continue;l.push([r()<.6?'willow':'bush',x,z,.6+r()*.5,2])}
  // mocsár: nád és fűzbokor
  n=Math.round(26000*q);while(n-->0){const[x,z]=pick();if(!free(x,z,3)||Math.abs(x)>10200||Math.abs(z)>5080)continue;const k=rank(x,z);if(k[0]>.62)continue;const b=r()<.9;l.push([b?'reed':'willow',x+(r()-.5)*20,z,b?.8+r()*.8:.5+r()*.5,5])}
  // mai erdőfoltok
  const W=G.map.wood.map(p=>{let a=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){a+=p[j]*p[i+1]-p[i]*p[j+1];x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1])}return{p,a:Math.abs(a/2),x0,x1,z0,z1}}),A=W.reduce((s,w)=>s+w.a,0);
  for(const w of W){let m=Math.min(2600,Math.round(w.a/A*15000*q));while(m-->0){const x=lerp(w.x0,w.x1,r()),z=lerp(w.z0,w.z1,r());if(!inPoly(w.p,x,z)||!free(x,z,4)||taken(x,z,3)||Math.abs(x)>10200||Math.abs(z)>5080)continue;l.push([r()<.55?'poplar':r()<.6?'oak':'willow',x,z,.65+r()*.45,1])}}
  // kerti fák a falvakban
  const kert=(x,z)=>{const k=r()<.76?'fruit':r()<.45?'oak':'lomb';if(free(x,z,14)&&!taken(x,z,k==='fruit'?2.4:4.2))l.push([k,x,z,k==='fruit'?.65+r()*.45:.5+r()*.4,4])};
  for(const n in SITE){if(!G.b.v[n]){const s=SITE[n];let m=Math.round(260*q);while(m-->0){const a=r()*6.283,d=520*Math.sqrt(r());kert(s[0]+Math.cos(a)*d,s[1]+Math.sin(a)*d)}continue}
    // a telek hátsó felében, a kertben
    for(const p of plots(n)){let m=1+4.2*q+r();while(m-->1){const[x,z,ry]=p.q,b=15+r()*48,o=(r()-.5)*19,c=Math.cos(ry),s=-Math.sin(ry);kert(x-c*b-s*o,z-s*b+c*o)}}
  // a patincei fürdőtelep és a hétvégi házak fái: a légifotón ligetes, a fák helye szabad
  const liget=(x,z)=>{if(free(x,z,9)&&!taken(x,z,3.4))l.push([r()<.55?'lomb':r()<.6?'oak':'fruit',x,z,.55+r()*.5,1])};let m=Math.round(560*q);while(m-->0)liget(1290+r()*520,-655+r()*840);for(let i=0;i<G.b.w.length;i+=5)if(r()<.8*q+.1){const a=r()*6.283,d=7+r()*11;liget(G.b.w[i]/10+Math.cos(a)*d,G.b.w[i+1]/10+Math.sin(a)*d)}}
  // a pati iskolapark fái: helyük és koronájuk a 2023-as légi felvételről, a barlang fölé hajló nagy fával. A 6-os típus a megadott időtől látszik
  for(const[x,z,R]of PARK)l.push([R<3.6?'fruit':'oak',x,z,R<3.6?R/2.9:R/6.4,6,,toS(1936)]);
  // sövények és örökzöldek az emlékműveknél, két öreg fa az izsai kőhídnál
  const bk=(x,z,s,y)=>l.push(['bush',x,z,s*(.92+r()*.16),6,,toS(y)]);for(let i=0;i<32;i++){const a=Math.PI*lerp(.41,1.38,(i+.5)/32);bk(3838.2+Math.cos(a)*9.75,80.4+Math.sin(a)*9.75,.44,2006)}for(const s of[-1,1])for(let i=0;i<4;i++)bk(-5022.2+(i%2)*.9,-705+s*(2.2+i*.95),.38+.1*(i%3),1995);for(let i=0;i<15;i++)bk(4218.8+i*1.0,96.2,.42,1970);
  l.push(['oak',-3230.5,268.5,1.25,6,,toS(1900)],['oak',-3215.9,264.3,1.15,6,,toS(1900)]);
  // A dunaradványi parti sétány és a temető fái.
  for(const [x,z,size] of [[6187,-127,.76],[6196,-128,.83],[6214,-122,.79],[6227,-123,.98],
    [6542,-249,.69],[6557,-256,.84],[6680,-395,.72],[6698,-389,.51],[6721,-417,.79],
    [2760,-695,.61],[2806,-654,.62]]){
    l.push(['oak',x,z,size,6,,toS(1960)]);
  }
  // Izsa, a Török híd és a községi emlékek körüli növényzet. A fajok és a helyek becslések.
  for(const [x,z,size] of [[-3230,273,.79],[-3223,267,.74],[-3216,271,.98],[-3225,277,.52],
    [-6062,-1243,.98],[-6048,-1241,.73],[-4565,-584,.8],[-4549,-590,.94],[-4608,-677,.7],
    [-4398,-434,.62],[-4482,-856,.83],[-4499,-853,.75],[-4490,-865,.7]]){
    l.push(['oak',x,z,size,6,,toS(1950)]);
  }
  // Pat, az új temető fasora és a ravatalozó melletti fák. A járda szabadon marad.
  for(let i=0;i<15;i++){
    const x=70+i*4.4;
    l.push(['lomb',x,453-(x-67)*.21,.36+.025*(i%4),6,,toS(1970)]);
  }
  for(const [x,z,size] of [[115,413,.76],[117,421,.46],[121,436,.53],[128,418,.31]]){
    l.push(['oak',x,z,size,6,,toS(1970)]);
  }
  // Az izsai Hídverő-oszlophoz két sövény között vezet a járda.
  const path=SIGHTS.find(s=>s.k==='ihidfa');
  for(const s of [-1,1])for(let i=0;i<8;i++){
    l.push(['bush',path.x+s*(1.09+.085*Math.sin(i*3)),path.z-1.42+i*.567,.276+.035*Math.cos(i*6+s),6,,toS(path.start)]);
  }
  // A virti kastély parkjának becsült lombkoronái a légifotó nyomán.
  for(const [x,z,size] of [[-25,5,1.08],[-21,12,.85],[-17,-10,.93],[-24,-16,1.15],[-14,-21,.89],
    [-8,18,1.1],[1,21,.85],[8,23,1.04],[14,20,.62],[-9,-28,.76],[-19,20,.8]]){
    l.push(['oak',2411+x,-649+z,size,6,,toS(1810)]);
  }
  // Az új kilátók, a múzeum udvara és a fürdő szabadon maradnak. Utólag szűrünk,
  // hogy a véletlen számsor és a többi falu fái ne változzanak meg.
  const hidvero=SIGHTS.find(s=>s.k==='rpost');
  return billboards(l.filter(([,x,z])=>{
    // A Duna-parti füzek ágai ne takarják el a Hídverő Napok oszlopát.
    if(Math.abs(x-hidvero.x)<6.8 && z>hidvero.z-6 && z<hidvero.z+21)return false;
    if(x>2415&&x<2441&&z>-670&&z<-642)return false; // szabad rálátás az udvarra
    if(izaTowers.some(t=>Math.abs(x-t.x)<15&&Math.abs(z-t.z)<15))return false;
    if(Math.abs(x+4827)<22&&Math.abs(z+449)<30){
      const u=x+4829.4,v=z+444.9;
      if(Math.abs(.94*u+.343*v)<12.6&&Math.abs(.94*v-.343*u+4)<21)return false;
    }
    if(x>1440&&x<1575&&z>-280&&z<-170){// a szálló csarnoka és két szárnya
      const u=.9786*(x-1548.7)+.2063*(z+230.9),v=.9786*(z+230.9)-.2063*(x-1548.7);
      if(u>-66&&u<20&&Math.abs(v)<20||Math.hypot(x-1534,z+215)<11||x<1486&&z>-250||Math.abs(.8527*x+.5225*z-1137.3)<13&&z<-215)return false;
    }
    if(x>1620&&x<1730&&z>-30&&z<90){// a délkeleti medencék
      const u=.949*(x-1650.4)-.3146*(z-17.4),v=.3146*(x-1650.4)+.949*(z-17.4);
      if(Math.abs(u)<21&&v>-34&&v<60)return false;
      const a=.884*(x-1711.9)-.467*(z-49.9),b=.467*(x-1711.9)+.884*(z-49.9);
      if(Math.abs(a)<17&&b>-32&&b<24)return false;
    }
    if(Math.abs(x-1574)<76&&Math.abs(z+148)<76){
      const u=.946*(x-1574)-.324*(z+148),v=.324*(x-1574)+.946*(z+148);
      if(u>-43&&u<9&&v>-40&&v<41||u>-1&&u<31&&v>16&&v<47||Math.hypot(u+6.6,v+52.8)<10)return false;
    }
    return true;
  }))}
// közeli fák a jelenetekben: [fajta,x,z,méret]
const col=new THREE.Color();
export function trees(list,{seed=3,y=ground}={}){const g=new THREE.Group(),r=rng(seed),by={};for(const t of list){const c=CELL[t[0]]+Math.floor(r()*KIND[t[0]].vr);(by[c]||=[]).push(t)}for(const k in by){const a=by[k],W=new THREE.InstancedMesh(GEOS[k].wood,M.solid,a.length),F=new THREE.InstancedMesh(GEOS[k].leaf,LEAF,a.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();a.forEach((t,i)=>{const s=t[3]||1;e.set((r()-.5)*.07,r()*6.28,(r()-.5)*.07);m.compose(new THREE.Vector3(t[1],y(t[1],t[2])-.1,t[2]),q.setFromEuler(e),new THREE.Vector3(s,s*(.92+r()*.16),s));W.setMatrixAt(i,m);F.setMatrixAt(i,m);const v=.88+r()*.24;F.setColorAt(i,col.setRGB(v*(.95+r()*.12),v,v*.95))});
    W.customDepthMaterial=M.solidD;F.customDepthMaterial=LEAFD;for(const o of[W,F]){o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o)}}return g}
let M=null;export const setMats=m=>{M=m};
const TG=(()=>{let g={};return(w,h,n)=>{const k=w+'_'+h+n;if(g[k])return g[k];const p=[],u=[],nn=[],c=[],I=[];for(let i=0;i<n;i++){const a=i/n*Math.PI,x=Math.cos(a)*w/2,z=Math.sin(a)*w/2,o=p.length/3;p.push(-x,0,-z,x,0,z,x,h,z,-x,h,-z);u.push(0,0,1,0,1,1,0,1);for(let q=0;q<4;q++)nn.push(0,1,0);c.push(.55,.55,.52,.55,.55,.52,1.05,1.05,1,1.05,1.05,1);I.push(o,o+1,o+2,o,o+2,o+3)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(u),2));q.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nn),3));q.setAttribute('color',new THREE.BufferAttribute(new Float32Array(c),3));q.setIndex(I);return g[k]=q}})();
// fű vagy nád egy kör mentén: ok(x,z) dönti el, hová kerülhet (0..1 sűrűség)
export function scatter(kind,cx,cz,R,n,ok=()=>1,{seed=5,s0=.7,s1=1.3,pw=.62}={}){if(kind==='tuft'&&GA.on){const m=grassMask(cx,cz,R,clamp(n/R/R/3.2,.45,1),(s0+s1)/2,ok);if(m)return m}n=Math.round(n*(kind==='tuft'?(Q<1?.8:2.1):Q<1?.4:1));const r=rng(seed),rd=kind==='reed',G1=rd?TG(1.7,2.7,3):TG(.74,.34,2),L0=[];let tr=n*3;while(tr-->0&&L0.length<n){const a=r()*6.283,d=R*Math.pow(r(),pw),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(r()>ok(x,z))continue;const y=ground(x,z);if(y<(rd?-.7:.12))continue;L0.push([x,y,z,lerp(s0,s1,r()),r()*3.14,.78+r()*.4])}
  const m=new THREE.InstancedMesh(G1,GM[kind],Math.max(1,L0.length)),e=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);m.count=L0.length;L0.forEach((t,i)=>{m.setMatrixAt(i,e.compose(new THREE.Vector3(t[0],t[1]-.03,t[2]),q.setFromAxisAngle(up,t[4]),new THREE.Vector3(t[3],t[3]*(rd?.8+.4*t[5]:1),t[3])));m.setColorAt(i,col.setRGB(t[5],t[5],t[5]*.95))});m.receiveShadow=true;m.computeBoundingSphere();return m}
export{clamp,noise2,lerp};
