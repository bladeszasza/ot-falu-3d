// Nyelvek: egy fájl nyelvenként a js/lang mappában.
export const LANGS={hu:'Magyar',sk:'Slovenčina',en:'English',de:'Deutsch',es:'Español',nl:'Nederlands',it:'Italiano'};
export let LANG='hu',D={};
const C={};
export async function setLang(l){if(!LANGS[l])l='hu';D=C[l]||(C[l]=(await import(`./lang/${l}.js`)).default);LANG=l;document.documentElement.lang=l}
export function guess(){const q=new URLSearchParams(location.search).get('lang');if(LANGS[q])return q;try{const s=localStorage.getItem('ot-falu-lang');if(LANGS[s])return s}catch{}for(const n of navigator.languages||[]){const l=n.slice(0,2);if(LANGS[l])return l}return'hu'}
export const t=(k,o)=>{let s=k.split('.').reduce((a,b)=>a?.[b],D);if(s==null)return'';if(o)for(const q in o)s=s.replaceAll('{'+q+'}',o[q]);return s};
export const nf=n=>new Intl.NumberFormat(LANG==='hu'?'hu':LANG).format(n);
// évszám: Kr. e. / Kr. u.
export const yr=y=>{y=Math.round(y);if(y<=0)y=Math.min(-1,Math.round(y/50)*50);return y<0?t('ui.bc',{n:String(-y)}):y<1000?t('ui.ad',{n:String(y)}):String(y)};
