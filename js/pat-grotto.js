// A pati Lourdes-i barlang festett szobrai. A ruhák, a testtartás és a fülke
// arányai Pat község és a Visit Danube fényképeit követik. Az arcok rekonstrukciók.
import {Matrix4,Vector3} from 'three';
import {lerp} from './util.js';

const {PI,sin,cos,abs,min,max}=Math,TAU=2*PI,sides=[-1,1];
const ivory=[1.09,1.055,.986],white=[1.06,1.08,1.11],blue=[.19,.57,.88],gold=[.68,.37,.102];
const skin=[1.12,.727,.48],hair=[.135,.069,.03],umber=[.089,.046,.026],wine=[.28,.071,.061],lilac=[.525,.405,.661];
const shade=(c,k)=>c.map(x=>x*k);
const surface=(B,c,f,n,m,opt)=>B.t(c,()=>B.surf('plain',f,n,m,{uv:[.08,.12],...opt}));
const oval=(B,c,x,y,z,w,h=w,d=w,n=9)=>surface(B,c,(u,v)=>{
  const a=TAU*u,t=(v-.5)*PI;
  return [x+w*sin(a)*cos(t),y+h*sin(t),z+d*cos(a)*cos(t)];
},n,max(4,Math.round(n*.55)));

// Egy vezérpontsorral vezetjük a ruha redőit és a rásimuló szegélyt is.
function curve(P,t){
  const u=t*(P.length-1),i=min(P.length-2,Math.floor(u)),s=u-i;
  const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(i+2,P.length-1)];
  return b.map((x,j)=>x+.5*s*(c[j]-a[j]+s*(2*a[j]-5*x+4*c[j]-d[j]+s*(3*x-3*c[j]-a[j]+d[j]))));
}
// Változó vastagságú ív, a keresztmetszet végig merőleges a vonalra.
function cord(B,c,P,n=7,k=2){
  const count=(P.length-1)*k,rings=[];
  let side=new Vector3(1,0,0);
  for(let i=0;i<=count;i++){
    const t=i/count,[x,y,z,r]=curve(P,t);
    const dir=new Vector3(...curve(P,min(1,t+.002))).sub(new Vector3(...curve(P,max(0,t-.002)))).normalize();
    if(abs(side.dot(dir))>.995)side=abs(dir.y)<.8?new Vector3(0,1,0):new Vector3(0,0,1);
    side.addScaledVector(dir,-side.dot(dir)).normalize();
    rings.push({x,y,z,r,p:side.clone(),q:new Vector3().crossVectors(dir,side)});
  }
  surface(B,c,(u,v)=>{
    const {x,y,z,r,p,q}=rings[Math.round(v*count)],a=cos(u*TAU)*r,b=sin(u*TAU)*r;
    return [x+a*p.x+b*q.x,y+a*p.y+b*q.y,z+a*p.z+b*q.z];
  },n,count);
}
// Függőleges profil [magasság, szélességi és mélységi sugár, mélységi közép].
function dress(B,c,P,folds,n=36){
  const shape=(u,v)=>{
    const [y,w,d,z]=curve(P,v),a=TAU*u,r=1+folds(a,v);
    return [w*r*sin(a),y,z+d*r*cos(a)];
  };
  surface(B,c,shape,n,(P.length-1)*3,{col:(u,v)=>shade(c,.97+folds(TAU*u,v)*1.8)});
  return shape;
}

