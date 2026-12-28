// Öt falu a Duna mentén: a jelenet összerakása és a bemutató vezérlése.
import * as THREE from 'three';
import {clamp,lerp} from './util.js';
import {t,setLang,guess} from './i18n.js';
import {UI} from './ui.js';
import {CH,SKY,chapterAt} from './story.js';
import {toS,toY,S0,S1} from './time.js';
import {ORDER} from './data.js';
const Q=new URLSearchParams(location.search),coarse=matchMedia('(pointer:coarse)').matches,low=Q.has('low')?Q.get('low')==='1':coarse||innerWidth<760,calm=matchMedia('(prefers-reduced-motion:reduce)').matches||Q.get('calm')==='1';
const $=s=>document.querySelector(s),cv=$('#view'),tick=()=>new Promise(r=>setTimeout(r,0));
await setLang(guess());for(const e of document.querySelectorAll('#load [data-t]'))e.textContent=t(e.dataset.t);const lap=[];const prog=p=>{lap.push(p+':'+Math.round(performance.now()));$('#load b').style.width=p+'%';return tick()};
let G=null;// a 3D rész, ha van
const A={ch:0,m:'story',scr:false,playing:false,S:S1,rig:null};let ui;
const small=()=>innerWidth<760,url=()=>{const u=new URL(location);u.searchParams.delete('ch');u.searchParams.delete('ev');if(A.m==='story'){if(A.ch)u.searchParams.set('ch',CH[A.ch].id)}else u.searchParams.set('ev',Math.round(toY(A.S)));history.replaceState(null,'',u)};
let skyO=null,skyP='title',skyN=1,seq=null,rew=0,skyA=null,skyB=null,skyT=1,skySec=2,vfree=null;
const shot=(c,i)=>{const[k,dx,dz,d,az,el,a,b,h,,,y]=CH[c].sh[i],[x,z]=G?G.where(k):[0,0];const o={x:x+dx,z:z+dz,d,az,el,a,b,h,y},m=small()&&CH[c].mob?.[i];if(m){[o.x,o.z,o.d,o.az,o.el]=[x+m[0],z+m[1],m[2],m[3],m[4]]}else if(small()&&d<130)o.d=d*.84;return o};
function setSky(n,s,sec){const to={gold:.35,fall:0,leaf:1,...SKY[n],...s};skyA=skyA?mixs(skyA,skyB,Math.min(1,skyT)):to;skyB=to;skyT=sec>0?0:1;skyN=1;skySec=Math.max(.01,sec);skyP=n;if(skyO)skyO.clouds(n,sec>0?Math.max(sec,1.2):0)}
const mixs=(a,b,u)=>{const o={};for(const k in b)o[k]=lerp(a[k],b[k],u);o.az=a.az+(((b.az-a.az+540)%360)-180)*u;return o};
function run(c,i,sec){const q=shot(c,i),prevS=A.S;A.rig.fly({x:q.x,z:q.z,y:q.y,d:q.d*(A.rig.pk||1),az:q.az,el:q.el},sec);A.rig.drift=0;seq={c,i,t:0,sec,from:prevS,q};const sk=CH[c].sh[i][9];if(sk)setSky(sk,CH[c].sh[i][10]||CH[c].sea,sec>0?Math.max(1.5,sec*.8):0);else if(i>0&&CH[c].sh[i-1][9])setSky(CH[c].sky,CH[c].sea,sec*.8);G.ahead(q.a,q.b)}
A.goto=async(i,o={})=>{i=clamp(i,0,CH.length-1);const was=A.ch,wasM=A.m;A.ch=i;A.m='story';ui.setMode('story');ui.chapter(i);url();if(!G)return;const q=shot(i,0),dS=Math.abs(q.a-A.S),tok=A.tok={};layout();G.need(CH[i]);
  if(o.now){A.S=q.a;setSky(CH[i].sky,CH[i].sea,0);run(i,0,0);A.rig.fly({x:q.x,z:q.z,d:q.d*(A.rig.pk||1),az:q.az,el:q.el},0);return}
  if(was===0&&i===1&&wasM==='story'&&!calm){rew=1;setSky(CH[i].sky,CH[i].sea,6);run(i,0,6.5);return}
  if(dS>44||calm){$('#veil').classList.add('on');await new Promise(r=>setTimeout(r,400));if(A.tok!==tok)return;A.S=q.a;setSky(CH[i].sky,CH[i].sea,0);A.rig.fly({x:q.x,z:q.z,d:q.d*(A.rig.pk||1)*1.5,az:q.az-16,el:q.el+7},0);run(i,0,calm?0:2.6);setTimeout(()=>$('#veil').classList.remove('on'),120);return}
  setSky(CH[i].sky,CH[i].sea,3.2);const L=Math.hypot(q.x-A.rig.v.x,q.z-A.rig.v.z);run(i,0,clamp(2.4+L/2600,2.6,5.2))};
