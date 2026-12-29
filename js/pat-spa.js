// A nyári strand medencéi. A helyzet és a csúszda nyomvonala a 2023-as ortofotóról,
// a kisebb medencék méretei a fürdő leírásából. A pihenőhelyek kiosztása szemléltető.
import * as THREE from 'three';
const {cos,sin,PI}=Math;
const box=(B,c,...p)=>B.t(c,()=>B.box('plain',...p));
const stone='#cfc3aa',white='#e9e9dc',chrome='#b2c5c6';
export function shade(B,x,z,y,i){
  const tone=i%3===0?'#208895':'#cc6940';
  B.t(chrome,()=>B.cyl('plain',x,y,z,.045,.045,2.52,6));
  for(let j=0;j<10;j++){
    const p=k=>[x+1.55*sin(k*PI/5),y+2.10,z+1.55*cos(k*PI/5)];
    B.t(j%2?tone:white,()=>B.tri('plain',p(j),p(j+1),[x,y+2.55,z],[[0,0],[1,0],[.5,1]]));
  }
  for(const s of [-1,1]){
    box(B,white,x+s-.35,y+.21,z-.90,x+s+.35,y+.34,z+.49);
    for(const k of [-1,1])box(B,chrome,x+s-.29,y-.01,z+.54*k-.06,x+s+.29,y+.24,z+.54*k+.06);
    B.t(white,()=>B.beam('plain',[x+s,y+.28,z+.45],[x+s,y+.78,z+1.16],.70,.10));
  }
}
// open: az északi perem hiányzik, ott a medence kiszélesedik
export function pool(B,x,z,L,W,y,water,lanes=0,{steps=4,open=0}={}){
  B.at(x,y,z,0,()=>{
    const a=L*.5,b=W*.5;
    // 9-es jelű, világosra burkolt vízfelület. A medenceperem kissé fölé emelkedik.
    B.t(water,()=>B.with({w:9},()=>B.quad('plain',[-a,.05,b],[a,.05,b],[a,.05,-b],[-a,.05,-b],[[0,0],[L,0],[L,W],[0,W]])));
    for(const s of [-1,1]){
      if(!open||s>0)box(B,white,-a-.34,.00,s*b-.18,a+.34,.135,s*b+.18);
      box(B,white,s*a-.18,.00,-b,s*a+.18,.135,b);
      if(s>0)for(let j=1;j<=steps;j++)box(B,'#85c4cd',a-j*.46,.05,-b+.18,a-j*.46+.20,.063,b-.18);
      for(const q of [-1,1]){
        const X=s*(a-1.6)+q*.32;
        B.t(chrome,()=>{B.pole('plain',[X,0,b+.43],[X,.83,b+.43],.04);B.pole('plain',[X,.83,b+.43],[X,.83,b-.38],.04);B.pole('plain',[X,.83,b-.38],[X,.035,b-.38],.04)});
      }
    }
    for(let i=1;i<lanes;i++){
      const X=-a+L*i/lanes;
      box(B,'#2778a2',X-.086,.05,-b+.38,X+.086,.067,b-.38);
      for(const s of [-1,1])box(B,'#f8f6df',X-.08,.067,s*(b-1)-.84,X+.08,.08,s*(b-1)+.84);
    }
  });
}
// homorú csúszdavályú a megadott pontokon át, tartóoszlopokkal
export function chute(B,pts,R,color,n,posts,foot){
  const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal'),len=path.getLength();
  const rim=(u,v)=>{const A=path.getPointAt(u),D=path.getTangentAt(u),a=PI*(v-.5),h=Math.hypot(D.x,D.z)||1;return[A.x+D.z/h*R*sin(a),A.y+R*.95*(1-cos(a)),A.z-D.x/h*R*sin(a)]};
  B.t(color,()=>{B.surf('plain',rim,n,8,{uv:[len,R*3]});B.surf('plain',(u,v)=>{const p=rim(u,v);p[1]-=.05;return p},n,8,{uv:[len,R*3],flip:true})});
  B.t(white,()=>{for(const t of[0,1])for(let i=0;i<n;i++)B.beam('plain',rim(i/n,t),rim((i+1)/n,t),.08)});
  B.t('#79929a',()=>{for(const t of posts){const p=rim(t,.5);B.pole('plain',[p[0],foot,p[2]],[p[0],p[1]-.04,p[2]],.11)}});
}
function slide(B){
  // Folytonos, homorú vályú, a kanyarokban közös tartóoszloppal.
  const path=new THREE.CatmullRomCurve3([[-28,6.12,-26.85],[-23,5.86,-26.85],[-20,5.32,-29],[-20,4.95,-33],[-18,4.52,-36.6],[-14,4.06,-37],[-11.6,3.55,-33],[-13.2,3.16,-29.3],[-17.7,2.72,-27.6],[-19.8,2.11,-24],[-19.6,1.34,-19],[-19,.77,-14.5]].map(p=>new THREE.Vector3(...p)));
  const rim=(u,v)=>{
    const A=path.getPointAt(u),D=path.getTangentAt(u),a=PI*(v-.5);
    return[A.x+D.z*.78*sin(a),A.y+.74*(1-cos(a)),A.z-D.x*.78*sin(a)];
  };
  B.t('#d55332',()=>B.surf('plain',rim,64,10,{uv:[42,2.4]}));
  B.t(white,()=>{for(const t of [0,1])for(let i=0;i<50;i++)B.beam('plain',rim(i/50,t),rim((i+1)/50,t),.088)});
  B.t('#79929a',()=>{
    for(const t of [.1,.24,.34,.45,.54,.67,.78,.9]){
      const p=rim(t,.5);
      B.pole('plain',[p[0],-.38,p[2]],p,.13);
    }
    for(const x of [-29.8,-28])for(const z of [-28,-25.5])B.pole('plain',[x,-.35,z],[x,7.05,z],.086);
    for(const x of [-29.8,-28])B.beam('plain',[x,7.05,-28],[x,7.05,-25.5],.082);
    B.box('plain',-30,5.92,-28.3,-27.9,6.13,-25.25);
    for(let i=0;i<25;i++)B.box('plain',-29.85,.02+i*.238,-17.70-i*.316,-28.2,.19+i*.238,-17.30-i*.316);
    for(const x of [-29.76,-28.24]){
      B.beam('plain',[x,0,-17.35],[x,6.03,-25.29],.15);
      B.beam('plain',[x,1.02,-17.35],[x,7.02,-25.29],.086);
    }
  });
}
export function thermalPark(B){
  // A terep egy méternyit lejt, a napozóteraszokat különböző magasságokra tesszük.
  for(const [x0,z0,x1,z1,y] of [[-40,-22,5.5,10,.39],[-37,9.98,3,37.5,.51],[2.99,19,28,44,.39]]){
    box(B,stone,x0,-.8,z0,x1,y,z1);
    for(let x=x0+2.5;x<x1;x+=2.5)box(B,'#b4a78d',x,y,z0,x+.035,y+.006,z1);
  }
  pool(B,-17.25,-3.6,33,24,.39,'#4ab6c9');
  pool(B,-24.75,23.4,12,18,.51,'#409cbc',4);
  pool(B,-9,23,16,18,.51,'#73cbd2');
  pool(B,14.48,32.8,18,17,.39,'#67c2d7');
  for(const x of [-14.7,-8,-3.6])box(B,white,x-.4,.56,19,x+.4,.86,26.8);
  for(let i=0;i<7;i++)shade(B,-37,-16+i*3.8,.39,i);
  for(let i=0;i<8;i++)shade(B,-31+i*4,35,.51,i);
  for(let i=0;i<5;i++)shade(B,6+i*4,21.5,.39,i);
  // A szálló előtti karéjos medence.
  B.at(-6.6,0,-52.8,0,()=>{
    B.t(stone,()=>B.cyl('plain',0,-1.2,0,8.2,8.2,1.10,24));
    for(let i=0;i<3;i++){
      const a=i*PI*2/3,X=2.68*cos(a),Z=2.68*sin(a);
      B.t(white,()=>B.cyl('plain',X,-.12,Z,3.09,3.09,.11,20));
      B.with({w:9,tint:[.16,.52,.67]},()=>B.cyl('plain',X,-.01,Z,2.86,2.86,.02+i*.004,20));
    }
  });
  slide(B);
}
