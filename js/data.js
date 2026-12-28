// Az oldal egyetlen adattáblája: ebből épül a házak száma a 3D képen, az összehasonlító nézet és a források listája.
// Házadat: [év, házak, mód]  mód: d = összeírt/közölt házszám, p = a lakosságból számolva, x = nincs adat, a képhez választott szám,
//   t = a mai térkép épületeiből számolva (tools/bake-houses.mjs): az utcáról nézve az első, legalább 46 m²-es, nem középület jellegű épület a telken.
// Népesség: [év, fő].  Esemény: [év, fajta, szövegkulcs, biztosság (3 erős, 2 közepes, 1 gyenge), források, kiírt év, ha a pontos év nem ismert]
export const V={
  zit:{first:1075,names:['Zsitvatő','Žitava','Sitoutui'],
    houses:[[1074,0,'x'],[1075,11,'d'],[1200,16,'x'],[1373,24,'x'],[1550,20,'x'],[1575,0,'x'],[1690,0,'x'],[1760,2,'x'],[1828,8,'x'],[1847,12,'d'],[1847.9,2,'d'],[1851,12,'p'],[1907,16,'x'],[1964,30,'x'],[2026,47,'t']],
    people:[[1848,80]],
    ev:[[1075,'first','z1075',3,['bk7','whu_zs']],[1158,'grow','z1158',2,['bk7','whu_zs']],[1575,'war','z1560',2,['whu_zs','bk7'],'1550–1600'],[1606,'peace','z1606',3,['hu_beke','bk7']],[1760,'back','z1690',2,['whu_zs'],'?'],[1847,'fire','z1847',2,['whu_zs']]]},
  virt:{first:1256,names:['Virt','Virt','Werth'],
    houses:[[1200,0,'x'],[1256,9,'x'],[1500,14,'x'],[1590,10,'x'],[1615,0,'d'],[1690,0,'d'],[1760,14,'x'],[1828,29,'d'],[1851,43,'p'],[1930,58,'x'],[1964,70,'x'],[2026,153,'t']],
    people:[[1828,158],[1851,257],[2001,304],[2011,285],[2021,309]],
    ev:[[1256,'first','v1256',3,['bk7','virt_eo']],[1615,'war','v1615',2,['virt_eo','whu_virt']],[1720,'back','v1720',2,['virt_eo','virt_sk'],'~1720']]},
  rad:{first:1267,names:['Dunaradvány','Radvaň nad Dunajom','Radowan'],
    houses:[[1200,0,'x'],[1267,12,'x'],[1302.9,14,'x'],[1303.6,0,'x'],[1340,8,'x'],[1500,18,'x'],[1553,3,'d'],[1576,5,'d'],[1664,12,'x'],[1691,3,'x'],[1760,36,'x'],[1851,72,'p'],[1885.3,100,'x'],[1885.8,84,'x'],[1907,188,'d'],[1930,226,'p'],[1964,220,'x'],[2026,279,'t']],
    people:[[1851,480],[1880,722],[1890,1109],[1900,1268],[1910,1353],[1921,1315],[1930,1514],[1941,1277],[1970,1387],[1980,1284],[1991,766],[2001,738],[2011,725],[2021,711]],
    ev:[[1267,'first','r1267',3,['bk7','rad_sk']],[1303,'war','r1303',2,['bk7','rad_eo','whu_rad','anj','csakp']],[1553,'war','r1553',2,['bk7']],[1691,'war','r1691',2,['rad_eo']],[1720,'back','r1720',2,['bk7','rad_eo'],'?'],[1885,'fire','r1885',2,['whu_rad']],[1930,'grow','r1930',3,['whu_rad']],[1944,'war','r1944',2,['whu_rad']]]},
  iza:{first:1268,names:['Izsa','Iža','Ysa'],
    houses:[[1200,0,'x'],[1268,14,'x'],[1500,30,'x'],[1590,24,'x'],[1615,8,'x'],[1680,8,'x'],[1692,20,'x'],[1763.4,90,'x'],[1764,86,'x'],[1822.2,140,'x'],[1822.9,120,'x'],[1880,303,'p'],[1890,321,'p'],[1899.6,366,'p'],[1899.75,196,'x'],[1907,367,'d'],[1930,422,'p'],[1965.45,430,'x'],[1965.75,157,'d'],[1975,420,'p'],[2026,711,'t']],
    people:[[1880,1695],[1890,1799],[1900,2056],[1910,2136],[1921,2046],[1930,2363],[1941,2332],[1970,1901],[1980,1837],[1991,1642],[2001,1589],[2011,1643],[2021,1781]],
    ev:[[1268,'first','i1268',3,['whu_iza','iza_eo']],[1590,'war','i1590',2,['bk7'],'1500–1600'],[1615,'war','i1615',1,['whu_iza','bk7','iza_eo']],[1721,'back','i1720',2,['bk7','whu_iza']],[1763,'quake','i1763',3,['quake','bk7']],[1822,'quake','i1822',2,['bk7']],[1899,'fire','i1899',3,['bk7']],[1899.7,'flood','i1899b',3,['bk7']],[1930,'grow','i1930',3,['wsk_iza','whu_iza']],[1947,'move','i1947',2,['wsk_iza']],[1965,'flood','i1965',3,['viz','tasr','whu_iza']]]},
  pat:{first:1268,names:['Pat (Páth)','Patince','Poth'],
    // a régi falu 1760 körülig, aztán az új, keletebbre
    old:[[1200,0,'x'],[1268,10,'x'],[1444,16,'x'],[1532,14,'x'],[1532.5,0,'d'],[1549,5,'d'],[1556,8,'d'],[1570,26,'d'],[1615,0,'d'],[1690,0,'d'],[1699,34,'d'],[1715,8,'d'],[1754,18,'p'],[1759,18,'x'],[1768,0,'d']],
    houses:[[1759,0,'d'],[1765,21,'d'],[1787,23,'d'],[1828,17,'d'],[1845,38,'d'],[1876.1,40,'x'],[1876.9,32,'x'],[1907,70,'x'],[1965.45,112,'x'],[1965.6,13,'d'],[1968,110,'x'],[2026,250,'t']],
    people:[[1754,109],[1761,99],[1787,121],[1828,125],[1845,237],[2001,490],[2011,509],[2021,527]],
    ev:[[1268,'first','p1268',3,['bk7','whu_pat']],[1532,'war','p1532',2,['whu_pat','op_hist']],[1615,'war','p1615',2,['whu_pat','op_hist']],[1760,'back','p1760',2,['op_hist','whu_pat']],[1876,'flood','p1876',2,['op_hist']],[1926,'flood','p1926',2,['op_hist']],[1942,'flood','p1942',2,['op_hist']],[1947,'move','p1947',2,['op_hist']],[1965,'flood','p1965',3,['op_hist','viz','tasr']]]}};
