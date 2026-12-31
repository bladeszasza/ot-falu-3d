// A virti Baróti Szabó Dávid-mellszobor. Az arányokat a szemből és oldalról
// készült felvételek alapján becsültük (SZMMI, Fórum Intézet, Virt05.JPG).
import {CatmullRomCurve3,Vector3,Matrix4} from 'three';
import {barotiBase} from './baroti-base.js';

const {PI,sin,cos,abs,min,max,exp}=Math;
const metal=[.222,.228,.191],raised=[.312,.297,.231],shadow=[.092,.096,.081];
const verdigris=[.135,.362,.294],sides=[-1,1];
const tone=(c,k)=>c.map(x=>x*k);
const blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const fall=(x,w)=>exp(-x*x/(w*w));
const round=(x,p)=>Math.sign(x)*abs(x)**p;

// A keskeny bronzélek végei fokozatosan belesimulnak az alapfelületbe.
function ridge(B,color,r,path,steps=12){
  const line=new CatmullRomCurve3(path.map(q=>new Vector3(...q)));
  const {normals,binormals}=line.computeFrenetFrames(steps,false);
  const pts=line.getPoints(steps);
  B.t(color,()=>B.surf('plain',(u,v)=>{
    const i=Math.round(v*steps),a=u*2*PI,w=r*(.18+.82*sin(v*PI)**.56);
    return pts[i].clone().addScaledVector(normals[i],w*cos(a)).addScaledVector(binormals[i],w*sin(a)).toArray();
  },7,steps,{uv:[.035,.13]}));
}
function profile(rows,v){
  const x=v*(rows.length-1),i=min(rows.length-2,Math.floor(x)),t=x-i;
  const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
  return b.map((q,k)=>q+.5*t*(c[k]-a[k]+t*(2*a[k]-5*q+4*c[k]-d[k]+t*(3*(q-c[k])+d[k]-a[k]))));
}

