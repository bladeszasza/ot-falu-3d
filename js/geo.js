// A táj: valódi hely és magasság. 1 egység = 1 m, x kelet, z dél, y = 0 a Duna középvize.
// A magasság túlmagasított (síkság 2,5×, dombok 1,6×), különben a 2-3 méteres homokhátak nem látszanának.
import {clamp,lerp,noise2} from './util.js';
export const O={lat:47.7455,lon:18.288,W:20480,H:10240};
const MX=111320*Math.cos(O.lat*Math.PI/180),MY=111195;
export const xz=(lat,lon)=>[(lon-O.lon)*MX,(O.lat-lat)*MY];
// a falvak helye: régi mag és mai; SPOTS: a közeli jelenetek helye [x,z,sugár,üresen hagyott sugár]
export const SITE={pat:[307,634],pat0:[-760,470],patK:[-1924,470],iza:[-4750,-560],rad:[6330,-160],virt:[2470,-890],zit:[3940,-10]};
export const SPOTS=[];
// HOLD: a jelenetek kellékei közé csak később épülhet ház: [x, z, sugár, meddig (S)]
export const HOLD=[];
export const GW=513,GH=257,GC=40,WW=2048,WH=1024,WC=10,FW=512,FH=256;
export const G={h:null,w:null,f:null,far:null,map:null,b:null};
const bin=async u=>new Int16Array(await(await get(u)).arrayBuffer()),get=async u=>{const r=await fetch(new URL('../data/'+u,import.meta.url));if(!r.ok)throw Error(u+' '+r.status);return r};
// a PNG képpontjai változatlanul kellenek, ezért színkezelés nélkül olvassuk
async function rgb(u,w,h){const b=await createImageBitmap(await(await get(u)).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);return x.getImageData(0,0,w,h).data}
export async function loadGeo(tick=()=>{}){let n=0;const t=p=>p.then(v=>(tick(++n/6),v));const[h,far,w,f,map,b]=await Promise.all([t(bin('height.bin')),t(bin('far.bin')),t(rgb('water.png',WW,WH)),t(rgb('flood.png',FW,FH)),t(get('map.json').then(r=>r.json())),t(get('houses.json').then(r=>r.json()))]);
  G.h=Float32Array.from(h,v=>v/50);G.far=Float32Array.from(far,v=>v/20);G.w=w;G.f=f;G.map=map;G.b=b;
  // A nyugati izsai kilátó mögötti fasorok körvonala az ortofotó alapján (© GKÚ, NLC, 2023).
  G.map.wood.push([-6130,-1292,-6023,-1207,-5976,-1161,-5990,-1097,-5987,-1075,-6020,-1008,-6079,-748,-6207,-789,-6262,-991,-6147,-1279]);
  G.p=new Uint8Array(WW*WH);for(let k=0;k<WW*WH;k++)G.p[k]=w[k*4+2];for(const[x,z,r]of HIGH)near(x,z,r+108,k=>{w[k*4+2]=255})}
// Magasabban fekvő apró tavak [x, z, sugár]: a vizük nem a Duna szintjén áll, a bevágott meder 20-30 m mély gödör volna. A talajra rajzolva látszanak (masks), meder nélkül.
export const HIGH=[[2157,-3701,61],[2268,-3054,204],[2323,-3190,95],[-68,-4956,33],[4352,-326,25],[4827,-3266,81],[56,-4568,137]];
// a víztérkép képpontjai egy körben
function near(x,z,R,f){const i=(x+O.W/2)/WC-.5,j=(z+O.H/2)/WC-.5,r=R/WC;for(let q=Math.max(0,Math.ceil(j-r));q<=Math.min(WH-1,j+r);q++)for(let p=Math.max(0,Math.ceil(i-r));p<=Math.min(WW-1,i+r);p++)if(Math.hypot(p-i,q-j)<r)f(q*WW+p)}
// távolság bármelyik tó partjától, a magasan fekvőket is beleértve
export const pond=(x,z)=>(samp(G.p,WW,WH,WC,x,z,0,1)-128)*.8;
function samp(A,W,H,c,x,z,ch,n){const u=clamp((x+O.W/2)/c-.5,0,W-1.001),v=clamp((z+O.H/2)/c-.5,0,H-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=(j*W+i)*n+ch;return lerp(lerp(A[k],A[k+n],a),lerp(A[k+W*n],A[k+W*n+n],a),b)}
// távolság a parttól méterben: belül negatív. k: 0 Duna, 1 régi Zsitva és a virti tó, 2 holtágak
export const shore=(x,z,k=0)=>(samp(G.w,WW,WH,WC,x,z,k,4)-128)*[1.5,1,.8][k];
export const arrive=(x,z,k=0)=>samp(G.f,FW,FH,GC,x,z,k,4);
export function base(x,z){const u=clamp((x+O.W/2)/GC,0,GW-1.001),v=clamp((z+O.H/2)/GC,0,GH-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*GW+i,h=G.h;const p=a*a*(3-2*a),q=b*b*(3-2*b);return lerp(lerp(h[k],h[k+1],lerp(a,p,.5)),lerp(h[k+GW],h[k+GW+1],lerp(a,p,.5)),lerp(b,q,.5))}
// a kész felszín: a medrek bevágva, a partok lejtősen
export function height(x,z){let h=base(x,z);const d=shore(x,z,0),e=shore(x,z,1),p=shore(x,z,2);
  if(d<170){const t=d<0?Math.max(-7,d*.11-.35):d<14?-.35+d*.075:.7+(d-14)*(.1+.05*noise2(x*.004,z*.004));h=Math.min(h,t)}
  if(e<70){const t=e<0?Math.max(-2.4,e*.13-.3):-.3+e*.11;h=Math.min(h,t)}
  if(p<60){const t=p<0?Math.max(-.6,p*.06-.05):p<12?p*.07:.84+(p-12)*.2;h=Math.min(h,t)}
  // A túlmagasított domboldal a virti kastély oldalszárnyán az ablakokig érne.
  if(Math.abs(x-2411)<48&&Math.abs(z+657)<48){
    const t=clamp((Math.hypot(x-2411,z+657)-29)/19,0,1);
    h=lerp(13.3,h,t*t*(3-2*t));
  }
  return h}
export function farH(x,z){const n=400,a=161,u=clamp(x/n+80,0,159.99),v=clamp(z/n+60,0,119.99),i=u|0,j=v|0,s=u-i,t=v-j,k=j*a+i,h=G.far;return lerp(lerp(h[k],h[k+1],s),lerp(h[k+a],h[k+a+1],s),t)}
export function normal(x,z,e=6){const a=height(x-e,z)-height(x+e,z),b=height(x,z-e)-height(x,z+e),l=Math.hypot(a,2*e,b);return[a/l,2*e/l,b/l]}
