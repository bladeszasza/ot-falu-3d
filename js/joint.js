// u: leírták, de az időpontja bizonytalan: üres keretű jel, összekötő sáv nélkül
// Közös csapások: egy sor egy csapás, egy oszlop egy falu, nyugatról keletre. Csak az kap jelet, amit forrás ír le.
import {JOINT,WE} from './data.js';
import {t} from './i18n.js';
import {icon} from './icons.js';
const cell=(j,v,big)=>{const k=j.h[v];if(!k)return`<td><i></i><span class="${big?'no':'sr'}">${t('jo.no')}</span></td>`;const i=WE.indexOf(v),ok=w=>j.h[w]&&!j.u?.includes(w),un=!ok(v),l=!un&&ok(WE[i-1])?' l':'',r=!un&&ok(WE[i+1])?' r':'';return`<td class="on ${j.k}${l}${r}${un?' un':''}">${icon(j.k)}<span class="${big?'':'sr'}">${t(k)}</span></td>`};
// big: a párbeszédlap teljes táblázata; különben a kártya kis sávja
export function joint(rows,big){return`<table class="jt${big?' jb':''}"><thead><tr><th></th>${WE.map(v=>`<th scope="col">${big?`<span>${t('v.'+v)}</span>`:`<button type="button" data-v="${v}">${t('v.'+v).replace('Dunaradvány','Duna&shy;radvány')}</button>`}</th>`).join('')}</tr></thead><tbody>${rows.map(i=>{const j=JOINT[i],h=`<b>${j.y}</b><small>${t(j.n||'kind.'+j.k)}</small>`;return`<tr><th scope="row">${big?`<button type="button" data-j="${i}">${h}</button>`:h}</th>${WE.map(v=>cell(j,v,big)).join('')}</tr>`}).join('')}</tbody></table>`}
// melyik csapás éri a falut a történet-idő adott pontján
export const hitNow=(v,S)=>{let k='';for(const j of JOINT)if(j.h[v]&&S>=j.s[0]&&S<=j.s[1])k=j.k;return k};
