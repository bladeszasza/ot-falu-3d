import {TOUR_ORDER} from './data.js';
// A bemutató fejezetei. Szöveg nincs itt: az a js/lang mappában van, ugyanezzel a sorszámmal.
// Beállítás: [jelenet vagy hely, dx, dz, távolság, irány (fok, 180 = délről nézve), magasság (fok), S eleje, S vége, tartás mp]
// A 'c' térképi képeken a 12. mező a célpont talaj feletti magassága, más jelenetekben abszolút magasság.
// mob: ugyanez telefonra, a beállítás sorszámával: [dx, dz, távolság, irány, magasság, és ha kell, mennyivel nézzen a talaj fölé (m)]
// ég és hangulat: a Nap magassága és iránya, felhő, pára, völgyi köd (mist), kontraszt, telítettség, meleg-hideg (warm)
const B={cover:.35,haze:1,snow:0,dim:1,mist:0,mh:13,con:1.04,sat:1.06,warm:.1};
export const SKY={title:{...B,alt:17,az:281,cover:.36,haze:1.25,mist:.55,mh:16,warm:.25,sat:1.06,con:1.05,dim:1.42},morn:{...B,alt:22,az:122,cover:.34,haze:.85,mist:.2,warm:.25,dim:1.12},day:{...B,alt:38,az:232},noon:{...B,alt:46,az:222,cover:.36,haze:.9},late:{...B,alt:22,az:248,cover:.36,warm:.35},eve:{...B,alt:9,az:262,cover:.48,haze:1.2,mist:.3,warm:.4,dim:1.45},mist:{...B,alt:17,az:112,cover:.30,haze:1.4,mist:1,mh:18,warm:.3},grey:{...B,alt:26,az:200,cover:.82,haze:1.2,dim:1.1,sat:.92,warm:-.25},storm:{...B,alt:28,az:205,cover:.92,haze:.95,dim:1.0,sat:.88,warm:-.35},winter:{...B,alt:17,az:222,cover:.58,haze:1.4,snow:.9,mist:.3,sat:.92,warm:-.2},dusk:{...B,alt:7,az:266,cover:.55,haze:1.0,mist:.22,dim:1.55,warm:.35}};
// évszak: aratás (gold), ősz (fall), lomb (leaf)
const SUM={gold:.35,fall:0,leaf:1},SPR={gold:.05,fall:0,leaf:1},AUT={gold:.25,fall:.75,leaf:1},WIN={gold:.1,fall:.5,leaf:0},HAR={gold:.8,fall:.05,leaf:1};
export const CH=[
 {id:'title',s:[391,392],v:['pat','iza','rad','virt','zit'],sky:'title',sea:SUM,sh:[['c',3000,100,8700,110,14.5,392,392,10]],mob:{0:[1900,-250,11800,97,27]}},
 {id:'water',s:[0,11],v:[],sky:'mist',sea:SPR,sh:[['zit',-900,-300,5200,196,17,.5,1.5,4],['zit',-1500,-150,1500,200,11,1.500,3,4]],src:['op_hist','bk5','sz23','dobr']},
 {id:'neo',s:[11,33],v:['pat'],sky:'morn',sea:SUM,sh:[['neo',1.6,5,12,196,9,14.6,15.5,10],['neo',-3,-7,54,166,19,15.500,16.500,8]],mob:{0:[-1.4,5.2,10.5,196,9]},src:['sz23','patnote','pat_eo'],ins:'longhouse'},
 {id:'rez',s:[33,58],v:['iza','pat'],sky:'late',sea:HAR,sh:[['rez',1.6,5.6,14,196,11,39.500,40,10],['rez',10,-3,30,238,17,43,43.500,8]],mob:{0:[.7,5.8,11.5,196,11]},src:['sla14','av08','iza_eo','pat_eo','sla56']},
 {id:'rome',s:[58,83],v:['iza','rad'],sky:'noon',sea:SUM,sh:[['camp',0,40,1250,168,26,63.5,65,5.5],['fort',0,60,360,205,17,71,72,7],['fort',6,104,44,176,8,72,74,9],['fort',9,99,11,197,5,74,74,8],['fortrom',10,83,40,232,13,82.01,82.08,6,'eve',AUT]],mob:{3:[7,98,13,190,7],4:[11,83,33,236,14]},src:['ldl','rajzab','zit25','bk7'],ins:'fort'},
 {id:'avar',s:[83,105],v:['zit','virt','rad'],sky:'eve',sea:AUT,sh:[['avar',-2,-1,27,203,14,97,97.4,8],['avar',9.54,3.6,6.75,168,7,98.3,98.6,10],['avar',-4,-8,62,150,20,98.7,99,5],['avar',-86,70,19,203,12,99,99.3,5],['virtg',0,1,77,204,27,99.3,100,6]],mob:{1:[9.7,3.9,7.4,168,10],2:[1,-3,32,150,16],3:[-86,70,17,203,12],4:[0,1,69,204,27]},src:['sla56','sla63','sla70','sla08'],ins:'graves'},
 {id:'pit',s:[105,122],v:['pat'],sky:'morn',sea:SPR,sh:[['pit',0,3,40,214,16,117,118,8],['pit',.2,0,11.5,201,25,118,119,10]],src:['sz23'],ins:'pithouse'},
 {id:'hal',s:[122,144],v:['zit','virt','rad','iza','pat'],sky:'late',sea:SUM,sh:[['hal',7,8,56,314,21,125,125,5],['hal',9,5,4.8,262,6,125,125.5,8],['hal',7.6,37.8,14.4,262,8,125.5,126,8],['c',3300,150,8700,111,17,136,140,6]],mob:{1:[9,5,4.9,262,6],2:[7,36.2,11,262,11],3:[900,-200,14200,97,36]},src:['bk7','whu_zs','whu_virt','rad_sk','rad_eo','whu_iza','whu_pat'],ins:'firsts'},
 {id:'r1303',s:[144,161],v:['rad'],j:[0],sky:'dusk',sea:AUT,sh:[['r1303',0,-11,41,204,13,147.3,152,9],['r1303',4,-18,150,192,20,152,154,7]],src:['bk7','rad_eo','whu_rad','anj','csakp']},
 {id:'hodolt',s:[161,175.5],v:['pat','iza','rad','virt','zit'],j:[1],sky:'dusk',sea:AUT,sh:[['pat0',4,0,120,196,17,167.6,172,8],['pat0',0,-20,520,205,26,173,174,7],['c',2700,0,10800,113,24,174,175.4,7]],mob:{2:[2250,0,14900,120,26]},src:['whu_pat','op_hist','bk7'],ins:'patcount'},
 {id:'viza',s:[175.5,178.4],v:['iza','pat','rad'],sky:'morn',sea:AUT,sh:[['viza',5.5,13,50,250,19,175.91,176.0,8],['viza',-1.6,3.0,9.6,140,10,176.0,176.1,11],['jegviza',.2,.9,11,110,11,176.87,176.95,11,'winter',WIN,-.7]],mob:{0:[5,12,40,338,24],1:[-1.0,4.2,11,142,15],2:[.1,1.3,16,130,18]},src:['alapy','bk7']},
 {id:'eltunt',s:[178.4,182.6],v:[],sky:'late',sea:AUT,sh:[['rom',-4,-5,37,197,12,178.8,179.6,9],['c',0,0,9000,104,18,180,181.8,9]],mob:{0:[-6,-7,54,197,12],1:[-4000,-1000,18500,100,24]},src:['bk7','gosl','whu_zs'],ins:'lost'},
 {id:'beke',s:[182.6,193.6],v:['zit'],sky:'day',sea:AUT,sh:[['beke',1,1,24,198,10,188,188.5,7],['beke',.8,.1,7.8,127,4,188.5,188.5,10],['beke',2,14,96,8,17,188.5,189,7]],mob:{1:[.7,-.5,5.6,128,4]},src:['hu_beke','bk7','zit25']},
 {id:'uj',s:[193.6,217.5],v:['pat','iza','virt','rad'],sky:'late',sea:HAR,sh:[['old',-1,1,34,192,13,196,197,7],['uj',.9,5.8,13.6,187,9,212.6,213.2,11],['uj',4.6,2.4,7.6,203,12,213.2,213.5,9]],mob:{1:[-2.2,7,12.4,186,9],2:[4.7,2.4,9.8,203,14]},src:['op_hist','whu_pat','whu_iza','whu_virt','bk7','virt_eo','bofal','mnlt'],ins:'move'},
 {id:'quake',s:[217.5,233],v:['iza'],j:[3,4],sky:'day',sea:HAR,sh:[['reng',4,3,46,157,14,220.8,221.2,5],['reng',4,3,43,154,13,221.2,224.600,12]],mob:{0:[10,3,62,157,12],1:[10,3,58,154,11]},src:['quake','bk7'],ins:'q1822'},
 {id:'mill',s:[233,263],v:['rad','zit','pat'],j:[5],sky:'late',sea:SUM,sh:[['mill',0,14,34,14,11,238,239,7],['bal',.5,1.5,14,352,9,240.5,241.5,10],['utca',2.5,.5,13.5,172,9,243,243.5,5.5],['utca',-6,-1.85,5.1,184,8,243.5,244.5,9.5],['zitf',-20,0,170,200,20,247.2,250.900,7]],mob:{0:[13,14,44,14,11],1:[.5,1.8,14,352,10],2:[1.9,-1.9,12.5,172,10],3:[-6,-1.78,4.6,187,10,-.19]},src:['tanc','whu_pat','bk9','whu_rad','whu_zs','op_hist'],ins:'longplan'},
 {id:'ice',s:[263,280.5],v:['pat'],j:[6],sky:'winter',sea:WIN,sh:[['jeg',2,-2,40,207,21,267.4,271.5,8],['pat',200,120,620,205,20,272,273,5],['gat77',48,18.7,25,76,15,277.8,278.4,6,'day',SUM],['gat77',47,17.8,13.8,14,10,278.4,279.2,8,'day',SUM]],mob:{1:[210,110,600,205,24],2:[48,18.7,23,76,16],3:[48,18,14.5,14,12]},src:['op_hist','op_pam'],ins:'dike'},
 {id:'fire',s:[280.5,309],v:['rad','iza'],j:[7,8,9],sky:'dusk',sea:AUT,sh:[['rad',-60,20,520,205,22,280.6,283,7,'eve'],['iza99',3.8,-9.6,19.5,86,9,294.200,296.500,11],['iza',0,0,1150,195,25,297,301,7,'grey'],['iza',60,0,900,215,24,306,308,6,'late']],mob:{0:[-90,-130,430,205,24],1:[5.4,-9.4,15,128,10]},src:['bk7','whu_rad','iza_sk','danis']},
 {id:'elet',s:[309,317.6],v:['pat','iza'],sky:'morn',sea:SUM,sh:[['part',-12,21,37,160,11,313.4,314,8],['part',20.4,20.7,11.4,212,13,314,314.6,11],['vis',5,18.4,15,190,9,316,316.4,10,'late'],['vis',-3,19.2,4.4,176,4,316.4,316.8,9,'late']],mob:{0:[-13,19,44,162,14],1:[19.6,19.8,15.6,212,17],2:[4,17.5,18,190,11],3:[-3,19.2,5.2,176,5]},src:['mnlm','mnls','ujno1','retes','netf','whu_iza','tanc','ma7','bk9']},
 {id:'hatar',s:[317.6,339],v:['iza','pat','rad'],j:[12,13],sky:'grey',sea:WIN,sh:[['iza47',-3.5,3.6,15,184,7,329.5,330.5,14]],src:['wsk_iza','op_hist','whu_rad']},
 {id:'y1965',s:[339,364],v:['pat','iza'],j:[14],sky:'storm',sea:SPR,sh:[['breach',0,-10,210,210,17,346.2,349.5,9],['c',-2350,-150,8800,184,25,349.5,355,7],['viz',0,4,34,202,14,355.5,357.5,11]],mob:{1:[-1800,-100,6600,99,32]},src:['tasr','danis','op_hist','whu_iza','viz','vd1','vd2'],ins:'dots65'},
 {id:'ma',s:[364,391],v:['pat','iza','rad','virt','zit'],sky:'morn',sea:SUM,sh:[['epit',2.0,7.2,12.6,197,9,368,369,10],['kereszt',2.1,-.1,7.8,149,11,377,378,9,'eve',AUT],['ma',-1,-2,34,200,12,390,390.4,8],['gat',4,0,60,20,14,390.4,390.9,8]],mob:{0:[3.1,6,8.6,190,9,.9],1:[2.5,-.2,6.4,148,12],2:[-6,-2,40,200,12]},src:['liszka','vd2','op_hist','whu_iza','whu_rad','whu_virt'],ins:'today'},
 // helyek: js/data.js SIGHTS
 {id:'latni',s:[391,392],v:TOUR_ORDER,sky:'morn',sea:SUM,sh:[
   ['c',-6137.6,-1291.2,28,338,11,392,392,5,,,4.2],
   ['c',-4829.4,-444.9,48,182,8,392,392,6,,,3.85],
   ['c',-4490,-846,15,142,13,392,392,5,,,1.4],
   ['c',219.4,824.4,10.6,190,8,392,392,6,,,.55],
   ['c',684.8,715.5,26,145,12,392,392,5,,,2.4],
   ['c',2407.4,-655.5,73,81,18,392,392,7,,,3],
   ['c',3838.2,80.4,21,202,10,392,392,6,,,1.35],
   ['c',6164.75,-127.3,59,281,15,392,392,6,,,6.7],
   ['c',2700,0,10800,113,24,392,392,5]
 ],mob:{
   0:[-6137.6,-1291.2,34,338,10,4.2],1:[-4829.4,-444.9,83,182,9,3.85],2:[-4490,-845.5,16,150,14,1.4],
   3:[219.2,824.4,11,188,9,.55],4:[684.8,715.5,38,145,14,2.4],5:[2407.4,-655.5,154,81,18,3],
   6:[3838.2,80.4,30,205,13,1.35],7:[6164.75,-127.3,78,281,14,6.7],8:[900,-200,11400,97,36]
 },src:['iza_inv','vd_muz','iza_poz','op_pam_hu','op_hist','virt_o','virt_kast','kt_beke','rad_o']}];
export const chapterAt=S=>{for(let i=1;i<CH.length;i++)if(S>=CH[i].s[0]&&S<CH[i].s[1])return i;return S<0?1:CH.length-1};
// a címkék látótávolsága méterben
export const TAGD={fort:900,camp:2600,treaty:220,breach:900,flood:14000,rom:150,legelo:170,mosas:60,viselet:130,pat65:260,ice:260,burn1303:420,mills:220,reng:180,burn99:260,oldpat:200,virt_gr:240,avar_gr:170,avar_h:200,dike77:200,dike:120,church12:140,fortrom:700};
