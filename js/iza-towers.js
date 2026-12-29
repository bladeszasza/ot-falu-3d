// A 63-as főút két izsai kilátója. Hely és tájolás: Ortofotomozaika SR, 2023
// (© GKÚ Bratislava, NLC). A tető szélessége kb. 8 m, a többi méret képi becslés.
// Helyi +z a bejárat, vagyis a főút felé néz. Az év az ünnepélyes átadásé.
export const izaTowers=[
  {k:'itorw',x:-6137.6,z:-1291.2,ry:2.91,c:[24,338,11,4.2]},
  // Az egyszerűsített töltés lábánál 1,6 m-rel az út felé igazítva.
  {k:'itore',x:-3501,z:111.4,ry:2.87,c:[26,45,8,4.1]}
];

const {PI,cos,sin,hypot}=Math;
const FAL=2.07, PADLO=5.56, KORLAT=3.09, ERESZ=3.96, TETO=7.85, CSUCS=9.62;
const ZOLD=[.065,.97,.94], SOTET=[.043,.55,.57], SARGA=[1.33,.975,.46], LEMEZ=[.094,.12,.128];
const oldalak=(B,f)=>{for(let i=0;i<4;i++)B.at(0,0,0,i*PI/2,()=>f(i))};

// A sárga falburkolat vékony sorai. A lábazat és az erkély szegélye álló téglasor.
function burkolat(B,r,y0,y1,allo=false){
  const uv=(x,y)=>allo?[y*2.35,x*5.25]:[x*2.35,y*5.25];
  B.t(SARGA,()=>oldalak(B,()=>B.quad('ash',[-r,y0,r],[r,y0,r],[r,y1,r],[-r,y1,r],
    [uv(-r,y0),uv(r,y0),uv(r,y1),uv(-r,y1)])));
}

function ablak(B,alj,teto,r){
  const k=teto-r, p=[[-r,alj],[r,alj]];
  for(let i=0;i<=10;i++)p.push([r*cos(i*PI/10),k+r*sin(i*PI/10)]);
  const c=[0,k,FAL+.012], q=p.map(([x,y])=>[x,y,FAL+.012]);
  p.forEach(([x,y],i)=>{
    const j=(i+1)%p.length;
    B.t([.62,.62,.65],()=>B.tri('glass',c,q[i],q[j],[[0,k],[x,y],p[j]]));
    B.t([.72,.66,.54],()=>B.beam('plaster',[x,y,FAL+.04],[...p[j],FAL+.04],.069,.048));
  });
  B.t([.62,.57,.45],()=>B.box('render',-r-.054,alj-.06,FAL,r+.054,alj,FAL+.11));
}

function bejarat(B){
  B.t([.65,.63,.57],()=>B.box('render',-1.42,-.45,FAL-.05,1.42,.12,3.8,{bev:.013}));
  B.t([.58,.65,.68],()=>B.box('glass',-.62,.12,FAL,.62,2.23,FAL+.024));
  B.t([.82,.81,.74],()=>{
    for(const x of [-.61,0,.61])B.box('plain',x-.034,.11,FAL+.02,x+.034,2.24,FAL+.092);
    for(const y of [.15,1.07,2.185])B.box('plain',-.61,y-.039,FAL+.02,.61,y+.039,FAL+.088);
    B.box('plain',-.112,.94,FAL+.09,-.082,1.25,FAL+.165);
    B.box('plain',-.97,1.63,FAL,-.71,2.05,FAL+.03);
  });
  // Kerek bordó jelvény az ajtó fölött, egyszerűsített, világos szárnyakkal.
  B.t([.35,.27,.15],()=>B.pole('plain',[0,2.995,FAL],[0,2.995,FAL+.052],.419,.419,24));
  B.t([.28,.032,.036],()=>B.pole('plain',[0,2.995,FAL+.049],[0,2.995,FAL+.064],.39,.39,24));
  B.t([.92,.81,.54],()=>{
    const z=FAL+.072;
    for(const s of [-1,1])B.tri('plain',[0,3.06,z],[s*.31,3.17,z],[s*.08,2.94,z],[[0,0],[.31,.1],[.08,-.12]]);
    B.tri('plain',[-.078,3.076,z],[.078,3.076,z],[0,2.8,z],[[0,0],[.156,0],[.078,.276]]);
  });
  ablak(B,3.79,4.88,.345);
  // A keleti oldalfal tájékoztatója és a tetőről levezetett villámhárító.
  B.at(0,0,0,-PI/2,()=>{
    B.t([.94,.91,.84],()=>B.box('plaster',.99,1.07,FAL,1.78,2.13,FAL+.045));
    B.t([.24,.26,.24],()=>{
      B.box('plain',1.064,1.58,FAL+.045,1.286,1.99,FAL+.052);
      for(let i=0;i<9;i++){
        const y=1.97-i*.09;
        B.box('plain',i<5?1.34:1.07,y,FAL+.045,i===8?1.43:1.71,y+.023,FAL+.053);
      }
    });
    B.t(LEMEZ,()=>B.pole('plain',[-.91,0,FAL+.045],[-.91,PADLO-.16,FAL+.045],.012));
  });
}

