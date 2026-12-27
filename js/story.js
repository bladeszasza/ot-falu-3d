// A bemutató fejezetei. Szöveg nincs itt: az a js/lang mappában van, ugyanezzel a sorszámmal.
// Beállítás: [jelenet vagy hely, dx, dz, távolság, irány (fok, 180 = délről nézve), magasság (fok), S eleje, S vége, tartás mp]
const day={alt:36,az:215,cover:.35,haze:1,snow:0,dim:1};
export const SKY={morn:{alt:14,az:112,cover:.38,haze:1.35,snow:0,dim:1},day,noon:{alt:50,az:190,cover:.30,haze:.9,snow:0,dim:1},late:{alt:20,az:248,cover:.40,haze:1.2,snow:0,dim:1},eve:{alt:8,az:262,cover:.48,haze:1.7,snow:0,dim:1},mist:{alt:9,az:104,cover:.55,haze:3.4,snow:0,dim:1},grey:{alt:26,az:200,cover:.86,haze:2.3,snow:0,dim:.95},storm:{alt:24,az:205,cover:1,haze:2.6,snow:0,dim:.86},winter:{alt:17,az:200,cover:.78,haze:2.4,snow:.9,dim:1},dusk:{alt:3.2,az:272,cover:.62,haze:2.2,snow:0,dim:.95}};
// évszak: aratás (gold), ősz (fall), lomb (leaf)
const SUM={gold:.35,fall:0,leaf:1},SPR={gold:.05,fall:0,leaf:1},AUT={gold:.25,fall:.75,leaf:1},WIN={gold:.1,fall:.5,leaf:0},HAR={gold:.8,fall:.05,leaf:1};
export const CH=[
 {id:'title',s:[391,392],v:['pat','iza','rad','virt','zit'],sky:'morn',sea:SUM,sh:[['c',0,200,9600,182,21,392,392,99]]},
 {id:'water',s:[0,11],v:[],sky:'mist',sea:SPR,sh:[['zit',-900,-300,5200,196,17,3,4,9],['zit',-1250,60,900,215,8,4,6,99]],src:['op_hist','bk5','sz23','dobr']},
 {id:'neo',s:[11,33],v:['pat'],sky:'morn',sea:SUM,sh:[['neo',2,2,24,196,13,22,23,8],['neo',-6,-4,52,232,17,23,24,99]],src:['sz23','patnote','pat_eo'],ins:'longhouse'},
 {id:'rez',s:[33,58],v:['iza','pat'],sky:'late',sea:HAR,sh:[['rez',1,2,24,196,15,44,45,8],['rez',10,-3,30,238,17,45,46,99]],src:['sla14','av08','iza_eo','pat_eo','sla56']},
 {id:'rome',s:[58,83],v:['iza','rad'],sky:'noon',sea:SUM,sh:[['camp',0,40,1250,168,26,63.5,65,8],['fort',0,60,360,205,17,71,72,8],['fort',6,104,44,176,8,72,74,99]],src:['ldl','rajzab','zit25','bk7'],ins:'fort'},
 {id:'avar',s:[83,105],v:['zit','virt','rad'],sky:'eve',sea:AUT,sh:[['avar',-2,-1,27,203,14,92,93,8],['avar',-4,-8,62,150,20,93,94,99]],src:['sla56','sla63','sla70','sla08'],ins:'graves'},
 {id:'pit',s:[105,122],v:['pat'],sky:'morn',sea:SPR,sh:[['pit',0,3,40,214,16,117,118,8],['pit',.2,0,11.5,201,25,118,119,99]],src:['sz23'],ins:'pithouse'},
 {id:'hal',s:[122,144],v:['zit','virt','rad','iza','pat'],sky:'late',sea:SUM,sh:[['hal',0,14,46,332,15,126,128,9],['c',700,300,7600,180,30,139,143,99]],src:['bk7','whu_zs','virt_eo','rad_eo','iza_sk','pat_eo'],ins:'firsts'},
 {id:'r1303',s:[144,161],v:['rad'],sky:'dusk',sea:AUT,sh:[['r1303',2,-8,52,206,15,147.3,152,9],['r1303',0,-20,190,190,24,152,154,99]],src:['bk7','rad_eo','whu_rad']},
 {id:'hodolt',s:[161,182.6],v:['pat','iza','rad','virt','zit'],sky:'dusk',sea:AUT,sh:[['old',4,0,120,196,17,167.6,172,9],['old',0,-20,520,205,26,174,178,99]],src:['whu_pat','op_hist','bk7'],ins:'patcount'},
 {id:'beke',s:[182.6,193.6],v:['zit'],sky:'day',sea:AUT,sh:[['beke',1,1,24,198,10,188,188.5,8],['beke',2,14,96,8,17,188.5,189,99]],src:['hu_beke','bk7','zit25']},
 {id:'uj',s:[193.6,217.5],v:['pat','iza','virt','rad'],sky:'late',sea:HAR,sh:[['old',-1,1,34,192,13,196,197,8],['uj',-1,3,25,190,15,212.6,213.4,99]],src:['op_hist','whu_pat','iza_eo','rad_sk','virt_eo'],ins:'move'},
 {id:'quake',s:[217.5,233],v:['iza'],sky:'day',sea:HAR,sh:[['reng',-4,3,46,203,14,220.8,221.2,3],['reng',-4,3,43,206,13,221.2,227,99]],src:['quake','bk7'],ins:'q1822'},
 {id:'mill',s:[233,263],v:['rad','zit','pat'],sky:'late',sea:SUM,sh:[['mill',0,14,34,14,11,238,239,8],['utca',0,5,28,168,13,243,244,9],['zitf',0,0,150,200,18,252.4,255,99]],src:['bk9','whu_rad','whu_zs','op_hist'],ins:'longplan'},
 {id:'ice',s:[263,280.5],v:['pat'],sky:'winter',sea:WIN,sh:[['jeg',0,3,36,196,15,267.4,271.5,10],['pat',60,150,900,205,22,272,273,99]],src:['op_hist','op_pam'],ins:'dike'},
 {id:'fire',s:[280.5,309],v:['rad','iza'],sky:'dusk',sea:AUT,sh:[['iza99',2,2,40,186,13,293.9,296,9],['iza',0,0,1150,195,25,297,301,9],['iza',60,0,900,215,24,306,308,99]],src:['bk7','whu_rad','iza_sk','danis']},
 {id:'hatar',s:[309,339],v:['iza','pat','rad'],sky:'grey',sea:WIN,sh:[['iza47',2,2,30,184,10,329.5,330.5,99]],src:['wsk_iza','op_hist','whu_rad']},
 {id:'y1965',s:[339,364],v:['pat','iza'],sky:'storm',sea:SPR,sh:[['breach',0,-10,210,210,17,346.2,349.5,8],['c',-1700,0,8200,186,27,349.5,355,9],['viz',0,4,34,202,14,355.5,357.5,99]],src:['tasr','danis','op_hist','whu_iza','viz','vd1','vd2'],ins:'dots65'},
 {id:'ma',s:[364,392],v:['pat','iza','rad','virt','zit'],sky:'morn',sea:SUM,sh:[['epit',0,3,28,190,15,368,369,8],['ma',-1,-2,34,200,12,390.5,391,8],['gat',4,0,60,20,14,391,392,99]],src:['vd2','op_hist','whu_iza','whu_rad','whu_virt'],ins:'today'}];
export const chapterAt=S=>{for(let i=1;i<CH.length;i++)if(S>=CH[i].s[0]&&S<CH[i].s[1])return i;return S<0?1:CH.length-1};
// a címkék látótávolsága méterben
export const TAGD={fort:900,camp:2600,treaty:220,breach:900,pat65:260,ice:260,burn1303:420,mills:220,reng:180,burn99:260,oldpat:200,virt_gr:240,avar_gr:170,avar_h:200,dike77:200,dike:120,church12:140,fortrom:700};
