// Izsa. A szobrok arányai az önkormányzat, a Szakrális Kisemlék Archívum
// és a Csemadok fényképein alapulnak. A feszületet ép állapotában ábrázoljuk.
import {Matrix4,Shape} from 'three';
import {lerp} from './util.js';

const {PI,cos,sin,min,max,abs}=Math;
const both=[-1,1], ivory=[.96,.935,.87], gold=[1.29,.715,.15], hair=[.104,.061,.042];
const skin=[.802,.516,.366], black=[.051,.045,.056], blue=[.196,.509,.813];
const uv=[[0,0],[1,0],[1,1],[0,1]];
const shade=(c,k)=>c.map(x=>k*x);

// Sima vezetőgörbe az egymásba futó redőkhöz, ívelt szegélyekhez.
function sample(path,v){
  const u=v*(path.length-1),i=min(path.length-2,Math.floor(u)),t=u-i;
  const a=path[max(0,i-1)],b=path[i],c=path[i+1],d=path[min(path.length-1,i+2)];
  return b.map((x,j)=>x+.5*t*(c[j]-a[j]+t*(2*a[j]-5*x+4*c[j]-d[j]+t*(3*x-3*c[j]-a[j]+d[j]))));
}
function cord(B,path,n=7){
  B.surf('plain',(u,v)=>{
    const [x,y,z,r]=sample(path,v),a=sample(path,max(0,v-.001)),b=sample(path,min(1,v+.001));
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy)||1;
    const c=dx/d,s=dy/d,f=1/Math.hypot(d,dz),e=r*cos(2*PI*u),g=r*sin(2*PI*u)*f;
    return [x+s*e-dz*c*g,y-c*e-dz*s*g,z+d*g];
  },n,2*(path.length-1),{flip:true});
}
// A profil sorai a magasságot, a fél szélességet, a fél mélységet,
// a sodródó redők amplitúdóját és a test középvonalát adják meg.
function gown(B,colour,profile,n=11){
  B.surf('plain',(u,v)=>{
    const [y,w,d,k,x]=sample(profile,v),t=u*2*PI,a=n*t+1.1*sin(4*v+t);
    const fold=k*(sin(a)+.21*cos(2*a)+.46*cos(5*t-4*v));
    return [x+sin(t)*(w+fold),y+k*cos(8*t)*(1-v),cos(t)*(d+fold)];
  },n*5,2*(profile.length-1),{col:(u,v)=>shade(colour,.94+.08*sin(n*u*2*PI+1.1*sin(4*v+u*2*PI)))});
}

