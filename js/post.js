// Utómunka asztali gépen: párában szóródó napfény, nagy fényességtartományú kép, sarok- és érintkezési árnyék (AO), fényudvar, enyhe távoli elmosás, élesítés, tónusgörbe.
// Telefonon nem fut: ott az anyagok közvetlenül a képernyőre rajzolnak, ugyanazzal a tónusgörbével.
import * as THREE from 'three';
import {TONE,LU} from './look.js';
import {U} from './materials.js';
const HDR={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false};
export class Post{
  static ok(){const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;let e=!!g.getExtension('EXT_color_buffer_float')&&g.getInternalformatParameter(g.RENDERBUFFER,g.R11F_G11F_B10F,g.SAMPLES)?.[0]>=4;
    // próbaképp fel is építjük a többmintás célt: ha hiányos, marad az egyszerű rajzolás
    if(e){const f=g.createFramebuffer(),c=g.createRenderbuffer(),d=g.createRenderbuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.bindRenderbuffer(g.RENDERBUFFER,c);g.renderbufferStorageMultisample(g.RENDERBUFFER,4,g.R11F_G11F_B10F,16,16);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,c);g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorageMultisample(g.RENDERBUFFER,4,g.DEPTH_COMPONENT24,16,16);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d);e=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE&&!g.getError()}g.getExtension('WEBGL_lose_context')?.loseContext();return e}
  constructor(ren){this.ren=ren;this.scale=.88;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.q=new THREE.Mesh(g);this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
    const c=this.c=new THREE.WebGLRenderTarget(4,4,{...HDR,depthBuffer:true,samples:4});c.texture.format=THREE.RGBFormat;c.texture.type=THREE.UnsignedInt101111Type;c.texture.internalFormat='R11F_G11F_B10F';c.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);c.depthTexture.minFilter=c.depthTexture.magFilter=THREE.NearestFilter;
    this.ao=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}));this.b=[];for(let i=0;i<5;i++)this.b.push(new THREE.WebGLRenderTarget(4,4,HDR));this.up=[];for(let i=0;i<4;i++)this.up.push(new THREE.WebGLRenderTarget(4,4,HDR));
    const un=this.un={tC:{value:c.texture},tD:{value:c.depthTexture},tA:{value:null},tB:{value:null},tS:{value:null},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()},ar:{value:new THREE.Vector3()},k:{value:new THREE.Vector4()},exp:{value:1},fo:{value:new THREE.Vector4()},time:{value:0},uTone:LU.uTone,uHor:U.uHor,
      sunDepth:{value:null},viewToSun:{value:new THREE.Matrix4()},sunView:{value:new THREE.Vector3()},
      viewHeight:{value:new THREE.Vector4()},mist:{value:new THREE.Vector2()},uSunC:U.uSunC};
    const m=(fs)=>new THREE.ShaderMaterial({uniforms:un,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D tC,tA,tB,tS;uniform highp sampler2D tD;uniform vec2 px,nf;uniform vec4 pr,k,fo;uniform vec3 ar;uniform float exp_,time;float lz(float d){float z=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}\n'.replace('exp_','expo')+fs});
    // árnyék a sarkokban és a talaj mentén: a mélységből becsülve, fél felbontáson
    this.mAO=m(`// A talajközeli pára megvilágítása a kamera és a látható pont között.
// A Nap meglévő árnyéktérképéből mintázunk. Az AO szabad alfa csatornája
// hordozza a szórt fényt, így ugyanaz az élkímélő szűrő simítja.
uniform highp sampler2DShadow sunDepth;
uniform mat4 viewToSun;
uniform vec4 viewHeight;
uniform vec3 sunView;
uniform vec2 mist;
float scatter(vec3 p,float jitter){
  if(mist.x<.000001)return 0.;
  float len=length(p);
  vec3 ray=p/max(len,.001);
  float mu=max(0.,dot(ray,sunView));
  if(mu<.32)return 0.;
  float reach=min(180.,len),h0=viewHeight.w,dh=dot(viewHeight.xyz,ray);
  vec3 start=viewToSun[3].xyz,delta=mat3(viewToSun)*ray;
  float sum=0.;
  // A mélység-összehasonlítást egyes WebGL-meghajtók csak a ciklus
  // kibontása után tudják stabilan mintázni.
  #pragma unroll_loop_start
  for ( int i = 0; i < 10; i ++ ) {
    {
    float s=reach*(float(UNROLLED_LOOP_INDEX)+jitter)*.1;
    vec3 at=start+delta*s;
    vec2 edge=min(at.xy,1.-at.xy);
    float gate=smoothstep(.0,.13,min(edge.x,edge.y))*step(.0,at.z)*step(at.z,1.);
    float lit=textureLod(sunDepth,vec3(at.xy,at.z-.0004),0.);
    sum+=gate*lit*exp(-max(0.,h0+dh*s)/mist.y);
    }
  }
  #pragma unroll_loop_end
  return min(1.,sum*(reach*mist.x*.1)*(.6+5.4*pow(mu,5.))*smoothstep(.32,.54,mu));
}
vec3 vp(vec2 u){float z=lz(textureLod(tD,u,0.).r);return vec3((u*2.-1.+pr.zw)*pr.xy*z,-z);}
void main(){
  float d=textureLod(tD,v,0.).r;
  vec3 p=vp(v);
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float beam=scatter(p,jitter);
  if(d>=.99999){gl_FragColor=vec4(1.,1.,0.,beam);return;}
  vec2 e=px;vec3 a=vp(v+vec2(e.x,0.))-p,b=p-vp(v-vec2(e.x,0.)),c=vp(v+vec2(0.,e.y))-p,f=p-vp(v-vec2(0.,e.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(f.z)?c:f,n=normalize(cross(dx,dy));
  float z=-p.z,R=clamp(z*ar.x,ar.y,ar.z),rp=min(R/(z*pr.x)*.5,.11),phi=jitter*6.2832,s=0.;const int N=10;
  for(int i=0;i<N;i++){float t=(float(i)+.6)/float(N),q=phi+float(i)*2.39996;vec2 o=vec2(cos(q),sin(q)*pr.x/pr.y)*rp*t;vec3 w=vp(v+o)-p;float dd=dot(w,w),nv=dot(w,n)-.012*z*.12-.01;s+=max(nv,0.)/(dd+.02*R*R)*max(0.,1.-dd/(R*R))*R;}
  // A G és B csatorna együtt tárolja a mélységet. Egy csatorna
  // 400 méteren csak 1,57 méteres különbséget tudott megkülönböztetni.
  float ao=max(.16,1.-s*1.62/float(N)),depth=255.*min(z/400.,1.);
  gl_FragColor=vec4(ao,floor(depth)/255.,fract(depth),beam);}`);
    this.mBl=m(`float depth(vec4 a){return dot(a.gb,vec2(400.,400./255.));}
void main(){
  vec4 c=texture2D(tA,v);
  float d=depth(c),s=0.,w=0.,light=0.;
  for(int i=-3;i<=3;i++){
    vec4 t=texture2D(tA,v+k.xy*float(i));
    float g=exp(-float(i*i)*.18)*max(0.,1.-abs(depth(t)-d)/(.044*d+.075));
    s+=t.r*g;light+=t.a*g;w+=g;
  }
  gl_FragColor=vec4(s/max(w,1e-3),c.gb,light/max(w,1e-3));
}`);
    this.mDn=m(`vec3 T(vec2 o){return min(texture2D(tA,v+o*k.xy).rgb,vec3(24.));}void main(){vec3 a=T(vec2(-1.,-1.))+T(vec2(1.,-1.))+T(vec2(-1.,1.))+T(vec2(1.,1.)),b=T(vec2(-2.,-2.))+T(vec2(2.,-2.))+T(vec2(-2.,2.))+T(vec2(2.,2.)),c=T(vec2(-2.,0.))+T(vec2(2.,0.))+T(vec2(0.,-2.))+T(vec2(0.,2.));gl_FragColor=vec4(a*.125+b*.03125+c*.0625+T(vec2(0.))*.125,1.);}`);
    this.mUp=m(`vec3 T(vec2 o){return texture2D(tA,v+o*k.xy).rgb;}void main(){vec3 s=(T(vec2(-1.,-1.))+T(vec2(1.,-1.))+T(vec2(-1.,1.))+T(vec2(1.,1.)))+2.*(T(vec2(-1.,0.))+T(vec2(1.,0.))+T(vec2(0.,-1.))+T(vec2(0.,1.)))+4.*T(vec2(0.));gl_FragColor=vec4(s/16.*k.z+texture2D(tB,v).rgb,1.);}`);
    // összerakás: AO csak ott, ahol a pára nem fedi; fényudvar; távoli lágyítás; élesítés; tónusgörbe; peremsötétítés
    this.mOut=m(`uniform vec3 uHor,uSunC;${TONE}
void main(){vec3 c=texture2D(tC,v).rgb;vec3 a=texture2D(tC,v+vec2(px.x,0.)).rgb,b=texture2D(tC,v-vec2(px.x,0.)).rgb,e=texture2D(tC,v+vec2(0.,px.y)).rgb,f=texture2D(tC,v-vec2(0.,px.y)).rgb;vec3 mn=min(c,min(min(a,b),min(e,f))),mx=max(c,max(max(a,b),max(e,f)));
  float d=textureLod(tD,v,0.).r,z=lz(d);c=clamp(c+(c-(a+b+e+f)*.25)*k.w,mn,mx);
  if(fo.y>0.&&d<1.1){float co=smoothstep(fo.x*2.2,fo.x*11.,z)*fo.y;if(co>.01)c=mix(c,texture2D(tS,v).rgb,co);}
  vec4 ao=texture2D(tA,v);
  if(d<.99999){float dz=abs(dot(ao.gb,vec2(400.,400./255.))-min(z,400.));
    float o=mix(1.,ao.r,fo.z*exp(-z*fo.w)*(1.-smoothstep(.055*z+.09,.18*z+.22,dz)));float l=dot(c,vec3(.3,.6,.1));c*=mix(vec3(o),mix(vec3(o),vec3(1.),.35),clamp(c/(l*2.+.05),0.,1.));}
  c+=uSunC*ao.a*.32;
  c+=texture2D(tB,v).rgb*k.x;vec2 q=(v-.5)*vec2(1.05,.95);c*=1.-k.y*smoothstep(.18,.75,dot(q,q)*2.);
  c=grade(c*expo);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+time*37.,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/255.,1.);}`);un.expo=un.exp;
    // a víz számára: az átlátszatlan világ képe és mélysége a rajzolás közben
    this.w={u:{tC:{value:c.texture},tD:{value:c.depthTexture},uNf:un.nf,uVP:{value:new THREE.Matrix4()}},grab:()=>this.grab()}}
  size(w,h){const s=this.scale,W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s));if(W===this.W&&H===this.H)return;this.W=W;this.H=H;this.c.setSize(W,H);const h2=[W>>1,H>>1];for(const a of this.ao)a.setSize(...h2);let[a,b]=h2;for(let i=0;i<5;i++){this.b[i].setSize(a,b);if(i<4)this.up[i].setSize(a,b);a=Math.max(2,a>>1);b=Math.max(2,b>>1)}}
  // a víz rajzolása előtt: a többmintás kép lemásolása, hogy a víz tükrözhesse
  grab(){const r=this.ren,p=r.properties.get(this.c),g=r.getContext(),a=p.__webglMultisampledFramebuffer,b=p.__webglFramebuffer;if(!a||!b)return;g.bindFramebuffer(g.READ_FRAMEBUFFER,a);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,b);g.blitFramebuffer(0,0,this.W,this.H,0,0,this.W,this.H,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST);g.bindFramebuffer(g.FRAMEBUFFER,a)}
  pass(m,t,o={}){const u=this.un;for(const k in o){const v=o[k];if(v?.isVector4||v?.isVector2)u[k].value.copy(v);else if(Array.isArray(v))u[k].value.set(...v);else u[k].value=v}this.q.material=m;this.ren.setRenderTarget(t);this.ren.render(this.sc,this.cam)}
  render(scene,cam,w,h,o){const r=this.ren,u=this.un;this.size(w,h);u.nf.value.set(cam.near,cam.far);cam.updateMatrixWorld();this.w.u.uVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);r.setRenderTarget(this.c);r.clear();r.render(scene,cam);const sh=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
    const P=cam.projectionMatrix.elements;u.pr.value.set(1/P[0],1/P[5],P[8],P[9]);u.nf.value.set(cam.near,cam.far);u.exp.value=r.toneMappingExposure;u.time.value=(o.time*60|0)%64;const W=this.W,H=this.H,w2=W>>1,h2=H>>1;
    const sm=o.sun.shadow,mist=U.uMs.value,world=cam.matrixWorld.elements;
    u.sunDepth.value=sm.map?.depthTexture||null;
    u.viewToSun.value.multiplyMatrices(sm.matrix,cam.matrixWorld);
    u.sunView.value.copy(U.uSunD.value).transformDirection(cam.matrixWorldInverse);
    u.viewHeight.value.set(world[1],world[5],world[9],world[13]);
    const fogRange=1-THREE.MathUtils.smoothstep(o.focus,180,480);
    u.mist.value.set(u.sunDepth.value?mist.x*fogRange*Math.min(1,o.sun.intensity*.25):0,Math.max(1,mist.y));
    u.px.value.set(1/w2,1/h2);u.ar.value.set(.042,.55,70);this.pass(this.mAO,this.ao[0]);this.pass(this.mBl,this.ao[1],{tA:this.ao[0].texture,k:[1/w2,0,0,0]});this.pass(this.mBl,this.ao[0],{tA:this.ao[1].texture,k:[0,1/h2,0,0]});
    let s=this.c;let sw=W,shh=H;for(let i=0;i<5;i++){this.pass(this.mDn,this.b[i],{tA:s.texture,k:[1/sw,1/shh,0,0]});s=this.b[i];sw=s.width;shh=s.height}
    let p=this.b[4];for(let i=3;i>=0;i--){this.pass(this.mUp,this.up[i],{tA:p.texture,tB:this.b[i].texture,k:[1/p.width,1/p.height,.92,0]});p=this.up[i]}
    u.px.value.set(1/W,1/H);this.pass(this.mOut,null,{tA:this.ao[0].texture,tB:this.up[0].texture,tS:this.b[0].texture,k:[o.bloom/4,o.vig,0,this.scale<.95?.42:.26],fo:[o.focus,o.blur,o.ao,o.haze]});r.shadowMap.autoUpdate=sh}
}
