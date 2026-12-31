import {t} from './i18n.js';

const key='ot-falu-music';

// A zene közös az összes nézetben, a történet vezérlőitől függetlenül szól.
export class BackgroundMusic{
  constructor(button){
    this.button=button;
    this.enabled=true;
    try{this.enabled=localStorage.getItem(key)!=='0'}catch{}
    button.onclick=()=>{
      this.enabled=!this.enabled;
      try{localStorage.setItem(key,this.enabled?'1':'0')}catch{}
      this.paint();
      this.sync();
    };
    document.addEventListener('visibilitychange',()=>this.sync());
    // Egyes böngészők csak az első érintés vagy billentyűleütés után engedik a hangot.
    const activate=e=>{
      if(e.isTrusted&&!button.contains(e.target)&&this.audio?.paused)this.sync();
    };
    for(const type of ['pointerdown','pointerup','click','keydown']){
      document.addEventListener(type,activate,true);
    }
    // A betöltőképernyő eltűnésével azonnal próbálkozhatunk.
    const ready=new MutationObserver(()=>{
      if(document.body.classList.contains('loading'))return;
      ready.disconnect();
      this.sync();
    });
    ready.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  paint(){
    this.button.setAttribute('aria-label',t('ui.music'));
    this.button.setAttribute('aria-pressed',String(this.enabled));
    this.button.title=t(this.enabled?'ui.musicOff':'ui.musicOn');
  }
  async sync(){
    if(!this.enabled||document.hidden||document.body.classList.contains('loading')){
      this.audio?.pause();
      return;
    }
    if(this.audio&&!this.audio.paused)return;
    try{
      if(!this.audio||this.audio.error){
        this.audio=new Audio();
        this.audio.preload='none';
        this.audio.loop=true;
        this.audio.volume=.28;
        this.audio.src=new URL('../audio/duna.mp3',import.meta.url).href;
      }
      await this.audio.play();
    }catch(error){
      // Az automatikus lejátszás tiltása és egy gyors szünet nem módosítja a beállítást.
      if(error.name==='NotAllowedError'||error.name==='AbortError')return;
      // Betöltési hiba után a gombbal újra lehet próbálni.
      this.enabled=false;
      this.paint();
    }
  }
}