// Az arc helyi origója a két szem között van.
function face(B,beard){
  const profile=[
    [-.116,.016,.034,.05],[-.098,.052,.082,.021],[-.048,.084,.093,.012],
    [-.025,.089,.101,.006],[.004,.088,.097,.004],[.036,.091,.106,0],
    [.089,.082,.09,-.004],[.119,.043,.05,-.008],[.125,.001,.005,-.009]
  ];
  B.t(skin,()=>{
    B.surf('plain',(u,v)=>{
      const [y,w,d,z]=sample(profile,v),t=u*2*PI,x=w*sin(t);
      const dip=.006*max(0,1-abs(y)*64)*max(0,1-abs(abs(x)-.038)*38);
      return [x,y,z+cos(t)*(d-dip)];
    },24,16);
    cord(B,[[0,.03,.095,.009],[0,-.015,.104,.012],[0,-.05,.118,.016],[0,-.055,.111,.011]]);
    B.ball('plain',0,-.05,.119,.016,.011,.014,7);
    for(const s of both){
      B.ball('plain',s*.015,-.052,.108,.009,.006,.008,6);
      B.ball('plain',s*.036,.001,.092,.02,.01,.009,8);
      B.t(ivory,()=>B.ball('plain',s*.036,.001,.093,.016,.006,.008,7));
      B.t(hair,()=>{
        B.ball('plain',s*.035,beard?-.002:.003,.1,.006,.006,.003,7);
        cord(B,[[s*.015,.002,.102,.001],[s*.036,.007,.102,.003],[s*.055,.002,.086,.001]],5);
        cord(B,[[s*.014,.02,.102,.003],[s*.039,.026,.097,beard?.007:.004],[s*.064,.019,.079,.002]],6);
      });
    }
    B.t([.48,.113,.083],()=>cord(B,[[-.024,-.075,.099,.001],[0,-.076,.105,.006],[.024,-.075,.099,.001]],6));
  });
  B.t(hair,()=>{
    B.ball('plain',0,.028,-.03,.102,.115,.102,12);
    for(const s of both){
      cord(B,[[0,.113,.051,.02],[s*.068,.082,.056,.031],[s*.091,.025,.02,.017],[s*.084,-.082,.019,.021]]);
      if(!beard)continue;
      for(let j=0;j<3;j++){
        const x=s*(.096-.006*j),z=.019-.046*j;
        cord(B,[[x,.058,z,.025],[x*1.12,-.008,z-.013,.025],[x,-.072,z+.014,.025],[x*1.16,-.122,z+.01,.013]]);
      }
      cord(B,[[s*.089,-.007,.03,.01],[s*.074,-.068,.064,.017],[s*.055,-.095,.087,.028],[s*.018,-.133,.084,.028],[s*.01,-.16,.071,.003]]);
      cord(B,[[0,-.059,.109,.007],[s*.029,-.067,.106,.011],[s*.046,-.091,.102,.008]]);
    }
    if(beard)B.ball('plain',0,-.107,.083,.05,.038,.024,9);
  });
}

function priest(B){
  // Fekete reverenda gombsorral, felette csipkés karing és két hímzett kereszt.
  gown(B,black,[[.016,.26,.201,.015,.022],[.11,.244,.18,.019,.015],
    [.28,.218,.173,.016,.022],[.477,.199,.157,.012,.008],[.626,.2,.151,.009,0]]);
  B.t(black,()=>{for(const s of both)B.ball('plain',s*.146,.049,.142,.09,.055,.121,9)});
  B.t([.107,.091,.088],()=>{
    for(let i=0;i<8;i++)B.ball('plain',.023,.054+i*.061,.209-.004*i,.014,.014,.014,6);
  });
  gown(B,ivory,[[.514,.236,.205,.018,.012],[.542,.237,.207,.018,.012],[.68,.22,.187,.016,.009],
    [.968,.181,.159,.012,0],[1.08,.165,.143,.01,0],[1.265,.21,.142,.006,0],[1.375,.075,.081,.002,0]]);
  for(const s of both)B.at(s*.114,.549,.19,s*.47,()=>{
    B.t(ivory,()=>B.box('plain',-.054,0,-.04,.054,.155,.019,{bev:.008}));
    B.t(gold,()=>{
      B.box('plain',-.01,.025,.018,.01,.12,.026);
      B.box('plain',-.039,.062,.018,.039,.083,.026);
    });
  });
  // A barna vállgallér elöl a bojtoknál zárul.
  const cloak=[ [.815,.277,.206,.974],[1.01,.285,.212,1.08],[1.181,.306,.25,1.072],
    [1.315,.284,.205,.81],[1.39,.172,.143,.31],[1.428,.106,.101,0] ];
  const fabric=(u,v)=>{
    const [y,w,d,g]=sample(cloak,v),t=lerp(g,PI*2-g,u),r=.012*sin(13*t+v*5);
    return [sin(t)*(w+r),y+.028*cos(6*t)*(1-v)-.051*cos(t)*v,cos(t)*(d+r)-.015];
  };
  B.t([.176,.083,.05],()=>{
    B.surf('plain',fabric,42,16);
    for(const u of [0,1])cord(B,cloak.map((p,i)=>[...fabric(u,i/(cloak.length-1)),.018]));
    B.ball('plain',0,1.354,-.046,.151,.083,.101,11);
  });
  B.t(gold,()=>{for(const s of both){
    B.ball('plain',s*.018,1.284,.181,.022,.021,.022,7);
    cord(B,[[s*.018,1.284,.181,.008],[s*.023,1.232,.189,.009],[s*.027,1.195,.191,.018],[s*.027,1.18,.19,.006]]);
  }});
  B.t(ivory,()=>{
    B.lathe('plain',0,0,[[.139,1.296],[.098,1.385],[.081,1.455]],16);
    cord(B,[[-.164,1.299,.021,.101],[-.213,1.163,.086,.092],[-.193,1.12,.141,.085],
      [-.188,1.193,.186,.08],[-.186,1.267,.192,.076],[-.182,1.31,.2,.056]],12);
    cord(B,[[.17,1.268,.012,.076],[.211,1.115,.112,.093],[.174,1.066,.158,.087],
      [.123,1.076,.207,.075],[.061,1.103,.24,.073],[.031,1.104,.243,.058]],12);
    for(let i=0;i<3;i++)cord(B,[[.143+i*.019,1.135,.19,.012],[.123+i*.024,1.096,.264-i*.011,.016],[.097+i*.021,1.018,.23,.015]]);
  });
  // Fejét a balra döntött feszület fölé hajtja.
  B.at(-.038,1.498,.061,-.19,()=>{
    B.M.multiply(new Matrix4().makeRotationX(.117));
    face(B,true);
    B.t(black,()=>{
      B.box('plain',-.105,.066,-.103,.105,.149,.106,{bev:.013});
      for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{
        B.beam('plain',[0,.14,0],[.122,.166,0],.028,.051);
      });
      B.ball('plain',0,.17,0,.038,.025,.038,9);
    });
  });
}

