// Virt, a Gyerkényi Pyber család sírkamrája. A homlokzat a SZMMI 2021-es
// fényképeit követi. A címert egyszerűsítve, a hátfalat becslés alapján ábrázoljuk.
import {rng,lerp} from './util.js';

const {sin,cos,PI,abs,exp}=Math;
const ivory=[.86,.836,.78],chalk=[.98,.96,.91],stone=[.67,.65,.612];
const iron=[.033,.032,.035],rust=[.177,.074,.042],black=[.006,.006,.007];
const mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function block(B,c,x,y,z,w,h,d,m='render',bev=.006){
  B.t(c,()=>B.box(m,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,{bev}));
}

// A két szárny valós kereszt alakú nyílásait külön-külön határolják a lemezek.
function door(B,s){
  const r=rng(219+s),cx=.327*s;
  const metal=(x,y)=>{
    const u=x*s,f=.47+.12*sin(x*76)+.09*sin(154*x+y*3)+.13*sin(8*y+11*x)+.33*(r()-.5);
    const steel=mix([.068,.085,.11],[.44,.505,.584],f);
    const d=(u-.51)**2,stain=exp(-d*44-y*y*17)+.85*exp(-d*36-(y-1.865)**2*51)
        +.56*exp(-d*920-(y-1.57)**2*11)+.34*exp(-d*48-(y-.3)**2*70);
    return mix(steel,rust,Math.min(1,stain*(.72+.65*r())));
  };
  const sheet=(x0,x1,y0,y1)=>{
    const x=(u)=>cx+lerp(x0,x1,u),y=(v)=>lerp(y0,y1,v);
    B.surf('render',(u,v)=>[x(u),.17+y(v),1.389],
      Math.ceil((x1-x0)*51),Math.ceil((y1-y0)*47),{uv:[(x1-x0)*2,(y1-y0)*2],col:(u,v)=>metal(x(u),y(v))});
  };
  sheet(-.309,.309,0,1.005);
  sheet(-.309,.309,1.009,1.318);
  sheet(-.309,.309,1.699,1.857);
  for(const a of [-1,1]){
    const split=(w,b,t)=>sheet(a<0?-.309:w,a<0?-w:.309,b,t);
    split(.019,1.318,1.548);
    split(.109,1.548,1.598);
    split(.019,1.598,1.699);
    block(B,iron,cx+a*.022,1.488,1.366,.006,.23,.044,'plain',0);
    block(B,iron,cx+a*.022,1.768,1.366,.006,.101,.044,'plain',0);
  }
  block(B,rust,.536*s,1.745,1.4,.048,.213,.023,'plain',.003);
  block(B,rust,.555*s,1.81,1.411,.191,.049,.02,'plain',.003);
  block(B,iron,.629*s,1.762,1.418,.039,.127,.036,'plain',.003);
  for(const h of [.265,.35,.776,1.013,1.21,1.83]){
    B.t(rust,()=>B.ball('plain',.511*s,h,1.391,.012,.014,.005,6));
    B.t(stone,()=>B.ball('plain',.511*s,h+.001,1.395,.005,.005,.003,5));
  }
}

// Keskeny, festett nagybetűk a szemöldökkövön. A töréspontok 3×5-ös hálón vannak.
function lintel(B){
  const paths={
    G:['20CE87'],Y:['072','7D'],E:['20CE','68'],R:['C02576','7E'],
    K:['0C','26E'],N:['C0E2'],I:['02','1D','CE'],P:['C02576'],B:['C02576','68BEC'],
    C:['20CE'],S:['2068EC'],A:['C1E','9B'],L:['0CE'],D:['C015BDC']
  };
  const label='GYERKÉNYI PYBER CSALÁD',step=.065;
  B.t(iron,()=>[...label].forEach((ch,i)=>{
    const px=(i-(label.length-1)/2)*step;
    const pos=h=>{const n=parseInt(h,16),k=(ch==='A'||ch==='Á')&&n>=9&&n<=11?.75:1;return[px+(n%3-1)*.0196*k,2.117+(2-Math.floor(n/3))*.024,1.499]};
    const line=(a,b)=>B.beam('plain',a,b,.009);
    for(const path of paths[ch.normalize('NFD')[0]]||[]){
      for(let j=1;j<path.length;j++)line(pos(path[j-1]),pos(path[j]));
    }
    if(ch==='É'||ch==='Á')line([px-.007,2.174,1.499],[px+.01,2.19,1.499]);
  }));
}

