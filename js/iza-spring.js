// Izsa, az artézi kút hatszögű pavilonja. Az arányok a község
// fotója alapján becsültek: www.iza.sk/data/editor/72sk_4_big.jpg
import {rng} from './util.js';

const {PI,sin,cos}=Math;
const white=[1.05,1.055,1.022],green=[.042,.206,.078],pine=[.015,.104,.074];
const red=[.39,.082,.054],sides=[-1,1],uv=[[0,0],[1,0],[1,1],[0,1]];
const paint=(c,k)=>c.map(x=>x*k);
const R=1.94,D=R*cos(PI/6);

function pad(B){
  // A beton körül rózsaszín térkövek.
  const r=rng(332);
  B.t([.318,.223,.201],()=>B.box('plain',-2.7,-.48,-2.7,2.7,.035,2.7));
  for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
    const x=i*.225,z=j*.225;
    if(Math.hypot(x+.112,z+.112)<1.54)continue;
    B.t(paint([.731,.438,.364],.88+r()*.24),()=>{
      B.quad('render',[x,.04,z],[x,.04,z+.217],[x+.217,.04,z+.217],[x+.217,.04,z],uv);
    });
  }
  B.t([.54,.522,.51],()=>B.at(0,0,0,PI/6,()=>B.cyl('render',0,.035,0,2.045,2.045,.065,6)));
}

function bench(B){
  B.t(white,()=>{
    for(const s of sides){
      const x=.791*s;
      B.beam('plain',[x,.113,D],[x,.113,D-.481],.025);
      B.beam('plain',[x,.113,D-.481],[x,.553,D-.481],.028);
      B.beam('plain',[x,.542,D],[x,.542,D-.497],.026);
      B.beam('plain',[x,.542,D-.02],[x,1.109,D],.03);
    }
    for(let i=0;i<3;i++){
      const z=D-.083-i*.145;
      B.box('render',-.885,.551,z-.065,.885,.592,z+.065,{bev:.006});
    }
    for(const y of [.756,.946])B.box('render',-.929,y,D-.066,.929,y+.137,D-.021,{bev:.007});
  });
}

function shelter(B){
  for(let i=0;i<6;i++)B.at(0,0,0,i*PI/3,()=>{
    if(i===2||i===4)bench(B);
    // A hat szarufán vékony vörös élborítás fut az ereszig.
    const d=2.2*cos(PI/6),a=[-1.1,2.493,d],b=[1.1,2.493,d],c=[0,3.019,0];
    B.t(white,()=>{
      B.box('render',-.97-.057,.095,D-.057,-.97+.057,2.508,D+.057,{bev:.008});
      B.box('render',-.974,2.387,D-.065,.974,2.505,D+.065);
      B.beam('render',[-1.077,2.428,d-.039],[0,2.937,0],.088,.111);
      for(const s of sides){
        // A sarokmerevítők belső széle íves.
        const p=t=>[s*(.967-.423*(1-cos(t*PI/2))),1.97+.43*sin(t*PI/2),D];
        for(let j=0;j<7;j++)B.beam('render',p(j/7),p((j+1)/7),.059,.061);
      }
    });
    B.t([.741,.706,.645],()=>{
      B.tri('render',[a[0],a[1]-.02,d],[0,c[1]-.02,0],[b[0],b[1]-.02,d],[[0,0],[1.1,1.98],[2.2,0]]);
      // Hullámos szélű deszka az eresz alatt.
      const edge=(u,v)=>[2.2*u-1.1,2.488-v*(.129+.022*cos(PI*20*u)),d];
      B.surf('render',edge,60,1,{flip:true});
      B.surf('render',(u,v)=>{const [x,y,z]=edge(u,v);return [x,y,z-.029]},60,1);
    });
    B.t([1.13,.572,.617],()=>B.tri('tile',a,b,c,[[0,0],[2.2,0],[1.1,1.98]]));
    B.t(red,()=>{
      B.beam('plain',a,b,.054,.047);
      B.pole('plain',a,c,.024,.021,7);
    });
  });
  B.t(red,()=>B.cyl('plain',0,3.014,0,.098,.061,.037,10));
  B.t(white,()=>B.box('render',-.771,.848,-D-.008,.771,.907,-D+.503,{bev:.009}));
}

