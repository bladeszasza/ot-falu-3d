// Égbolt, Nap, fény. Fejezetenként más napszak és időjárás.
import * as THREE from 'three';
import {U,HAZE,CLOUDS,CAST} from './materials.js';
import {clamp,lerp,smooth} from './util.js';
const C=h=>new THREE.Color(h);
// magasság (fok) szerinti kulcsok
const KEY=[
 {a:-12,zen:'#0b1730',hor:'#2a3550',sun:'#000000',hs:'#56699a',hg:'#24242a',hi:.9,glow:0},
 {a:-3,zen:'#2a3f6e',hor:'#b07a6a',sun:'#7a3a1e',hs:'#8492b8',hg:'#40352e',hi:1.1,glow:1.1},
 {a:3,zen:'#4a6fa6',hor:'#f0b584',sun:'#ff8d4a',hs:'#aab4cc',hg:'#6a5844',hi:1.25,glow:1.5},
 {a:12,zen:'#4d84bf',hor:'#e4d6c4',sun:'#ffc383',hs:'#bdcbe0',hg:'#837258',hi:1.45,glow:1.05},
 {a:28,zen:'#3f80c2',hor:'#bed5e6',sun:'#ffe3b8',hs:'#c8d9ec',hg:'#8a7e62',hi:1.6,glow:.6},
 {a:62,zen:'#3675bc',hor:'#c0d6e4',sun:'#fff3dc',hs:'#d0e0f0',hg:'#90866a',hi:1.7,glow:.4}].map(k=>({...k,zen:C(k.zen),hor:C(k.hor),sun:C(k.sun),hs:C(k.hs),hg:C(k.hg)}));
