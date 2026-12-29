// Kelemantia, Izsa. Az utcai épület +z felőli képe és az udvar a 2023-as ortofotó alapján.
// Az anyagok a többi épülettel közösek. Az emeletmagasságokat a homlokzati fotó arányaiból becsültük.
import {roof,side,win,door} from './houses.js';
const {sin,cos,PI}=Math;
const brick=[1.06,.76,.63],wall=[1.02,.79,.53],metal='#35776a',oak=[1.95,1.05,.37],frame=[.24,.17,.13];
const box=(B,m,c,...p)=>B.t(c,()=>B.box(m,...p));
function pane(B,x,y,z,w,h,depth=.07){
  const u=w/2;
  box(B,'wood',frame,x-u-.065,y-.065,z-.03,x+u+.065,y+h+.065,z+depth);
  box(B,'glass',[.87,.94,1],x-u,y,z+depth-.01,x+u,y+h,z+depth+.012);
  for(const s of [-1,1])box(B,'brick',brick,x+s*(u+.10)-.065,y-.09,z,x+s*(u+.10)+.065,y+h+.10,z+depth+.095);
  box(B,'brick',brick,x-u-.21,y-.13,z,x+u+.21,y-.04,z+depth+.16);
}
// A tábla betűi különálló, vékony fémvonalak.
function sign(B,z){
  box(B,'plain','#985c43',-1.10,6.32,z,1.10,7.23,z+.09,{bev:.024});
  const U=[[0,1],[0,.18],[.16,0],[.47,0],[.63,.18],[.63,1]];
  const M=[[0,0],[0,1],[.35,.35],[.70,1],[.70,0]];
  const glyphs=[M,U,[[0,1],[.62,1],[0,0],[.62,0]],[[.61,1],[0,1],[0,0],[.61,0]],U,M];
  B.t('#f4d7a2',()=>{
    const line=(i,a,b)=>B.beam('plain',...[a,b].map(([x,y])=>[(i-2.5)*.303+(x-.32)*.32,6.60+y*.35,z+.107]),.024,.021);
    glyphs.forEach((g,i)=>g.slice(1).forEach((p,k)=>line(i,g[k],p)));
    line(3,[0,.52],[.48,.52]);line(1,[.28,1.14],[.52,1.34]);
    for(const s of [-1,1])for(const y of [6.41,7.14])B.ball('plain',s, y,z+.105,.028,.028,.02,5);
  });
}
function porch(B){
  // Kétoldalt felvezető korlát, középen három lépcső és háromnyílású előcsarnok.
  for(let i=0;i<3;i++)box(B,'brick',brick,-3.3,-.25,7.24,3.3,.24+i*.16,10.72-i*.30);
  for(const s of [-1,1]){
    box(B,'brick',brick,s<0?-8.8:3.3,-.25,7.23,s<0?-3.3:8.8,.51,9.96);
    B.at(s*3.35,.51,9.86,s<0?PI:0,()=>B.t(oak,()=>{
      for(let i=0;i<=4;i++)B.box('wood',i*1.33-.058,0,-.06,i*1.33+.058,1.04,.06);
      for(const h of [.12,.99])B.box('wood',-.08,h-.05,-.065,5.4,h+.05,.065);
      for(let i=0;i<4;i++)for(const r of [-1,1])B.beam('wood',[i*1.33,.55-r*.43,r*.035],[i*1.33+1.33,.55+r*.43,r*.035],.065,.083);
    }));
  }
  for(const x of [-3,-1,1,3])box(B,'brick',brick,x-.22,.45,9.52,x+.22,3.52,10.04);
  box(B,'brick',brick,-3.25,3.33,7.28,3.25,4.34,10.05);
  B.t(brick,()=>B.tri('brick',[-3.25,4.34,10.05],[3.25,4.34,10.05],[0,5.68,10.05],[[-3.25,0],[3.25,0],[0,1.34]]));
  for(const s of [-1,1]){
    B.t([1.13,1,.85],()=>B.surf('tile',(u,v)=>[s*3.42*(1-u),4.34+u*1.43,7.22+v*2.99],3,2,{flip:s<0,uv:[3.7,3]}));
    B.t(metal,()=>B.beam('plain',[0,5.73,10.20],[s*3.45,4.30,10.20],.12,.10));
  }
  B.t('#8a211d',()=>B.ball('plain',0,5.07,10.07,.47,.30,.055,12));
  B.t('#efdcc0',()=>{for(const s of [-1,1])B.tri('plain',[0,4.93,10.14],[s*.30,5.22,10.14],[0,5.09,10.15],[[0,0],[1,1],[0,1]]);
    B.pole('plain',[0,4.87,10.14],[0,5.24,10.14],.07,.042)});
}
function square(B){
  box(B,'render','#d4c499',-11.45,-.4,6.95,11.45,.09,14.54);
  for(let i=-6;i<=6;i++)box(B,'render','#a19781',i*1.72-.065,.08,9.95,i*1.72+.065,.104,14.53);
  for(const x of [-3.6,3.6]){
    // Pados előtér és kétgömbös kandeláber.
    B.at(x,0,12.6,0,()=>{
      for(const s of [-1,1])B.t(metal,()=>{B.box('plain',s*.91-.038,.09,-.23,s*.91+.038,.56,.27);B.box('plain',s*.91-.038,.51,-.26,s*.91+.038,1.03,-.20)});
      B.t(oak,()=>{for(let i=0;i<4;i++)B.box('wood',-1.03,.53,-.2+i*.13,1.03,.585,-.09+i*.13);
        for(let i=0;i<3;i++)B.box('wood',-1.03,.65+i*.127,-.20,1.03,.75+i*.127,-.14)});
    });
    const X=x*1.56;
    B.t(metal,()=>{B.lathe('plain',X,12.65,[[.14,.08],[.14,.34],[.065,.46],[.05,3.22],[.01,3.31]],8);
      for(const s of [-1,1]){B.beam('plain',[X,2.77,12.65],[X+s*.6,3.09,12.65],.055);B.pole('plain',[X+s*.6,3.06,12.65],[X+s*.6,3.24,12.65],.05,.09)}});
    for(const s of [-1,1])B.t('#fffae9',()=>B.ball('plain',X+s*.6,3.4,12.65,.20,.21,.20,9));
  }
  // Oldalsó kapuk sugaras rácsozattal.
  for(const s of [-1,1])B.at(s*10.10,0,7.54,0,()=>{
    for(const a of [-1,1])box(B,'brick',brick,a*1.36-.16,-.28,-.19,a*1.36+.16,2.94,.19);
    B.t(oak,()=>{for(const y of [.22,2.57])B.box('wood',-1.29,y,-.09,1.29,y+.12,.09);
      for(let j=0;j<=12;j++){const v=j/12,x=Math.max(-1.22,Math.min(1.22,5.1*(v-.5))),y=.28+Math.max(0,Math.abs(2*v-1)-.5)*4.5;
        B.beam('wood',[0,2.61,0],[x,y,0],.082,.106)}
      B.box('wood',-.036,.21,-.06,.036,2.64,.06)});
  });
  box(B,'stone',[.60,.55,.44],-5.3,.09,13.42,5.3,.19,14.52);
  for(const x of [-4.7,-2.4,0,2.4,4.7])B.t('#436134',()=>B.lathe('plain',x,13.96,[[.24,.18],[.33,.38],[.21,1.01],[.018,1.43]],8,{smooth:false}));
}
export function museum(B){
  const L=10.82,W=14.7,z=W/2;
  box(B,'brick',brick,-L/2,-.6,-z,L/2,10.17,z);
  for(const s of [-1,1]){
    // Basalt- és téglasávok a lábazaton, szegmentíves szemöldökök az emeleti ablakpárok fölött.
    B.at(0,0,0,s===1?0:PI,()=>{
      for(let i=0;i<6;i++)box(B,'stone',[1.42,1.32,1.37],-4.91,.54+i*.52,z-.01,4.91,.86+i*.52,z+.043);
      for(const [a,b] of [[3.52,7.49],[7.71,8.48]])box(B,'render',wall,-4.91,a,z-.02,4.91,b,z+.05);
      for(const k of [-1,1]){
        const x=k*2.73;
        for(const a of [-1,1])pane(B,x+a*.62,4.93,z+.05,.69,1.63,.105);
        box(B,'brick',brick,x-.22,4.79,z+.045,x+.22,6.70,z+.15);
        box(B,'brick',brick,x-1.29,6.62,z+.04,x+1.29,6.84,z+.18);
        B.t(brick,()=>B.surf('brick',(u,v)=>[x+1.70*(u-.5),6.82+v*.45*(1-(2*u-1)**2),z+.155],12,1,{uv:[1.7,.45]}));
        for(const a of [1.75,4.27])pane(B,k*a,1.05,z+.05,.74,1.89);
      }
      for(const x of [-3.51,-2.20,-.66,.66,2.20,3.51])pane(B,x,8.91,z,.59,.86);
      door(B,L,W,'s',0,1.73,2.57,frame,.49);
      for(const x of [-.40,.40])box(B,'glass',[1,1,1],x-.34,.80,z+.06,x+.34,2.85,z+.095);
    });
    B.at(s*L/2,0,0,s*PI/2,()=>{
      for(const [a,b] of [[3.6,7.49],[7.71,8.48]])box(B,'render',wall,-6.8,a,-.02,6.8,b,.04);
      for(const x of [-5.9,-4.66,-.65,.65,4.66,5.9])pane(B,x,8.91,0,.60,.86);
    });
    // Alacsony, félnyeregtetős oldalszárnyak.
    B.at(s*6.96,0,0,0,()=>{
      const a=1.60;
      box(B,'brick',brick,-a,-.45,-z,a,3.93,z);
      for(const k of [-1,1]){
        B.t(brick,()=>B.tri('brick',[-a*k,3.92,k*z],[a*k,3.92,k*z],[-s*a,5.22,k*z],[[0,0],[3.2,0],[s===k?0:3.2,1.3]]));
        B.at(0,0,0,k<0?PI:0,()=>{for(const x of [-.73,.73])pane(B,x,1.02,z,.76,1.92)});
      }
      B.t([1.13,1,.88],()=>B.surf('tile',(u,v)=>[s*(u*3.53-a),5.27-u*1.42,z+.25-v*15.2],4,6,{uv:[3.8,15.2],flip:s<0}));
      for(const u of [-5.6,-3.3,-1,1.3,3.6,5.9])win(B,side(3.2,W,s>0?'f':'b'),u,1,1,1.83,{t:frame,cross:0});
    });
    B.t(metal,()=>{B.pole('plain',[s*5.31,.1,z+.10],[s*5.31,10.19,z+.10],.067);
      for(const a of [-1,1])B.pole('plain',[-5.86,10.12,a*7.77],[5.86,10.12,a*7.77],.086)});
  }
  B.at(0,0,0,PI/2,()=>roof(B,'tile',{L:W,W:L,h:10.22,r:2.48,hip:1,ov:.43,th:.12,t:[1.16,1,.88]}));
  B.t(metal,()=>B.lathe('plain',0,1.86,[[.08,12.74],[.085,12.98],[.15,13.08],[.058,13.2],[.008,14.03]],8));
  sign(B,z+.06);porch(B);square(B);
}
// A 2021-ben átadott műhelyek külön épületben vannak. A középső, keskeny bevilágító a légifotón is kivehető.
export function workshops(B){
  const wing=(x,z,L,W,a,n)=>B.at(x,0,z,a,()=>{
    box(B,'render',wall,-L/2,-.6,-W/2,L/2,5.4,W/2);
    roof(B,'tile',{L,W,h:5.4,r:2.64,hip:.95,ov:.33,th:.10,q:.4,t:[1.12,.94,.85]});
    for(const k of 'sn')for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*(L-2)/n;
      win(B,side(L,W,k),u,3.42,1.40,1.22,{t:frame,q:.3});
      if(i%3===0)door(B,L,W,k,u,1.57,2.64,frame);else win(B,side(L,W,k),u,1.08,1.42,1.54,{t:frame});
    }
  });
  wing(-6.40,0,29,11,PI/2,8);
  for(const k of [-1,1])wing(4.66,k*8.46,14.5,12,0,4);
  box(B,'glass',[1,1,1],-1,4.7,-2.56,11.80,5.66,2.56);
  for(let j=0;j<=8;j++)box(B,'plain',metal,-1+j*1.60,5.63,-2.57,-.92+j*1.60,5.75,2.57);
  // Az utcai épület felől kis kör alakú tér nyílik a műhelyek elé.
  B.t('#d4c6ab',()=>B.cyl('render',2,.01,22.3,5.98,5.98,.09,36));
  B.t('#785d43',()=>B.cyl('plain',2,.10,22.3,2.10,2.10,.06,18));
  for(let i=0;i<10;i++){const a=i*PI/5;
    B.t('#4e732e',()=>B.ball('plain',2+sin(a)*1.3,.4,22.3+cos(a)*1.3,.64,.48,.6,6))}
  box(B,'render','#cdbb9e',-1,-.28,14.43,3.1,.08,17.55);
  box(B,'render','#cdbb9e',.70,-.31,27.75,3.1,.055,33.3);
}
