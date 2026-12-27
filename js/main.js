import * as THREE from 'three';
import {loadGeo,height} from './geo.js';
import {makeTextures} from './textures.js';
import {makeMats,U} from './materials.js';
import {Sky} from './sky.js';
import {terrain,water,L,ground,SITE,SPOTS} from './land.js';
import {initPlants,forest,setMats,syncPlants,PU} from './plants.js';
import {villages} from './houses.js';
import {Scenes,landmarks,disasters,AT,WIN} from './scenes.js';
import {applyEra} from './era.js';
import {toS,toY,S0,S1} from './time.js';
import {clamp,lerp,ease,smooth} from './util.js';
const Q=new URLSearchParams(location.search),mob=matchMedia('(pointer:coarse)').matches||innerWidth<760,low=Q.has('low')?Q.get('low')==='1':mob;
const cv=document.getElementById('view'),ren=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:false});
ren.setPixelRatio(Math.min(devicePixelRatio,low?1.5:1.75));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.0;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,60000);
const V={tx:0,ty:0,tz:0,d:9000,az:180,el:35};let S=390,time=0;
function place(){const a=V.az*Math.PI/180,e=V.el*Math.PI/180;cam.position.set(V.tx+Math.sin(a)*Math.cos(e)*V.d,V.ty+Math.sin(e)*V.d,V.tz-Math.cos(a)*Math.cos(e)*V.d);const g=ground(cam.position.x,cam.position.z)+Math.max(.6,V.d*.006);if(cam.position.y<g)cam.position.y=g;cam.lookAt(V.tx,V.ty,V.tz);cam.near=clamp(V.d*.02,.12,40);cam.far=clamp(V.d*30,16000,60000);cam.updateProjectionMatrix()}
const t0=performance.now(),log=[];const mark=n=>log.push(n+' '+Math.round(performance.now()-t0));
await loadGeo();mark('geo');const T=makeTextures(low);mark('tex');const M=makeMats(T);setMats(M);const sky=new Sky(scene,low?1024:2048);
const land=terrain(low,T);scene.add(land);mark('land');const wat=water(low);scene.add(wat);mark('water');initPlants(T,ren,low?.5:1);mark('plants');const wood=forest(low?.35:1);scene.add(wood);mark('forest');const vil=villages(M,low);scene.add(vil);mark('houses');
const C={M,T,L,U,low,S:()=>S},lm=landmarks(C);scene.add(lm);mark('landmarks');const sc=new Scenes(C);scene.add(sc.g);const dis=disasters(C,vil.userData.list);scene.add(dis);mark('fx');
sky.apply({alt:32,az:215,cover:.35,haze:1,snow:0,dim:1});
function size(){const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
function frame(dt){time+=dt;U.uTime.value=time;U.uS.value=S;const Y=toY(S);applyEra(S,Y);place();U.uCam.value.copy(cam.position);sky.follow(new THREE.Vector3(V.tx,V.ty,V.tz),V.d);syncPlants(sky);wat.userData.tick();vil.userData.tick(cam.position,S);sc.tick(dt,S,cam.position);ren.render(scene,cam)}
let last=0;ren.setAnimationLoop(t=>{frame(Math.min(.05,(t-last)/1000));last=t});
window.__v={V,U,L,sky,ren,scene,cam,log,set S(v){S=v},get S(){return S},year(y){S=toS(y)},go(x,z,d,az,el,y){Object.assign(V,{tx:x,tz:z,ty:y??ground(x,z),d,az,el})},frame,SITE,vil,ground,PU,sc,AT,WIN,show(k,d=60,az=180,el=18,s,dx=0,dz=0){S=s??(WIN[k][0]+Math.min(WIN[k][1],392))/2;sc.need(k);const m=sc.m[k];this.go(m.X+dx,m.Z+dz,d,az,el);return S}};
