// Közös anyagok: rétegezett textúra, légtávlat, és a házak ideje a csúcsponti árnyalóban.
import * as THREE from 'three';
import {LM,LID} from './textures.js';
import {LU,HAZE,CLOUDSH,CLOUDS} from './look.js';
export{HAZE,CLOUDSH,CLOUDS};
const v3=()=>new THREE.Vector3(),C=()=>new THREE.Color();
export const U={uTime:{value:0},uS:{value:0},uCam:{value:v3()},uNoise:{value:null},uWave:{value:null},uArr:{value:null},uSurf:{value:null},uGrass:{value:null},
  uZen:{value:C()},uHor:{value:C()},uSunC:{value:C()},uSunD:{value:v3().set(0,1,0)},uGlow:{value:.5},uFog:{value:.00006},uSnow:{value:0},uWind:{value:1},uMag:{value:1},
  uRect:{value:new THREE.Vector4(0,0,0,0)},...LU};
// csak a közeli, illetve csak a távoli árnyéktérképbe rajzolt tárgyak
export const CAST={near:new Set(),far:new Set()};
// fények: egy Nap két árnyéktérképpel (közel éles, távol nagy területű), felhőárnyék, égbolt. gSh: mennyi napfény éri a pontot
const LIGHTS=`vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
IncidentLight directLight;
#if NUM_DIR_LIGHTS>0
{directLight.direction=directionalLights[0].direction;directLight.color=directionalLights[0].color;directLight.visible=true;gSh=cloudSh(vWp);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
if(receiveShadow)gSh*=sunShadow();
#endif
directLight.color*=gSh;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
#endif
vec3 iblIrradiance=vec3(0.),irradiance=getAmbientLightIrradiance(ambientLightColor);
#if NUM_HEMI_LIGHTS>0
irradiance+=getHemisphereLightIrradiance(hemisphereLights[0],geometryNormal);
#endif`,
SUNSH=`#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
// A napfény árnyékszélét a térképhez rögzített sátorszűrő lágyítja.
// Egy bilineáris mintával négy szomszéd súlya összegezhető. A kisebb
// térképen 4, a részletesebb közelin 9 mintát olvasunk.
#ifdef SHADOWMAP_TYPE_PCF
float nearShadow(sampler2DShadow sm,vec2 size,float bias,vec4 coord){
  vec3 p=coord.xyz/coord.w;
  vec2 tex=p.xy*size+.5,f=fract(tex),base=floor(tex)-.5;
  float z=p.z+bias;
#if NUM_DIR_LIGHT_SHADOWS == 1
    vec2 l=3.-2.*f,r=1.+2.*f;
    vec2 a=(base-1.+(2.-f)/l)/size,b=(base+1.+f/r)/size;
    return (l.x*l.y*texture(sm,vec3(a,z))+r.x*r.y*texture(sm,vec3(b,z))+
      l.x*r.y*texture(sm,vec3(a.x,b.y,z))+r.x*l.y*texture(sm,vec3(b.x,a.y,z)))/16.;
#else
  vec2 l=4.-3.*f,r=1.+3.*f;
  vec2 a=(base-2.+(3.-2.*f)/l)/size,b=(base+(3.+f)/7.)/size,c=(base+2.+f/r)/size;
  return (l.y*(l.x*texture(sm,vec3(a,z))+7.*texture(sm,vec3(b.x,a.y,z))+r.x*texture(sm,vec3(c.x,a.y,z)))+
           7.*(l.x*texture(sm,vec3(a.x,b.y,z))+7.*texture(sm,vec3(b,z))+r.x*texture(sm,vec3(c.x,b.y,z)))+
          r.y*(l.x*texture(sm,vec3(a.x,c.y,z))+7.*texture(sm,vec3(b.x,c.y,z))+r.x*texture(sm,vec3(c,z))))/144.;
#endif
}
#endif
float sunShadow(){vec3 a=vDirectionalShadowCoord[0].xyz;float e=max(max(abs(a.x-.5),abs(a.y-.5))*2.,step(1.,a.z)),w=smoothstep(.82,.98,e),s=1.;
#ifdef SHADOWMAP_TYPE_PCF
if(w<1.)s=nearShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,vDirectionalShadowCoord[0]);
#else
if(w<1.)s=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#endif
#if NUM_DIR_LIGHT_SHADOWS>1
if(w>0.){vec3 b=vDirectionalShadowCoord[1].xyz;float g=1.;if(max(abs(b.x-.5),abs(b.y-.5))<.5)g=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);s=mix(s,g,w);}
#else
s=mix(s,1.,w);
#endif
return s;}
#endif`;
const LMG=`const float LM[${LM.length}]=float[${LM.length}](${LM.map(v=>v.toFixed(4)).join(',')});`;
// a ház sorsa: aT = kezdet, vég, a vég módja (0 lebontva, 1 elhagyva, 2 tűz, 3 víz, 4 rengés), véletlen
const LIFE=`
  vChar=0.;vMud=0.;
  #ifdef INST
  {float sd=aT.w,g=clamp((uS-aT.x)/2.6,0.,1.),e=uS-aT.y;float k=smoothstep(aC.w*.8,aC.w*.8+.2,g);
   vec3 p=transformed;p=mix(aC.xyz*vec3(1.,.6,1.),p,k);
   if(e>0.){float roof=step(.42,aC.w),h1=fract(sin(dot(aC.xz+sd*7.,vec2(12.9,78.2)))*4375.5);
     if(aT.z<.5){float q=1.-smoothstep(0.,1.2,e);p.y*=q;if(q<.01)p=vec3(0.);}
     else if(aT.z<1.5){float q=smoothstep(0.,7.,e-h1*3.);p.y=mix(p.y,min(p.y,.35+.5*h1),roof>.5?smoothstep(0.,4.,e-h1*2.):q);float z=smoothstep(9.,15.,e);p.y=mix(p.y,-1.5,z);vMud=q*.6;}
     else if(aT.z<2.5){float q=smoothstep(.75,1.7,e-h1*.12);vChar=smoothstep(0.,1.1,e);if(roof>.5)p.y=mix(p.y,.25+.3*h1,q);else p.y*=1.-.35*q*h1;float z=smoothstep(5.,8.,e);p.y=mix(p.y,-1.5,z);}
     else if(aT.z<3.5){float q=smoothstep(0.,2.4,e-sd*2.);if(roof>.5){p.y-=q*(2.0+.3*sd);p.y+=q*(p.x*.13*(sd-.5)+p.z*.10*(sd-.4));p.y=max(p.y,.12+.3*h1);}else{p.y*=1.-.8*q;p.xz*=1.+.14*q*h1;}vMud=q;float z=smoothstep(11.,15.,e);p.y=mix(p.y,-1.5,z);}
     else if(aC.x<-9.05||(aC.x>-8.7&&aC.x<-8.5)){float q=smoothstep(0.,.5,e);if(aC.y>6.8&&distance(aC.xyz,transformed)>.002)p=mix(p,vec3(-10.85,4.,0.),q);else if(p.y>6.)p.y=mix(p.y,6.5+2.1*fract(sin(dot(floor(p.xz*2.+.5),vec2(12.9,78.2)))*4375.5),q);float z=smoothstep(4.,6.5,e);p.y=mix(p.y,-1.5,z);}
     else{float q=smoothstep(0.,.5,e-h1*.3);if(roof>.5){p.y-=q*(.9+sd);p.y+=q*(p.x*.22*(sd-.5));p.y=max(p.y,.2);}else p.y*=1.-.7*q*step(.35,h1);float z=smoothstep(4.,6.5,e);p.y=mix(p.y,-1.5,z);vMud=q*.3;}
   }
   if(uS<aT.x)p=vec3(0.);
   vec3 ip=instanceMatrix[3].xyz;float dc=distance(uCam,ip);p*=1.+uMag*smoothstep(700.,5200.,dc);
   transformed=p;}
  #endif`;