function relief(B){
  // Középen a pajzs és sisak, kétoldalt csigás foszlányok, felül a szárnyak.
  block(B,stone,0,2.213,1.357,.543,.566,.045);
  B.t(ivory,()=>{
    B.surf('render',(u,v)=>{
      const x=2*u-1,w=.14*Math.sqrt(.01+Math.min(1,2.8*v));
      return [x*w,2.236+v*.211-.015*cos(x*PI)*v**5,1.382+.066*(1-x*x)*sin(PI*v)];
    },12,10);
    for(const s of [-1,1]){
      const stroke=(pts,r=.01,z=1.398)=>{
        let last;
        for(const [x,y] of pts){
          const p=[s*x,2.236+y,z];
          if(last)B.pole('plain',last,p,r,r,6);
          last=p;
        }
      };
      stroke([[0,0],[.061,.014],[.12,.044],[.139,.083],[.141,.212],[.096,.228],[0,.198]],.013);
      stroke([[.12,.076],[.177,.101],[.179,.143],[.148,.154]],.015);
      stroke([[.058,.294],[.111,.302],[.204,.264],[.213,.214],[.198,.171],[.17,.179],[.177,.207]],.018);
      stroke([[.081,.251],[.138,.231],[.173,.267],[.198,.352],[.188,.38],[.146,.382],[.129,.358],[.151,.338]],.018);
      for(let j=0;j<4;j++)stroke([[.037,.343+j*.023],[.115-j*.014,.393+j*.03],[.13-j*.025,.441+j*.029]],.014);
      stroke([[0,.12],[.04,.135],[.09,.137]],.008,1.45);
    }
    B.ball('render',0,2.535,1.404,.06,.073,.039);
    B.ball('render',0,2.595,1.407,.091,.022,.031);
    for(let i=-1;i<2;i++)B.beam('plain',[i*.035,2.592,1.41],[i*.047,2.655,1.412],.014);
  });
}

// Vékony sarjak a két falvég mellett.
function scrub(B,s){
  const r=rng(604+s);
  for(let i=0;i<8;i++){
    const x=s*(2.03+r()*.49),z=.53+1.23*r(),h=.8+1.76*r();
    let a=[x,-.27,z];
    B.t([.19,.137,.075],()=>{
      for(let j=1;j<=6;j++){
        const b=[a[0]+(r()-.47)*.21,j*h/6,a[2]+(r()-.5)*.24];
        B.pole('plain',a,b,.024-j*.0028,.02-j*.0028,5);
        if(j>2)B.pole('plain',a,[a[0]+r()*.67-.34,b[1]+.15,b[2]+.12],.011,.002,5);
        a=b;
      }
    });
  }
  for(let i=0;i<95;i++){
    const x=s*(1.44+r()*1.08),z=1.85+r()*.4;
    B.t(i%3?[.265,.261,.113]:[.389,.287,.123],()=>{
      B.tri('plain',[x-.027,-.04,z],[x+.027,-.04,z],[x+r()*.48-.24,.12+r()*.33,z+.13],[[0,0],[.1,0],[0,.25]]);
    });
  }
}

export function crypt(B){
  block(B,stone,0,-.63,0,4.35,.76,3.55);
  block(B,stone,0,-.31,1.75,1.595,.48,.68);
  block(B,ivory,0,.13,-.195,4.17,2.647,2.909,'plaster');
  block(B,black,0,.165,1.309,1.355,1.885,.105,'plain',0);
  for(const s of [-1,1]){
    block(B,ivory,s*1.35,.13,1.286,1.392,2.638,.136,'plaster');
    block(B,stone,s*1.675,.127,1.527,.803,.077,.522);
    block(B,chalk,s*1.675,.204,1.494,.767,2.48,.451,'plaster');
    for(const x of [1.32,1.69,2.033])block(B,ivory,s*x,.198,1.72,.045,2.48,.066);
    block(B,stone,s*1.675,2.673,1.505,.82,.04,.579);
    block(B,chalk,s*1.675,2.712,1.502,.89,.091,.625);
    door(B,s);scrub(B,s);
  }
  block(B,stone,0,2.774,.075,4.331,.332,3.55);
  block(B,ivory,0,2.021,1.341,1.32,.756,.029,'plaster');
  block(B,chalk,0,2.027,1.416,1.55,.18,.16);
  block(B,[.285,.325,.359],0,.17,1.391,.069,1.856,.03,'render',.004);
  block(B,iron,.072,.91,1.393,.045,.089,.009,'plain',.003);
  B.t(black,()=>B.ball('plain',.072,.96,1.4,.011,.021,.006,6));
  // Az eresz mentén megtelepedett zuzmó és a lefolyó esővíz nyomai.
  const r=rng(199);
  B.surf('render',(u,v)=>[4.307*(u-.5),2.783+.312*v,1.851],128,11,{
    uv:[4.3,.32],col:(u,v)=>{
      const damp=.38+.21*sin(u*12)+.14*sin(u*56)+.07*cos(u*101)+.06*cos(u*215);
      return mix(ivory,[.082,.084,.057],Math.min(.94,Math.max(0,damp*(.67+.55*r())*(1-.4*v)+.12*r())));
    }
  });
  lintel(B);relief(B);
}
