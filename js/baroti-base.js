// Virt, Baróti Szabó Dávid oszlopa az SZMMI képei alapján. A méretek közelítőek.
import {rng} from './util.js';

const {PI,cos,sin}=Math, tau=2*PI;
const brass=[.87,.52,.163],ivory=[.99,.968,.86],white=[.99,.99,1];
const uv=[[0,0],[.14,0],[.14,.14],[0,.14]];

function paving(B){
  const rand=rng(1821);
  // Az egymástól különálló kövek között mohás fugák futnak.
  B.t([.193,.199,.092],()=>B.cyl('render',0,-.24,0,1.15,1.15,.312,48));
  for(let i=0;i<7;i++){
    const r=.186+i*.138,n=Math.round(tau*(r+.069)/.122);
    for(let j=0;j<n;j++){
      const a=tau*(j+.045+i*.27)/n,b=a+tau*.91/n,h=.083+.005*rand();
      const p=[[r,a],[r+.128,a],[r+.128,b],[r,b]].map(([d,t])=>[d*sin(t),h,d*cos(t)]);
      const l=.84-.18*rand()-.022*i;
      B.t([l,l*.957,l*.785],()=>{
        B.quad('render',...p,uv);
        for(let k=0;k<4;k++){
          const u=p[k],v=p[(k+1)%4];
          B.quad('render',v,u,[u[0],.065,u[2]],[v[0],.065,v[2]],uv);
        }
      });
    }
  }
  for(const s of [-1,1])for(let i=-1;i<=1;i++){
    const x=s*(1.15-.14*i*i),z=i*.526;
    B.t([.17,.23,.139],()=>B.ball('plain',x,.067,z,.143,.126,.159,7));
    for(let j=0;j<20;j++){
      const a=j*2.4,r=.08+rand()*.1,h=.155+rand()*.143;
      const u=x+r*cos(a),v=z+r*sin(a);
      B.t(j%4?[.265,.359,.24]:[.389,.342,.486],()=>B.pole('plain',
        [x+.42*r*cos(a),.04,z+.42*r*sin(a)],[u,h,v],.012,.004,4));
    }
  }
}

// Az apró feliratot az oszlop ívére fektetett vonalbetűkkel rajzoljuk.
const letters={
  B:['c012586','68bec'],A:['c315e','68'],R:['c02586','7e'],
  O:['15bd931'],T:['02','1d'],I:['02','1d','ce'],
  S:['20368bec'],Z:['02ce'],D:['c015bdc'],V:['09db2'],
  1:['31d','ce'],7:['02c'],3:['0257','7bec'],9:['ce82068'],8:['60286ce8']
};
function tablet(B){
  const wrap=(x,y,r=.197)=>[r*sin(x/.197),y,r*cos(x/.197)];
  const band=(x,y,w,h,r=.199)=>B.surf('plain',(u,v)=>wrap(x+w*(u-.5),y+h*(v-.5),r),
    Math.ceil(w/.017),1);
  B.t([.021,.019,.018],()=>{
    B.lathe('plain',0,0,[[.19,1.076],[.197,1.076],[.197,1.481],[.19,1.481]],24,
      {a0:PI/2-.80,a1:PI/2+.80,smooth:false});
    for(const s of [-1,1])B.at(0,0,0,s*.799,()=>B.box('plain',-.001,1.076,.187,.001,1.481,.197));
  });
  B.t(brass,()=>{
    for(const s of [-1,1]){
      band(0,1.278+s*.174,.258,.0025);
      band(s*.129,1.278,.0025,.35);
    }
    const label=(str,y,k)=>{
      for(let j=0;j<str.length;j++){
        const c=str[j],x=(j-(str.length-1)/2)*3.25*k;
        const pos=i=>[x+(i%3-1)*k,y+(2-Math.floor(i/3))*k];
        const stroke=([u,v],[p,q])=>{
          const f=k*.18/Math.hypot(u-p,v-q),a=(q-v)*f,b=(u-p)*f;
          B.quad('plain',wrap(u+a,v+b,.2),wrap(p+a,q+b,.2),wrap(p-a,q-b,.2),wrap(u-a,v-b,.2),uv);
        };
        if(c==='Á'||c==='Ó')stroke([x,y+k*2.4],[x+k,y+k*3.35]);
        for(const path of letters[c==='Á'?'A':c==='Ó'?'O':c]||[]){
          for(let i=1;i<path.length;i++)stroke(pos(parseInt(path[i-1],16)),pos(parseInt(path[i],16)));
        }
      }
    };
    label('BARÓTI SZABÓ DÁVID',1.359,.00397);
    label('1739   1819',1.33,.0037);
    band(0,1.33,.016,.00165,.2);
    // Domború, kör alakú jelvény a név fölött.
    B.surf('plain',(u,v)=>wrap((.0145+.002*v)*cos(tau*u),1.409+(.0145+.002*v)*sin(tau*u),.2),24,1,{flip:true});
    band(0,1.409,.0024,.019,.2);band(0,1.412,.013,.0024,.2);
  });
  for(const s of [-1,1])for(const t of [-1,1]){
    B.t([.88,.84,.74],()=>B.ball('plain',...wrap(.111*s,1.278+t*.152,.199),.006,.006,.005,7));
  }
  // A kétnyelvű életrajz apró sorainak helyét jelöljük.
  B.t([.621,.539,.387],()=>{
    for(let j=0;j<2;j++)[.129,.176,.162,.151,.117].forEach((w,i)=>{
      const y=1.293-j*.083-i*.012;
      band(-w*.26,y,w*.48,.0031);
      band(w*.26,y,w*.48,.0031);
    });
  });
}

