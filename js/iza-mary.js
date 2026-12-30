// Izsa, a kút melletti Mária-szobor. A 2025-ös újraszentelés képei
// (Izsai Községi Hivatal, Ma7). A méretek és a hátoldal becslések.
import {lerp,rng} from './util.js';

const {PI,sin,cos,sqrt,max,min}=Math;
const stone=[.76,.555,.38], light=[.851,.651,.471], shadow=[.434,.303,.201];
const bronze=[.067,.067,.061],gold=[1.43,.84,.19], rim=[1.64,1.14,.42];
const sides=[-1,1], uv=[[0,0],[1,0],[1,1],[0,1]];
const scaled=(c,m)=>c.map(x=>x*m);

// Mintavétel a redők, az ujjak és a kőbe faragott szélek vezetőgörbéin.
function curve(p,t){
  const u=t*(p.length-1),i=min(p.length-2,Math.floor(u)),s=u-i;
  const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(i+2,p.length-1)];
  return b.map((x,j)=>x+.5*s*(c[j]-a[j]+s*(2*a[j]-5*x+4*c[j]-d[j]+s*(3*x-3*c[j]-a[j]+d[j]))));
}
function cord(B,path,n=8){
  // A görbe pontjain a negyedik koordináta a helyi sugár.
  const len=2*(path.length-1);
  B.surf('plain',(u,v)=>{
    const [x,y,z,r]=curve(path,v),a=curve(path,max(0,v-.002)),b=curve(path,min(1,v+.002));
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy)||1;
    const c=dx/d,s=dy/d,h=dz/d,f=1/sqrt(1+h*h),l=2*PI*u;
    const e=r*cos(l),g=r*sin(l);
    return [x+s*e-h*f*c*g,y-c*e-h*f*s*g,z+f*g];
  },n,len,{flip:true});
}

function pedestal(B){
  const box=(w,a,b,c=stone)=>B.t(c,()=>B.box('render',-w,a,-w,w,b,w,{bev:.009}));
  box(.625,-.36,.16,shadow);box(.543,.16,.28);box(.428,.28,.4);
  box(.346,.4,1.59);box(.378,1.59,1.66,light);
  B.t(stone,()=>{for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{
    B.quad('render',[-.35,1.66,.35],[.35,1.66,.35],[.53,1.81,.53],[-.53,1.81,.53],uv);
  })});
  box(.539,1.81,1.888,light);box(.488,1.888,1.97);box(.309,1.97,2.067);
  // A felirattábla két sarka le van vágva. A szöveg helyét finom sorok jelzik.
  const border=[[-.251,.47],[-.251,1.438],[-.19,1.5],[.19,1.5],[.251,1.438],[.251,.47],[-.251,.47]];
  B.t(shadow,()=>{for(let i=1;i<border.length;i++)B.beam('plain',[...border[i-1],.345],[...border[i],.345],.011)});
  B.t([.29,.156,.085],()=>{
    B.box('plain',-.005,1.35,.347,.005,1.422,.354);
    B.box('plain',-.027,1.394,.347,.027,1.404,.354);
  });
  const letters=[.106,.198,.187,.116,.16,.206,.151,.144,.186,.101];
  B.t(scaled(stone,.71),()=>letters.forEach((w,i)=>{
    const h=1.304-.045*i;
    B.box('plain',-w,h,.3463,w,h+.008,.348);
  }));
  // A talapzat pereméről előrenyúló mécses.
  B.t(bronze,()=>B.beam('plain',[0,1.813,.49],[0,1.898,.576],.038));
  B.t(light,()=>B.lathe('plain',0,.557,[[.048,1.891],[.052,1.948],[.036,1.982]],10));
  B.t(gold,()=>B.lathe('plain',0,.557,[[.048,1.98],[.039,2],[.005,2.034]],10));
  B.t(stone,()=>B.lathe('render',0,0,[[.301,2.066],[.3,2.139],[.263,2.206],[.16,2.246],[0,2.253]],32));
  for(const s of sides)B.t(gold,()=>cord(B,[
    [s*.15,2.14,-.024,.065],[s*.288,2.175,-.024,.061],[s*.391,2.239,-.021,.052],
    [s*.456,2.331,-.01,.032],[s*.47,2.413,.001,.004]],12));
  B.t(shadow,()=>cord(B,[[-.229,2.124,.186,.006],[-.11,2.183,.27,.019],[.005,2.219,.261,.018],[.19,2.17,.211,.024],[.288,2.139,.058,.013]]));
}