export class Sky{constructor(scene,shadow){this.u={stars:{value:0}};this.tx=new Map();this.small=shadow<2048;
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,...this.u},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*1000.,1.);gl_Position=p.xyww;}',
    fragmentShader:`${HAZE}${CLOUDS}uniform float uTime,stars;uniform sampler2D uNoise;varying vec3 d;
    void main(){vec3 D=normalize(d);vec3 c=skyc(D);float s=max(dot(D,uSunD),0.);c+=uSunC*(smoothstep(.99985,.99996,s)*14.+pow(s,900.)*1.2);
      if(stars>.01&&D.y>0.){vec2 g=vec2(atan(D.z,D.x)*110.,D.y*150.),i=floor(g);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);c+=stars*step(.985,h)*smoothstep(.22,0.,length(fract(g)-.5));}
      if(D.y>0.){vec4 k=pan(D,0.);float n=texture2D(uNoise,vec2(atan(D.z,D.x)*9.,D.y*21.)+uTime*.0009).g-.5;float a=clamp(k.a+n*1.1*k.a*(1.-k.a),0.,1.);c=c*a+k.rgb*(1.-a)/max(1.-k.a,.02);}
      if(D.y<0.)c=mix(c,uHor*.9,smoothstep(0.,-.05,D.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));this.dome.frustumCulled=false;this.dome.renderOrder=9;scene.add(this.dome);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=shadow>0;const S=this.sun.shadow;S.mapSize.set(shadow||16,shadow||16);S.radius=2;scene.add(this.sun,this.sun.target);
    // második, nagy területű árnyéktérkép: ritkán frissül, a távoli fák és házak árnyékát adja
    if(shadow>1024){this.far=new THREE.DirectionalLight('#000',1);this.far.castShadow=true;const F=this.far.shadow;F.mapSize.set(2048,2048);F.radius=1.6;F.autoUpdate=false;scene.add(this.far,this.far.target);this.fk=[0,0,0,0,0,0,0,-1e9]}this.hemi=new THREE.HemisphereLight('#fff','#887',1.5);scene.add(this.hemi);this.cur={alt:35,az:200,cover:.35,haze:.9,snow:0,dim:1,warm:0};this.apply(this.cur)}
  // alt, az: a Nap magassága és iránya (fok, az: 0 É, 90 K, 180 D); cover: felhő; haze: pára
  // az ég és a Nap színe; a felhőképeket készítő eszköz (tools/sky-bake.html) is ezt használja
  static calc(w,o={d:new THREE.Vector3(),zen:C('#000'),hor:C('#000'),sun:C('#000')}){const{alt,az}=w;let i=0;while(i<KEY.length-2&&alt>KEY[i+1].a)i++;const a=KEY[i],b=KEY[i+1],t=clamp((alt-a.a)/(b.a-a.a)),A=alt*Math.PI/180,Z=az*Math.PI/180,g=clamp(w.cover*1.25-.35);o.a=a;o.b=b;o.t=t;o.g=g;
    o.d.set(Math.sin(Z)*Math.cos(A),Math.sin(A),-Math.cos(Z)*Math.cos(A)).normalize();for(const k of['zen','hor','sun'])o[k].copy(a[k]).lerp(b[k],t);o.glow=lerp(a.glow,b.glow,t)*(1-g*.8);
    const gr=C('#8e9aa2').multiplyScalar(lerp(.35,1,smooth(-4,20,alt)));o.zen.lerp(gr.clone().multiplyScalar(.8),g*.85);o.hor.lerp(gr.clone().multiplyScalar(1.12),g*.8);o.sun.multiplyScalar(1-g*.75);return o}
  apply(w){const alt=w.alt,{a,b,t,g,glow}=Sky.calc(w,{d:U.uSunD.value,zen:U.uZen.value,hor:U.uHor.value,sun:U.uSunC.value}),m=(k,o)=>o.copy(a[k]).lerp(b[k],t);U.uGlow.value=glow;
    this.u.stars.value=smooth(-4,-10,alt);
    this.sun.color.copy(U.uSunC.value).lerp(C('#ffffff'),.15);this.sunI=lerp(.1,5.4,smooth(-4,13,alt))*(1-g*.80)*w.dim;this.sun.intensity=this.sunI;m('hs',this.hemi.color);m('hg',this.hemi.groundColor);this.hemi.intensity=lerp(a.hi,b.hi,t)*lerp(.88,1.14,g)*w.dim;this.fog=.000033*w.haze;U.uSnow.value=w.snow;
    // hangulat és völgyi pára; a felhők árnyéka csak szakadozott felhőzetnél látszik
    U.uTone.value.set(w.con??1,w.sat??1,w.warm??0,1);this.mist=(w.mist||0)*.0011;U.uMs.value.y=w.mh||13;U.uCs.value.z=.62*smooth(-2,12,alt)*(1-smooth(.55,.80,w.cover))*smooth(.10,.26,w.cover);U.uCs.value.w=lerp(.66,.44,w.cover)}
  // felhőkép egy napszakhoz (img/sky, a tools/sky-bake.html készíti); telefonra fele akkora
  load(n){let p=this.tx.get(n);if(!p){p=fetch(new URL('../img/sky/'+n+'.webp',import.meta.url)).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none',...(this.small?{resizeWidth:1536,resizeHeight:512,resizeQuality:'high'}:{})})).then(b=>{const t=new THREE.Texture(b);t.flipY=false;t.wrapS=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}).catch(e=>{console.warn('felhőkép',e);return null});this.tx.set(n,p)}return p}
  // átváltás más égboltra: a két felhőkép áttűnik
  clouds(n,sec){if(n===this.want)return;this.want=n;this.load(n).then(t=>{if(!t||this.want!==n)return;if(U.uPm.value>.5)U.uPa.value=U.uPb.value;U.uPb.value=t;this.fs=Math.max(.01,sec);U.uPm.value=sec>.05?0:1})}
  tick(dt,time){U.uRot.value=time*.00009;if(U.uPm.value<1)U.uPm.value=Math.min(1,U.uPm.value+dt/(this.fs||1))}
  mix(a,b,t){const o={};for(const k in a)o[k]=lerp(a[k],b[k]??a[k],t);let d=((b.az-a.az+540)%360)-180;o.az=a.az+d*t;this.cur=o;this.apply(o)}
  // az árnyék mindig a nézett hely köré kerül
  follow(t,dist){const fa=smooth(900,7000,dist);U.uFog.value=this.fog*lerp(1,.58,fa);U.uMs.value.x=this.mist*lerp(1,.45,fa);this.farShadow(t,dist);const on=dist<2600,r=clamp(dist*(this.far?.62:.75),13,1500),S=this.sun.shadow,c=S.camera,d=U.uSunD.value;S.autoUpdate=on&&!this.fNow;if(!on){if(this.r0!==-1){this.r0=-1;this.sun.position.set(0,9e4,0);this.sun.target.position.set(0,8e4,0);this.sun.target.updateMatrixWorld();S.needsUpdate=true}this.sunDir(d);return}const D=r*2.2+120,st=r*2/S.mapSize.x*4;const q=t.clone();q.x=Math.round(q.x/st)*st;q.z=Math.round(q.z/st)*st;q.y=Math.round(q.y/st)*st;
    const v=d.clone();if(v.y<.12)v.y=.12;v.normalize();this.sun.position.copy(q).addScaledVector(v,D);this.sun.target.position.copy(q);this.sun.target.updateMatrixWorld();if(Math.abs(this.r0-r)>r*.04||!this.r0){this.r0=r;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=D*2.2;c.updateProjectionMatrix();S.bias=-.0004;S.normalBias=.02+r*.0022}}
  // ha a nagy térkép nem kell, a fény iránya akkor is a Napé maradjon
  sunDir(d){this.sun.position.copy(this.sun.target.position).addScaledVector(d,1e4)}
  // a nagy térkép csak akkor készül újra, ha a nézet, a Nap vagy az idő eléggé elmozdult
  farShadow(t,dist){this.fNow=false;if(!this.far)return;const r=clamp(dist*(dist>2600?1.05:3.4),150,9800),d=U.uSunD.value,k=this.fk,S=U.uS.value,T=performance.now();const mv=Math.hypot(t.x-k[0],t.z-k[1])>r*.09||Math.abs(r-k[2])>r*.12,sn=Math.hypot(d.x-k[3],d.y-k[4],d.z-k[5])>.004,ch=Math.abs(S-k[6])>.25;if(!(mv||sn||ch)||T-k[7]<45)return;this.fk=[t.x,t.z,r,d.x,d.y,d.z,S,T];this.fNow=true;
    const F=this.far.shadow,c=F.camera,v=d.clone();if(v.y<.10)v.y=.10;v.normalize();const D=r*1.7+500,st=r*2/F.mapSize.x*2;this.far.target.position.set(Math.round(t.x/st)*st,0,Math.round(t.z/st)*st);this.far.position.copy(this.far.target.position).addScaledVector(v,D);this.far.target.updateMatrixWorld();c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=D*2;c.updateProjectionMatrix();F.bias=-.0006;F.normalBias=Math.min(1.4,.05+r*2/F.mapSize.x*1.1);F.needsUpdate=true}
  // a rajzolás köré: melyik tárgy melyik térképbe kerül
  before(){if(this.fNow){for(const m of CAST.near){m.userData.cs=m.castShadow;m.castShadow=false}for(const m of CAST.far)m.castShadow=true}}
  after(){if(this.fNow){for(const m of CAST.near)m.castShadow=m.userData.cs;for(const m of CAST.far)m.castShadow=false;this.fNow=false}}
}