export function patch(m,{inst=false,layer=false,key='',vpars='',vert='',fpars='',frag='',post='',nrm='',un={},leaf=0}={}){if(inst)m.defines={...m.defines,INST:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,un);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uTime,uS,uWind,uMag;uniform vec3 uCam;varying vec3 vWp;varying float vChar,vMud;
${layer?'attribute vec2 aL;attribute vec4 aC;varying vec2 vU;varying float vPt;flat varying float vL;\n#ifdef INST\nattribute vec4 aT,aP;varying vec3 vPc;varying float vHy;flat varying float vRf;\n#endif':''}
${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>
${layer?`vU=uv;vL=aL.x;vPt=aL.y;${inst?'vPc=aP.xyz;vRf=aP.w;vHy=position.y;':''}`:''}${layer?LIFE:'vChar=0.;vMud=0.;'}
${vert}`).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 w=vec4(transformed,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
vWp=(modelMatrix*w).xyz;}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uTime,uS,uSnow;uniform vec3 uCam;uniform sampler2D uNoise;varying vec3 vWp;varying float vChar,vMud;float gSh=1.;
${layer?`uniform highp sampler2DArray uArr,uSurf;varying vec2 vU;varying float vPt;flat varying float vL;${LMG}\n#ifdef INST\nvarying vec3 vPc;varying float vHy;flat varying float vRf;\n#endif`:''}
${HAZE}${CLOUDSH}${layer?CLOUDS:''}${fpars}`).replace('#include <lights_fragment_begin>',LIGHTS).replace('#include <shadowmap_pars_fragment>',SUNSH).replace('#include <map_fragment>',`#include <map_fragment>
${layer?`{int L=int(vL+.5);vec4 t=texture(uArr,vec3(vU*LM[L],float(L)));diffuseColor.rgb*=t.rgb;float rf=vPt>9.?floor(vPt-9.5):0.;
#ifdef INST
if(vPt<9.)diffuseColor.rgb*=mix(vec3(1.),vPc,vPt);rf=max(rf,vRf);
#endif
// A 9-es jel a strand medencéin közös, finoman mozgó fénytörést jelöl.
if(abs(vPt-9.)<.1&&L==${LID.plain}){
  vec2 uvp=vWp.xz*.052;
  float t=uTime*.016;
  float a=texture2D(uNoise,uvp+vec2(t,t*.4)).g;
  float b=texture2D(uNoise,uvp.yx*1.35-vec2(.34*t,t)).r;
  diffuseColor.rgb*=.85+.22*b+.42*pow(1.-abs(a-b),10.);
}
// mai tetők színe házanként: narancs, téglavörös, sötétszürke, világosszürke, barna
if(rf>.5&&L==${LID.tile}){float g=dot(t.rgb,vec3(.42,.40,.18));diffuseColor.rgb=rf<1.5?t.rgb*vec3(1.08,.98,.92):rf<2.5?mix(t.rgb,vec3(g),.12)*vec3(.80,.62,.58):rf<3.5?vec3(g)*vec3(.40,.42,.46):rf<4.5?vec3(g)*vec3(1.30,1.32,1.30):mix(t.rgb,vec3(g),.35)*vec3(.66,.56,.48);}
}`:''}`).replace('#include <color_fragment>',`#include <color_fragment>
${layer?`{float n=texture2D(uNoise,vWp.xz*.11+vWp.y*.07).r;diffuseColor.rgb*=.86+.28*n;

#ifdef INST
// felfröccsenő sár és nedvesség a fal alján, esőcsíkok az eresz alatt
if(vPt>.5&&vPt<9.){float dn=texture2D(uNoise,vec2(vWp.x+vWp.z,vWp.y*.35)*.33).g,st=texture2D(uNoise,vec2((vWp.x+vWp.z)*.9,vWp.y*.05)).b;diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.52,.42),clamp(smoothstep(.95,.05,vHy+(dn-.5)*1.1)*.62+(st-.45)*.16,0.,.7));}
#endif

diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.052,.045,.040)*(.5+1.1*n),vChar*(.50+.42*smoothstep(.2,.6,n)));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.19,.125)*(.6+.8*n),vMud*.62);}`:''}
${frag}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
${nrm}
${layer?`float surfaceRoughness=1.;
{
  int layerId=int(vL+.5);
  vec2 tex=vU*LM[layerId],du=dFdx(tex),dv=dFdy(tex);
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
  float fade=1.-smoothstep(80.,225.,length(vViewPosition));
  if(fade>0. && layerId!=${LID.plain} && layerId!=${LID.glass} && layerId!=${LID.dark}){
    vec4 detail=textureGrad(uSurf,vec3(tex,float(layerId)),du,dv);
    vec3 rx=cross(sy,normal),ry=cross(normal,sx);
    vec3 tu=rx*du.x+ry*dv.x,tv=rx*du.y+ry*dv.y;
    float inv=sign(dot(rx,sx))*inversesqrt(max(max(dot(tu,tu),dot(tv,tv)),1.e-18));
    vec2 tilt=(detail.rg*255.-128.)/127.;
    normal=normalize(normal*sqrt(max(.1,1.-dot(tilt,tilt)))+fade*inv*(tilt.x*tu+tilt.y*tv));
    diffuseColor.rgb*=mix(1.,detail.a,fade);
    surfaceRoughness=mix(1.,detail.b,fade);
  }
}`:''}`)
     .replace('#include <opaque_fragment>',`${layer||leaf===3?`if(uSnow>.01){vec3 wn=inverseTransformDirection(normal,viewMatrix);float sn=uSnow*smoothstep(.45,.8,wn.y+.2*(texture2D(uNoise,vWp.xz*.23).g-.5));outgoingLight=mix(outgoingLight,(vec3(.80,.86,.95)*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.02))),sn*.92);}`:''}
${layer?`if(abs(vL-${LID.glass}.)<.5&&vChar<.5){
  vec3 V=normalize(uCam-vWp),N=inverseTransformDirection(normal,viewMatrix),R=reflect(-V,N);
  float f=.08+.66*pow(1.-clamp(dot(N,V),0.,1.),3.);
  // Az üvegben a vízen is látható, napszak szerint változó ég tükröződik.
  // A horizont alatt a talaj tompább fénye marad.
  float dist=length(vViewPosition);
  vec3 sk=skyc(R)*mix(.36,1.,smoothstep(-.26,.04,R.y));
  if(R.y>0.&&dist<225.){
    vec4 cloud=pan(R,1.8+2.2*smoothstep(12.,145.,dist));
    sk=mix(sk,sk*cloud.a+cloud.rgb,smoothstep(.0,.09,R.y)*(1.-smoothstep(145.,225.,dist)));
  }
  sk=mix(vec3(dot(sk,vec3(.3,.6,.1))),sk,.62);
  float tint=.62+.36*textureLod(uNoise,vWp.xy*.4+vWp.z*.3,1.).r;
  outgoingLight=mix(outgoingLight,sk*tint+uSunC*2.*pow(max(dot(R,uSunD),0.),180.)*gSh,f);
}`:''}
${layer?`// A simább fa és égetett cserép szórt fénye. Az üveget külön kezeljük.
#if NUM_DIR_LIGHTS>0
if(surfaceRoughness<.92 && gSh>.01){
  vec3 viewDir=normalize(vViewPosition),lightDir=directionalLights[0].direction;
  vec3 halfDir=normalize(viewDir+lightDir);
  float gloss=1.-surfaceRoughness;
  float nDotL=max(dot(normal,lightDir),0.);
  float lobe=pow(max(0.,dot(normal,halfDir)),mix(8.,106.,gloss*gloss));
  float fresnel=.035+.17*pow(1.-clamp(dot(viewDir,halfDir),0.,1.),5.);
  outgoingLight+=directionalLights[0].color*gSh*nDotL*fresnel*lobe*gloss*(.55+1.6*gloss)*(1.-vChar)*(1.-uSnow);
}
#endif
`:''}
${post}
outgoingLight=haze(outgoingLight,vWp,uCam);
#include <opaque_fragment>`);
  };m.customProgramCacheKey=()=>'of-'+key+inst+layer+leaf;return m}
