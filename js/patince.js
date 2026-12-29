// Pat. A Szent Vendel-templom 2026. augusztusi állapota (Apsida), a szivattyútelep a
// PlanetSlovakia képei és a 2023-as ortofotó alapján. Az egyes részletek mérete becslés.
import {roof, walls} from './houses.js';
import {lerp,rng} from './util.js';

const {PI,sin,cos}=Math;
const iron=[.065,.060,.055], timber=[.53,.39,.30], tuff=[.97,.98,1.02];
const clay=[1.05,.74,.64], cream=[.83,.81,.74];

// Helyi homlokzati sík, a külső oldal +z. A kövek rajza végigfut az ablakok között.
function panel(B,m,x,y,w,h,d=0){
  if(w<=0||h<=0)return;
  B.quad(m,[x,y,d],[x+w,y,d],[x+w,y+h,d],[x,y+h,d],[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
}

// Szegmensív, eltérő méretű zárókövekkel. A belső sugarat a húr és a nyílmagasság adja.
function arch(B,x,y,w,rise,thick,c,d=.05,back=0){
  const r=(w*w/4+rise*rise)/(2*rise),a=Math.asin(w/(2*r));
  const p=(u,t=0,z=d)=>[x+sin(u)*(r+t),y+rise-r+cos(u)*(r+t),z];
  for(let i=0;i<11;i++){
    const u=a*(i/5.5-1),v=u+a/5.5,g=.003/r;
    const t=thick*(i===5?1.13:1);
    B.t(c.map(k=>k*(.90+.04*(i*7%5))),()=>{
      B.quad('render',p(u+g),p(v-g),p(v-g,t),p(u+g,t),[[0,0],[.15,0],[.15,t],[0,t]]);
      B.quad('render',p(u),p(u,0,back),p(v,0,back),p(v),[[0,0],[0,d-back],[.15,d-back],[.15,0]]);
    });
  }
}

// A kőfalon valódi mély kávák maradnak. A déli kaput és a keleti rést elfalazták.
function naveSide(B,len,h,openings){
  const face=(x,y,w,z)=>B.t(tuff,()=>panel(B,'ash',x,y,w,z));
  let left=-len/2;
  for(const [x,y,w,top,kind] of openings){
    const l=x-w/2,r=x+w/2,blind=kind==='blind',glass=kind==='glass';
    const depth=blind?.065:.22,rise=blind?.61:.10;
    face(left,-.6,l-left,h+.6);
    face(l,-.6,w,y+.6);
    face(l,top+rise,w,h-top-rise);
    left=r;
    B.t([.68,.64,.59],()=>{
      for(const u of [l,r])B.quad('stone',[u,y,0],[u,top,0],[u,top,-depth],[u,y,-depth],[[0,y],[0,top],[depth,top],[depth,y]]);
      B.box('ash',l,y-.05,-depth,r,y,.016);
    });
    // Az ív fölötti fal és a hátsó zárás ugyanazt a görbét követi.
    const rad=w*w/(8*rise)+rise/2;
    const high=u=>top+rise-rad+Math.sqrt(Math.max(0,rad*rad-(u-x)**2));
    for(let i=0;i<12;i++){
      const a=l+w*i/12,b=a+w/12,A=high(a),C=high(b);
      B.t(tuff,()=>B.quad('ash',[a,A,0],[b,C,0],[b,top+rise,0],[a,top+rise,0],[[a,A],[b,C],[b,top+rise],[a,top+rise]]));
      B.t(blind?[.95,.96,.96]:glass?[.8,.82,.86]:timber,()=>{
        B.quad(blind?'ash':glass?'glass':'wood',[a,y,-depth],[b,y,-depth],[b,C,-depth],[a,A,-depth],[[a,y],[b,y],[b,C],[a,A]].map(p=>blind?p.map(v=>v*1.65):p));
      });
    }
    const cut=blind?[.73,.63,.52]:[.73,.59,.47];
    arch(B,x,top,w,rise,blind?.21:.14,cut,.026,-depth);
    if(blind){
      const rand=rng(1130);
      for(let j=0;j<21;j++){
        const v=rand()*1.97+.1,w=.10+rand()*.21,u=l+rand()*(r-l-w);
        B.t(rand()<.21?[.61,.39,.27]:[.67,.66,.64],()=>panel(B,'render',u,v,w,.075+rand()*.06,-depth+.006+j*.0006));
      }
      B.t([.75,.71,.64],()=>B.box('ash',l-.16,-.25,-.2,r+.14,.12,.19,{bev:.025}));
      continue;
    }
    B.t(timber,()=>{
      for(const u of [l+.035,r-.035,x])B.box('wood',u-.029,y,-depth-.01,u+.029,top,-depth+.06);
      for(const v of glass?[y,lerp(y,top,.33),lerp(y,top,.67),top]:[y+.15,top-.12])B.box('wood',l,v,-depth,r,v+.036,-depth+.06);
    });
    if(!glass)B.t(iron,()=>{
      for(const v of [.55,1.73])for(const s of [-1,1])B.box('plain',x+s*w*.32-.18,v,-.17,x+s*w*.32+.18,v+.04,-.15);
      B.ball('plain',x+.07,1.12,-.13,.036,.036,.055,7);
    });
  }
  face(left,-.6,len/2-left,h+.6);
}

export function vendel(B){
  const L=7.1,W=5.5,h=5.25,r=2.95,A=L/2,T=W/2,ap=2.15;
  B.with({w:0,o:.22},()=>{
    B.at(0,0,T,0,()=>{
      naveSide(B,L,h,[[-2.08,3.10,.82,4.0,'glass'],[-.36,.06,1.68,2.1,'blind'],[1.49,2.94,.85,4.0,'glass']]);
      // Foltozott tégla a későbbi, nagyobb ablak helyén.
      const rand=rng(1776);
      for(let i=0;i<17;i++){
        const y=2.94+i*.075;
        for(const s of [-1,1]){
          const w=.43+rand()*.24;
          B.t([1.13,1.59,1.74].map(k=>k*(.90+rand()*.31)),()=>panel(B,'brick',s===1?1.915:1.065-w,y,w,.075,.009));
          if(rand()>.16)B.t([.75,.71,.67],()=>panel(B,'render',1.49+s*(.44+rand()*.33),y,.08+rand()*.14,.072,.012));
        }
      }
    });
    B.at(0,0,-T,PI,()=>naveSide(B,L,h,[]));
    for(const s of [-1,1])B.at(s*A,0,0,s*PI/2,()=>{
      naveSide(B,W,h,s<0?[[0,.1,1.34,2.32,'door']]:[]);
      if(s<0)B.t(cream,()=>B.box('ash',-.91,-.26,-.1,.91,.11,.44,{bev:.025}));
      B.t([1.13,1.53,1.62],()=>B.tri('brick',[-T,h,0],[T,h,0],[0,h+r,0],[[-T,h],[T,h],[0,h+r]]));
      B.t(cream,()=>{for(const t of [-1,1])B.beam('render',[t*T,h-.12,0],[0,h+r-.1,0],.07,.2)});
    });
    // Az apszis sima ívét a keskeny keleti és a déli nyílásnál két sík szakítja meg.
    const end=4.63;
    // A kősorok fugái az összes ív- és síkszakaszon azonos magasságban folytatódnak.
    const arc=(a,b)=>B.t(tuff,()=>{
      const start=B.u.length;
      B.surf('ash',(u,v)=>[A+ap*cos(lerp(b,a,u)),lerp(-.6,end,v),ap*sin(lerp(b,a,u))],Math.ceil((b-a)*10),1,{uv:[ap*(b-a),end+.6]});
      for(let i=start;i<B.u.length;i+=2){B.u[i]-=ap*b;B.u[i+1]-=.6}
    });
    B.t([.86,.85,.82],()=>B.lathe('ash',A,0,[[ap+.09,-.6],[ap+.09,.15],[ap-.05,.30]],36,{a0:-PI/2,a1:PI/2}));
    const gap=.17,az=1.07;
    arc(-PI/2,-gap);arc(gap,az-gap);arc(az+gap,PI/2);
    for(const a of [0,az]){
      const R=ap*cos(gap),w=2*ap*sin(gap),y=a?2.06:1.9,top=a?2.9:2.73;
      B.at(A+R*cos(a),0,R*sin(a),PI/2-a,()=>{
        const start=B.u.length;
        B.t(tuff,()=>{panel(B,'ash',-w/2,-.6,w,y+.6);panel(B,'ash',-w/2,top,w,end-top)});
        for(let i=start;i<B.u.length;i+=2)B.u[i]-=ap*a;
        B.t(a?[.68,.67,.65]:[1.16,1.36,1.4],()=>panel(B,a?'glass':'brick',-w/2,y,w,top-y+.07,-.12));
        B.t([.67,.59,.51],()=>{
          for(const s of [-1,1])B.box('render',s*w/2-.022,y,-.15,s*w/2+.022,top,.015);
          B.box('ash',-w/2,y-.04,-.15,w/2,y,.02);
        });
        arch(B,0,top-.05,w,a?.12:.30,.12,[.73,.62,.51],.05,-.12);
        if(!a)B.t([1.08,1.21,1.34],()=>B.surf('brick',(u,v)=>[(u-.5)*w,top-.05+v*.3*Math.sqrt(4*u*(1-u)),.012],10,1,{uv:[w,.3]}));
        else B.t(iron,()=>{
          for(let i=1;i<=3;i++){
            const u=w*(i/4-.5),v=lerp(y,top,i/4);
            B.box('plain',u-.013,y,.02,u+.013,top+.07,.05);
            B.box('plain',-w/2,v-.011,.043,w/2,v+.011,.063);
          }
        });
      });
    }
  });
  // A gerinc és az apszis cserépfedése a helyreállítás után, huszártorony nélkül.
  const firstTile=B.u.length;
  roof(B,'tile',{L,W,h,r,ov:.32,ovx:.12,th:.082,t:[.72,1.03,1.28]});
  B.with({w:0,o:.64,tint:timber},()=>{
    for(const s of [-1,1]){
      B.box('wood',-A-.09,h-.38,s*(T+.19)-.04,A+.09,h-.25,s*(T+.19)+.04);
      for(let i=0;i<9;i++){
        const x=lerp(-A+.18,A-.18,i/8);
        B.beam('wood',[x,h-.04,s*(T-.06)],[x,h-.37,s*(T+.25)],.105,.13);
      }
    }
    const half={a0:-PI/2,a1:PI/2};
    B.lathe('wood',A,0,[[ap-.04,4.50],[ap+.22,4.50],[ap+.22,4.64]],32,half);
    B.t([.72,1.03,1.28],()=>B.lathe('tile',A,0,[[ap+.23,4.61],[ap+.23,4.69],[1.84,4.99],[.08,6.69],[0,6.71]],32,half));
  });
  for(let i=firstTile;i<B.u.length;i+=2)if(B.l[i]===B.id('tile'))B.u[i+1]*=1.75;
}

// Pat–Virt, 1897. A főépületet a kazánház, a különálló kémény és a zsilipház egészíti ki.
// Az üzem tengelye itt +z mentén fut délnyugatra, a Duna felé.
function metalRoof(B,L,W,h,r,c){
  const a=L/2+.46,b=W/2+.48,low=h-r*.96/W;
  roof(B,'render',{L,W,h,r,ov:.48,ovx:.46,th:.078,t:c,q:.4});
  B.with({w:0,o:.67,tint:c.map(k=>k*.72)},()=>{
    for(const s of [-1,1]){
      B.beam('plain',[-a,low,s*b],[a,low,s*b],.11,.12);
      const n=Math.ceil(L/.83);
      for(let i=0;i<=n;i++){
        const x=lerp(-a,a,i/n);
        B.beam('plain',[x,low+.09,s*b],[x,h+r+.09,0],.035,.035);
      }
    }
  });
}

function industrialWindow(B,x,door=false,white=false){
  const w=door?1.86:1.55,y=door?2.75:.96,top=3.81;
  B.at(x,0,0,0,()=>B.with({w:0,o:.34},()=>{
    B.t([.56,.54,.52],()=>{
      panel(B,'glass',-w/2,y,w,top-y,.035);
      B.surf('glass',(u,v)=>[w*(u-.5),top+.23*v*(1-(2*u-1)**2),.035],8,1);
    });
    B.t(iron,()=>{
      for(let i=0;i<=4;i++){
        const u=w*(i/4-.5);
        B.box('plain',u-.018,y,.042,u+.018,top+.23*(1-(2*u/w)**2),.079);
      }
      for(let v=top-.04;v>y;v-=.57)B.box('plain',-w/2,v,.042,w/2,v+.037,.079);
    });
    if(door){
      B.t([.44,.55,.63],()=>{for(const s of [-1,1])B.box('render',s*w/4-w/4+.012,.06,.02,s*w/4+w/4-.012,y,.07)});
      B.t([.23,.27,.29],()=>{
        for(const v of [.43,1.35,2.4])for(const s of [-1,1])B.box('plain',s*w*.29-.32,v,.07,s*w*.29+.32,v+.04,.10);
        B.box('plain',-.025,.06,.032,.025,y,.079);
      });
      B.t(cream,()=>B.box('render',-w/2-.16,-.6,-.05,w/2+.16,.12,.58));
    }else B.t(cream,()=>B.box('render',-w/2-.08,y-.09,0,w/2+.08,y,.12));
    arch(B,0,top+.075,w+.15,.25,.26,white?cream:[.54,.18,.10],.11);
  }));
}

function pumpHall(B,L,W,h,r,main){
  const a=L/2,b=W/2;
  walls(B,'plaster',{L,W,h,r,t:[.83,.48,.18],w:0,base:.84,bt:[.66,.59,.51],y0:-1.6});
  metalRoof(B,L,W,h,r,main?[.50,.17,.10]:[.45,.16,.11]);
  B.with({w:0,o:.26},()=>{
    for(const s of [-1,1]){
      B.t(clay,()=>{
        B.box('brick',-a-.10,.78,s*b-.1,a+.10,.94,s*b+.1);
        B.box('brick',s*a-.10,.78,-b-.1,s*a+.10,.94,b+.1);
        B.box('brick',-a-.10,h-.26,s*b-.1,a+.1,h,s*b+.1);
        for(const t of [-1,1]){
          const x=s*(a-.19),z=t*(b-.19);
          B.box('brick',x-.31,.82,z-.31,x+.31,h,z+.31);
          B.box('brick',x-.36,h-.47,z-.36,x+.36,h-.30,z+.36);
          B.beam('brick',[s*a,h-.14,t*b],[s*a,h+r-.14,0],.21,.31);
        }
      });
      B.t(iron,()=>{
        B.pole('plain',[-a-.42,h-.21,s*(b+.46)],[a+.42,h-.21,s*(b+.46)],.075);
        B.pole('plain',[s*(a-.67),-.15,s*(b+.15)],[s*(a-.67),h-.23,s*(b+.15)],.068);
      });
      if(main)B.at(s*a,0,0,s*PI/2,()=>{
        for(const u of [-3.65,0,3.65])industrialWindow(B,u,!u);
      });
      else B.at(0,0,s*b,s===1?0:PI,()=>{
        for(const u of [-5.7,-1.7,2.3])industrialWindow(B,s*u,u===2.3,true);
      });
    }
  });
}

function chimney(B){
  B.with({w:0,o:.28,tint:[1.28,1.32,1.3]},()=>{
    B.t(cream,()=>B.box('render',-2.27,-1.2,-2.27,2.27,.64,2.27,{bev:.08}));
    B.box('brick',-2,.64,-2,2,7.36,2);
    for(const [a,y] of [[2.08,7.15],[2.22,7.36],[2.37,7.57]])B.box('brick',-a,y,-a,a,y+.21,a);
    for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{
      for(const s of [-1,1])B.box('brick',s*1.72-.26,.65,1.96,s*1.72+.26,7.2,2.11);
      B.box('brick',-1.6,6.71,1.92,1.6,7.12,2.12);
      if(!i)B.t(iron,()=>panel(B,'dark',-.31,.83,.62,1.14,2.028));
    });
  });
  const foot=7.78,rad=y=>lerp(1.37,.78,(y-foot)/(35-foot));
  B.with({w:0,o:.64,tint:[1.36,1.71,1.80]},()=>{
    B.lathe('brick',0,0,[[1.5,foot],[1.5,8],[rad(8.25),8.25],[rad(34.15),34.15],[.93,34.35],[.93,34.80],[.84,34.82],[.84,35],[.58,35]],20);
    B.t(iron,()=>{
      B.lathe('dark',0,0,[[.58,35],[.57,33.7],[0,33.7]],20);
      for(let j=0;j<=18;j++){
        const y=lerp(8.5,33.95,j/18),r=rad(y)+.027;
        B.lathe('plain',0,0,[[r,y],[r,y+.078]],20);
      }
      for(const s of [-1,1])B.beam('plain',[1.55,7.8,s*.22],[.98,35,s*.22],.033);
      for(let i=0;i<73;i++){
        const y=8.1+i*.37,x=rad(y)+.19;
        B.box('plain',x-.021,y,-.235,x+.021,y+.033,.235);
      }
    });
  });
}

function regulator(B){
  B.with({w:0,o:.2,tint:[.68,.67,.62]},()=>{
    B.box('render',-6.64,-1.6,-3.18,6.64,.8,3.18);
    B.box('render',-6.3,.74,-2.86,6.3,3.91,2.86);
    B.box('render',-6.51,3.5,-3.02,6.51,3.68,3.02);
    for(const x of [-6.1,0,6.1])for(const s of [-1,1]){
      B.beam('render',[x,-1.25,s*3.54],[x,3.51,s*2.85],.76,.66);
      B.box('render',x-.48,3.49,s*2.89-.44,x+.48,3.95,s*2.89+.44);
    }
    for(const s of [-1,1])B.at(4.24*s,0,0,PI/2,()=>{
      walls(B,'wood',{L:5.94,W:4.26,h:4.10,r:.78,t:[.46,.38,.32],w:0,y0:3.88});
      metalRoof(B,5.94,4.26,4.10,.78,[.48,.18,.11]);
    });
    walls(B,'wood',{L:4.24,W:5.63,h:6.11,r:.56,t:[.45,.35,.30],w:0,y0:3.72});
    metalRoof(B,4.24,5.63,6.11,.56,[.16,.19,.20]);
    B.t(timber,()=>B.box('wood',-.84,3.93,-2.90,.84,5.81,-2.81));
    B.t(iron,()=>{
      B.box('plain',-.66,3.89,-3.44,.66,3.96,-2.81);
      for(let i=0;i<18;i++)B.box('plain',-.61,3.88-i*.29,-3.61-i*.19,.61,3.94-i*.29,-3.36-i*.19);
      for(const s of [-1,1]){
        for(const h of [0,.9])B.beam('plain',[s*.61,3.89+h,-3.44],[s*.61,-1.04+h,-6.67],.056);
        for(const t of [0,.5,.94])B.box('plain',s*.61-.025,3.84-t*4.93,-3.47-t*3.23,s*.61+.025,4.81-t*4.93,-3.41-t*3.23);
      }
    });
  });
}

export function szivattyu(B){
  B.at(1.22,0,1.94,0,()=>pumpHall(B,16.9,13.4,5.15,2.02,true));
  B.at(-.34,0,12.76,PI/2,()=>pumpHall(B,17.1,10.36,4.70,1.58,false));
  B.at(-.82,0,26.16,0,()=>chimney(B));
  B.at(1.16,0,-8.96,0,()=>regulator(B));
}