// Három mező oldalanként. Egy deszka hét kétoldalas síklapból áll,
// a deszkák két szélén levő bevágások páronként rombuszt adnak.
function mellved(B){
  const v=KORLAT, mez=2*v/3, lepes=(mez-.134)/10;
  B.t(SOTET,()=>B.box('wood',-v,PADLO+.018,v-.04,v,PADLO+.105,v+.04));
  B.t(ZOLD,()=>{
    B.box('wood',-v,PADLO+.89,v-.06,v,PADLO+.986,v+.06);
    B.box('wood',-v-.07,PADLO+.985,v-.086,v+.07,PADLO+1.052,v+.086);
    B.box('wood',-v,TETO-.21,v-.076,v,TETO-.055,v+.076);
    for(let i=0;i<3;i++){
      const x=-v+mez*i;
      B.box('wood',x-.073,PADLO,v-.073,x+.073,TETO-.07,v+.073,{long:1});
      for(const s of [-1,1]){
        const u=x+(s<0?mez:0);
        B.beam('wood',[u,PADLO+.96,v],[u+s*.63,TETO-.125,v],.112,.125);
      }
      for(let j=0;j<10;j++){
        const u=x+.067+lepes*(j+.5), w=lepes/2-.003, h=PADLO;
        const rang=[.077,.255,.314,.368,.52,.603,.69,.906], szel=[w,w,w-.031,w,w,w-.039,w,w];
        const k=.94+((j*7+i)%9)*.014;
        B.t(ZOLD.map(a=>a*k),()=>{
          for(let t=0;t<rang.length-1;t++){
            const l=szel[t],r=szel[t+1],a=rang[t],b=rang[t+1];
            B.quad('wood',[u-l,h+a,v],[u+l,h+a,v],[u+r,h+b,v],[u-r,h+b,v],
              [[u-l,a],[u+l,a],[u+r,b],[u-r,b]]);
          }
        });
      }
    }
  });
}

function teto(B){
  const r=ERESZ,y=TETO,h=CSUCS, d=hypot(r,h-y);
  B.with({o:.85},()=>{
    B.t([.26,.24,.17],()=>B.box('wood',-r,y-.107,-r,r,y,r,{skip:'t'}));
    oldalak(B,()=>{
      B.t([1.51,1.14,.86],()=>B.tri('tile',[-r,y,r],[r,y,r],[0,h,0],[[0,0],[r*1.65,0],[r*.825,d*.78]]));
      B.t([.57,.156,.06],()=>B.pole('plain',[r,y+.025,r],[0,h+.025,0],.084,.071,7));
      B.t(LEMEZ,()=>{
        B.pole('plain',[-r,y-.072,r],[r,y-.072,r],.068,.068,7);
        B.pole('plain',[r,y-.074,r],[r+.04,y-.30,r+.04],.052);
        B.pole('plain',[r+.04,y-.30,r+.04],[r+.285,y-.48,r+.285],.052,.08);
      });
    });
    B.t(LEMEZ,()=>B.lathe('plain',0,0,[[.15,h-.025],[.046,h+.20],[.085,h+.252],[.05,h+.312],[.023,h+.325],[.01,h+.49]],9));
  });
}