// az árnyékhoz ugyanaz a mozgás kell
export function depthMat({inst=false,layer=false,key='',vpars='',vert='',un={},map=null}={}){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:map?.4:0,side:THREE.DoubleSide});if(inst)m.defines={...m.defines,INST:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,un);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uTime,uS,uWind,uMag;uniform vec3 uCam;varying float vChar,vMud;
${layer?'attribute vec4 aC;\n#ifdef INST\nattribute vec4 aT;\n#endif':''}${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>
${layer?LIFE:''}${vert}`)};m.customProgramCacheKey=()=>'ofd-'+key+inst+layer+!!map;return m}
export function makeMats(T){U.uNoise.value=T.noise;U.uWave.value=T.wave;U.uArr.value=T.arr;U.uSurf.value=T.surface;U.uGrass.value=T.grass;const M={};
  M.solid=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{layer:true,key:'solid'});M.solidD=depthMat({layer:true,key:'solid'});
  M.house=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{layer:true,inst:true,key:'house'});M.houseD=depthMat({layer:true,inst:true,key:'house'});
  // feltételezett tárgyak: áttetsző, krétarajzszerű
  M.ghost=patch(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:true}),{layer:true,key:'ghost',post:`{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));outgoingLight=mix(outgoingLight*.7+vec3(.16,.19,.2),vec3(.92,.96,.95),.25+.45*pow(f,1.5));diffuseColor.a=.34+.5*pow(f,1.6);float hh=fract((vWp.x+vWp.y*1.7+vWp.z)*.7);diffuseColor.a*=.8+.35*smoothstep(.45,.5,abs(hh-.5));}`});
  return M}
