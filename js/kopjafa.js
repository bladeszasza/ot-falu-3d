// A falvak kopjafái a községi képek és az SZMMI fényképei nyomán.
// A palást külön lapokból áll. A faragott minta a fényt is megtöri.
import {virag,sorok} from './sights.js';
const {sin,cos,PI}=Math, tau=2*PI;
const amber=[1.11,.61,.32],honey=[1.52,1.08,.63],oak=[.73,.34,.19],wine=[.49,.18,.11];
const cut=[.089,.043,.024],stone=[.65,.626,.55],cream=[.92,.88,.79],leaves=[.054,.124,.047];
function block(B,c,w,y,h,d,z=0,m='render'){
  B.t(c,()=>B.box(m,-w/2,y,z-d/2,w/2,y+h,z+d/2,{bev:.008}));
}
function faces(B,fn){
  for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,fn);
}
function column(B,c,profile){
  faces(B,()=>B.t(c,()=>{
    for(let i=1;i<profile.length;i++){
      const [y,a]=profile[i-1],[h,b]=profile[i];
      B.quad('wood',[-a,y,a],[a,y,a],[b,h,b],[-b,h,b],[[-a,y],[a,y],[b,h],[-b,h]]);
    }
  }));
}
// A domború, rombusz alakú faragvány középéle kiemelkedik a fából.
function facet(B,c,x,y,z,w,h,d){
  const ring=[[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z]];
  B.t(c,()=>ring.forEach((v,i)=>B.tri('wood',v,ring[(i+1)%4],[x,y,z+d],[[0,0],[.22,0],[.11,.175]])));
}
function rosette(B,y,z,r,c){
  B.t(c,()=>{
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      B.pole('wood',[r*.14*sin(a),y+r*.14*cos(a),z],[r*.89*sin(a),y+r*.89*cos(a),z+.003],r*.18,.002,5);
    }
    B.ball('wood',0,y,z+.01,r*.21,r*.21,.014,8);
  });
}
function year(B,label,y,z,w=.068){
  const font={0:'06820',1:'317',2:'025368',4:'03528',5:'203586',6:'2036853',8:'0682035'};
  B.t(cut,()=>[...label].forEach((ch,i)=>{
    const point=k=>[(i-1.5+(k%3-1)*.34)*w,y+(1-Math.floor(k/3))*.67*w,z];
    const path=font[ch];
    for(let j=1;j<path.length;j++)B.beam('plain',point(path[j-1]),point(path[j]),w*.108);
  }));
}
function wreath(B,y,z,scale=1){
  for(let i=0;i<18;i++){
    const a=i*tau/18,x=cos(a)*scale*.18,h=sin(a)*scale*.18;
    B.t(i%2?leaves:[.131,.182,.064],()=>B.ball('plain',x,y+h,z,.061*scale,.061*scale,.053*scale,6));
    if(i%3===0)B.t(i%2?cream:[.59,.072,.062],()=>B.ball('plain',x,y+h,z+.046*scale,.037*scale,.035*scale,.02*scale,6));
  }
  for(const s of [-1,1])B.t(cream,()=>B.beam('plain',[0,y-.114*scale,z+.051*scale],[s*.085*scale,y-.32*scale,z+.1*scale],.05*scale,.01));
}
function paving(B,tall){
  const h=tall?.44:.27;
  B.t(stone,()=>B.cyl('stone',0,-.47,0,1.574,1.5,h+.46,28));
  if(tall){
    B.t([.6,.59,.48],()=>B.cyl('stone',0,h-.018,0,1.5,1.5,.018,32));
    block(B,stone,1.33,-.25,.48,.53,1.6,'stone');
  }else{
    B.t([.83,.56,.455],()=>B.cyl('render',0,h-.01,0,1.51,1.51,.031,32));
    for(let i=0;i<20;i++)B.at(0,0,0,i*tau/20,()=>{
      B.t(i%2?cream:[.85,.74,.645],()=>B.quad('render',[-.23,h+.022,1.49],[.23,h+.022,1.49],
        [.105,h+.022,.694],[-.105,h+.022,.694],[[0,0],[.46,0],[.34,.8],[.12,.8]]));
    });
    B.t(cream,()=>B.cyl('render',0,h+.016,0,.68,.68,.007,18));
    block(B,stone,1.1,-.22,.39,1.17,1.79,'stone');
    block(B,[.84,.67,.59],1.12,.17,.047,1.19,1.79);
  }
  return h;
}