function halo(B){
  const y=3.598,z=-.133,r=.237;
  B.t(gold,()=>{
    B.surf('plain',(u,v)=>{
      const a=u*2*PI,f=r+.006*cos(v*2*PI);
      return [f*cos(a),y+f*sin(a),z+.006*sin(v*2*PI)];
    },48,6);
    for(let i=0;i<12;i++){
      const a=i*PI/6,x=r*sin(a),h=y+r*cos(a);
      const star=j=>{
        const f=j%2?.014:.036,t=j*PI/5;
        return [x+sin(t)*f,h+cos(t)*f,z];
      };
      for(let j=0;j<10;j++){
        B.tri('plain',[x,h,z+.014],star(j+1),star(j),uv);
        B.tri('plain',[x,h,z-.009],star(j),star(j+1),uv);
      }
    }
  });
  B.t(bronze,()=>{
    B.cyl('plain',0,1.93,-.322,.026,.023,2.234,8);
    B.beam('plain',[0,4.145,-.347],[0,4.145,.3],.034);
    B.beam('plain',[0,3.825,-.331],[0,3.825,z],.017);
    const outer=(u,v,k=0)=>{const a=(u-.5)*2.814;return [(.507+k)*sin(a),3.654+(.507+k)*cos(a),lerp(-.37,.337,v)]};
    for(const k of [0,.013])B.surf('plain',(u,v)=>outer(u,v,k),22,1,{flip:k>0});
    for(const v of [0,1])B.surf('plain',(u,t)=>outer(u,v,.013*t),22,1,{flip:!v});
    for(const u of [0,1])B.surf('plain',(v,t)=>outer(u,v,.013*t),1,1,{flip:!!u});
    B.ball('plain',0,4.141,.337,.018);
  });
}