function crucifix(B){
  B.at(-.127,1.255,.268,0,()=>{
    B.M.multiply(new Matrix4().makeRotationZ(.464));
    B.t([.239,.104,.051],()=>{
      B.box('plain',-.031,-.427,-.024,.031,.281,.024,{bev:.004});
      B.box('plain',-.133,.119,-.023,.133,.178,.023,{bev:.004});
    });
    B.t(gold,()=>{
      B.ball('plain',.004,.063,.044,.026,.067,.021,7);
      B.ball('plain',-.007,.132,.052,.019,.023,.019,7);
      for(const s of both){
        B.pole('plain',[0,.101,.042],[s*.105,.146,.035],.015,.007,6);
        cord(B,[[s*.012,.025,.048,.013],[s*.013,-.024,.055,.011],[0,-.078,.04,.007]],6);
      }
    });
    B.t(skin,()=>{
      for(const s of both){
        const h=s>0?-.18:.064;
        B.ball('plain',s*.038,h,.003,.042,.062,.047,8);
        for(let i=0;i<4;i++){
          const y=h+.031-i*.021;
          cord(B,[[s*.059,y-.01,.012,.014],[s*.032,y,.04,.012],[-s*.016,y+.002,.041,.01],[-s*.029,y,.023,.007]],6);
        }
        B.pole('plain',[s*.054,h+.008,-.011],[s*.012,h+.06,-.021],.019,.011,7);
      }
    });
  });
}
export function nepomuk(B){
  B.with({w:0},()=>{
    const plinth=(w,y,h,t=1)=>B.t(shade([.85,.493,.385],t),()=>
      B.box('plaster',-w,y,.064-w,w,h,w-.064,{bev:.015}));
    plinth(.55,-.37,.112,.83);plinth(.496,.112,.187);plinth(.448,.187,.246);
    plinth(.401,.246,1.856);plinth(.44,1.856,1.911,.86);plinth(.513,1.911,1.976);
    plinth(.567,1.976,2.053,1.12);plinth(.372,2.053,2.123);
    B.t([.441,.239,.159],()=>{
      for(const s of both){
        B.beam('plain',[s*.293,.326,.337],[s*.293,1.741,.337],.008);
        B.beam('plain',[-.293,1.034+s*.708,.337],[.293,1.034+s*.708,.337],.008);
      }
    });
    B.at(0,2.123,0,0,()=>{priest(B);crucifix(B)});
  });
}

