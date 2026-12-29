// Kamera: célpont körüli pálya, ívelt repülés két nézet között. Húzás: forgatás; jobb gomb, Shift vagy két ujj: csúsztatás;
// dupla kattintás vagy koppintás: odarepülés; görgő és csípés: közelítés a mutatott pont felé; nyilak: mozgás a térképen.
import {clamp,lerp,smooth} from './util.js';
import {ground} from './land.js';
import {O} from './geo.js';
const R=Math.PI/180;
export class Rig{constructor(cam,el,calm=false){this.calm=calm;this.cam=cam;this.el=el;this.v={x:0,y:0,z:0,d:9000,az:180,el:30};this.f=null;this.ox=0;this.oy=0;this.drift=0;this.k=1;this.onUser=()=>{};this.onDouble=()=>{};this.key=[0,0];this.kv=[0,0];this.p=new Map();this.vel=[0,0];this.bind()}
  bind(){const e=this.el,P=this.p,pan=this.pan=(dx,dy)=>{const v=this.v,s=v.d*this.k*.70/Math.max(300,e.clientHeight),a=v.az*R,c=Math.cos(a),n=Math.sin(a),q=dy/clamp(Math.sin(v.el*R),.3,1);this.to(v.x+(c*dx-n*q)*s,v.z+(n*dx+c*q)*s)};
    const rot=(dx,dy)=>{this.v.az=(this.v.az+dx*.22+360)%360;this.v.el=clamp(this.v.el+dy*.16,2.5,86)};
    e.addEventListener('pointerdown',q=>{this.vel=[0,0];this.moveTime=q.timeStamp;e.setPointerCapture(q.pointerId);P.set(q.pointerId,[q.clientX,q.clientY]);this.mv=0;this.pinch=null;this.tap=P.size===1&&q.button===0?{x:q.clientX,y:q.clientY,t:q.timeStamp}:null});
    e.addEventListener('pointermove',q=>{const a=P.get(q.pointerId);if(!a)return;const dx=q.clientX-a[0],dy=q.clientY-a[1];this.mv+=Math.abs(dx)+Math.abs(dy);a[0]=q.clientX;a[1]=q.clientY;if(this.mv<5)return;const ms=q.timeStamp-this.moveTime;this.moveTime=q.timeStamp;this.grab();if(P.size===1){if(q.buttons===2||q.shiftKey)pan(dx,dy);else{rot(-dx,dy);const k=16.67/clamp(ms,6,50);this.vel=[clamp(-dx*k,-14,14),clamp(dy*k,-14,14)]}}else if(P.size===2){const[b,c]=[...P.values()],l=Math.hypot(b[0]-c[0],b[1]-c[1]);if(this.pinch&&l>0)this.zoomAt(this.pinch/l,(b[0]+c[0])/2,(b[1]+c[1])/2);this.pinch=l;pan(dx*.5,dy*.5)}});
    const up=q=>{if(q.type==='pointercancel'||q.timeStamp-this.moveTime>90)this.vel=[0,0];P.delete(q.pointerId);this.pinch=null};
    // két gyors koppintás közel egymáshoz: a rajz saját jelzése, mert érintésnél a dblclick nem mindenhol jön meg
    e.addEventListener('pointerup',q=>{const a=this.tap,b=this.last;up(q);this.tap=this.last=null;if(!a||P.size||q.timeStamp-a.t>350||this.mv>(q.pointerType==='mouse'?6:16))return;if(b&&a.t-b.t<420&&Math.hypot(a.x-b.x,a.y-b.y)<30)this.onDouble(q.clientX,q.clientY);else this.last={x:a.x,y:a.y,t:q.timeStamp}});e.addEventListener('pointercancel',up);e.addEventListener('contextmenu',q=>q.preventDefault());
    e.addEventListener('wheel',q=>{q.preventDefault();this.grab();this.zoomAt(Math.exp(clamp(q.deltaY,-120,120)*.0016),q.clientX,q.clientY)},{passive:false})}
  to(x,z){const v=this.v;v.x=clamp(x,-9200,9200);v.z=clamp(z,-4700,4700);v.y=ground(v.x,v.z)}
  // a képernyő egy pontja alatti hely a tájon; null, ha ott az ég van
  pick(px,py){const c=this.cam,o=c.position,q=o.clone().set(px/this.el.clientWidth*2-1,1-py/this.el.clientHeight*2,.5).unproject(c).sub(o).normalize();let t=.5,s=.5;if(q.y>-.004)return null;for(let i=0;i<400&&t<26000;i++){const x=o.x+q.x*t,z=o.z+q.z*t,h=o.y+q.y*t-ground(x,z);if(h<=.05){let a=t-s,b=t;for(let k=0;k<14;k++){const m=(a+b)/2;if(o.y+q.y*m-ground(o.x+q.x*m,o.z+q.z*m)>0)a=m;else b=m}return[o.x+q.x*b,o.z+q.z*b]}s=Math.max(.5,h*.55);t+=s}return null}
  // milyen messze van a kép egy pontja a látható rész közepétől: 0 a közepe, 1 a széle
  side(px,py){const x=px/this.el.clientWidth-.5-this.ox,y=py/this.el.clientHeight-.5-this.oy;return Math.max(Math.abs(x)/(.5-Math.abs(this.ox)),Math.abs(y)/(.5-Math.abs(this.oy)))}
  // térképes távolságból a mutatott pont marad a helyén, közelről a kép közepe
  zoomAt(k,px,py){const v=this.v,d=v.d;this.zoom(k);if(d<120)return;const q=this.pick(px,py);if(!q||Math.hypot(q[0]-v.x,q[1]-v.z)>d*2.2)return;k=v.d/d;this.to(q[0]+(v.x-q[0])*k,q[1]+(v.z-q[1])*k)}
  zoom(k){this.v.d=clamp(this.v.d*k,2.4,15000)}
  grab(){this.vel=[0,0];this.f=null;this.drift=0;this.onUser()}
  // cél: {x,z,y?,d,az,el}
  fly(t,sec=3){
    const a={...this.v},b={...a,...t};
    if(t.y==null)b.y=ground(b.x,b.z);
    this.vel=[0,0];this.kv=[0,0];
    if(sec<=0||this.calm){this.v=b;this.f=null;return}
    const d=((b.az-a.az+540)%360)-180,L=Math.hypot(b.x-a.x,b.z-a.z);
    // Hosszú úton a kamera előbb felemelkedik. Az oldalirányú mozgás nagy része a magasban történik.
    const span=L<.01?0:L*1.2,diff=b.d*b.d-a.d*a.d;
    const r0=span?-Math.asinh((diff+span*span)/(2*a.d*span)):0;
    const r1=span?-Math.asinh((diff-span*span)/(2*b.d*span)):0;
    const lift=Math.min(25,12*Math.log1p(L/Math.max(a.d,b.d)));
    this.f={a,b,d,t:0,sec,span,r0,r1,lift}
  }
  tick(dt,calm=this.calm){const v=this.v,f=this.f;if(f){
      f.t=Math.min(1,f.t+dt/f.sec);
      const u=smooth(0,1,f.t),{a,b,span,r0,r1}=f,r=lerp(r0,r1,u);
      const w=span?clamp(a.d*Math.sinh(r-r0)/(span*Math.cosh(r))):u;
      v.x=lerp(a.x,b.x,w);v.z=lerp(a.z,b.z,w);v.y=lerp(a.y,b.y,w);
      v.d=span?a.d*Math.cosh(r0)/Math.cosh(r):Math.exp(lerp(Math.log(a.d),Math.log(b.d),u));
      v.az=(a.az+f.d*u+360)%360;
      v.el=clamp(lerp(a.el,b.el,u)+f.lift*Math.sin(Math.PI*u),2.5,86);
      if(f.t>=1){Object.assign(v,b);this.f=null}
    }
    else if(this.p.size===0){const K=this.key,g=this.kv,h=1-Math.exp(-8.6*dt);g[0]+=(K[0]-g[0])*h;g[1]+=(K[1]-g[1])*h;if(Math.abs(g[0])+Math.abs(g[1])>.01){const s=v.d*.75*dt,c=Math.cos(v.az*R),n=Math.sin(v.az*R);this.to(v.x-(c*g[0]+n*g[1])*s,v.z+(c*g[1]-n*g[0])*s)}v.az=(v.az+this.drift*dt*(calm?0:1)+360)%360;const[p,q]=this.vel;if(!calm&&Math.abs(p)+Math.abs(q)>.02){const k=Math.exp(-6.32*dt);v.az=(v.az+p*(1-k)+360)%360;v.el=clamp(v.el+q*.7*(1-k),2.5,86);this.vel=[p*k,q*k]}}
    this.place()}
  place(){const v=this.v,c=this.cam,a=v.az*R,e=v.el*R,d=v.d*this.k,hy=1.1*(1-smooth(100,185,v.d))+.40*smooth(6.5,3,v.d); // közelről arcmagasságba néz
    c.position.set(v.x+Math.sin(a)*Math.cos(e)*d,v.y+hy+Math.sin(e)*d,v.z-Math.cos(a)*Math.cos(e)*d);const inn=Math.abs(c.position.x)<O.W/2&&Math.abs(c.position.z)<O.H/2;const g=Math.max(inn?ground(c.position.x,c.position.z):0,.2)+Math.max(.9,d*.006);if(c.position.y<g)c.position.y=g;c.lookAt(v.x,v.y+hy,v.z);c.near=clamp(d*.02,.12,40);c.far=clamp(d*60,40000,130000);const w=this.el.clientWidth,h=this.el.clientHeight;if(this.ox||this.oy)c.setViewOffset(w,h,-this.ox*w,-this.oy*h,w,h);else if(c.view)c.clearViewOffset();c.updateProjectionMatrix()}}