// A szemgödör, az orrnyereg, a járomcsont és az ajak ugyanazon a hálón
// formálódik. Az arc középvonalánál sűrűbbek a minták. Méretek mm-ben.
function portrait(B){
  // Az álltól a fejtetőig 20 mm-enként a fél szélesség, az arc és a tarkó mélysége.
  const sections=[[10,76,45],[57,112,-15],[79,119,-48],[90,111,-73],
    [96,116,-95],[100,111,-109],[105,106,-117],[109,109,-123],
    [107,107,-128],[106,112,-129],[107,118,-126],[107,115,-121],
    [102,108,-114],[94,97,-102],[79,80,-88],[58,56,-66],[3,-5,-11]];
  const features=(x,y)=>{
    const a=abs(x),w=(X,Y,U,V)=>fall(a-X,U)*fall(y-Y,V);
    const lip=79-.0049*a*a+1.6*fall(a-10,6);
    const crease=32+.47*(120-y);
    return 7*w(0,37,38,19)-4*w(0,55,33,6) // áll
      +8*w(0,93,42,19)+5*w(15,lip+5,23,5)+7*w(10,lip-6,20,5)-5*w(14,lip,24,2.2)
      -6*w(crease,93,5.1,26)+4*w(crease+7,93,8,35)
      +12*w(75,139,27,17)-9*w(78,100,23,23) // orca
      -12*w(49,169,32,19)+7*w(48,158,26,8)-3*w(50,149,20,5)
      +13*w(47,199-.006*(a-49)**2,38,12)+4*w(16,202,9,23)
      +20*w(0,163,14,39)+37*w(0,126,17,17)+18*w(18,119,12,10)
      -4*w(0,107,22,5)-2*w(0,94,4,9)
      -1.7*w(13,222+.002*a*a,73,3)-1.2*w(0,234+.001*a*a,65,3);
  };
  function face(u,v){
    const t=(2*u-1)*PI,a=t-.69*sin(t),f=cos(a),[r,front,back]=profile(sections,v);
    const x=r*sin(a),y=320*v;
    const z=(front+back)*.5+(front-back)*.5*round(f,f>0?.77:1);
    const h=f<=0?0:features(x,y)*min(1,2.5*f);
    return [x,y,z+h+.24*sin(.15*y+.1*x)*cos(.22*x-.05*y)];
  }
  B.surf('plain',face,112,96,{uv:[.26,.14],col:(u,v)=>{
    const [x,y,z]=face(u,v),a=abs(x);
    const k=z>50?1-.18*fall(a-49,31)*fall(y-173,15)-.22*fall(y-78+.0049*x*x,4)*fall(x,38)
      +.15*fall(y-201,10)+.11*fall(y-135,17):.88;
    return tone(metal,k+.037*sin(x*.5+y*.35));
  }});
  for(const s of sides){
    const edge=(c,r,p)=>ridge(B,c,r,p.map(([x,y,z])=>[x*s,y,z]));
    // Irányba forduló szemhéj, homlokránc, orrnyílás, fülkagyló.
    B.t(tone(metal,.88),()=>B.ball('plain',s*47,168,86,23,9,9,12));
    B.t(tone(metal,.63),()=>B.ball('plain',s*45,169,94,5,4.7,1.4,10));
    edge(metal,3.8,[[23,166,102],[37,174,97],[51,176,94],[66,171,87],[75,165,83]]);
    edge(metal,2.4,[[23,166,101],[42,162,94],[58,162,90],[72,166,82]]);
    edge(tone(metal,.68),4.4,[[9,191,119],[29,199,124],[51,202,118],[72,198,102],[90,186,79]]);
    edge(shadow,3.8,[[6,114,136],[14,116,137],[20,116,134],[25,112,123]]);
    B.t(metal,()=>B.ball('plain',s*105,132,2,17,37,22,12));
    edge(raised,5.5,[[109,111,12],[117,143,17],[114,161,5],[112,156,-12],[113,122,-11],[109,102,2]]);
    edge(shadow,3.3,[[117,117,6],[121,137,6],[118,146,-3]]);
  }
  ridge(B,shadow,2.15,[[-38,72,112],[-25,76,116],[-10,79,119],[0,78,120],[16,79,118],[32,74,114],[39,71,110]]);
  hair(B);
}

function hair(B){
  const dark=tone(metal,.72);
  // A homlok két szélétől hátra futó fürtök, alul szalaggal összefogva.
  for(const s of sides){
    const sweep=(u,v)=>{
      const a=.87+.69*v+u*(PI-.87-.69*v),w=sin(PI*v);
      const r=46+87*w**.68+12*v+4*sin(46*u+5*v)+2.4*sin(89*u+7*v);
      const y=296-207*v-149*u**1.5*v+7*sin(13*u+5*v);
      return [s*sin(a)*r,y,cos(a)*(r+14)-12-103*v**3];
    };
    B.surf('plain',sweep,60,21,{flip:s>0,col:(u,v)=>tone(dark,.95+.16*sin(46*u+5*v)+.08*cos(89*u+7*v))});
    for(let i=0;i<8;i++){
      const path=Array.from({length:7},(_,j)=>sweep(.025+i*.073+.013*sin(j+i),.13+j*.136));
      ridge(B,blend(metal,dark,i%3*.31),5+i%2,path);
    }
    ridge(B,metal,6.1,[[s,317,0],[56*s,298,29],[94*s,249,51],[109*s,191,40],[117*s,143,-27]]);
  }
  B.t(dark,()=>B.ball('plain',0,91,-107,97,105,64,16));
  for(let i=-3;i<=3;i++){
    ridge(B,metal,14,[[i*22,107,-131],[i*17,38,-146],[i*9,-3,-152],[i*15,-48,-164],[i*13,-109+6*cos(i),-192]]);
  }
  B.t(raised,()=>B.ball('plain',0,-2,-149,43,12,34,14));
}