function madonna(B){
  gown(B,ivory,[[.031,.206,.161,.018,0],[.112,.193,.147,.019,-.012],[.52,.164,.135,.014,-.027],
    [.908,.126,.112,.012,.009],[1.069,.124,.111,.011,.008],[1.199,.158,.121,.009,0],
    [1.287,.137,.107,.005,0],[1.327,.059,.069,.002,0]]);
  B.t(skin,()=>B.cyl('plain',0,1.282,.007,.062,.056,.147,12));
  B.at(.002,1.461,.021,.051,()=>{
    B.M.multiply(new Matrix4().makeRotationX(-.11));face(B,false);
  });
  const border=[[.192,.474,.161],[.231,.702,.183],[.21,.957,.181],[.176,1.16,.121],
    [.11,1.322,.086],[.099,1.455,.097],[.087,1.549,.099],[.053,1.598,.106],[0,1.615,.084]];
  for(const s of both){
    const seam=border.map(([x,y,z])=>[x*s,y,z,.007]);
    const veil=(u,v)=>{
      const [x,y,z]=sample(seam,v),top=max(0,min(1,(y-1.18)*2.5)),wave=sin(17*u+7*v);
      const f=sin(u*PI),h=(1-top)*.021;
      return [lerp(x,0,u)+s*f*(.15-.069*top+h*wave),y+f*h*wave-abs(x)*.213*u,
        lerp(z,-.185+.076*top,u)+f*(.041+wave*h)];
    };
    B.t(ivory,()=>{
      B.surf('plain',(u,v)=>{const [x,y,z]=veil(u,1);return [x*v,y+.005*(1-v),z]},14,1,{flip:s>0});
      B.surf('plain',veil,14,24,{flip:s<0});
      B.surf('plain',(u,v)=>{const [x,y,z]=veil(u,v);return [x-s*.006*(1-u),y-.003,z-.006]},12,20,{flip:s>0});
      cord(B,[[s*.117,1.24,0,.06],[s*.161,1.151,.069,.064],[s*.145,1.112,.124,.059],
        [s*.089,1.135,.166,.049],[s*.055,1.174,.194,.044]],10);
      B.ball('plain',s*.077,.047,.145,.05,.033,.075,8);
    });
    B.t(gold,()=>{
      cord(B,seam,6);
      cord(B,[[s*.089,1.31,.079,.011],[s*.052,1.302,.104,.012],[0,1.299,.112,.011]]);
      for(let i=0;i<3;i++)B.ball('plain',s*.089+i*.013,.045+.01*sin(i*3),.207,.016,.018,.012,6);
    });
    B.t(skin,()=>{
      B.pole('plain',[s*.062,1.163,.188],[s*.016,1.222,.216],.028,.023,7);
      for(let i=0;i<4;i++)B.pole('plain',[s*.017,1.21,.194+i*.012],[s*.007,1.295-.005*i,.2+i*.012],.008,.005,6);
      B.pole('plain',[s*.033,1.202,.229],[s*.018,1.24,.242],.012,.006,6);
    });
    B.t(blue,()=>B.surf('plain',(u,v)=>{
      const w=.051-.016*v;
      return [(2*u-1)*w+s*(.071*(1-v)+.039)+.029*sin(v*4),.334+v*.717,
        .158+.033*cos(4*v)+.013*sin(9*u+3*v)-.019*s];
    },10,10));
  }
  B.t(blue,()=>B.lathe('plain',.006,0,[[.149,.995],[.15,1.014],[.144,1.063],[.133,1.076]],18));
  B.t(gold,()=>{for(let i=0;i<38;i++){
    const t=i*PI/37;
    B.ball('plain',-.14-.057*cos(t),1.142-.482*sin(t),.223,.01,.01,.01,5);
  }});
}

