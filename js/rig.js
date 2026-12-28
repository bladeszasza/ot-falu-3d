// Kamera: célpont körüli pálya, ívelt repülés két nézet között, húzás, nagyítás, billentyűk.
import {clamp,lerp,ease,smooth} from './util.js';
import {ground} from './land.js';
import {O} from './geo.js';
const R=Math.PI/180;
export class Rig{constructor(cam,el){this.cam=cam;this.el=el;this.v={x:0,y:0,z:0,d:9000,az:180,el:30};this.f=null;this.ox=0;this.oy=0;this.drift=0;this.k=1;this.onUser=()=>{};this.free=false;this.p=new Map();this.vel=[0,0];this.bind()}
  bind(){const e=this.el,P=this.p,pan=(dx,dy)=>{const v=this.v,s=v.d*.0014,a=v.az*R,c=Math.cos(a),n=Math.sin(a);v.x=clamp(v.x+(c*dx-n*dy)*s,-9200,9200);v.z=clamp(v.z+(n*dx+c*dy)*s*1,-4700,4700);v.y=ground(v.x,v.z)};
    const rot=(dx,dy)=>{this.v.az=(this.v.az+dx*.22+360)%360;this.v.el=clamp(this.v.el+dy*.16,2.5,86)};
    e.addEventListener('pointerdown',q=>{e.setPointerCapture(q.pointerId);P.set(q.pointerId,[q.clientX,q.clientY]);this.mv=0;this.pinch=null});
    e.addEventListener('pointermove',q=>{const a=P.get(q.pointerId);if(!a)return;const dx=q.clientX-a[0],dy=q.clientY-a[1];this.mv+=Math.abs(dx)+Math.abs(dy);a[0]=q.clientX;a[1]=q.clientY;if(this.mv<5)return;this.grab();if(P.size===1){if(q.buttons===2||q.shiftKey)pan(-dx,-dy);else{rot(-dx,dy);this.vel=[-dx,dy]}}else if(P.size===2){const[b,c]=[...P.values()],l=Math.hypot(b[0]-c[0],b[1]-c[1]);if(this.pinch)this.zoom(this.pinch/l);this.pinch=l;pan(-dx*.5,-dy*.5)}});
    const up=q=>{P.delete(q.pointerId);this.pinch=null};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);e.addEventListener('contextmenu',q=>q.preventDefault());
    e.addEventListener('wheel',q=>{q.preventDefault();this.grab();this.zoom(Math.exp(clamp(q.deltaY,-120,120)*.0016))},{passive:false})}
  zoom(k){this.v.d=clamp(this.v.d*k,2.4,15000)}
  grab(){this.f=null;this.drift=0;this.onUser()}
  // cél: {x,z,y?,d,az,el}
  fly(t,sec=3){const a={...this.v},b={...a,...t};if(b.y==null||t.y==null)b.y=ground(b.x,b.z);let d=((b.az-a.az+540)%360)-180;const L=Math.hypot(b.x-a.x,b.z-a.z),top=Math.max(a.d,b.d);if(sec<=0){this.v=b;this.f=null;return}this.f={a,b,d,t:0,sec,hump:Math.max(0,Math.log(Math.max(1,L*.62/top)))}}
  tick(dt,calm){const v=this.v,f=this.f;if(f){f.t=Math.min(1,f.t+dt/f.sec);const u=ease(f.t),{a,b}=f,m=Math.sin(Math.PI*u);const w=f.hump>.2?smooth(.12,.88,u):u;v.x=lerp(a.x,b.x,w);v.z=lerp(a.z,b.z,w);v.y=lerp(a.y,b.y,w);v.d=Math.exp(lerp(Math.log(a.d),Math.log(b.d),u)+f.hump*m);v.az=(a.az+f.d*u+360)%360;v.el=lerp(a.el,b.el,u)+Math.min(26,f.hump*14)*m;if(f.t>=1)this.f=null}
    else if(this.p.size===0){v.az=(v.az+this.drift*dt*(calm?0:1)+360)%360;const[p,q]=this.vel;if(Math.abs(p)+Math.abs(q)>.05){v.az=(v.az+p*.10+360)%360;v.el=clamp(v.el+q*.07,2.5,86);this.vel=[p*.9,q*.9]}}
    this.place()}
  place(){const v=this.v,c=this.cam,a=v.az*R,e=v.el*R,d=v.d*this.k,hy=v.d<160?1.1+.40*smooth(6.5,3,v.d):0; // közelről arcmagasságba néz
    c.position.set(v.x+Math.sin(a)*Math.cos(e)*d,v.y+hy+Math.sin(e)*d,v.z-Math.cos(a)*Math.cos(e)*d);const inn=Math.abs(c.position.x)<O.W/2&&Math.abs(c.position.z)<O.H/2;const g=Math.max(inn?ground(c.position.x,c.position.z):0,.2)+Math.max(.9,d*.006);if(c.position.y<g)c.position.y=g;c.lookAt(v.x,v.y+hy,v.z);c.near=clamp(d*.02,.12,40);c.far=clamp(d*60,40000,130000);const w=this.el.clientWidth,h=this.el.clientHeight;if(this.ox||this.oy)c.setViewOffset(w,h,-this.ox*w,-this.oy*h,w,h);else if(c.view)c.clearViewOffset();c.updateProjectionMatrix()}}