A.step=d=>{if(A.m==='free')return A.goto(clamp(chapterAt(A.S)+(d>0?1:0),1,CH.length-1));A.goto(A.ch+d)};
A.play=()=>{A.playing=!A.playing;ui.setPlay(A.playing);if(A.playing&&A.m==='free')A.goto(chapterAt(A.S));A.pt=0};
const stop=()=>{if(A.playing){A.playing=false;ui.setPlay(false)}};
A.mode=(m,keep)=>{if(m===A.m)return;if(m==='story')return A.goto(chapterAt(A.S));stop();A.m='free';seq=null;rew=0;ui.setMode('free');ui.vill.hidden=true;ui.free();layout();url();if(!G)return;freeS(2);const v=A.rig.v;A.rig.drift=0;if(v.d<900&&!keep)A.rig.fly({x:v.x,z:v.z,d:small()?3600:2600,az:v.az,el:26},2.4)};
A.scrub=S=>{stop();A.scr=true;seq=null;rew=0;A.S=S;if(A.m==='story'){ui.now&&0}else freeS()};
// szabad nézetben egy fejezeten belül is válthat az évszak (saját évszakú beállítás)
const seaAt=(c,S)=>CH[c].sh.find(h=>h[10]&&S>=h[6]-.3&&S<=h[7]+.4),freeS=s=>{const c=chapterAt(A.S),h=seaAt(c,A.S),k=h?c+.5:c;if(s||k!==A.fc){A.fc=k;setSky(h?h[9]:CH[c].sky,h?h[10]:CH[c].sea,s||1.2)}};
A.scrubEnd=S=>{A.scr=false;if(A.m==='story'){const c=chapterAt(S);if(c!==A.ch){A.ch=c;ui.chapter(c);url();if(G){setSky(CH[c].sky,CH[c].sea,1.5);const q=shot(c,0);run(c,0,3);seq.keep=1;A.rig.drift=0;void q}}}else url()};
A.village=v=>{stop();if(A.m!=='free'){A.m='free';seq=null;rew=0;ui.setMode('free')}ui.free();ui.village(v);layout();url();if(!G)return;const[x,z]=G.site(v,toY(A.S));A.rig.fly({x,z,d:small()?1500:1050,az:196,el:27},3);A.rig.drift=.8;A.fc=-1;freeS()};
A.when=(v,S)=>{A.village(v);if(!G){return}const s0=A.S;G.ahead(S-2,S+2);vfree={a:s0,b:clamp(S,S0,S1),t:0};const[x,z]=G.site(v,toY(S));A.rig.fly({x,z,d:small()?1300:900,az:200,el:25},3);A.rig.drift=.8};
// egy közös csapás messziről: mind az öt falu egyszerre látszik
A.joint=j=>{stop();if(A.m!=='free'){A.m='free';seq=null;rew=0;ui.setMode('free')}ui.vill.hidden=true;ui.vv=null;ui.free();layout();url();if(!G)return;const b=lerp(j.s[0],j.s[1],.45);A.S=Math.max(S0,j.s[0]-3);vfree={a:A.S,b,t:0,sec:6};G.ahead(A.S,b);const f=small()?[900,-200,14200,97,36]:[2700,0,10800,113,24];A.rig.fly({x:f[0],z:f[1],d:f[2]*(A.rig.pk||1)*(small()?.8:1),az:f[3],el:f[4]},3);A.rig.drift=.4};
A.closeVillage=()=>{layout()};
// dupla kattintás: odarepülünk. Messziről közelebb is megyünk, távoli pontra csak átmegyünk, közeli pontnál közelítünk
const near=(x,z,m=900)=>{let b=null;for(const v of ORDER){const[a,c]=G.site(v,toY(A.S)),l=Math.hypot(a-x,c-z);if(l<m){m=l;b=v}}return b};
A.fly=(x,z)=>{stop();const r=A.rig,v=r.v;if(A.m!=='free')A.mode('free',1);const L=Math.hypot(x-v.x,z-v.z),o=L>900&&near(x,z,420);if(o)[x,z]=G.site(o,toY(A.S));const d=v.d>2600?clamp(v.d*.42,900,2600):L>v.d*.9?clamp(v.d,L>400?160:v.d,1050):Math.max(Math.min(v.d,14),v.d*.5);r.fly({x,z,d,az:v.az,el:clamp(v.el,d<150?8:d<700?13:18,d<150?24:d<700?36:48)},calm?0:clamp(1+L/1500,1.1,3.6));r.drift=0;const n=!ui.vill.hidden&&near(x,z);if(n&&n!==ui.vv){ui.village(n);layout()}};
A.lang=async l=>{await setLang(l);try{localStorage.setItem('ot-falu-lang',l)}catch{}const u=new URL(location);u.searchParams.set('lang',l);history.replaceState(null,'',u);const v=ui.vv;ui.paint();if(v&&!ui.vill.hidden){ui.free();ui.village(v)}else if(A.m==='story')ui.chapter(A.ch);else ui.free();ui.setPlay(A.playing);if(ui.dlg.open)ui.dlg.close()};
// a kép közepe a kártyától szabadon maradó rész közepére kerül
function layout(){const r=A.rig;if(!r)return;const w=innerWidth,h=innerHeight,p=ui.vill.hidden?ui.card:ui.vill;if(small()){const c=clamp(p.offsetHeight||h*.36,60,h*.56);r.oy=-(c+30)/2/h*.92;r.ox=0;r.pk=clamp(.70*h/w,1,1.75)}else{r.ox=Math.min(.17,(p.offsetWidth+18)/2/w);r.oy=-.025;r.pk=clamp(1.5/(w/h),1,1.5)}}
// szabad bejárásnál a nyilak (és W, A, S, D) a tájon visznek, a történetben fejezetet lapoznak
const KEY={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1],a:[-1,0],d:[1,0],w:[0,1],s:[0,-1]},held=new Set(),keys=()=>{if(!A.rig)return;let x=0,y=0;for(const k of held){x+=KEY[k][0];y+=KEY[k][1]}A.rig.key=[Math.sign(x),Math.sign(y)]},rel=k=>{if(held.delete(k))keys()};
addEventListener('keyup',e=>{rel(e.key);rel(e.key.toLowerCase())});addEventListener('blur',()=>{held.clear();keys()});
addEventListener('keydown',e=>{if(e.target.matches('input,select')||ui?.dlg.open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,m=KEY[k]?k:KEY[k.toLowerCase()]?k.toLowerCase():'';if(m&&A.m==='free'&&A.rig){e.preventDefault();if(!e.repeat){A.rig.grab();held.add(m);keys();const k=A.rig.key;A.rig.kv=[k[0]*.6,k[1]*.6]}return}if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();A.step(1)}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();A.step(-1)}else if(k==='Home')A.goto(0);else if(k===' '&&!e.target.matches('button,summary,a')){e.preventDefault();A.play()}else if(k==='Escape'&&!ui.vill.hidden)ui.vill.querySelector('.x').click()});
ui=new UI(A);ui.v3=new THREE.Vector3();ui.paint();ui.setPlay(false);
const first=()=>{const c=CH.findIndex(c=>c.id===Q.get('ch')),y=parseFloat(Q.get('ev'));if(isFinite(y)){A.S=clamp(toS(y),S0,S1);A.goto(0,{now:1});A.S=clamp(toS(y),S0,S1);A.m='x';A.mode('free')}else A.goto(c>0?c:0,{now:1})};
async function start(){await prog(8);const [{loadGeo},{makeTextures},{makeMats,U,CAST},{Sky},LD,PL,{villages},{applyEra,core,count:eraCount},{Scenes,landmarks,disasters},{Rig},{Life},{Grass},{Post}]=await Promise.all(['geo','textures','materials','sky','land','plants','houses','era','scenes','rig','life','grass','post'].map(m=>import(`./${m}.js`)));const{L,ground,SITE}=LD;
  // átlátszatlan vászon: a fák, füvek félig fedett szélén különben átütne a lap háttere
  const fine=!low&&Q.get('post')!=='0'&&Post.ok(),gx=cv.getContext('webgl2',{alpha:false,depth:!fine,stencil:false,antialias:!fine,powerPreference:'high-performance'}),ren=new THREE.WebGLRenderer({canvas:cv,context:gx||undefined,antialias:!fine,powerPreference:'high-performance'}),post=fine?new Post(ren):null;let pr=Math.min(devicePixelRatio,low?1.6:1.75);ren.setPixelRatio(pr);ren.toneMapping=THREE.CustomToneMapping;ren.toneMappingExposure=1.32;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,1,60000);await loadGeo();await prog(18);const T=makeTextures(low);await prog(52);const M=makeMats(T);PL.setMats(M);const sky=skyO=new Sky(scene,low?1024:2048);const firstSky=CH[Math.max(0,CH.findIndex(c=>c.id===Q.get('ch')))].sky;await Promise.race([sky.load(firstSky),new Promise(r=>setTimeout(r,3500))]);const ter=LD.terrain(low,T);scene.add(ter);await prog(66);const wat=LD.water(low,post?.w);scene.add(wat);await prog(72);PL.initPlants(T,ren,low?.5:1);await prog(78);const bb=PL.forest(low?.35:1);scene.add(bb);if(!low)CAST.far.add(bb);const near=PL.nearTrees(bb,low?10:46,low?34:78);scene.add(near);
  // szálankénti fű csak ott, ahol a grafikus kártya biztosan tudja; máshol marad a fűcsomó
  let grass=null;if(Q.get('grass')!=='0'&&(ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float')))try{grass=new Grass(ren,ter,low?.5:1,ground);LD.GA.on=true;scene.add(grass.g)}catch(e){console.warn('fű',e);grass=null;LD.GA.value=0}await prog(84);const vil=villages(M,low);scene.add(vil);await prog(90);
  const C={M,T,L,U,low,S:()=>A.S};scene.add(landmarks(C));const sc=new Scenes(C);scene.add(sc.g);const dis=disasters(C,vil.userData.list);scene.add(dis);const life=new Life(C,vil.userData.list,calm);scene.add(life.g);await prog(95);
  const rig=A.rig=new Rig(cam,cv);rig.onUser=()=>{if(seq)seq.user=1;stop()};rig.onDouble=(x,y)=>{const p=rig.pick(x,y);if(!p)return;ui.ring(x,y);A.fly(...p)};
  G={where:k=>k==='c'?[0,0]:k==='zitf'?[3915,85]:sc.pos(k)||SITE[k],site:(v,y)=>{const k=v==='pat'&&y<1762?'pat0':v,c=core(k,eraCount(k,y));return c?[c[0],c[1]]:SITE[k]},need:c=>{for(const s of c.sh)sc.pos(s[0])&&s[0]!=='zitf'&&s[0]!=='c'&&sc.has(s[0])&&sc.need(s[0])},ahead:(a,b)=>sc.ahead(a,b)};
  const size=()=>{const w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;layout();ui.paint();if(A.m==='story'&&ui.i!==w){ui.chapter(A.ch)}};let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(size,120)});ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;
  const v3=new THREE.Vector3();let time=0,idle=0,ms=16,nf=0,up=0,ups=0;if(calm)U.uWind.value=.12;
  const wide=()=>rig.v.d*rig.k>430;
  function upd(dt){time+=dt;U.uTime.value=time;if(!calm){U.uCs.value.x=time*.00042;U.uCs.value.y=time*.00016}const s=seq;if(s){s.t+=dt;const e=s.t-s.sec,q=s.q;if(rew){const u=clamp(s.t/s.sec);A.S=lerp(s.from,q.a,u*u*(3-2*u));if(u>=1)rew=0}else if(!s.keep){if(e<0)A.S=lerp(s.from,q.a,clamp(s.t/s.sec));else A.S=lerp(q.a,q.b,clamp(e/Math.min(q.h,9)))}
      if(e>=0&&!s.user&&!rig.f){rig.drift=q.d>3000?.55:q.d>300?1.0:q.d>45?1.5:1.5*Math.cos(e*.11);if(e>q.h&&s.i<CH[s.c].sh.length-1){const n=CH[s.c].sh[s.i+1],p=CH[s.c].sh[s.i],far=Math.hypot(n[1]-p[1],n[2]-p[2])+(n[0]!==p[0]?900:0);run(s.c,s.i+1,clamp(3+far/1500,3.4,5.5))}}
      if(A.playing&&e>0){A.pt=(A.pt||0)+dt;const need=8+CH[s.c].sh.slice(0,-1).reduce((a,h)=>a+h[8]*0,0);if(s.i===CH[s.c].sh.length-1&&A.pt>need){A.pt=0;if(A.ch<CH.length-1)A.goto(A.ch+1);else stop()}}}
    if(vfree){vfree.t+=dt/(vfree.sec||2.6);A.S=lerp(vfree.a,vfree.b,clamp(vfree.t));if(vfree.t>=1){vfree=null;url()}freeS()}
    const S=A.S,Y=toY(S);U.uS.value=S;applyEra(S,Y);if(rew){L.uFl.value.set(-1,-1,-1);L.uIce.value=0}dis.visible=life.g.visible=!rew;
    if(skyT<1||skyN){skyN=0;skyT=Math.min(1,skyT+dt/skySec);const m=mixs(skyA,skyB,skyT);sky.apply(m);L.uGold.value=m.gold;L.uFall.value=m.fall;PL.PU.uLeaf.value=m.leaf>.5?1:0;LD.LEAFW.value=m.leaf}
    rig.tick(dt,calm);life.tick(dt,S,rig,calm);U.uCam.value.copy(cam.position);sky.follow(v3.set(rig.v.x,rig.v.y,rig.v.z),rig.v.d*rig.k);sky.tick(dt,calm?0:time);PL.syncPlants(sky);near.userData.tick(cam.position,S);ter.userData.tick(cam.position);wat.userData.tick();vil.userData.tick(cam,S,rig.v,rig.v.d*rig.k<2600?Math.max(14,rig.v.d*rig.k*.75):9e9);sc.lodD=clamp(ren.domElement.height*.017,13,24);sc.tick(rew?0:dt,S,cam);if(rew)sc.g.visible=false;else sc.g.visible=true;cam.updateMatrixWorld();grass?.tick(cam,S,time,calm);
    if(!s&&!rew&&(idle+=dt)>.4){idle=0;sc.ahead(S-1,S+3)}else if(s&&!rew&&!rig.f&&(idle+=dt)>.2){idle=0;sc.warm([1,2].flatMap(k=>CH[s.c+k]?.sh.map(h=>h[0])||[]))}}
  const view=()=>{if(!post)return ren.render(scene,cam);const d=rig.v.d*rig.k;post.render(scene,cam,cv.width,cv.height,{time,bloom:.10,vig:.15,focus:d,blur:d<60?.42*(1-d/60)+.08:0,ao:.95,haze:1/2600})};
  const draw=()=>{sky.before();view();sky.after();ui.tick(A.S,toY(A.S),cam,Object.assign(v=>{const[x,z]=G.site(v,toY(A.S));return[x,z,ground(x,z)+12]},{y:(x,z)=>ground(x,z)+12}),rew?[]:flood(sc.tags),A.m==='story'?(CH[A.ch].v.length<5?CH[A.ch].v:[]):[],wide())};
  // nagy vízfelületnél jelöljük, hogy a kiterjedése vázlat
  const flood=l=>{const f=L.uFl.value,k=f.x>.5?0:f.y>.5?1:f.z>.5?2:-1;if(k<0||rig.v.d<430)return l;const v=rig.v,a=v.az*Math.PI/180,s=v.d*(k?.2:-.05),x=v.x+Math.sin(a)*s+Math.cos(a)*s*.35,z=v.z-Math.cos(a)*s+Math.sin(a)*s*.35;return[...l,{key:'flood',c:'r',p:[x,14,z]}]};
  let last=0;const loop=now=>{const raw=(now-last)/1000;last=now;upd(Math.min(.06,raw));draw();if(raw<.25){ms=ms*.95+raw*50;if(++nf>(post&&time<12?28:60)){nf=0;if(post){
    // a belső felbontás igazodik a géphez; a vászon mérete közben nem változik
    if(ms>20.5&&post.scale>.62){post.scale=Math.max(.62,post.scale*clamp(Math.sqrt(17.5/ms),.80,.95));if(up<0)ups++;up=0}else if(ms<17.6&&post.scale<1&&ups<4&&++up>5){post.scale=Math.min(1,post.scale*1.08);up=-3}return}if(ms>30&&grass&&grass.cut>.5){grass.cut=.5}else if(ms>34&&pr>.85){pr*=.84;ren.setPixelRatio(pr);ren.setSize(innerWidth,innerHeight,false)}else if(ms>46&&sky.sun.shadow.mapSize.x>512&&low){sky.sun.shadow.mapSize.set(512,512);sky.sun.shadow.map?.dispose();sky.sun.shadow.map=null}}}};
  first();upd(.016);
  // az árnyalókat előre, a kép céljához készítjük el, hogy az első képkocka ne akadjon
  if(post)ren.setRenderTarget(post.c);if(ren.compileAsync)await Promise.race([ren.compileAsync(scene,cam).catch(()=>{}),new Promise(r=>setTimeout(r,9000))]);else ren.compile(scene,cam);ren.setRenderTarget(null);await prog(100);draw();document.body.classList.remove('loading');layout();$('#load').classList.add('off');setTimeout(()=>$('#load').remove(),900);ren.setAnimationLoop(loop);
  window.__v={loop,grass,post,ui,life,near,ter,wat,ready:performance.now(),lap,A,L,U,rig,sky,ren,scene,cam,sc,vil,ground,WHERE:G.where,get pr(){return pr},get ms(){return ms},step(sec,dt=.05){for(let k=0;k<sec/dt;k++)upd(dt);draw()},ch(id,sec=0){const i=typeof id==='number'?id:CH.findIndex(c=>c.id===id);A.goto(i,{now:1});this.step(Math.max(.1,sec))}}}
start().catch(e=>{console.error(e);document.body.classList.remove('loading');document.body.classList.add('flat');$('#load')?.remove();const c=CH.findIndex(c=>c.id===Q.get('ch'));A.goto(c>0?c:0);ui.card.insertAdjacentHTML('beforeend',`<p class="hint">${t('ui.nogl')}</p>`)});