function head(B,young){
  const f=young?.92:1,M=B.M.clone().multiply(new Matrix4().makeRotationX(young?-.55:.085)).scale(new Vector3(f,f,f));
  B.with({M},()=>{
    const P=[[-.067,.006,.013,.028],[-.061,.021,.029,.019],[-.047,.034,.045,.009],
      [-.024,.045,.051,.003],[-.006,.049,.054,0],[.016,.05,.058,-.004],[.039,.048,.056,-.006],
      [.06,.034,.043,-.008],[.071,.003,.006,-.007]];
    // Az orrnyereg és a szemgödör ugyanannak a felületnek a része.
    surface(B,skin,(u,v)=>{
      const [y,w,d,z]=curve(P,v),a=(u-.5)*TAU,x=sin(a)*w;
      const nose=.012*max(0,1-abs(x)/.011)*max(0,1-abs(y+.014)/.032);
      const eye=.004*max(0,1-abs(abs(x)-.02)/.017)*max(0,1-abs(y-.003)/.012);
      return [x,y,z+d*cos(a)+max(0,cos(a))*(nose-eye)];
    },36,24);
    oval(B,skin,0,-.017,.063,.008,.006,.006);
    for(const s of sides){
      oval(B,shade(skin,.94),s*.006,-.019,.058,.005,.003,.005,7);
      oval(B,ivory,s*.019,.002,.047,.01,.0045,.004,9);
      oval(B,hair,s*.018,young?.003:.001,.051,.0038,.004,.0024,7);
      oval(B,white,s*.018-.001,.003,.053,.001,.001,.0007,5);
      cord(B,umber,[[s*.008,.002,.052,.0006],[s*.017,.005,.051,.0016],[s*.024,.005,.047,.0016],[s*.033,.003,.039,.0006]],5);
      cord(B,hair,[[s*.008,.015,.053,.001],[s*.021,.018,.05,.002],[s*.031,.016,.042,.0014],[s*.037,.012,.035,.0004]],5);
      cord(B,hair,[[0,.047,.042,.009],[s*.027,.041,.039,.011],[s*.045,.026,.022,.01],
        [s*.049,-.003,.009,.009],[s*.044,-.034,-.001,.005]],7);
    }
    cord(B,[.6,.158,.121],[[-.014,-.035,.051,.0007],[-.005,-.034,.056,.0024],
      [0,-.035,.057,.0023],[.006,-.034,.056,.0024],[.014,-.035,.051,.0007]],6);
    oval(B,[.85,.318,.24],0,-.038,.054,.0095,.0025,.0029);
    oval(B,hair,0,.048,.009,.044,.024,.041,12);
    if(young){
      // A kendő homlok fölötti széle az arctól a tarkóig simul a fejre.
      const cap=(u,v)=>{
        const a=PI*(u*1.35-.175),w=.064+.005*sin(4*PI*u)*v-.015*v**3;
        return [-w*cos(a),.007+.074*sin(a)-.019*v*v,lerp(.031+.027*sin(a),-.076,v)];
      };
      surface(B,white,cap,22,6);
      cord(B,ivory,Array.from({length:19},(_,i)=>[...cap(i/18,0),.0035]),5,1);
      oval(B,white,0,0,-.033,.061,.071,.051,14);
    }
  });
}

// A palást szétnyílik a karok előtt, alján a két visszahajtott szél aranyszínű.
function mantle(B){
  const P=[[.041,.16,.133,.01,.49],[.15,.164,.13,-.004,.57],[.31,.155,.132,-.005,.695],
    [.413,.171,.128,-.005,.9],[.456,.19,.127,0,.84],[.512,.166,.134,.003,1.11],
    [.574,.178,.14,.006,.84],[.673,.165,.141,.01,.87],[.729,.152,.12,.012,.86],
    [.785,.111,.098,.014,.77],[.842,.081,.087,.013,.77],[.884,.074,.09,.013,.85],
    [.908,.073,.092,.012,.742],[.927,.071,.093,.011,.59],[.94,.067,.088,.011,.37],
    [.946,.063,.085,.011,.012],[.96,.044,.056,.007,0],[.966,.001,.002,.006,0]];
  const f=(u,v)=>{
    const [y,w,d,z,gap]=curve(P,v),a=lerp(max(0,gap),TAU-max(0,gap),u);
    const edge=max(0,1-16*min(u,1-u))*min(1,max(0,(.72-v)*6));
    const r=1+(.075-.068*v)*sin(9*a+3*v)+.019*cos(16*a-5*v);
    return [sin(a)*w*r,y+.007*cos(6*a)*(1-v)**3,z+cos(a)*d*r+edge*.013*sin(9*PI*v)];
  };
  surface(B,ivory,f,44,51,{col:(u,v)=>shade(ivory,.94+.061*cos(43*u+3*v))});
  for(const s of [0,1]){
    const edge=Array.from({length:46},(_,i)=>[...f(s,i/51),.0037-.0013*i/45]);
    cord(B,gold,edge,5,1);
  }
}
function prayer(B){
  for(const s of sides){
    const elbow=[s*.131,.56,.077];
    cord(B,white,[[s*.076,.707,.002,.046],[s*.112,.652,.033,.045],[...elbow,.047]],12,4);
    oval(B,white,...elbow,.048,.052,.049,12);
    const cuff=[s*.04,.635,.143];
    cord(B,white,[[...elbow,.046],[s*.092,.592,.121,.043],[...cuff,.033]],12,4);
    cord(B,gold,[[s*.044,.632,.142,.034],[...cuff,.034],[s*.036,.638,.144,.032]],12);
    oval(B,ivory,...cuff,.029,.03,.032,12);
    cord(B,skin,[[s*.045,.632,.144,.016],[s*.019,.654,.149,.017],[s*.01,.673,.15,.014]],9);
    oval(B,skin,s*.011,.669,.15,.012,.033,.019);
    for(let i=0;i<4;i++){
      const z=.137+i*.009;
      cord(B,skin,[[s*.012,.668,z,.006],[s*.007,.697,z+.002,.005],[s*.004,.727-i*.004,z+.003,.0035]],5);
    }
    cord(B,shade(skin,.92),[[s*.024,.65,.156,.009],[s*.019,.676,.171,.007],[s*.009,.686,.169,.004]],6);
  }
  // Rajta a rózsafüzér két szára, a nagyobb szemek és a függő kereszt.
  const path=[[.035,.64,.168],[.033,.588,.184],[-.018,.523,.163],[-.077,.476,.132],
    [-.092,.504,.135],[-.075,.575,.168],[-.063,.606,.18],[-.045,.64,.174]];
  const hanging=[[-.077,.476,.132],[-.054,.431,.113],[-.042,.364,.103],[-.031,.312,.105]];
  for(const [p,n] of [[path,35],[hanging,13]]){
    cord(B,umber,p.map(q=>[...q,.0017]),5);
    for(let i=0;i<=n;i++){
      const r=i%6?.0041:.0058;
      oval(B,i%6?umber:gold,...curve(p,i/n),r,r,r,5);
    }
  }
  B.t(umber,()=>{
    B.beam('plain',[-.031,.312,.105],[-.025,.245,.116],.008,.007);
    B.beam('plain',[-.05,.289,.109],[-.008,.293,.109],.008,.007);
  });
}

