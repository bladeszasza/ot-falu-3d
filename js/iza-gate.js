// Izsa, a községi hivatal előtti székelykapu (Felszegi Sándor, 2018).
// A község felvétele alapján. A faragások mintája és a hátoldal közelítő.
import {Shape,Path,Matrix4} from 'three';
import {rng} from './util.js';

const {sin,cos,PI}=Math, sides=[-1,1];
const oak=[1.54,1.01,.59],light=[1.76,1.22,.75],recess=[.71,.395,.162],iron=[.087,.081,.074];
function outline(points){
  const shape=new Shape();
  for(const [i,[x,y]] of points.entries())i?shape.lineTo(x,y):shape.moveTo(x,y);
  shape.closePath();
  return shape;
}

function ornament(B){
  // A mélyebb vájatot és a kiemelkedő élt két külön sík jelzi.
  const groove=(path,w=.011)=>B.t(recess,()=>{
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i],l=w/(2*Math.hypot(u-x,v-y)),a=(v-y)*l,b=(x-u)*l;
      B.quad('plain',[x+a,y+b,.163],[u+a,v+b,.163],[u-a,v-b,.163],[x-a,y-b,.163],
        [[0,0],[1,0],[1,1],[0,1]]);
    }
  });
  const petal=(x,y,a,l,w)=>B.surf('plain',(u,v)=>{
    const k=sin(v*PI),h=(2*u-1)*w*k;
    return [x+l*v*cos(a)+h*sin(a),y+l*v*sin(a)-h*cos(a),.164+k*sin(PI*u)*.008];
  },2,4,{col:u=>u===.5?light:recess});
  const sun=(x,y,r)=>{
    for(let j=0;j<8;j++)petal(x,y,j*PI/4,r,r*.18);
    groove(Array.from({length:17},(_,j)=>[x+r*1.1*cos(j*PI/8),y+r*1.1*sin(j*PI/8)]),.007);
  };
  groove([[0,.283],[0,2.44]]);
  for(const q of sides){
    groove([[q*.129,.248],[q*.129,2.48]],.008);
    for(let i=0;i<11;i++){
      const y=.302+i*.186;
      groove([[0,y+.016],[q*.094,y+.081],[q*.094,y+.157],[q*.034,y+.157],
        [q*.034,y+.106],[q*.062,y+.106]]);
      petal(q*.021,y-.004,q===1?.44:PI-.44,.094,.018);
    }
    petal(0,2.37,PI/2-q*.58,.151,.032);
  }
  petal(0,2.4,PI/2,.114,.028);
  sun(0,2.674,.093);
}

function post(B){
  B.t([.85,.85,.803],()=>B.box('render',-.318,-.31,-.34,.318,.106,.34,{bev:.022}));
  B.t(iron,()=>{
    for(const s of sides){
      B.box('plain',.105*s-.018,.099,-.102,.105*s+.018,.239,.102);
      B.box('plain',.168*s-.008,.151,-.122,.168*s+.008,.54,.122);
      for(const h of [.226,.456])B.ball('plain',.175*s,h,0,.011,.022,.022,6);
    }
    B.box('plain',-.172,.138,-.144,.172,.177,.144);
  });
  B.t(oak,()=>B.box('wood',-.166,.173,-.16,.166,2.53,.16,{bev:.011,long:1}));
  for(const a of [0,PI])B.at(0,0,0,a,()=>ornament(B));
}

function frame(B){
  for(const s of sides){
    B.at(s*.788,0,0,0,()=>post(B));
    const corner=new Shape();
    corner.moveTo(.307*s,2.533);
    corner.quadraticCurveTo(.506*s,2.461,.627*s,2.211);
    corner.lineTo(.627*s,2.533);
    B.t(oak,()=>B.extrude('wood',corner,.264,new Matrix4().makeTranslation(0,0,-.132),8));
  }
  const lintel=outline([[-1.11,2.881],[-1.076,2.795],[-1.076,2.61],[-1.01,2.53],
    [1.01,2.53],[1.076,2.61],[1.076,2.795],[1.11,2.881]]);
  B.t(oak,()=>B.extrude('wood',lintel,.32,new Matrix4().makeTranslation(0,0,-.16)));
  for(const a of [0,PI])B.at(0,0,0,a,()=>{
    for(const y of [2.57,2.786])B.t(light,()=>B.box('wood',-.653,y,.16,.653,y+.014,.17));
    for(let i=-6;i<=6;i++){
      const x=.097*i;
      B.t(recess,()=>B.surf('plain',(u,v)=>[x+.042*sin(u*PI*2)*(1+v*.19),2.68+.074*cos(u*PI*2)*(1+v*.19),.164],4,1));
      B.t(light,()=>B.ball('wood',x,2.68,.161,.019,.036,.011,6));
    }
  });
}

function dovecote(B){
  // Két áttört deszkafal, közöttük sötét belső tér.
  const panel=outline([[-1.171,2.911],[1.171,2.911],[1.171,3.271],[-1.171,3.271]]);
  for(const x of [-.589,0,.589]){
    const hole=new Path();
    hole.absarc(x,3.038,.073,0,2*PI,true);
    panel.holes.push(hole);
  }
  B.t([.026,.018,.012],()=>B.box('plain',-1.144,2.934,-.046,1.144,3.249,.046));
  B.t(oak,()=>{
    for(const s of sides){
      B.extrude('wood',panel,.035,new Matrix4().makeTranslation(0,0,s*.175-.0175),10);
      B.box('wood',s*1.15-.021,2.913,-.157,s*1.15+.021,3.267,.157);
    }
    const trim=new Shape();
    trim.moveTo(-1.22,2.933);
    trim.lineTo(-1.22,2.872);
    for(let i=0;i<16;i++){
      const x=-1.22+i*.1525;
      trim.quadraticCurveTo(x+.076,2.818,x+.1525,2.872);
    }
    trim.lineTo(1.22,2.933);
    B.extrude('wood',trim,.481,new Matrix4().makeTranslation(0,0,-.2405),4);
  });
}

function roof(B){
  const rand=rng(182);
  const shingle=outline([[-.05,.038],[-.027,.023],[-.021,.009],[0,0],[.021,.009],[.027,.023],
    [.05,.038],[.05,.399],[-.05,.399]]);
  for(const a of [0,PI])B.at(0,0,0,a,()=>{
    B.t(recess,()=>B.beam('wood',[0,3.18,.451],[0,3.586,0],2.485,.055));
    // Két sor egymásra takaró, faragott végű zsindely.
    for(let j=0;j<2;j++)for(let i=-12;i<=12;i++){
      const m=new Matrix4().makeRotationX(-.838);
      m.setPosition(i*.101+(j?.012:0),3.149+j*.249+rand()*.002,.543-j*.236);
      const k=.88+rand()*.2;
      B.t([1.66*k,1.172*k,.788*k],()=>B.extrude('wood',shingle,.031,m));
    }
  });
  B.t(light,()=>{
    B.box('wood',-1.27,3.622,-.048,1.27,3.712,.048,{bev:.015});
    for(const s of sides)B.lathe('wood',s*1.081,0,[[.025,3.65],[.029,3.746],
      [.016,3.767],[.038,3.802],[.028,3.833],[0,3.891]],8,{smooth:false});
  });
}

export function gate(B){
  B.with({w:0},()=>{frame(B);dovecote(B);roof(B)});
}
