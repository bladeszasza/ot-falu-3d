// Égbolt, Nap, fény. Fejezetenként más napszak és időjárás.
import * as THREE from 'three';
import {U,HAZE} from './materials.js';
import {clamp,lerp,smooth} from './util.js';
const C=h=>new THREE.Color(h);
// magasság (fok) szerinti kulcsok
const KEY=[
 {a:-12,zen:'#0b1730',hor:'#2a3550',sun:'#000000',hs:'#56699a',hg:'#24242a',hi:.9,glow:0},
 {a:-3,zen:'#2a3f6e',hor:'#b07a6a',sun:'#7a3a1e',hs:'#8492b8',hg:'#40352e',hi:1.1,glow:1.1},
 {a:3,zen:'#4a6fa6',hor:'#f0b584',sun:'#ff8d4a',hs:'#aab4cc',hg:'#6a5844',hi:1.25,glow:1.5},
 {a:12,zen:'#4d84bf',hor:'#ecd3b0',sun:'#ffc383',hs:'#bdcbe0',hg:'#837258',hi:1.45,glow:1.05},
 {a:28,zen:'#3f80c2',hor:'#c6d9e4',sun:'#ffe3b8',hs:'#c8d9ec',hg:'#8a7e62',hi:1.6,glow:.6},
 {a:62,zen:'#3675bc',hor:'#c0d6e4',sun:'#fff3dc',hs:'#d0e0f0',hg:'#90866a',hi:1.7,glow:.4}].map(k=>({...k,zen:C(k.zen),hor:C(k.hor),sun:C(k.sun),hs:C(k.hs),hg:C(k.hg)}));
export class Sky{constructor(scene,shadow){this.u={cover:{value:.4},cloud:{value:C('#fff')},cloudD:{value:C('#aab')},stars:{value:0}};
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{...U,...this.u},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*1000.,1.);gl_Position=p.xyww;}',
    fragmentShader:`${HAZE}uniform vec3 cloud,cloudD;uniform float uTime,cover,stars;uniform sampler2D uNoise;varying vec3 d;
    void main(){vec3 D=normalize(d);vec3 c=skyc(D);float s=max(dot(D,uSunD),0.);c+=uSunC*smoothstep(.9998,.99992,s)*5.*(1.-cover);
      if(stars>.01&&D.y>0.){vec2 g=vec2(atan(D.z,D.x)*110.,D.y*150.),i=floor(g);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);c+=stars*step(.985,h)*smoothstep(.22,0.,length(fract(g)-.5));}
      if(D.y>.01){vec2 q=D.xz/(D.y+.14);float t=uTime*.0012;float a=texture2D(uNoise,q*.06+vec2(t,t*.3)).r,b=texture2D(uNoise,q*.19+vec2(t*1.8,.2)).g,e=texture2D(uNoise,q*.55+vec2(t*2.4,.6)).g;float n=a*.56+b*.29+e*.15;float th=mix(.74,.30,cover);float k=smoothstep(th,th+.2,n)*smoothstep(.01,.14,D.y);
        float n2=texture2D(uNoise,(q+uSunD.xz*.4)*.06+vec2(t,t*.3)).r;float lit=clamp(.6+(a-n2)*2.4+pow(s,6.)*.5-cover*.25,0.,1.);c=mix(c,mix(cloudD,cloud,lit),k*.88);}
      if(D.y<0.)c=mix(c,uHor*.9,smoothstep(0.,-.05,D.y));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));this.dome.frustumCulled=false;this.dome.renderOrder=-10;scene.add(this.dome);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=shadow>0;const S=this.sun.shadow;S.mapSize.set(shadow||16,shadow||16);S.radius=2;scene.add(this.sun,this.sun.target);this.hemi=new THREE.HemisphereLight('#fff','#887',1.5);scene.add(this.hemi);this.cur={alt:35,az:200,cover:.35,haze:.9,snow:0,dim:1,warm:0};this.apply(this.cur)}
  // alt, az: a Nap magassága és iránya (fok, az: 0 É, 90 K, 180 D); cover: felhő; haze: pára
  apply(w){const{alt,az}=w;let i=0;while(i<KEY.length-2&&alt>KEY[i+1].a)i++;const a=KEY[i],b=KEY[i+1],t=clamp((alt-a.a)/(b.a-a.a)),m=(k,o)=>o.copy(a[k]).lerp(b[k],t),A=alt*Math.PI/180,Z=az*Math.PI/180,g=clamp(w.cover*1.25-.35);
    U.uSunD.value.set(Math.sin(Z)*Math.cos(A),Math.sin(A),-Math.cos(Z)*Math.cos(A)).normalize();m('zen',U.uZen.value);m('hor',U.uHor.value);m('sun',U.uSunC.value);U.uGlow.value=lerp(a.glow,b.glow,t)*(1-g*.8);
    const gr=C('#8e9aa2').multiplyScalar(lerp(.35,1,smooth(-4,20,alt)));U.uZen.value.lerp(gr.clone().multiplyScalar(.8),g*.85);U.uHor.value.lerp(gr.clone().multiplyScalar(1.12),g*.8);U.uSunC.value.multiplyScalar(1-g*.75);
    this.u.cover.value=w.cover;const L=smooth(-6,16,alt);this.u.cloud.value.copy(U.uSunC.value).lerp(C('#ffffff'),.55).multiplyScalar(lerp(.3,1.05,L)*(1-g*.35));this.u.cloudD.value.copy(U.uHor.value).lerp(U.uZen.value,.45).multiplyScalar(lerp(.6,.92,L)*(1-g*.25));this.u.stars.value=smooth(-4,-10,alt);
    this.sun.color.copy(U.uSunC.value).lerp(C('#ffffff'),.15);this.sunI=lerp(.1,3.9,smooth(-4,14,alt))*(1-g*.78)*w.dim;this.sun.intensity=this.sunI;m('hs',this.hemi.color);m('hg',this.hemi.groundColor);this.hemi.intensity=lerp(a.hi,b.hi,t)*(1+g*.25)*w.dim;U.uFog.value=.000052*w.haze;U.uSnow.value=w.snow}
  mix(a,b,t){const o={};for(const k in a)o[k]=lerp(a[k],b[k]??a[k],t);let d=((b.az-a.az+540)%360)-180;o.az=a.az+d*t;this.cur=o;this.apply(o)}
  // az árnyék mindig a nézett hely köré kerül
  follow(t,dist){const on=dist<2600,r=clamp(dist*.75,14,1500),S=this.sun.shadow,c=S.camera,d=U.uSunD.value;this.sun.castShadow=on&&S.mapSize.x>16;if(!on)return;const D=r*2.2+120,st=r*2/S.mapSize.x*4;const q=t.clone();q.x=Math.round(q.x/st)*st;q.z=Math.round(q.z/st)*st;q.y=Math.round(q.y/st)*st;
    const v=d.clone();if(v.y<.12)v.y=.12;v.normalize();this.sun.position.copy(q).addScaledVector(v,D);this.sun.target.position.copy(q);this.sun.target.updateMatrixWorld();if(Math.abs(this.r0-r)>r*.04||!this.r0){this.r0=r;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=D*2.2;c.updateProjectionMatrix();S.bias=-.0004;S.normalBias=.02+r*.0022}}
}