function mantle(B){
  // Kerek bronztalp, magas állógallér, a mellrészen zöldes patina.
  B.t(metal,()=>B.lathe('plain',0,0,[[163,0],[164,7],[162,58],[175,65],[0,65]],48));
  const chest=[[175,158,50],[211,162,94],[218,161,191],[204,153,291],[185,134,398],
    [149,118,483],[111,102,523],[100,99,577],[95,96,624],[93,95,638],[72,75,678]];
  B.surf('plain',(u,v)=>{
    const a=PI*(u*2-1),[w,d,h]=profile(chest,v);
    const x=sin(a)*w;
    const k=2.3*sin(.11*h+abs(x)*.04)*cos(x*.04)+sin(.23*h-.085*x);
    return [x,h,d*round(cos(a),.62)+k];
  },72,46,{uv:[.36,.27],col:(u,v)=>{
    const m=sin(91*u+64*v)*sin(241*u-8*v)+sin(1143*u)*sin(122*v);
    return blend(metal,verdigris,.13+min(.77,max(0,m*.32)));
  }});
  B.t(raised,()=>B.lathe('plain',0,0,[[96,607],[102,611],[102,620],[96,624]],36));
  const buttons=[[126,162,133],[199,160,130],[274,154,123],[347,145,111],[419,131,101],[488,117,86],[561,102,0]];
  ridge(B,metal,6,buttons.map(([y,z])=>[0,y,z+1]));
  for(const [y,z,w] of buttons){
    B.t(raised,()=>B.ball('plain',0,y,z+6,10,10,9,10));
    if(w)for(const s of sides){
      const p=[[5,y,z+5],[w*.32,y-1,z+4],[w*.7,y+3,z-5],[w,y+7,z-17]];
      ridge(B,blend(raised,verdigris,.29),5,p.map(([x,h,d])=>[s*x,h,d]),9);
      ridge(B,metal,3.8,[[4*s,y-9,z+2],[w*.6*s,y-5,z-5],[w*s,y+7,z-17]],7);
    }
  }
  // A vállak külső széle kissé feljebb végződik. A két kihajtott hajtóka
  // a nyaknál összeér a gallérral.
  const cloak=[[403,189,62],[372,187,154],[335,172,255],[298,158,356],[254,144,435],
    [192,122,479],[148,112,512],[119,101,575],[102,91,614]];
  const drape=(u,v)=>{
    const a=.46+u*(2*PI-.92),[w,d,h]=profile(cloak,v),f=sin(a);
    const fold=cos(13*a+.7*v)+.4*sin(18*a+v);
    return [w*f+5*fold*f,h+48*f*f*(1-v)**3-17*v**3*abs(f),cos(a)*(d+fold*9)];
  };
  B.surf('plain',drape,84,29,{uv:[.48,.24],col:(u,v)=>tone(metal,.94+.08*cos(u*68+v)+.05*sin(315*u+210*v))});
  B.surf('plain',(u,v)=>drape(u,0).map((b,i)=>i===1?b*(1-v)+v*52:b*(1-v)),84,1);
  for(const s of sides){
    const edge=(u,v)=>{
      const [x,y,z]=drape(s>0?u*.066:1-u*.066,v);
      return [x,y,z+(1-u)*((1-v)*31+13)+5*sin(u*PI)];
    };
    B.t(raised,()=>B.surf('plain',edge,12,26,{flip:s<0,uv:[.058,.29]}));
    B.t(metal,()=>B.surf('plain',(u,v)=>{
      const [x,y,z]=edge(0,v);return [x-s*4*(1-u),y,z-(1-u)*130];
    },1,21,{flip:s>0}));
    ridge(B,metal,6,Array.from({length:10},(_,i)=>edge(0,i/9)),25);
  }
}

export function baroti(B){
  barotiBase(B);
  // A portré és a köpeny pontjait milliméterben adjuk meg a bronztalptól.
  B.at(0,1.53,0,0,()=>B.with({M:B.M.clone().multiply(new Matrix4().makeScale(.001,.001,.001))},()=>{
    mantle(B);
    B.at(0,606,36,-.058,()=>portrait(B));
  }));
}