function mary(B){
  dress(B,white,[[.032,.121,.092,.012],[.051,.139,.101,.012],[.17,.117,.091,.007],
    [.33,.097,.083,0],[.5,.081,.069,.005],[.578,.091,.081,.005],
    [.68,.103,.08,.008],[.736,.097,.062,.002],[.781,.035,.038,.014]],
    (a,v)=>(.052+.02*cos(4*a))*(1-.5*v)*sin(13*a+.4*cos(7*v)+.3*sin(6*a)),54);
  oval(B,skin,0,.79,.016,.034,.072,.036);
  for(let i=0;i<2;i++)cord(B,ivory,[[-.055,.758-i*.012,.029,.006],
    [0,.736-i*.011,.076,.008],[.055,.758-i*.012,.029,.006]],7,5);
  B.at(0,.873,.025,-.07,()=>head(B,false));
  mantle(B);
  // Az öv két szabad vége a szoknya ívét és redőit követi.
  dress(B,blue,[[.478,.086,.084,.005],[.502,.092,.081,.005],[.539,.091,.084,.005]],
    (a,v)=>.026*sin(4*PI*v+sin(a*2)),28);
  for(const s of sides){
    surface(B,blue,(u,v)=>{
      const x=s*(.023+.03*v+.014*sin(5*v))+(u-.5)*.043;
      return [x,.51-.389*v+.015*s*v+.008*u,.088+.035*v*v+.004*sin(u*TAU+2*v)+.005*sin(v*7)];
    },6,14,{flip:true,col:(u,v)=>shade(blue,.92+.15*sin(TAU*u+v))});
    oval(B,skin,s*.064,.029,.084,.026,.017,.041);
    for(let i=0;i<6;i++){
      const a=i*TAU/6;
      oval(B,[.98,.205,.226],s*.064+.012*cos(a),.045+.011*sin(a),.114,.01,.01,.008,6);
    }
    oval(B,gold,s*.064,.045,.12,.008);
  }
  prayer(B);
}

