// Füst, tűz, por, köd, madarak. Mind visszafogott: valódi veszteségekről szólnak.
import * as THREE from 'three';
import {U,HAZE} from './materials.js';
import {rng} from './util.js';
// forrás: {x,y,z, r: szórás, n, s0,s1: méret eleje és vége, up: emelkedés m, life: mp, wind:[x,z] m, col, a: átlátszóság, S:[kezdet,vég] történet-idő, fire}
// mv: mozgó forrás helye (uOf) és sebessége (uVe)
export function puffs(T,list,mv){const g=new THREE.Group();for(const add of[false,true]){const L=list.filter(e=>!!e.fire===add);if(!L.length)continue;const n=L.reduce((s,e)=>s+e.n,0),A=new Float32Array(n*4),B=new Float32Array(n*4),C=new Float32Array(n*4),D=new Float32Array(n*4),r=rng(n+5),c=new THREE.Color();let i=0;for(const e of L){c.set(e.col||'#8a8782');for(let k=0;k<e.n;k++){const a=r()*6.283,q=(e.r||0)*Math.sqrt(r());A.set([e.x+Math.cos(a)*q,e.y,e.z+Math.sin(a)*q,(k+r()*.6)/e.n],i*4);B.set([e.s0,e.s1,e.up*(.7+r()*.6),e.life*(.8+r()*.4)],i*4);C.set([c.r,c.g,c.b,e.a],i*4);D.set([(e.wind?.[0]||0)*(.7+r()*.6),(e.wind?.[1]||0)*(.7+r()*.6),e.S?.[0]??-99,e.S?.[1]??9999],i*4);i++}}
    const G=new THREE.InstancedBufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));G.setIndex([0,1,2,0,2,3]);for(const[k,v]of[['aA',A],['aB',B],['aC',C],['aD',D]])G.setAttribute(k,new THREE.InstancedBufferAttribute(v,4));
    const m=new THREE.ShaderMaterial({uniforms:{...U,uMap:{value:T.puff},uOf:mv?.uOf||{value:new THREE.Vector3()},uVe:mv?.uVe||{value:new THREE.Vector3()}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:`attribute vec4 aA,aB,aC,aD;uniform float uTime,uS;uniform vec3 uCam,uOf,uVe;varying vec2 vU;varying vec4 vC;varying vec3 vWp;varying float vT,vSd;void main(){vSd=aA.w;float w=smoothstep(aD.z,aD.z+1.2,uS)*(1.-smoothstep(aD.w-2.,aD.w,uS));float t=fract(uTime/aB.w+aA.w);vT=t;if(w<.01){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 p=aA.xyz+uOf-uVe*t*aB.w;p.y+=aB.z*t*(1.4-.4*t)${add?'*.20':''};p.xz+=aD.xy*t*t;p.x+=sin(uTime*.7+aA.w*40.)*aB.x*.3*t;float s=mix(aB.x,aB.y,sqrt(t));vec3 f=normalize(uCam-p),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);float a=${add?'0.':'aA.w*31.+uTime*.12*(aA.w-.5)'};vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;p+=${add?'(r*q.x+vec3(0.,1.,0.)*(q.y+.82)*1.9)*s*.62':'(r*q.x+u*q.y)*s*.5'};vU=position.xy*.5+.5;vC=aC;vC.a*=w*smoothstep(0.,.14,t)*pow(1.-t,${add?'1.8':'1.1'});vWp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform sampler2D uMap,uNoise;uniform float uTime;uniform vec3 uCam;varying vec2 vU;varying vec4 vC;varying vec3 vWp;varying float vT,vSd;${HAZE}void main(){${add?`vec2 q=vU*2.-1.;float n=texture2D(uNoise,vec2(q.x*.16+vSd*7.,q.y*.11-uTime*.42+vSd*3.)).g*.65+texture2D(uNoise,vec2(q.x*.37+vSd*5.,q.y*.24-uTime*.9)).b*.35-.5,h=q.y*.5+.5;
      // lángnyelv: alul széles, felfelé keskenyedő, a zaj tépi
      float w=mix(.60,.10,pow(h,.8)),a=(1.-smoothstep(w*.25,w,abs(q.x+n*1.1*h)))*smoothstep(0.,.14,h)*smoothstep(1.05,.35,h-n*1.1);a*=vC.a;if(a<.01)discard;vec3 c=mix(vec3(.95,.16,.02),vec3(1.7,.92,.26),smoothstep(.15,.85,a*(1.25-h*.7)))*a*(1.-.55*vT);gl_FragColor=vec4(haze(c,vWp,uCam)*step(.0,a)*.9,1.);`:'float a=texture2D(uMap,vU).a*vC.a;if(a<.004)discard;'}${add?'':'vec3 c=vC.rgb*(uHor*.62+uSunC*.26*max(uSunD.y+.15,0.)+.05);c=haze(c,vWp,uCam);gl_FragColor=vec4(c,a);'}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});const q=new THREE.Mesh(G,m);q.frustumCulled=false;q.renderOrder=add?6:5;g.add(q)}return g}
// tajtékos, sodró víz a gátszakadásnál: helyi x a szakadás mentén, -z befelé a síkságra
export function rapids(x,y,z,ry,w,l,S){const G=new THREE.PlaneGeometry(1,1,24,24);G.rotateX(-Math.PI/2);const m=new THREE.ShaderMaterial({uniforms:{...U,uW:{value:new THREE.Vector4(S[0],S[1],w,l)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:'uniform vec4 uW;uniform float uTime;varying vec2 vU;varying vec3 vWp;void main(){vU=vec2(position.x+.5,.5-position.z);float t=vU.y;vec3 p=vec3(position.x*uW.z*(1.+1.5*t*t),0.,(.22-t)*uW.w);float c=smoothstep(.1,.25,t)*smoothstep(.55,.25,t);p.y=.12+c*(.7+.5*sin(uTime*3.+position.x*37.+t*60.)*.6+.35*sin(uTime*4.7+position.x*71.));vec4 w=modelMatrix*vec4(p,1.);vWp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform vec4 uW;uniform sampler2D uNoise;uniform float uTime,uS;uniform vec3 uCam;varying vec2 vU;varying vec3 vWp;${HAZE}void main(){float t=vU.y,e=abs(vU.x-.5)*2.;vec2 q=vec2((vU.x-.5)*uW.z*(1.+.6*t),t*uW.w);float a=texture2D(uNoise,vec2(q.x*.045,q.y*.012-uTime*.11)).r*.6+texture2D(uNoise,vec2(q.x*.13,q.y*.035-uTime*.24)).g*.55+texture2D(uNoise,q*.21-vec2(0.,uTime*.5)).b*.25;float k=smoothstep(.62+.35*t+.3*e*e,.95+.3*t+.3*e*e,a+.28*smoothstep(.02,.24,t)*(1.-t));k*=smoothstep(0.,.10,t)*smoothstep(1.,.55,t)*smoothstep(1.,.8,e);k*=smoothstep(uW.x,uW.x+1.,uS)*(1.-smoothstep(uW.y-3.,uW.y,uS));if(k<.01)discard;gl_FragColor=vec4(haze(vec3(.74,.71,.62)*(.25+uHor*.75+uSunC*.2),vWp,uCam),k*.85);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});const q=new THREE.Mesh(G,m);q.position.set(x,y,z);q.rotation.y=ry;q.frustumCulled=false;q.renderOrder=4;return q}
// madárraj: kör, amelyen repülnek: {x,y,z,r,n,s,v}
export function birds(L,col=[.16,.16,.17]){const n=L.reduce((s,e)=>s+e.n,0),A=new Float32Array(n*4),B=new Float32Array(n*4),r=rng(n);let i=0;for(const e of L)for(let k=0;k<e.n;k++){A.set([e.x,e.y+(r()-.5)*e.r*.12,e.z,e.r*(.85+r()*.3)],i*4);B.set([e.a0!=null?e.a0+r()*.35:r()*6.283,e.v||.12,e.s||1,r()],i*4);i++}
  // A törzs, a csőr, a legyezőfarok és a két ívelt szárny egyetlen közös háló.
  // A helyi +z a csőr iránya. A negyedik érték a tollazat relatív világossága.
  const pos=[],light=[],index=[];
  function strip(rows){
    let prev=null;
    for(const row of rows){
      const offset=light.length;
      for(const [x,y,z,t] of row){pos.push(x,y,z);light.push(t)}
      if(prev!==null)for(let k=1;k<row.length;k++){
        index.push(prev+k-1,offset+k-1,prev+k,prev+k,offset+k-1,offset+k);
      }
      prev=offset;
    }
  }
  for(const s of [-1,1]){
    strip([[-.31,.02,.036,.03],[-.08,0,.086,.084],[.104,.01,.084,.093],
      [.224,.038,.057,.062],[.302,.046,.048,.048],[.342,.04,.027,.02],[.413,.022,.002,.003]]
      .map(([z,y,w,h])=>[[0,y+h,z,1.08],[s*w,y,z,.85],[0,y-h,z,.68]]));
    strip([[.047,.015,.145,-.143],[.28,.071,.188,-.142],[.51,.086,.206,-.087],
      [.72,.061,.14,-.098],[.91,.02,.036,-.12],[1.09,-.015,-.111,-.125]]
      .map(([x,y,f,b])=>[[s*x,y,f,1.08],[s*x,y+.032*(1-x*.85),.58*f+.42*b,.95],[s*x,y-.01,b,.67]]));
  }
  strip([[[0,.03,-.21,.85],[0,.045,-.485,.78]],
    [[-.058,.01,-.205,.9],[-.142,.022,-.45,.64]]]);
  strip([[[0,.03,-.21,.85],[0,.045,-.485,.78]],
    [[.058,.01,-.205,.9],[.142,.022,-.45,.64]]]);
  const G=new THREE.InstancedBufferGeometry();
  G.setIndex(index);
  G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  G.setAttribute('aLight',new THREE.Float32BufferAttribute(light,1));
  G.setAttribute('aA',new THREE.InstancedBufferAttribute(A,4));
  G.setAttribute('aB',new THREE.InstancedBufferAttribute(B,4));
  const m=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`
    attribute vec4 aA,aB;
    attribute float aLight;
    uniform float uTime;
    varying vec3 vWp;
    varying float vLight;
    void main(){
      float a=aB.x+uTime*aB.y, dir=sign(aB.y);
      vec3 p=position;
      // A csukló vezeti a csapást, a szárnyvég késve követi. Közben rövid siklások.
      float wing=max(0.,abs(p.x)-.09),tip=smoothstep(.30,1.,wing);
      float phase=uTime*(7.+aB.w*3.)/sqrt(aB.z)+aB.w*20.;
      float beat=smoothstep(-.55,.18,sin(uTime*(.82+.31*aB.w)+aB.w*19.));
      float flap=.075+beat*(.48*sin(phase-.76*tip)+.075);
      p.y+=wing*flap;
      p.x*=1.-.52*flap*flap*smoothstep(0.,.75,wing);
      p.z-=.072*beat*tip*cos(phase);
      // A kör belseje felé dől, a csőre mindig a pálya érintője felé néz.
      float bank=dir*clamp(aA.w*aB.y*aB.y*.087,.045,.36);
      p.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*p.xy;
      vec2 radial=vec2(cos(a),sin(a));
      p.xz=dir*(p.x*radial+p.z*vec2(-radial.y,radial.x));
      p*=aB.z;
      p+=vec3(aA.x+radial.x*aA.w,aA.y+sin(uTime*.4+aB.w*9.)*2.,aA.z+radial.y*aA.w);
      vWp=p;
      vLight=aLight;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:`uniform vec3 uCam;varying vec3 vWp;varying float vLight;${HAZE}
  void main(){gl_FragColor=vec4(haze(vec3(${col.join()})*(.4+uHor)*vLight,vWp,uCam),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});const q=new THREE.Mesh(G,m);q.frustumCulled=false;return q}
