import {t} from './i18n.js';

const key='ot-falu-music';

// A zene végig egy lejátszón szól. A szünetek alatt a pozíciója megmarad.
export class StoryMusic{
  constructor(button,playing){
    this.button=button;
    this.playing=playing;
    this.enabled=true;
    try{this.enabled=localStorage.getItem(key)!=='0'}catch{}
    button.onclick=()=>{
      this.enabled=!this.enabled;
      try{localStorage.setItem(key,this.enabled?'1':'0')}catch{}
      this.paint();
      this.sync();
    };
    document.addEventListener('visibilitychange',()=>this.sync());
  }
  paint(){
    this.button.setAttribute('aria-label',t('ui.music'));
    this.button.setAttribute('aria-pressed',String(this.enabled));
    this.button.title=t(this.enabled?'ui.musicOff':'ui.musicOn');
  }
  async sync(){
    if(!this.enabled||document.hidden||!this.playing()){
      this.audio?.pause();
      return;
    }
    if(this.audio&&!this.audio.paused)return;
    try{
      // Csak az Indulás vagy a Lejátszás gomb után kezdjük letölteni.
      if(!this.audio||this.audio.error){
        this.audio=new Audio();
        this.audio.loop=true;
        this.audio.volume=.28;
        this.audio.src=new URL('../audio/duna.mp3',import.meta.url).href;
      }
      await this.audio.play();
    }catch(error){
      // A gyors szüneteltetés is megszakíthatja a függőben lévő indítást.
      if(error.name==='AbortError')return;
      // A történet hang nélkül is folytatódik. A gombbal újra lehet próbálni.
      this.enabled=false;
      this.paint();
    }
  }
}