export function virtCharter(B){
  const h=paving(B,true);
  B.at(0,h,0,0,()=>{
    column(B,oak,[[0,.212],[.79,.212],[.82,.153],[.86,.19],[.903,.151],[.96,.21],
      [1.525,.21],[1.55,.18],[1.61,.225],[1.65,.204],[1.68,.22],
      [1.72,.193],[3.07,.148],[3.12,.12],[3.16,.145],[3.44,.145],
      [3.47,.128],[3.51,.15],[4.29,.125],[4.32,.195],[4.35,.17],[4.39,.203],[4.64,.203],[4.71,0]]);
    faces(B,()=>{
      rosette(B,3.3,.148,.142,amber);
      facet(B,amber,0,4.52,.203,.18,.133,.038);
      for(const s of [-1,1]){
        for(let i=0;i<7;i++){
          const y=1.84+i*.129,z=.195-i*.004;
          B.t(honey,()=>B.beam('wood',[s*.047,y,z],[s*.137,y+.11,z-.002],.016));
          facet(B,amber,s*.089,y+.052,z,.032,.073,.018);
        }
      }
      rosette(B,1.87,.2,.11,amber);
    });
    year(B,'1256',1.398,.214,.074);
    // Pajzs és a virti kopjafán látható vésett címer helye.
    facet(B,amber,0,1.152,.213,.13,.159,.02);
    rosette(B,1.17,.239,.088,oak);
    sorok(B,-.166,.166,.34,.68,.213,4,cut);
  });
  B.at(-1.68,0,.39,.2,()=>{
    block(B,stone,.65,-.25,.51,.63,0,'stone');
    block(B,[.8,.54,.445],.51,.26,.043,.47);
  });
}
export function virtWar(B){
  block(B,stone,1.32,-.4,.51,1.44,.33,'stone');
  column(B,wine,[[.11,.123],[1.06,.123],[1.098,.091],[1.127,.127],[1.153,.103],
    [1.18,.123],[1.97,.086],[2.25,.082],[2.69,.062],[2.80,.086],[2.94,0]]);
  faces(B,()=>facet(B,amber,0,2.1,.089,.084,.129,.026));
  B.t(cut,()=>{
    B.beam('plain',[0,.773,.128],[0,1.007,.128],.012);
    for(const [w,y] of [[.073,.85],[.048,.93]])B.beam('plain',[-w,y,.128],[w,y,.128],.012);
  });
  wreath(B,.593,.157,.76);
  // A névtábla a kőalapra fekszik, kissé a néző felé döntve.
  block(B,[.225,.221,.214],.717,.101,.058,.677,.62);
  for(const s of [-1,1])B.t(stone,()=>{
    const edge=[[s*.356,.155,.96],[s*.356,.155,.28],[s*.356,.349,.28]];
    B.tri('plain',...(s<0?edge.reverse():edge),[[0,0],[.7,0],[.7,.2]]);
  });
  block(B,stone,.719,.155,.195,.02,.275);
  B.t([.237,.235,.234],()=>B.quad('plain',[-.359,.16,.958],[.359,.16,.958],[.359,.35,.28],[-.359,.35,.28],[[0,0],[1,0],[1,1],[0,1]]));
  for(let i=0;i<8;i++)for(const s of [-1,1]){
    const z=.362+i*.071,y=.35-.19*(z-.28)/.678;
    B.t(cream,()=>B.beam('plain',[s*.041,y+.005,z],[s*(.298-.015*(i%3)),y+.005,z],.011));
  }
  for(const s of [-1,1]){
    virag(B,s*.467,.65,.156,[cream,[.86,.037,.091],[.85,.55,.25]],.114,13);
    B.t([.67,.054,.041],()=>B.cyl('plain',s*.49,.11,.928,.052,.059,.128,10));
  }
}

export function radBridge(B){
  const h=paving(B,false);
  B.at(0,h,0,0,()=>{
    column(B,amber,[[0,.165],[1.49,.165],[1.546,.123],[1.584,.165],[1.63,.163],
      [1.681,.136],[2.806,.136],[2.857,.158],[2.912,.132],[3.095,.132],[3.14,.097],[3.184,0]]);
    block(B,[.106,.108,.103],.353,0,.235,.353,0,'plain');
    year(B,'2006',.763,.17);
    sorok(B,-.158,.158,.874,1.36,.166,5,cut);
    for(let i=0;i<5;i++)facet(B,oak,0,1.784+.214*i,.137,.129,.101,.073);
    for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>rosette(B,3.012,.133,.093,honey));
  });
}
export function carvedPost(B,type){
  const poem=type==='rbar',iza=type==='ihidfa',c=poem?honey:iza?[1.32,.865,.536]:oak;
  block(B,stone,.57,-.44,.533,.59);
  column(B,c,[[.064,.153],[1.34,.153],[1.36,.123],[1.399,.167],[1.434,.155],
    [2.77,.155],[2.812,.179],[2.86,.13],[2.951,.146],[3.211,.079],[3.234,.137],
    [3.434,.137],[3.56,0]]);
  for(let i=0;i<4;i++)block(B,c,.342,1.453+i*.324,.041,.332,0,'wood');
  faces(B,()=>{
    for(let i=0;i<4;i++){
      const y=1.617+i*.324;
      facet(B,i%2?c:amber,0,y,.156,.148,.143,.057);
      for(const s of [-1,1])B.t(c,()=>B.beam('wood',[-.121,y-s*.12,.174],[.121,y+s*.12,.174],.026));
    }
    rosette(B,3.34,.138,.119,amber);
  });
  if(poem){
    // Kör alakú Baróti-dombormű.
    B.t([.48,.319,.163],()=>B.pole('plain',[0,1.13,.151],[0,1.13,.168],.144,.145,25));
    B.t([.29,.226,.173],()=>B.pole('plain',[0,1.13,.167],[0,1.13,.172],.13,.13,25));
    B.t([.473,.342,.221],()=>{
      B.ball('plain',0,1.154,.17,.047,.067,.028);
      B.ball('plain',0,1.073,.17,.092,.03,.021);
    });
    sorok(B,-.152,.152,.567,.88,.153,3,cut);
    wreath(B,.384,.286,.91);
  }else if(iza){
    for(let i=0;i<5;i++)block(B,stone,1.03,-.21,.294,.533,.64+.57*i);
  }else{
    year(B,'1848',1.076,.158);
    B.t(cut,()=>B.beam('plain',[0,.36,.158],[0,.961,.158],.014));
    for(let i=0;i<5;i++)for(const s of [-1,1])B.t(cut,()=>B.beam('plain',[0,.36+i*.104,.157],[s*.105,.49+i*.104,.157],.014));
    block(B,[.677,.546,.435],.663,-.25,.573,.158,.373);
    sorok(B,-.32,.32,.115,.294,.454,4,cut);
    virag(B,0,.587,.235,[cream,[.66,.073,.052]],.05);
  }
}