function wreath(B){
  // Fém akasztó és a fenyőtobozok gyűrűje.
  B.t(brass,()=>{
    B.cyl('plain',0,.91,0,.191,.191,.006,40);
    B.ball('plain',0,.916,.204,.023,.024,.021,8);
    B.pole('plain',[0,.916,.211],[0,.849,.238],.005);
  });
  const y=.688;
  B.t([.121,.056,.019],()=>B.surf('plain',(u,v)=>{
    const d=.117+.045*cos(tau*v);
    return [d*cos(tau*u),y+d*sin(tau*u),.223+.045*sin(tau*v)];
  },30,7));
  for(let i=0;i<13;i++){
    const a=tau*i/13+.08,x=.116*cos(a),h=y+.116*sin(a);
    B.surf('plain',(u,v)=>{
      const t=tau*u+.82*v,r=.038*(.6+.5*sin(v*PI)-.55*v**6);
      const scale=r*(Math.round(10*v+12*u)%2?.8:1.13);
      return [x+.032*v*cos(a)+scale*cos(t),h+.032*v*sin(a)+scale*sin(t),.215+.089*v];
    },12,10,{col:(u,v)=>Math.round(v*10+12*u)%2?[.138,.047,.015]:[.39,.166,.074]});
  }
  // Az indák és a fehér virágok szirmai kifelé ívelnek.
  const petal=(x,h,a,z,len,w,c)=>B.t(c,()=>B.surf('plain',(u,v)=>{
    const d=v*len,r=(u-.5)*w*(.07+sin(PI*v));
    return [x+d*cos(a)-r*sin(a),h+d*sin(a)+r*cos(a),z+.025*v+.009*sin(v*PI)+.019*(u-.5)**2];
  },3,5,{flip:true}));
  for(let i=0;i<9;i++)petal(0,y+.024,i*2.39,.303,.144,.054,[.161,.276,.103]);
  for(const [x,h,size] of [[-.053,.723,1],[.05,.707,.89],[.003,.64,.71]]){
    for(let i=0;i<6;i++)petal(x,h,i*PI/3+.26,.319+(i%2)*.005,.074*size,.036*size,i%2?ivory:white);
    B.t([1,.678,.102],()=>B.ball('plain',x,h,.34,.011,.011,.009,7));
  }
  B.t(white,()=>{
    for(const s of [-1,1]){
      B.surf('plain',(u,v)=>[s*(.011+.078*sin(PI*v)),.527+.033*sin(tau*v)+(u-.5)*.043,.292-.053*v+.009*sin(PI*u)],
        3,14,{flip:s>0});
      B.surf('plain',(u,v)=>[s*(.013+.069*v+.011*sin(v*6))+.052*(u-.5),.522-(.364+s*.026)*v+.043*v**6*Math.abs(u-.5),
        .252+.032*cos(9*v+s)+.009*sin(PI*u)],4,15,{flip:true});
    }
    B.ball('plain',0,.526,.282,.028,.022,.027,8);
  });
}

export function barotiBase(B){
  paving(B);
  B.t([.918,.839,.765],()=>B.lathe('plaster',0,0,[
    [.19,.033],[.19,.493],[.188,.495],[.19,.498],[.19,1.525],[.186,1.53],[0,1.53]
  ],48));
  tablet(B);
  wreath(B);
}