function bernadette(B){
  // A két térd elöl, a cipő és a szoknya összegyűlt széle hátul támaszkodik a párkányra.
  for(const s of sides)oval(B,umber,s*.043,.027,-.113,.034,.025,.048);
  dress(B,wine,[[.005,.106,.145,-.005],[.034,.105,.15,-.002],[.088,.096,.123,.02],
    [.153,.089,.092,.016],[.242,.077,.07,-.002],[.318,.066,.059,-.014],[.39,.075,.061,-.008],
    [.46,.086,.069,.003],[.51,.062,.05,.011],[.534,.032,.031,.011]],
    (a,v)=>.052*cos(11*a+sin(4*v))*(1-.6*v),34);
  // A lila kötény felső része a vállhoz simul, az alsó a térdeken terül szét.
  const apron=[[.016,.112,.156,-.003],[.09,.103,.13,.021],[.19,.084,.09,.009],[.31,.069,.065,-.01],
    [.373,.076,.067,-.007],[.47,.085,.075,.004],[.508,.057,.058,.007]];
  surface(B,lilac,(u,v)=>{
    const [y,w,d,z]=curve(apron,v),a=(u-.5)*(2.86-1.02*min(1,max(0,(v-.48)*6))),r=1+.046*cos(11*a+3*v);
    return [w*r*sin(a),y,z+d*r*cos(a)+.002];
  },28,24,{col:(u,v)=>shade(lilac,.97+.105*cos(u*30+v))});
  oval(B,skin,0,.536,.019,.032,.067,.032);
  B.at(0,.6,.018,-.095,()=>head(B,true));
  // A fejkendő csomója és hátul lelógó két vége.
  for(const s of sides){
    const P=[[.289,.085,-.089],[.387,.115,-.097],[.462,.12,-.077],[.533,.082,-.049],[.602,.064,-.033]];
    surface(B,white,(u,v)=>{
      const [y,w,z]=curve(P,v),a=PI*.535*u;
      return [s*w*sin(a),y+.038*(1-v)*u,z+.078*(1-cos(a))*(1-.45*v)+.008*cos(14*u+v)];
    },12,14,{flip:s>0});
  }
  oval(B,ivory,0,.525,-.06,.04,.031,.037);
  for(const s of sides)cord(B,white,[[s*.063,.57,.001,.012],[s*.071,.53,-.021,.013],
    [s*.079,.466,-.049,.011],[s*.06,.407,-.087,.002]],6);
  // A két kéz eltérő magasságban van. A bal kéz mellett vékony sárga gyertya áll.
  for(const s of sides){
    const y=s<0?.317:.399,z=s<0?.152:.188;
    cord(B,wine,[[s*.064,.472,.005,.033],[s*.084,.424,.016,.035],[s*.093,.366,.057,.035],
      [s*.077,(y+.39)/2,z*.7,.029],[s*.052,y+.008,z-.028,.021]],10,3);
    oval(B,wine,s*.053,y+.009,z-.029,.021,.022,.021);
    oval(B,skin,s*.05,y,z-.013,.017,.02,.025);
    for(let i=0;i<4;i++)cord(B,skin,[[s*.06,y+.012-.007*i,z-.017,.0047],
      [s*.053,y+.01-.007*i,z+.006,.0044],[s*.041,y+.005-.007*i,z+.009,.003]],5);
    oval(B,skin,s*.038,y+.009,z-.001,.007,.011,.014,7);
  }
  B.t([1.13,.77,.226],()=>B.pole('plain',[.048,.32,.184],[.048,.547,.184],.0065,.0055,8));
}

function lilies(B){
  B.t([.42,.51,.425],()=>B.lathe('plain',.307,.275,[[.041,0],[.041,.014],[.034,.018],[.053,.168],[.056,.175],[.049,.184],[.001,.184]],14));
  for(const [x,y,z] of [[.249,.407,.274],[.328,.443,.206],[.297,.347,.281]]){
    cord(B,[.128,.237,.086],[[.313,.154,.274,.003],[(x+.31)*.5,y*.7,z,.0025],[x,y,z,.002]],5);
    for(let i=0;i<4;i++)oval(B,[.32,.49,.8],x+.012*sin(i*1.57),y+.011*cos(i*1.57),z,.0115,.012,.009,6);
    oval(B,ivory,x,y,z+.01,.005);
  }
  for(const [x,y,z,az] of [[.244,.286,.28,-1],[.278,.439,.226,-.74],[.36,.355,.234,1.3],[.315,.331,.312,.35],[.355,.402,.277,.4],[.245,.363,.245,-.4]]){
    cord(B,[.12,.286,.097],[[.307,.135,.275,.004],[(x+.307)/2-.015,y*.7,z,.003],[x,y,z,.002]],5);
    B.at(x,y,z,az,()=>{
      for(let j=0;j<5;j++)B.at(0,0,0,j*TAU/5,()=>{
        surface(B,white,(u,v)=>[(u-.5)*.042*sin(PI*v)**.64,.073*v-.018*v**4,.004+.041*v*v+.006*sin(PI*u)],4,6);
      });
      oval(B,gold,0,.043,0,.005,.016,.006,6);
      surface(B,[.142,.336,.11],(u,v)=>[(u-.5)*.052*sin(PI*v),-.12+.109*v,.062*v*v+.01*sin(PI*u)],4,6);
    });
  }
}

export function figures(B,sill){
  B.at(0,sill,0,0,()=>{
    B.t(ivory,()=>B.box('plain',-.148,0,-.008,.228,.164,.298,{bev:.013}));
    for(const s of sides)surface(B,ivory,(u,v)=>{
      const x=.04+s*(.178+.035*v+.009*sin(u*9*PI)*v);
      return [x,.17-v*(.12+.025*cos(6*u)),.01+.287*u];
    },24,5,{flip:s<0});
    B.at(.04,.163,.143,0,()=>{
      dress(B,[.38,.35,.167],[[0,.165,.122,0],[.028,.187,.134,0],[.069,.146,.122,0],[.079,.004,.004,0]],
        (a,v)=>.054*sin(7*a+v*2)+.048*sin(4*a),18);
      B.at(0,.069,0,-.09,()=>mary(B));
    });
    B.at(-.247,0,.26,1.52,()=>bernadette(B));
    lilies(B);
  });
}