function robe(B){
  // Középvonal, fél szélesség, fél mélység, a redő amplitúdója.
  const profile=[
    [2.208,-.008,.245,.201,.026],[2.265,-.007,.231,.194,.019],
    [2.38,-.005,.213,.173,.011],[2.62,.023,.196,.16,.012],
    [2.86,.02,.185,.155,.015],[3.036,.01,.147,.122,.01],
    [3.123,.013,.173,.142,.006],[3.234,.007,.155,.116,.003],[3.298,0,.076,.072,.001]
  ];
  const gown=(u,v)=>{
    const [y,x,w,d,a]=curve(profile,v),t=u*2*PI,k=t*13-1.6*v+sin(v*6)*.32;
    const r=a*(cos(k)-.34*cos(2*k)+.33*sin(t*9+v*5));
    const hem=max(0,1-v*4);
    return [x+sin(t)*(w+r),y+hem*(.025*cos(t*5)+.011*sin(t*9)),cos(t)*(d+r)+.026*sin(v*PI)];
  };
  B.surf('plain',gown,80,23,{col:(u,v)=>scaled(light,.94+.08*cos(u*26*PI-1.6*v+sin(v*6)*.32))});
  B.t(stone,()=>B.ball('plain',0,3.543,-.006,.107,.116,.111,14));
  B.t(stone,()=>{for(const t of [-1,1])B.ball('plain',t*.081,2.229,.151,.059,.039,.114,10)});
  for(const s of sides){
    // A vállról lefutó kendő széle az egyik oldalon a könyökön gyűlik össze.
    const wrap=s<0;
    const seam=wrap?[
      [-.22,2.227,.104],[-.209,2.409,.163],[-.124,2.594,.203],[-.071,2.717,.208],
      [-.103,2.847,.236],[-.05,2.914,.254],[-.113,2.95,.258],[-.151,3.124,.184],[-.077,3.274,.125],
      [-.088,3.357,.112],[-.095,3.517,.123],[-.087,3.603,.122],[-.054,3.648,.119],[0,3.667,.106]
    ]:[
      [.217,2.241,.109],[.238,2.4,.155],[.199,2.529,.139],[.218,2.73,.124],[.183,2.87,.182],
      [.167,3.01,.185],[.158,3.173,.167],[.085,3.275,.114],[.083,3.402,.116],
      [.095,3.517,.123],[.087,3.603,.122],[.054,3.648,.119],[0,3.667,.106]
    ];
    const shape=[
      [2.21,.294,.206],[2.5,.269,.221],[2.88,.275,.21],[3.035,.29,.206],
      [3.189,.251,.186],[3.272,.188,.14],[3.354,.134,.129],[3.544,.121,.121],[3.61,.099,.085],[3.667,.006,.008]
    ];
    const cloth=(u,v)=>{
      const [x,y,z]=curve(seam,v);
      let i=1;while(i<shape.length-1&&y>shape[i][0])i++;
      const [a,w,d]=shape[i-1],[b,q,m]=shape[i],k=min(1,(y-a)/(b-a)),f=sin(PI*u);
      const top=min(1,max(0,(y-3.508)*6.67));
      const gathered=wrap?max(0,1-Math.abs(y-2.988)*5):0;
      const flutes=sin(18*u+v*2)+.32*sin(36*u-6*v);
      const fold=.023*(flutes*(1-gathered)+1.5*gathered*cos(79*v+u*7))*(1-top*.81)*f;
      const w1=lerp(w,q,k),d1=lerp(d,m,k);
      return [lerp(x,0,u)+s*f*(.63*w1+fold),y+f*(.014*flutes*(1-top)-.048*gathered+.008*top),lerp(z,-d1-.022,u)+f*(.026+fold)];
    };
    B.surf('plain',cloth,19,45,{flip:s<0,col:(u,v)=>scaled(stone,1+.11*sin(18*u+v*2))});
    B.surf('plain',(u,v)=>{
      const [x,y,z]=cloth(u,v);return [x-s*.015*(1-u),y-.008,z-.022*(1-u)]
    },15,32,{flip:s>0,col:()=>shadow});
    B.t(light,()=>cord(B,seam.map(p=>[...p,.01])));
  }
}
function face(B){
  B.t(stone,()=>B.lathe('plain',0,.02,[[.088,3.22],[.061,3.319],[.059,3.401],[.068,3.459]],16));
  const skull=[
    [3.377,.024,.054,.072],[3.405,.058,.081,.05],[3.444,.074,.092,.044],
    [3.483,.082,.102,.037],[3.516,.085,.098,.036],[3.556,.082,.104,.035],
    [3.61,.074,.093,.027],[3.642,.045,.072,.014],[3.651,.005,.015,.008]
  ];
  B.t(light,()=>B.surf('plain',(u,v)=>{
    const [y,w,d,z]=curve(skull,v),a=u*2*PI,x=sin(a)*w;
    const recess=.007*max(0,1-Math.abs(y-3.511)*58)*max(0,1-Math.abs(Math.abs(x)-.038)*37);
    return [x,y,z+cos(a)*(d-recess)];
  },32,20));
  B.t(stone,()=>{
    B.pole('plain',[0,3.452,.151],[0,3.526,.13],.014,.009,9);
    B.ball('plain',0,3.453,.151,.017,.013,.013,10);
    for(const s of sides){
      B.ball('plain',s*.014,3.45,.144,.009,.007,.008,8);
      B.ball('plain',s*.032,3.511,.124,.021,.009,.008,8);
      cord(B,[[s*.012,3.526,.13,.004],[s*.036,3.533,.13,.006],[s*.061,3.526,.103,.003]],6);
      B.t(shadow,()=>cord(B,[[s*.014,3.513,.133,.001],[s*.034,3.508,.132,.0039],[s*.055,3.512,.119,.001]],5));
    }
    B.ball('plain',0,3.418,.132,.02,.006,.005);
    B.t(shadow,()=>cord(B,[[-.024,3.429,.129,.001],[0,3.425,.139,.002],[.024,3.429,.129,.001]],5));
    for(let i=0;i<3;i++)cord(B,[[-.072,3.292+i*.01,.069,.009],[0,3.27+i*.013,.105,.009],[.074,3.294+i*.011,.07,.009]]);
  });
}
function hands(B){
  for(const s of sides){
    B.t(stone,()=>{
      cord(B,[[s*.148,3.175,.017,.086],[s*.199,3.062,.066,.082],[s*.195,3.008,.12,.071],
        [s*.141,3.064,.179,.062],[s*.114,3.1,.19,.075],[s*.107,3.106,.198,.064]],12);
      for(let j=0;j<3;j++)cord(B,[[s*(.146+j*.012),3.037-j*.015,.224,.011],[s*(.177+j*.01),3.065-j*.017,.205,.013],[s*(.19+j*.01),3.102-j*.01,.162,.01]]);
    });
    B.t(light,()=>{
      const h=s>0?3.16:3.177;
      B.pole('plain',[s*.121,3.088,.202],[s*.066,h,.198],.034,.037,10);
      B.ball('plain',s*.068,h-.005,.201,.044,.032,.022,10);
      for(let i=0;i<4;i++){
        const y=h+.019-i*.011;
        cord(B,[[s*.068,y,.216,.007],[s*.036,y+.005,.224,.007],[s*.006,y,.222-s*.008,.006],[-s*.012,y-.008,.21-s*.009,.004]],6);
      }
      B.pole('plain',[s*.062,h+.008,.19],[s*.023,h+.024,.188],.013,.009,7);
    });
  }
}