function lilies(B,x,y,z,k){
  B.t(ivory,()=>B.lathe('plain',x,z,[[.048*k,y],[.041*k,y+.136*k],[.055*k,y+.265*k],[.02*k,y+.265*k]],9));
  for(let i=0;i<5;i++){
    const a=2.4*i,h=y+(.36+.032*(i%3))*k,px=x+cos(a)*.088*k,pz=z+sin(a)*.079*k;
    B.t([.09,.204,.041],()=>B.pole('plain',[x,y+.211*k,z],[px,h,pz],.006*k,.004*k,5));
    B.t(ivory,()=>{for(let j=0;j<5;j++){
      const t=a+j*PI*.4;
      B.pole('plain',[px,h,pz],[px+.044*k*cos(t),h+.032*k,pz+.044*k*sin(t)],.007*k,.021*k,5);
    }});
    B.t(gold,()=>B.ball('plain',px,h+.029*k,pz,.013*k,.016*k,.012*k,5));
  }
}
function shrine(B){
  const stone=[1.47,1.241,1.046],roof=[.53,.174,.098];
  B.t(stone,()=>{
    B.box('stone',-.742,-.343,-.48,.742,.106,.483,{bev:.015});
    B.box('stone',-.649,.086,-.452,.649,1.68,-.336);
    B.box('stone',-.209,.105,-.349,.209,.834,.221);
  });
  // A csúcsíves oldalfalak és a fehér élszegély a nyílást szabadon hagyják.
  for(const s of both)B.at(0,0,0,s>0?0:PI,()=>{
    const wall=new Shape();
    wall.moveTo(0,2.569);wall.quadraticCurveTo(.555,2.096,.555,1.384);
    wall.lineTo(.555,.09);wall.lineTo(.703,.09);wall.lineTo(.703,1.76);wall.lineTo(0,2.797);wall.closePath();
    B.t(stone,()=>B.extrude('stone',wall,.915,new Matrix4().makeTranslation(0,0,-.457),12));
    B.t(ivory,()=>{
      cord(B,[[0,2.569,s*.457,.014],[.222,2.341,s*.457,.014],[.409,2.042,s*.457,.014],[.519,1.72,s*.457,.014],[.555,1.38,s*.457,.014]]);
      B.box('render',.541,.09,s*.457-.009,.569,1.392,s*.457+.009);
    });
    B.t(roof,()=>{
      B.beam('wood',[.983,1.602,0],[0,2.936,0],1.29,.109);
      B.beam('wood',[.986,1.603,s*.658],[0,2.943,s*.658],.055,.141);
      B.beam('wood',[.702,1.357,s*.339],[.892,1.765,s*.339],.081,.066);
    });
  });
  B.t(black,()=>{
    B.box('plain',-.014,2.91,-.017,.014,3.257,.017);
    B.box('plain',-.108,3.134,-.017,.108,3.16,.017);
  });
  B.t(ivory,()=>{
    B.box('plain',-.253,.831,-.36,.253,.852,.28);
    B.tri('plain',[-.253,.852,.28],[0,.625,.28],[.253,.852,.28],uv);
  });
  for(const s of both){lilies(B,s*.196,.852,.169,.84);lilies(B,s*.389,.109,.094,1.05)}
  B.t([.312,.239,.181],()=>B.cyl('plain',0,.852,-.035,.151,.117,.091,14));
  B.at(0,.938,-.035,0,()=>{
    B.M.multiply(new Matrix4().makeScale(.63,.63,.63));
    madonna(B);
  });
  for(let i=0;i<5;i++){
    const x=(i-2)*.173,h=.189+.043*(i%3);
    B.t(i%2?[.591,.131,.071]:gold,()=>B.cyl('plain',x,.106,.467,.039,.037,h-.113,7));
    B.t(black,()=>B.cyl('plain',x,h-.01,.467,.047,.016,.034,7));
  }
}

export function cemeteryMary(B){
  B.at(0,0,0,0,()=>B.with({w:0},()=>shrine(B)));
}
