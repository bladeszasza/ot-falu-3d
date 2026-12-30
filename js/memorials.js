// Köztéri emlékek. A +z néz a néző felé. A táblákon a sorok helyét jelezzük.
import {kk,korpusz,lep,sorok,virag} from './sights.js';
const light=[.94,.92,.84],pink=[.96,.68,.59],rust=[.54,.24,.14],gray=[.62,.62,.6];
const ink=[.105,.105,.115],bronze=[.15,.22,.19],gold=[.92,.59,.22],iron=[.09,.1,.09];
const {PI,sin,cos}=Math;
function slab(B,t,x,y,z,w,h,d,m='render',bev=.012){
  B.t(t,()=>B.box(m,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,{bev,long:1}));
}
function plaque(B,x,y,z,w,h,n=7,c=ink){
  slab(B,c,x,y,z,w,h,.036,'plain');
  sorok(B,x-w*.45,x+w*.45,y+h*.09,y+h*.91,z+.019,n,light);
}
function flowers(B,w=.44,z=.53,y=.15){
  for(const s of [-1,1])virag(B,w*s,z,.17,s<0?[[.8,.09,.08],[.92,.17,.1]]:[light,[1,.86,.54]],y,8);
}
function laurel(B,y,z){
  B.t(gold,()=>{for(const s of [-1,1])for(let i=0;i<13;i++){
    const a=-1.5+i*.225;
    B.ball('plain',s*.184*cos(a),y+.206*sin(a),z,.024,.035,.017,6);
  }});
}
function poet(B){
  slab(B,pink,0,-.48,.67,1.56,.65,2.88);
  slab(B,[.82,.78,.71],0,.17,.67,1.29,.032,2.56,'stone');
  slab(B,rust,0,.19,-.37,.78,2.45,.42);
  slab(B,pink,0,2.64,-.37,.82,.055,.46);
  laurel(B,2.07,-.15);
  sorok(B,-.31,.31,.89,1.68,-.155,7,gold);
  flowers(B,.48,.12,.21);
}
function bust(B){
  lep(B,'render',1.22,1.06,2,.13,.16,light);
  B.t(light,()=>B.lathe('render',0,0,[[.46,.25],[.38,1.42],[.4,1.52],[0,1.52]],16));
  plaque(B,0,.58,.444,.46,.66);
  B.t(bronze,()=>{
    B.surf('plain',(u,v)=>{
      const a=u*2*PI,w=.57-.15*v-.26*v**6;
      return [cos(a)*w,1.5+v*.54,sin(a)*(.34-.08*v-.11*v**5)];
    },24,10,{flip:true});
    B.ball('plain',0,2.09,0,.135,.17,.128);
    B.ball('plain',0,2.194,.092,.146,.15,.13);
    B.ball('plain',0,2.285,.022,.187,.246,.184,16);
    B.ball('plain',0,2.26,.19,.037,.059,.044);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)B.ball('plain',(.17-i*.008)*s,2.155+i*.064,-.037,.071,.112,.148);
      B.t(iron,()=>B.ball('plain',s*.074,2.3,.194,.04,.019,.016));
      B.ball('plain',s*.09,2.241,.163,.069,.049,.043);
      B.beam('plain',[.138*s,2,.185],[.25*s,1.51,.313],.115,.067);
      B.pole('plain',[.028*s,2.333,.192],[.129*s,2.34,.154],.015,.009);
    }
    B.t(iron,()=>B.pole('plain',[-.055,2.157,.217],[.055,2.157,.217],.009));
    for(let i=0;i<5;i++)B.ball('plain',0,1.92-i*.076,.268+i*.017,.022);
    for(let i=0;i<3;i++)B.beam('plain',[-.12,1.921-i*.11,.26+i*.02],[.12,1.921-i*.11,.26+i*.02],.018,.02);
  });
  flowers(B,.42,.42,.26);
}
function grave(B,variant){
  const c=variant==='pair'?gray:pink;
  const one=()=>{
    lep(B,'render',.96,.46,2,.125,.095,c);
    slab(B,c,0,.25,0,.89,1.23,.29);
    B.t(c,()=>B.ball('render',0,1.4,0,.446,.37,.145));
    sorok(B,-.34,.34,.47,1.34,.15,9,ink);
    if(variant!=='pair')kk(B,'render',1.62,.86,.148,.16,.34,c,.56);
    else for(const s of [-1,1]){
      slab(B,c,s*.43,.24,0,.1,1.3,.33);
      slab(B,c,s*.43,1.54,0,.16,.12,.37);
    }
    flowers(B,.38,.28,.22);
  };
  if(variant==='pair')for(const s of [-1,1])B.at(.69*s,0,0,0,one);
  else one();
}
function crypt(B){
  slab(B,gray,0,-.64,0,4.2,.83,3.54);
  slab(B,light,0,.19,0,3.89,2.54,3.1);
  slab(B,gray,0,2.73,0,4.24,.26,3.5);
  for(const s of [-1,1]){
    slab(B,gray,1.73*s,.18,1.6,.27,2.54,.25);
    slab(B,[.22,.25,.25],.404*s,.19,1.57,.79,1.94,.08,'plain');
    B.at(.404*s,0,1.63,0,()=>kk(B,'plain',1.37,.6,.052,.045,.18,iron));
  }
  sorok(B,-.78,.78,2.2,2.36,1.56,1,ink);
}
function post(B,style){
  const tall=style==='charter',war=style==='war',pale=style==='poem';
  const h=tall?4.7:war?2.45:3.34,c=pale?[1.44,.98,.46]:[.86,.42,.235];
  if(tall)B.t(gray,()=>B.cyl('stone',0,-.45,0,1.64,1.48,.91,18));
  else slab(B,gray,0,-.55,0,1.41,.7,1.27);
  const base=tall?.46:.15;
  B.t(c,()=>{
    slab(B,c,0,base,0,.36,h*.5,.36,'wood',.025);
    B.lathe('wood',0,0,[[.216,base+h*.49],[.23,base+h*.52],[.156,base+h*.57],[.21,base+h*.61],
      [.21,base+h*.68],[.14,base+h*.71],[.19,base+h*.74],[.113,base+h*.91],[.18,base+h*.94],[.17,base+h*.98],[.02,base+h]],8,{smooth:false});
    for(const j of [.22,.44,.49,.63,.675,.75,.9])
      B.cyl('wood',0,base+j*h,0,.239,.237,.05,8);
    for(const s of [-1,1])B.beam('wood',[s*.16,base+.24*h,.19],[-s*.16,base+.43*h,.19],.04,.04);
  });
  if(war){
    slab(B,gray,0,.15,.57,.97,.39,.39,'stone');
    plaque(B,0,.17,.775,.82,.35,6);flowers(B,.57,.5);
  }else{
    B.t(pale?bronze:gold,()=>B.ball('plain',0,base+h*.335,.214,.108,.125,.022));
    sorok(B,-.155,.155,base+.11,base+h*.205,.183,5,ink);
    if(tall){slab(B,gray,-1.84,-.23,-.3,.94,1.04,.6,'stone');plaque(B,-1.84,.14,.02,.72,.48,5,rust)}
  }
}
function crucifix(B,stone){
  const c=stone?light:[.34,.18,.1];
  lep(B,'render',.95,.79,2,.15,.14,gray);
  slab(B,gray,0,.3,0,.59,.76,.53);
  slab(B,light,0,1.06,0,.76,.115,.65);
  kk(B,stone?'render':'wood',1.17,2.47,.17,.16,.79,c);
  korpusz(B,2.8,.15,1.14,stone?bronze:gray);
  plaque(B,0,.44,.276,.44,.44,4);
  flowers(B,.49,.4,.18);
}
export const models={
  vbar:poet,vbust:bust,vben:B=>grave(B,'pink'),vpair:B=>grave(B,'pair'),vcrypt:crypt,
  vpost:B=>post(B,'charter'),vwar:B=>post(B,'war'),vcr:B=>crucifix(B,false),vbig:B=>crucifix(B,true)
};