function garden(B){
  const r=rng(1857);
  B.t([.265,.155,.09],()=>B.box('plain',-1.687,-.31,-1.687,1.687,.061,1.687));
  for(let j=0;j<4;j++)B.at(0,0,0,j*PI/2,()=>{
    B.t([.54,.255,.16],()=>B.box('render',-1.767,-.31,1.655,1.657,.138,1.766));
    B.t([.42,.206,.104],()=>{
      for(const h of [.214,.84])B.box('wood',-1.71,h,1.644,1.71,h+.057,1.677);
      B.box('wood',-1.748,.13,1.635,-1.657,1.045,1.737);
    });
    for(let i=0;i<22;i++){
      const x=(i-10.5)*.15,wide=.063;
      B.t(scaled([1.62,1.285,.898],.84+.19*r()),()=>{
        const profile=[[.151,wide],[.284,wide],[.366,.042],[.448,wide],[.757,wide],[.802,.044],[.848,wide],[.974,wide],[.997,.035]];
        // Az íves lécek közös csúcsú hálót kapnak.
        const plank=(u,v)=>{
          const [y,w]=profile[Math.round(v*(profile.length-1))];
          const a=Math.round(u*4);
          return [x+(a===1||a===2?w:-w),y,a===2||a===3?1.676:1.711];
        };
        for(let l=0;l<4;l++)B.surf('wood',(u,v)=>plank((u+l)/4,v),1,profile.length-1,{uv:[.12,.85]});
        B.quad('wood',plank(0,1),plank(.25,1),plank(.5,1),plank(.75,1),uv);
      });
    }
    for(let n=0;n<10;n++){
      const x=(n-4.5)*.293,z=1.19+r()*.21,h=.22+r()*.19;
      if(j===0&&Math.abs(x)<.51)continue;
      B.t(scaled([.076,.134,.023],.85+.22*r()),()=>B.ball('plain',x,h*.53,z,.2,h*.59,.23,6));
      B.t([[.92,.17,.12],[.99,.64,.19],[.99,.93,.87],[.78,.11,.26]][n%4],()=>{
        for(let i=0;i<3;i++)B.ball('plain',x+.087*cos(i*2),h+r()*.053,z+.107*sin(i*2),.046,.034,.05,4);
      });
    }
  });
  for(const s of sides)B.t(bronze,()=>B.box('plain',s*.49-.019,.134,1.718,s*.49+.019,1.02,1.753));
}

export function izaMary(B){
  B.with({w:0},()=>{
    pedestal(B);halo(B);robe(B);face(B);hands(B);garden(B);
  });
}
