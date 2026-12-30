import {izaMary} from './iza-mary.js';
// Köztéri emlékek. A +z néz a néző felé. A táblákon a sorok helyét jelezzük.
import {roof} from './houses.js';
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
  if(tall||style==='bridge')B.t(gray,()=>B.cyl('stone',0,-.45,0,1.64,1.48,tall?.91:.6,18));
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
function fence(B,r){
  B.t(iron,()=>{
    for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{
      for(const h of [.21,.83])B.beam('plain',[-r,h,r],[r,h,r],.037);
      for(let j=0;j<16;j++){
        const x=r*(j/8-1),h=j===0?1.12:.94;
        B.pole('plain',[x,-.2,r],[x,h,r],j?.012:.031);
        B.pole('plain',[x,h,r],[x,h+.09,r],.032,.001);
      }
    });
  });
}
function marbleCross(B){
  lep(B,'render',1.14,1.08,3,.18,.16,light);
  slab(B,light,0,.54,0,.78,1.21,.69);
  slab(B,gray,0,1.75,0,.98,.17,.9);
  plaque(B,0,.74,.36,.57,.79);
  kk(B,'render',1.92,2.38,.21,.21,.72,light);
  korpusz(B,3.54,.18,1.15,iron);flowers(B,.63,.79,.19);
  fence(B,1.6);
}
function honour(B){
  lep(B,'render',1.48,1.48,3,.17,.17,gray);
  slab(B,light,0,.51,0,1.22,1.69,1.22);
  for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>{
    sorok(B,-.48,.48,.7,1.99,.613,13,ink);
    B.t(light,()=>B.ball('render',.63,2.52,.63,.144,.23,.144));
    B.at(0,0,.393,0,()=>kk(B,'plain',2.93,1.01,.087,.052,.245,gray));
  });
  slab(B,light,0,2.2,0,1.58,.23,1.58);
  slab(B,light,0,2.43,0,.76,1.84,.76);
  B.t(gray,()=>B.lathe('render',0,0,[[.25,4.27],[.18,4.38],[.27,4.55],[.05,4.82]],12));
  fence(B,1.88);
}
function tablets(B){
  slab(B,gray,0,-.32,0,3.54,.55,1.26);
  slab(B,light,0,.23,0,2.68,1.88,.41);
  for(const s of [-1,1]){
    slab(B,gray,1.23*s,.23,0,.39,1.96,.5);
    B.t(gray,()=>B.ball('render',1.23*s,2.18,0,.2,.24,.25));
    plaque(B,s*.466,.53,.222,.892,.98,14,[.36,.35,.37]);
    B.at(s*1.223,0,.259,0,()=>kk(B,'plain',.86,.8,.034,.023,.14,ink));
  }
  sorok(B,-.56,.56,1.6,2.02,.21,4,iron);flowers(B,.73,.47,.23);
}
function gate(B){
  const c=[1.43,.93,.58];
  for(const s of [-1,1]){
    slab(B,c,s*.98,-.38,0,.325,3.54,.33,'wood');
    B.t(c,()=>B.beam('wood',[s*.82,2.04,0],[s*.28,2.55,0],.19,.25));
    for(let i=0;i<10;i++)for(const d of [-1,1])
      B.t(c,()=>B.beam('wood',[s*.98-.094,.22+i*.187,.177],[s*.98+.094,.22+i*.187+d*.14,.177],.027));
  }
  slab(B,c,0,2.53,0,2.38,.78,.36,'wood');
  for(let i=-2;i<=2;i++)B.t(ink,()=>B.ball('plain',i*.43,3.102,.176,.074,.073,.018));
  for(let i=-7;i<=7;i++)for(const s of [-1,1])
    B.t(i%2?[.75,.61,.48]:[.86,.7,.53],()=>B.beam('wood',[i*.18,3.28,s*.64],[i*.18,3.84,0],.19,.1));
}
function cemeteryShrine(B){
  slab(B,pink,0,-.24,0,1.7,.42,1.23);
  for(const s of [-1,1]){
    slab(B,light,.57*s,.18,0,.15,1.65,.72);
    B.t(rust,()=>B.beam('wood',[s*.84,1.66,0],[0,2.78,0],.15,.98));
    B.beam('render',[s*.55,1.77,0],[0,2.57,0],.18,.7);
  }
  kk(B,'plain',2.67,.43,.037,.04,.13,iron);
  slab(B,light,0,.18,0,1.15,1.59,.08);
  slab(B,gray,0,.18,.15,1.11,.36,.49);
  const y=.54,z=.23,r=.8;
  B.t(light,()=>{
    B.lathe('plaster',0,z,[[.25*r,y],[.19*r,y+.45*r],[.13*r,y+.73*r],[.193*r,y+.84*r],[.08*r,y+.94*r]],12);
    B.ball('plaster',0,y+1.052*r,z,.115*r,.168*r,.133*r);
    for(const s of [-1,1])B.pole('plaster',[s*.135*r,y+.87*r,z],[s*.028*r,y+.69*r,z+.173*r],.073*r,.041*r);
  });
  flowers(B,.44,.49,.18);
}
function spring(B){
  slab(B,gray,0,-.43,0,4,.5,4);
  for(const s of [-1,1])for(const d of [-1,1]){
    slab(B,light,1.51*s,.07,1.51*d,.117,2.39,.117,'wood');
    slab(B,light,1.51*s,.26,1.08*d,.13,.115,1,'wood');
    slab(B,light,1.51*s,.81,1.08*d,.13,.115,1,'wood');
  }
  for(const s of [-1,1]){
    slab(B,light,1.24*s,.48,0,.43,.12,2.68,'wood');
    for(let i=0;i<3;i++)slab(B,light,1.49*s,.64+i*.15,0,.085,.12,2.91,'wood');
  }
  slab(B,light,0,2.35,0,3.25,.126,3.25,'wood');
  roof(B,'tile',{L:3.3,W:3.3,h:2.47,r:.91,hip:1,ov:.32});
  B.t([.11,.44,.26],()=>{
    B.cyl('plain',0,-.22,.55,.13,.088,1.31,12);
    B.beam('plain',[0,1.02,.55],[0,1.02,.89],.067);
    B.ball('plain',0,1.09,.55,.1);
  });
}
function stonePair(B){
  // A község fotóján két különböző színű, egymás felé dőlő hasáb áll közös lapon.
  slab(B,[.76,.71,.62],0,-.54,0,2.16,.63,.92,'render',.019);
  const rock=(p,x,y,t,d)=>{
    const rim=p.map(([u,v],i)=>[u+(x-u)*(.062+.023*sin(i*3)),v+(y-v)*.037,d]);
    const edge=(i,s)=>[...p[i],s*(d-.042-.033*(1+sin(i*4)))];
    const tri=(a,b,c)=>B.tri('render',a,b,c,[a,b,c].map(([u,v])=>[u*2,v*2]));
    const uv=[[0,0],[0,1.3],[.51,1.3],[.51,0]];
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      B.t(t,()=>{
        tri([x,y,d],rim[j],rim[i]);
        tri([x,y,-d],edge(i,-1),edge(j,-1));
        B.quad('render',rim[i],rim[j],edge(j,1),edge(i,1),uv);
        B.quad('render',edge(i,1),edge(j,1),edge(j,-1),edge(i,-1),uv);
      });
    }
  };
  rock([[-.86,.075],[-.89,.71],[-.83,1.56],[-.86,1.84],[-.83,2.36],[-.71,2.49],
    [-.72,2.61],[-.4,2.62],[.045,2.27],[-.075,.075]],-.44,1.34,[.85,.64,.423],.255);
  rock([[-.027,.075],[.07,2.02],[.18,1.94],[.56,1.58],[.62,1.19],[.82,.94],
    [.79,.81],[.84,.32],[.80,.075]],.34,.91,[.66,.645,.588],.231);
  // Az egyszerű vonalbetűk közelről is olvashatók, külön betűkészlet nélkül.
  const strokes={
    P:['60253'],A:['618','35'],T:['02','17'],I:['02','17','68'],N:['6028'],C:['2068'],E:['2068','34'],
    1:['317','68'],9:['82035'],6:['2036853'],5:['203586']
  };
  const lettering=(word,y,step,h)=>{
    const pos=(i,k)=>{
      const x=(i-(word.length-1)/2+(k%3-1)*.34)*step;
      return [-.411+x,y+(1-Math.floor(k/3))*h-.16*x,.258];
    };
    B.t([.243,.151,.078],()=>[...word].forEach((ch,i)=>{
      for(const path of strokes[ch])for(let n=1;n<path.length;n++)
        B.beam('plain',pos(i,path[n-1]),pos(i,path[n]),.012);
    }));
  };
  lettering('PATINCE',1.976,.095,.07);
  lettering('1965',1.63,.085,.057);
}
function warCross(B,black){
  const c=black?[.084,.078,.073]:pink;
  if(black){
    // Világos kavicságy sötét szegéllyel. A nyugati járda innen a ravatalozó felé vezet.
    slab(B,gray,0,-.7,0,3.82,.71,3.66);
    slab(B,light,0,.01,0,3.57,.026,3.42,'stone');
    slab(B,ink,0,.034,0,2.13,.052,1.96,'plain');
    for(let i=0;i<8;i++)slab(B,gray,0,-.29,2.34+i*1.04,1.22,.31,1.03);
  }
  lep(B,'render',1.31,1.16,2,.19,.33,c);
  slab(B,c,0,.38,0,1.12,.42,.83);
  slab(B,c,0,.8,0,.88,1.26,.68);
  slab(B,c,0,2.06,0,1.11,.14,.86);
  sorok(B,-.37,.37,.87,1.98,.342,black?17:15,black?light:ink);
  if(black){
    sorok(B,-.49,.49,.43,.72,.42,3,light);
    slab(B,light,0,4.52,.092,.22,.115,.025,'plain');
    slab(B,light,0,.15,.586,.76,.116,.017,'plain');
  }
  kk(B,'render',2.2,2.6,.24,.17,.85,c);
  korpusz(B,3.98,.17,1.35,black?[.87,.88,.92]:bronze);
  flowers(B,.62,.48,.38);
}
function marker(B){
  const red=[.5,.052,.04];
  slab(B,gray,0,-1,0,1.09,1.13,.97);
  for(const s of [-1,1]){
    B.t(red,()=>B.beam('plain',[s*.167,.12,0],[s*.037,4.35,0],.115,.26));
    for(let i=0;i<15;i++)slab(B,light,s*(.16-i*.004),.46+i*.106,.137,.055,.012,.008,'plain',0);
  }
  slab(B,red,0,4.31,0,.2,.17,.28,'plain');
}
// A 2023-ban átadott Neszmély–Dunaradvány komp a zsitvatői partnál.
// A parton a rámpa, a hajón a jobb oldalra húzott felépítmény és az átjárható fedélzet látszik.
function ferry(B){
  const white=[.93,.96,.96],steel=[.32,.37,.39],deck=[.47,.5,.5],glass=[.095,.19,.22];
  slab(B,gray,0,-1.7,-28,13,2.38,15);
  for(const s of [-1,1]){
    B.beam('render',[3.23*s,.24,-31],[3.23*s,4.35,-62],6.55,1.3);
    for(let i=0;i<5;i++){
      const z=-25-i*4;
      slab(B,iron,s*5.36,.68,z,.45,1.15,.42,'plain');
      slab(B,light,s*5.36,1.21,z,.51,.26,.48,'plain');
    }
  }
  slab(B,steel,0,-1.28,0,10.6,2.14,30,'plain',.32);
  slab(B,deck,0,.82,0,10.8,.18,30,'plain');
  for(const s of [-1,1]){
    B.t(steel,()=>B.beam('plain',[0,.89,s*14.75],[0,.66,s*21.4],8.6,.24));
    for(const t of [-1,1]){
      B.t(white,()=>B.beam('plain',[t*4.8,1,s*11],[t*4.24,5.25,s*14.64],.31,.27));
      B.pole('plain',[t*4.24,5.25,s*14.64],[t*4.04,.79,s*21.23],.038);
      slab(B,white,t*4.72,1,s*14.43,.21,4.33,.24,'plain');
    }
    slab(B,white,4.1,1,s*9,2.12,1.27,10.99,'plain');
    slab(B,gold,s*2.88,1,0,.113,.013,29,'plain');
    if(s>0)for(let j=0;j<15;j++){
      const z=-14+2*j;
      slab(B,white,-5.17,1,z,.066,1.13,.066,'plain');
      if(j%2===0)B.t(iron,()=>B.ball('plain',-5.3,.57,z,.21,.53,.47));
    }
    slab(B,white,-5.17,s>0?2.12:1.55,0,.074,.071,28,'plain');
  }
  slab(B,white,3.8,1,0,3.03,3.57,9,'plain');
  slab(B,steel,3.77,4.57,0,3.68,.17,10.8,'plain');
  slab(B,white,3.78,4.7,0,2.79,2.4,4.15,'plain');
  slab(B,steel,3.78,7.1,0,3.37,.19,4.75,'plain');
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++)slab(B,glass,3.8+s*1.52,2.72,j*1.49,.07,1.2,1.14,'plain');
    for(let j=-1;j<=1;j++){
      slab(B,glass,3.78+s*1.42,5.46,j*1.29,.08,1.52,1.14,'plain');
      slab(B,glass,3.78+.87*j,5.46,s*2.09,.77,1.52,.07,'plain');
    }
    slab(B,white,3.78,7.28,s*1.78,.09,1.23,.09,'plain');
    B.t(white,()=>B.ball('plain',3.78,8.52,s*1.78,.19));
  }
}
export const models={
  zferry:ferry,rpost:B=>post(B,'bridge'),rbar:B=>post(B,'poem'),r1918:B=>warCross(B,false),
  pstone:stonePair,p1918:B=>warCross(B,true),psouth:marker,
  icr78:B=>crucifix(B,true),iwest:marbleCross,ihos:honour,iwar:tablets,iniche:cemeteryShrine,
  igate:gate,i1848:B=>post(B,'dark'),ihidfa:B=>post(B,'poem'),ikut:spring,imaria:izaMary,
  vbar:poet,vbust:bust,vcrypt:crypt,
  vpost:B=>post(B,'charter'),vwar:B=>post(B,'war'),vcr:B=>crucifix(B,false),vbig:B=>crucifix(B,true)
};
