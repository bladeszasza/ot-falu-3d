// Virti Pyber-kastély. Méretek és tájolás: OSM 163975317, a részletek rekonstrukciók.
import {walls,roof,door,win,side,brchim} from './houses.js';

const lime=[1.06,1.04,.98], trim=[1.14,1.11,1.03], stone=[.62,.59,.56];
const tiles=[.56,.64,.68], green=[.18,.32,.25];

function block(B,L,W,h,r,tower=false,join=0){
  walls(B,'plaster',{L,W,h,t:tower?[.98,.94,.81]:lime,w:0,base:.52,bt:stone,y0:-3});
  B.t(trim,()=>{
    for(const [dy,e] of [[.33,.07],[.17,.16]])
      B.box('plaster',-L/2-e,h-dy,-W/2-e,L/2+e,h-dy+.145,W/2+e);
  });
  const tile={L,W,h,r,ov:tower?.27:.36,hip:1,t:tower?[.43,.57,.60]:tiles};
  B.at(-join/2,0,0,0,()=>roof(B,'tile',{...tile,L:L+join}));
}

function windows(B,L,W,s,positions){
  const f=side(L,W,s);
  for(const u of positions){
    win(B,f,u,.96,1.06,1.71,{band:trim,t:[.22,.25,.21]});
    B.t(stone,()=>B.pole('plaster',f(u-.7,.87,.06),f(u+.7,.87,.06),.093,.093,4));
    B.t([.09,.1,.09],()=>{
      for(const d of [-.27,.27])B.pole('plain',f(u+d,.96,.04),f(u+d,2.67,.04),.016,.016,4);
      B.pole('plain',f(u-.53,1.48,.04),f(u+.53,1.48,.04),.018,.018,4);
    });
  }
}

function tower(B){
  const w=4.5;
  block(B,w,w,6.35,3.15,true);
  for(const s of 'sfb'){
    windows(B,w,w,s,[0]);
    const f=side(w,w,s);
    B.t([1.13,.91,.53],()=>{
      for(const u of [-.55,.55])for(let i=0;i<9;i++){
        const a=f(u-.32,4.35+i*.104,.01),b=f(u+.32,4.35+i*.104,.01);
        B.pole('wood',a,b,.066,.066,4);
      }
    });
  }
  B.t([.29,.25,.19],()=>B.lathe('plain',0,0,[[.09,9.45],[.09,9.65],[.04,9.74],[.02,10.05]],8));
}

function portico(B){
  B.t(stone,()=>{
    for(let i=0;i<3;i++)B.box('plaster',-3.98+i*.2,-.8,-4.23+i*.32,3.98-i*.2,.14+i*.14,0);
  });
  B.t(trim,()=>{
    for(const x of [-3.1,-1.06,1.06,3.1]){
      B.box('plaster',x-.33,.42,-3.39,x+.33,.6,-2.73);
      B.lathe('plaster',x,-3.06,[[.3,.6],[.3,.68],[.24,.74],[.22,.83],[.18,3.41],[.23,3.46],[.23,3.55],[.31,3.65]],16);
      B.box('plaster',x-.34,3.65,-3.4,x+.34,3.78,-2.72);
    }
    B.box('plaster',-3.53,3.78,-3.52,3.53,4.07,0);
    B.box('plaster',-3.66,4.07,-3.65,3.66,4.22,0);
  });
  B.at(0,0,-1.15,Math.PI/2,()=>{
    const g={L:4.7,W:7,h:4.22,r:1.55};
    walls(B,'plaster',{...g,t:lime,y0:4.19,w:0});
    roof(B,'tile',{...g,ov:.25,t:tiles});
  });
  B.t(trim,()=>{
    for(const s of [-1,1])B.pole('plaster',[3.5*s,4.19,-3.54],[0,5.75,-3.54],.095,.095,6);
  });
}

export function pyber(B,extended){
  B.with({w:0},()=>{
    B.at(-1.15,0,3,0,()=>{
      const L=28.9,W=8,entry=extended?4.65:0;
      block(B,L,W,4.1,2.85);
      windows(B,L,W,'s',[-8,-4.8,-1.6,1.6,4.8,8]);
      windows(B,L,W,'n',extended?[-2.8,.15,2.32,6.98,9.2,12.15]:[-12,-9,-6,-3,3,6,9,12]);
      door(B,L,W,'n',entry,1.82,2.55,green,.42);
      B.at(entry,0,-4,0,()=>{
        if(extended)portico(B);
        else B.t(stone,()=>B.box('plaster',-1.25,-.6,-.65,1.25,.42,0));
      });
      door(B,L,W,'f',0,.93,2.1,green,.28);
      windows(B,L,W,'b',[0]);
      for(const x of [-6.4,7.85])brchim(B,x,0,7,1);
    });
    for(const x of [-13.32,11.02])B.at(x,0,8.15,0,()=>tower(B));
    if(extended)B.at(-10.63,0,-13.72,Math.PI/2,()=>{
      // A hosszabb konty a főszárny tetősíkjába fut.
      const L=25.4,W=9.85;
      block(B,L,W,4.12,3,false,4.6);
      const bays=[-10.35,-6.9,-3.45,0,3.45,6.9,10.35];
      windows(B,L,W,'s',bays);
      windows(B,L,W,'f',[-2.32,0,2.32]);
      windows(B,L,W,'n',bays);
      for(const x of [-6.3,6.1])brchim(B,x,0,7.08,1);
    });
  });
}