// A keleti kilátó mellett a fedett kerékpáros pihenő. A töltés eltúlzott
// rézsűje miatt a terepen a toronyhoz közelebb fért el.
function piheno(B){
  const FEM=[.47,.54,.56], KERET=[.21,.26,.27];
  const iv=(x,t)=>[x,2.38-.22*t-.27*t*t,1.58*t];
  B.t([.58,.565,.53],()=>B.box('render',-1.85,-.54,-1.47,1.85,.13,1.47,{bev:.017}));
  B.t([.42,.58,.64],()=>B.surf('plain',(u,v)=>iv((u-.5)*3.58,v*2-1),1,10,{flip:true}));
  B.t(FEM,()=>{
    for(const x of [-1.79,-.67,.67,1.79]){
      for(let j=0;j<10;j++)B.beam('plain',iv(x,j/5-1),iv(x,(j+1)/5-1),.064,.055);
      if(Math.abs(x)<1){
        B.pole('plain',[x,.13,.78],iv(x,-.06),.062,.062,8);
        B.pole('plain',[x,.13,.78],iv(x,.66),.039);
        B.pole('plain',[x,1.06,.43],iv(x,-.65),.039);
      }
    }
    for(const t of [-1,-.06,1])B.beam('plain',iv(-1.79,t),iv(1.79,t),.058);
    for(let i=0;i<5;i++){
      const x=-1.52+i*.57;
      B.pole('plain',[x,.14,-1.08],[x,.79,-1.08],.023);
      B.pole('plain',[x,.79,-1.08],[x,.79,-.30],.023);
      B.pole('plain',[x,.79,-.30],[x,.14,-.30],.023);
    }
    B.cyl('plain',1.45,.12,.95,.208,.228,.71,12);
  });
  B.t(KERET,()=>{
    B.cyl('plain',1.45,.827,.95,.232,.235,.026,12);
    for(const x of [-1.04,1.04])B.pole('plain',[x,.06,.99],[x,1.95,.99],.038);
    B.box('plain',-1.06,.74,.96,1.06,1.96,1.04);
  });
  B.t([.77,.82,.77],()=>B.box('plain',-1.01,.79,.941,1.01,1.91,1.059));
  B.t([.26,.39,.39],()=>B.box('plain',-.92,1.03,1.06,.36,1.77,1.068));
  B.t([.15,.22,.21],()=>{
    for(let i=0;i<8;i++)B.box('plain',.47,1.69-i*.09,1.06,.91,1.72-i*.09,1.068);
  });
}

export function izaTower(B,k){
  B.with({w:0},()=>{
    B.t([.64,.61,.55],()=>B.box('render',-2.11,-.68,-2.11,2.11,.145,2.11));
    burkolat(B,FAL,.14,.56,true);
    burkolat(B,FAL,.56,PADLO-.18);
    bejarat(B);
    B.t([.83,.75,.59],()=>B.box('render',-3.25,PADLO-.18,-3.25,3.25,PADLO,3.25,{skip:'snwe'}));
    burkolat(B,3.25,PADLO-.18,PADLO,true);
    burkolat(B,FAL,PADLO,TETO-.10);
    oldalak(B,i=>{
      if(i===0||i===3)ablak(B,i?PADLO+.82:PADLO+.045,TETO-.32,.45);
      mellved(B);
    });
    teto(B);
    if(k==='itore')B.at(-5.35,0,1.30,.32,()=>piheno(B));
  });
}