function tap(B){
  const z=D-.018;
  B.t(green,()=>{
    B.lathe('plain',0,z,[[.088,.095],[.088,.131],[.065,.149],[.065,.681],
      [.078,.698],[.078,.734],[.071,.752],[.072,.793],[.083,.798],[.079,.832],[.04,.843],[0,.846]],16);
    B.pole('plain',[0,.693,z],[0,.669,z+.325],.032,.023,10);
    B.pole('plain',[0,.685,z+.325],[0,.619,z+.325],.029,.026,10);
    B.cyl('plain',0,.609,z+.325,.033,.031,.023,10);
    B.ball('plain',0,.691,z+.325,.024,.019,.023,8);
  });
  B.t([.041,.051,.041],()=>B.cyl('plain',0,.041,z+.324,.177,.177,.061,16));
  B.t([.217,.212,.201],()=>{
    for(let k=-3;k<=3;k++){
      const x=k*.042,w=Math.sqrt(.166**2-x*x);
      B.beam('plain',[x,.106,z+.324-w],[x,.106,z+.324+w],.012);
    }
  });
  // A kétnyelvű figyelmeztetés a kút melletti oszlopon.
  B.t(pine,()=>B.box('plain',-1.16,1.651,D+.057,-.78,2.131,D+.082));
  // A betűvonalak egy 3 × 3-as rácsban futnak, szóköz választja el az önálló vonásokat.
  const glyphs={N:'6082',E:'2068 34',M:'60428',I:'17',V:'072',Z:'0268',P:'60253',T:'02 17',A:'61028 35',D:'601586',O:'02860'};
  B.t(white,()=>['NEM','IVÓVÍZ','NEPITNÁ','VODA'].forEach((line,j)=>{
    for(let i=0;i<line.length;i++){
      const x=-.97+(i-(line.length-1)/2)*.049,y=2.061-.108*j,ch=line[i];
      const pt=k=>[x+(k%3-1)*.016,y+(1-Math.floor(k/3))*.029,D+.085];
      for(const path of glyphs[ch.normalize('NFD')[0]].split(' ')){
        for(let a=1;a<path.length;a++)B.beam('plain',pt(+path[a-1]),pt(+path[a]),.006);
      }
      if('ÓÁÍ'.includes(ch))B.beam('plain',[x,y+.035,D+.085],[x+.011,y+.044,D+.085],.005);
    }
  }));
}

function board(B){
  const cream=[.835,.697,.483];
  B.t(pine,()=>{
    for(const s of sides){
      const x=s*.703;
      B.cyl('plain',x,-.263,0,.036,.03,2.736,9);
      for(const y of [.29,.371,.773,2.296,2.383])B.cyl('plain',x,y,0,.048,.044,.024,8);
      B.ball('plain',x,2.474,0,.05,.05,.05,8);
    }
    B.box('plain',-.677,.798,-.037,.677,2.237,.037,{bev:.012});
    for(let j=0;j<3;j++){
      const p=u=>[1.406*u-.703,2.289+.183*sin(u*PI)+j*.054,0];
      for(let k=0;k<12;k++)B.pole('plain',p(k/12),p((k+1)/12),.012,.012,6);
    }
    B.ball('plain',0,2.525,0,.047,.047,.047,8);
  });
  // A helytörténeti tábla képtáblái és szövegblokkjai jelzésszerűek.
  B.t([.241,.09,.04],()=>B.box('plain',-.65,.824,.036,.65,2.211,.045));
  B.t(cream,()=>{
    B.box('plain',-.428,2.119,.045,.428,2.143,.047);
    for(const s of sides)for(let j=0;j<5;j++){
      const x=s*.3,y=1.242-j*.036;
      B.box('plain',x-.263,y,.045,x+.265-.02*(j%3),y+.011,.047);
    }
    B.box('plain',-.583,1.336,.045,.038,2.058,.047);
  });
  for(let i=0;i<4;i++){
    const x=-.428+(i%2)*.301,y=1.509+.353*(i>>1);
    B.t([[.319,.268,.185],[.341,.139,.057],[.119,.121,.148],[.463,.257,.186]][i],
      ()=>B.box('plain',x-.139,y-.161,.048,x+.139,y+.164,.052));
    if(i===2)B.t(cream,()=>{B.ball('plain',x,y+.061,.054,.048,.059,.006,8);B.ball('plain',x,y-.068,.054,.081,.077,.006,8)});
    B.t(cream,()=>{for(const r of [.024,.068])B.ball('plain',.177+r*5,1.42+i*.18,.05,.079,.077,.005,7)});
  }
  B.t([.043,.114,.387],()=>B.box('plain',-.117,.876,.045,.117,1.009,.048));
}

export function spring(B){
  B.with({w:0},()=>{
    B.at(0,.154,0,0,()=>{pad(B);shelter(B);tap(B)});
    B.at(-3.354,0,1.824,.115,()=>board(B));
  });
}