export const ORDER=['pat','iza','rad','virt','zit'];
// ugyanez nyugatról keletre, a Duna mentén
export const WE=['iza','pat','virt','zit','rad'];
// Közös csapások. y: kiírt év; k: fajta; n: saját név; s: mikor látszik a jel a falvakon (történet-idő); h: hol írja le forrás, melyik szöveggel.
// Ami nincs itt, arról nincs adat: ez nem azt jelenti, hogy a falu megúszta.
export const JOINT=[
 {y:'1303',k:'war',s:[147.6,154],h:{rad:'ev.r1303'}},
 {y:'1532–1615',k:'war',n:'jo.ott',s:[168,182.4],h:{pat:'ev.p1532',iza:'jo.iz',rad:'ev.r1553',virt:'ev.v1615',zit:'ev.z1560'},u:['iza']},
 {y:'1691',k:'move',n:'jo.tax',s:[202,203.4],h:{iza:'ev.r1691',rad:'ev.r1691'}},
 {y:'1763',k:'quake',s:[221.2,229],h:{iza:'ev.i1763'}},
 {y:'1822',k:'quake',s:[238.6,240.4],h:{iza:'ev.i1822'}},
 {y:'1847',k:'fire',s:[247.6,253.4],h:{zit:'ev.z1847'}},
 {y:'1876',k:'flood',s:[267.4,274.5],h:{pat:'ev.p1876'}},
 {y:'1885',k:'fire',s:[280.7,284.4],h:{rad:'ev.r1885'}},
 {y:'1899',k:'fire',s:[293.8,295.6],h:{iza:'ev.i1899'}},
 {y:'1899',k:'flood',s:[295.7,303],h:{iza:'ev.i1899b',pat:'jo.pf'},u:['pat']},
 {y:'1926',k:'flood',s:[312.8,314],h:{pat:'ev.p1926'}},
 {y:'1942',k:'flood',s:[321,322.4],h:{pat:'ev.p1942'}},
 {y:'1944',k:'war',s:[322.8,324],h:{rad:'ev.r1944'}},
 {y:'1947',k:'move',s:[327.6,333.6],h:{iza:'ev.i1947',pat:'ev.p1947'}},
 {y:'1965',k:'flood',s:[346,362],h:{iza:'ev.i1965',pat:'ev.p1965'}}];
// Eltűnt falvak a környéken: [név, hely [szélesség, hosszúság] vagy null, első említés, meddig (0: nem tudjuk), mi vitte el, a hely pontossága: 1 ismert, 2 nagyjából; d: kiírt év].
// Házat nem rajzolunk nekik: a méretükről nincs adat.
export const LOST=[
 {n:'zit',at:[47.7452,18.3409],a:1075,b:1575,k:'war',p:1,d:'1075'},
 {n:'Jenő',at:[47.7272,18.2620],a:1235,b:1241,k:'war',p:2,d:'–1241'},
 {n:'Astanc',at:[47.7272,18.2620],a:1234,b:1270,k:'',p:2,d:'1234–1270'},
 {n:'Örs',at:null,a:1247,b:1560,k:'war',p:0,d:'1247'},
 {n:'Lándor',at:[47.7950,18.1284],a:1250,b:1554,k:'war',p:1,d:'1250'},
 {n:'Halas',at:[47.7469,18.1783],a:1387,b:1387,k:'',p:2,d:'1387'}];
// miből épült: [kezdet, vég, anyag, honnan tudjuk (f feltárt, i írott, j jellemző, r rekonstrukció)]
export const MATS=[['pit',1000,1250,'f'],['daub',1250,1700,'j'],['mud',1700,1965,'j'],['brick',1900,2026,'j'],['block',1965,2026,'r']];
export const REF={
  bk7:['Borovszky Samu: Komárom vármegye és város, 1907, községek','https://mek.oszk.hu/09500/09536/html/0012/7.html'],bk5:['Borovszky: természeti viszonyok','https://mek.oszk.hu/09500/09536/html/0012/5.html'],bk9:['Borovszky: a nép, építkezés, viselet','https://mek.oszk.hu/09500/09536/html/0012/9.html'],
  sz23:['I. Cheben: Patince, Študijné zvesti AÚ SAV 23, 1987','https://cevnad.sav.sk/aktivita_1_1/SZ_23.pdf'],sla14:['Iža, Ďatelinová ulica, Slovenská archeológia 62/1, 2014','https://cevnad.sav.sk/aktivita_1_1/slovenska_archeologia_2014_1.pdf'],av08:['AVANS v roku 2008','https://cevnad.sav.sk/aktivita_1_1/AVANS_v_roku_2008.pdf'],
  sla56:['V. Budinský-Krička: Žitavská Tôň, Slovenská archeológia, 1956','https://cevnad.sav.sk/aktivita_1_1/slovenska_archeologia_1956_1.pdf'],sla63:['Z. Čilinská: Žitavská Tôň, Slovenská archeológia, 1963','https://cevnad.sav.sk/aktivita_1_1/slovenska_archeologia_1963_1.pdf'],sla70:['Z. Čilinská: Virt, Slovenská archeológia, 1970','https://cevnad.sav.sk/aktivita_1_1/slovenska_archeologia_1970_1.pdf'],sla08:['J. Zábojník: Žitavská Tôň, Slovenská archeológia, 2008','https://cevnad.sav.sk/aktivita_1_1/slovenska_archeologia_2008_2.pdf'],
  ldl:['Living Danube Limes: Leányvár–Iža, 2021','https://www.donau-uni.ac.at/dam/jcr:84c9328b-0373-45ce-9952-03f61accd814/LDL_Identification%20Pilot%20Sites%20-%20Le%C3%A1nyv%C3%A1r-I%C5%BEa_SK.pdf'],rajzab:['J. Rajtár, J. Zábojník (SAV)','https://archeol.sav.sk/files/01_Rajtar_Zabojnik.pdf'],zit25:['Prieskum rieky Žitavy, AÚ SAV, 2025','https://archeol.sav.sk/files/2025_Zitava.pdf'],ah25:['Neumann–Rajtár, Archaeologia historica 50, 2025','https://doi.org/10.5817/AH2025-1-10'],
  op_hist:['Obec Patince: história','https://www.obecpatince.sk/obec-2/historia-1/'],op_pam:['Obec Patince: pamiatky','https://www.obecpatince.sk/obec-2/pamiatky/'],pat_eo:['e-obce.sk: Patince','https://www.e-obce.sk/obec/patince/2-historia.html'],iza_eo:['e-obce.sk: Iža','https://www.e-obce.sk/obec/iza/2-historia.html'],rad_eo:['e-obce.sk: Radvaň nad Dunajom','https://www.e-obce.sk/obec/radvannaddunajom/2-historia.html'],virt_eo:['e-obce.sk: Virt','https://www.e-obce.sk/obec/virt/2-historia.html'],
  iza_sk:['slovensko.sk: Iža','https://www.slovensko.sk/sk/institucie/o-institucii/informacie-o-obci/_42887f11-6c31-44d4-af46-566c32b9a728'],rad_sk:['slovensko.sk: Radvaň nad Dunajom','https://www.slovensko.sk/sk/lokality/_46c0045d-07ce-4618-9337-dcb4bc8566ea'],virt_sk:['slovensko.sk: Virt','https://www.slovensko.sk/sk/lokality/_d9aeeddf-037a-4cdd-bfec-c7902343146f'],
  anj:['Anjou-kori oklevéltár I, 1990, 358. sz.','https://library.hungaricana.hu/hu/view/KozMagyOkmanytarak_anjou_uj_01/?pg=199&layout=s'],csakp:['en.wikipedia: Peter I Csák','https://en.wikipedia.org/wiki/Peter_I_Cs%C3%A1k'],
  whu_pat:['hu.wikipedia: Pat (Szlovákia)','https://hu.wikipedia.org/wiki/Pat_(Szlov%C3%A1kia)'],whu_iza:['hu.wikipedia: Izsa','https://hu.wikipedia.org/wiki/Izsa'],whu_rad:['hu.wikipedia: Dunaradvány','https://hu.wikipedia.org/wiki/Dunaradv%C3%A1ny'],whu_virt:['hu.wikipedia: Virt','https://hu.wikipedia.org/wiki/Virt'],whu_zs:['hu.wikipedia: Zsitvatő','https://hu.wikipedia.org/wiki/Zsitvat%C5%91'],wsk_iza:['sk.wikipedia: Iža','https://sk.wikipedia.org/wiki/I%C5%BEa'],hu_beke:['hu.wikipedia: Zsitvatoroki béke','https://hu.wikipedia.org/wiki/Zsitvatoroki_b%C3%A9ke'],quake:['en.wikipedia: 1763 Komárom earthquake','https://en.wikipedia.org/wiki/1763_Kom%C3%A1rom_earthquake'],
  dobr:['Dobranský, 2023: Žitava','https://www.limnology.ro/wrw2023/19_Dobransky.pdf'],danis:['P. Danišovič, Geografický časopis 18, 1966','https://www.sav.sk/journals/uploads/01311032GEOG_1966_1_Danisovic.pdf'],viz:['Vízügyi Közlemények, 1966','https://library.hungaricana.hu/hu/view/VizugyiKozlemenyek_1966_65_arviz/?pg=41'],tasr:['TASR / teraz.sk: povodeň 1965','https://www.teraz.sk/slovensko/komarno-dunajska-streda-kolarovo-a/474284-clanok.html'],vd1:['visitdanube.eu: Patince, 1965','https://visitdanube.eu/en/?p=1418'],vd2:['visitdanube.eu: Iža, 1965','https://visitdanube.eu/en/?p=1408'],
  gosl:['goslovakia.sk: Chotín (Hetény)','https://goslovakia.sk/sk/mesta-a-obce/3187-obec-chotin'],
  retes:['Új Nő: Az izsai rétesfesztiválról','https://www.ujno.sk/az-izsai-retesfesztivalrol-es-toledoi-csipkerol'],ujno1:['Új Nő: Hírességek Izsáról (viselet)','https://www.ujno.sk/hiressegek-izsarol'],netf:['Netfolk: Izsai viselet, 2014','https://netfolk.blog.hu/2014/07/26/izsai_viselet'],ma7:['ma7.sk: húsvét Izsán, 2024','https://ma7.sk/tajaink/multidezo-husvetvaras-a-hajdani-izsai-kantor-lanyaval'],alapy:['Alapy Gyula: A csallóközi halászat története, Komárom 1933','https://www.jamk.hu/ek/public/10020402/alapy_sz.pdf'],liszka:['Liszka József: Fejezetek a szlovákiai Kisalföld néprajzából, 1992','https://kisebbsegkutato.tk.hu/uploads/files/olvasoszoba/magyarsagkutataskonyvtara/Fejezetek_a_szlovakiai_kisalfold_neprajzabol.pdf'],tanc:['A Vág–Garam köze tánca és viselete','https://tanc.elohagyomany.sk/vaggaramkoze.html'],
  patnote:['A pati templom, kutatási jegyzet','https://github.com/bladeszasza/patince-3d/blob/main/docs/kutatas.md']};
export const at=(list,y)=>{if(!list.length||y<list[0][0])return null;for(let i=1;i<list.length;i++)if(y<=list[i][0]){const a=list[i-1],b=list[i],t=(y-a[0])/(b[0]-a[0]);return{v:a[1]+(b[1]-a[1])*t,ex:t<.02||t>.98?(t>.5?b:a)[2]||'d':a[2]==='x'||b[2]==='x'?'x':null}}const l=list[list.length-1];return{v:l[1],ex:null}};
