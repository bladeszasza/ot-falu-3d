import {izaTowers} from './iza-towers.js';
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
  kt_ihos:["Köztérkép – Izsa, 1914–1920","https://www.kozterkep.hu/35349/az-elso-vilaghaboruban-elesettek-emlekmuve"],
  vd_ihos:["Visit Danube – Izsa","https://visitdanube.eu/hu/latvanyossag/az-i-vilaghaboru-aldozatainak-emlekmuve-2/"],
  vets_iza:["vets.cz – Iža","https://www.vets.cz/vpm/mista/obec/4451-iza/"],
  sz_iwar:["SZMMI – Izsa, 1995","https://csemadok.sk/emlekhelyek/emlekhelyek/a-masodik-vilaghaboru-aldozatainak-emlekmuve-3/"],
  sz_nad:["SZMMI – Nádai Kálmán sírja","https://csemadok.sk/emlekhelyek/emlekhelyek/nadai-kalman-plebanos-sirja/"],
  sz_niche:["SZMMI – Szűz Mária képoszlop","https://csemadok.sk/emlekhelyek/emlekhelyek/szuz-maria-keposzlop-a-temetoben/"],
  sz_ikap:["SZMMI – Géza-kápolna","https://csemadok.sk/emlekhelyek/emlekhelyek/geza-kapolna/"],
  vd_gate:["Visit Danube – Székelykapu","https://visitdanube.eu/hu/latvanyossag/szekely-kapu/"],
  kt_1848:["Köztérkép – Izsa, 1848","https://www.kozterkep.hu/35244/1848-49-es-szabadsagharc-hoseinek-tiszteletere"],
  ma7_szuz:["Ma7 – Izsa, 2025","https://ma7.sk/hagyomany/a-hit-es-a-kozosseg-jovojet-igeri-az-izsan-felujitott-szuz-maria-szobor-kepekkel"],
  sz_bar:["SZMMI – Baróti Szabó Dávid sírja","https://csemadok.sk/emlekhelyek/emlekhelyek/baroti-szabo-david-sirja/"],
  sz_bust:["SZMMI – Baróti Szabó Dávid mellszobra","https://csemadok.sk/emlekhelyek/emlekhelyek/baroti-szabo-david-mellszobra/"],
  sz_1256:["SZMMI – Virt, 1256","https://csemadok.sk/emlekhelyek/emlekhelyek/kopjafa-a-telepules-elso-irasos-emlitesenek-evfordulojara-virten/"],
  sz_vwar:["SZMMI – Virt, 1939–1945","https://csemadok.sk/emlekhelyek/emlekhelyek/ii-vilaghaboru-aldozatainak-tiszteletere-emelt-kopjafa-virten/"],
  sz_ben:["SZMMI – Pyber Benedek","https://csemadok.sk/emlekhelyek/emlekhelyek/gyorkenyi-pyber-benedek-sirja/"],
  sz_pair:["SZMMI – Polony és Kuppis","https://csemadok.sk/emlekhelyek/emlekhelyek/dr-polony-bela-orvos-es-kuppis-jozsef-sirjai/"],
  sz_crypt:["SZMMI – Pyber-sírkamra","https://csemadok.sk/emlekhelyek/emlekhelyek/gyerkenyi-pyber-csalad-sirkamraja/"],
  sz_vch:["SZMMI – Virt, Szentháromság","https://csemadok.sk/emlekhelyek/emlekhelyek/virt-a-szentharomsag-tiszteletere-szentelt-romai-katolikus-templom/"],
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
  bofal:['Balassa–Ortutay: Magyar néprajz (angolul): a ház fala','https://vmek.oszk.hu/02700/02790/html/41.html'],mnlt:['Magyar Néprajzi Lexikon: tapasztás','https://mek.oszk.hu/02100/02115/html/5-410.html'],mnlm:['Magyar Néprajzi Lexikon: mosás','https://mek.oszk.hu/02100/02115/html/3-1898.html'],mnls:['Magyar Néprajzi Lexikon: mosósulyok, mosószék','https://mek.oszk.hu/02100/02115/html/3-1903.html'],
  op_pam_hu:['Pat község: műemlékeink','https://www.obecpatince.sk/kozsegunk/muemlekeink/'],op_hist_hu:['Pat község: történelmünk','https://www.obecpatince.sk/kozsegunk/tortenelmunk/'],vd_lurd:['visitdanube.eu: Lurdská jaskyňa, Patince','https://visitdanube.eu/zaujimavost/lurdska-jaskyna/'],vd_pov:['visitdanube.eu: Pamätník povodne, Patince','https://visitdanube.eu/zaujimavost/pamatnik-povodne/'],szka_pat:['Szakrális Kisemlék Archívum: Pat','https://szka.adatbank.sk/szakralis-kisemlek/pat-patince/'],bern:['Aleteia: St. Bernadette was canonized 90 years ago, 2023','https://aleteia.org/2023/12/07/st-bernadette-was-canonized-90-years-ago-on-december-8/'],
  aps_pat:['Apsida · Patince, 2026','https://vvvw.apsida.sk/c/14207/patince'],
  pump_pat:['PlanetSlovakia · Prečerpávacia stanica Patince','https://www.planetslovakia.sk/pamiatky/precerpavacia-stanica-patince'],
  pump_rest:['Krížom krajom · Obnova prečerpávacej stanice','https://krizomkrajom.sk/blog/vzacna-technicka-pamiatka-sa-dockala-obnovy/'],
  spa_pat:['Wellness Hotel Patince · Thermal park a letné kúpalisko','https://wellnesspatince.sk/thermal-park/'],
  v_kos:['Pamiatky na Slovensku · Virt','https://www.pamiatkynaslovensku.sk/virt-kostol-najsvatejsej-trojice'],
  iza_inv:['Izsa község · Beruházások','https://www.iza.sk/kozseg/beruhazasok/'],
  iza_muz:['Obec Iža · Kelemantia','https://www.iza.sk/obec-2/institucie/rimske-a-narodopisne-muzeum-kelemantia/'],
  iza_tor:['Denník N · Rímska strážna veža v Iži, 2025','https://hiking.dennikn.sk/ga/74300/rimska_strazna_veza_v_izi.html'],
  iza_kos:['Obec Iža: kostoly','https://www.iza.sk/obec-2/pamiatky/kostoly/'],iza_poz:['Obec Iža: pozoruhodnosti','https://www.iza.sk/obec-2/pamiatky/pozoruhodnosti/'],iza_kri:['Obec Iža: kamenné kríže a pamiatky','https://www.iza.sk/obec-2/pamiatky/kamenne-krize-a-pamiatky/'],szka_iza:['Szakrális Kisemlék Archívum: Izsa','https://szka.adatbank.sk/?site_section=sacralarchive&searchsettl=Izsa%20%5BI%C5%BEa%5D'],vd_muz:['visitdanube.eu: Rímske a národopisné múzeum, Iža','https://visitdanube.eu/zaujimavost/rimske-a-narodopisne-muzeum-kelemantia/'],sav_kel:['SAV: Roman Fort in Iža, Monument','https://archeol.sav.sk/kelemantia/pamiatkakelen.htm'],whc:['UNESCO: Danube Limes (Western Segment)','https://whc.unesco.org/en/list/1608'],
  virt_kast:['Pamiatky na Slovensku – Virt','https://www.pamiatkynaslovensku.sk/virt'],
  virt_o:['Obec Virt: o obci','https://www.obecvirt.sk/obec-kozseg/o-obci-rolunk/'],rad_o:['Obec Radvaň nad Dunajom','https://www.radvannaddunajom.sk/obec/'],vets_rad:['vets.cz: Radvaň nad Dunajom','https://www.vets.cz/vpm/mista/obec/3478-radvan-nad-dunajom/'],kt_beke:['Köztérkép: Zsitvatoroki békekötés emlékműve','https://www.kozterkep.hu/22544/zsitvatoroki-bekekotes-emlekmuve'],
  patnote:['A pati templom, kutatási jegyzet','https://github.com/bladeszasza/patince-3d/blob/main/docs/kutatas.md']};
// Látnivalók ma. k: kulcs, a szövege si.<k> a js/lang mappában; v: falu; x,z: hely; h: a jel magassága; i: ikon; y: kiírt év (ha üres, a szöveg adja meg);
// o: honnan való a hely (o OpenStreetMap, l légi fotó, k közelítő); c: nézet [távolság, irány, magasság, a célpont emelése]; s: források
const si=(k,v,x,z,h,i,y,o,c,s)=>({k,v,x,z,h,i,y,o,c,s:s.split(' ')});
// A megjelenés becsült éve (start) különbözik a felirat évétől (y).
const memorial=(k,v,x,z,h,i,y,c,s,start=Number(y),ry=0)=>({...si(k,v,x,z,h,i,y,'k',c,s),start,ry});
export const TOUR_ORDER=['iza','pat','virt','zit','rad'];
export const SIGHTS=[
 memorial('iwest','iza',-6054.5,-1238,5.6,'cross','1903',[13,175,10,1.51],'iza_kri'),
 memorial('ihos','iza',-4619,-563,5.9,'monument','',[14.4,102,12,1.67],'kt_ihos vd_ihos',1930,1.46),
 memorial('iwar','iza',-4496,-837,3.54,'monument','1995',[9.6,163,10,.7],'sz_iwar vets_iza'),
 memorial('icr78','iza',-4465,-872,4.6,'cross','1878',[10.8,166,9,1.3],'iza_poz'),
 memorial('inadai','iza',-4484,-880,3.51,'grave','1956',[7.9,192,10,.7],'sz_nad iza_poz'),
 memorial('iniche','iza',-4493.3,-845.9,3.82,'saint','2015',[8.9,190,10,1.03],'sz_niche'),
 si('ikap','iza',-4489.7,-852.3,8.75,'church','','o',[23,160,11,2.32],'sz_ikap iza_poz'),
 memorial('igate','iza',-4559,-580,4.91,'monument','2018',[11.7,167,10,1.26],'iza_poz vd_gate'),
 memorial('i1848','iza',-4554,-583,4.56,'monument','2014',[10,164,9,1.2],'kt_1848 vets_iza'),
 memorial('ihidfa','iza',-4604,-670,4.5,'monument','2017',[10.7,149,10,1.16],'iza_poz'),
 memorial('ikut','iza',-4392.8,-429.8,4.4,'grotto','',[13,164,12,1.2],'iza_poz',2021),
 memorial('imaria','iza',-4385.5,-428,4.9,'saint','1857',[11,169,10,1.23],'ma7_szuz'),
 memorial('vbar','virt',2237,-907,3.8,'grave','1819',[10.2,164,13,.6],'virt_o sz_bar'),
 memorial('vbust','virt',2794,-675,3.5,'statue','',[7.9,190,8,.7],'virt_o sz_bust',2021),
 memorial('vpost','virt',2772,-691,6.1,'monument','2004',[14,166,10,1.8],'sz_1256'),
 memorial('vwar','virt',2262,-859,3.6,'monument','',[8.6,166,10,.81],'sz_vwar',2021),
 memorial('vben','virt',2226,-893,3.4,'grave','',[7.6,168,9,.78],'sz_ben',1823),
 memorial('vpair','virt',2243,-889,2.9,'grave','',[8.8,161,13,.4],'sz_pair',2021),
 memorial('vcrypt','virt',2245,-847,4.4,'grave','',[12.8,155,12,1],'sz_crypt',2021),
 memorial('vcr','virt',2248,-864,4.4,'cross','',[10.6,168,9,1.19],'virt_o sz_vch',2021),
 memorial('vbig','virt',2245,-859,4.6,'cross','',[11,191,8,1.3],'virt_o',2021),
 si('pbar','pat',219,824,4.4,'grotto','1933','l',[11,188,7,.55],'op_pam_hu op_hist vd_lurd szka_pat bern'),
 si('pch','pat',684.8,715.5,9.6,'church','','o',[23,145,11,2.4],'op_pam_hu op_hist patnote aps_pat'),
 si('pkf','pat',680.4,722.6,4.4,'cross','1996','k',[10,170,6,1],'op_hist'),
 si('phos','pat',192.6,823.1,4.9,'statue','1940','l',[9,168,7,1.3],'op_hist_hu'),
 si('parv','pat',189.5,783.9,2.9,'flood','','l',[11,200,10,.2],'op_hist vd_pov'),
 si('pgat','pat',172,853,3,'wall','1901','l',[42,205,12],'op_hist'),
 si('pkm','pat',991,574,4.2,'cross','1996','o',[10,180,6,1],'op_hist'),
 si('pszi','pat',2818,284,36,'pump','1897','o',[85,112,12,16],'op_hist pump_pat pump_rest'),
 si('pfur','pat',1566,-142,8,'bath','','l',[153,184,39,0],'op_hist spa_pat'),
 si('ich','iza',-4638,-556.9,27,'church','','o',[62,128,13,6],'iza_kos bk7'),
 si('inep','iza',-4644,-577,5,'saint','','o',[8.4,335,6,1.3],'iza_poz szka_iza'),
 si('ikr','iza',-4490.4,-844.3,5.6,'cross','1788','k',[13,150,12,1.4],'iza_poz'),
 si('iref','iza',-4964.8,-700,23,'church','1871','o',[56,165,13,5],'iza_kos'),
 si('iarv','iza',-5023,-705,7.6,'flood','','o',[15,258,9,1.5],'iza_kri'),
 si('iev','iza',-4572.6,-669.8,20,'church','1997–2012','o',[58,205,20,3],'iza_kos'),
 si('imuz','iza',-4829.4,-444.9,14,'museum','2013','o',[44,182,7,3.85],'vd_muz iza_muz iza_inv'),
 ...izaTowers.map(({k,x,z,c})=>si(k,'iza',x,z,10.8,'tower','2021','l',c,'iza_inv iza_tor')),
 si('iku','iza',-4038,-282,4.2,'cross','1950','o',[10,212,6,1],'iza_kri'),
 si('ihid','iza',-3222,274,5,'bridge','','o',[25,136,16],'iza_poz'),
 si('iert','iza',-6667,93,8,'fort','','o',[235,196,24],'sav_kel ldl whc'),
 si('vch','virt',2255.65,-868.7,19,'church','','o',[44,184,13,5.8],'virt_o v_kos'),
 si('vkas','virt',2407.4,-655.5,11,'manor','','o',[73,81,18,3],'virt_o virt_kast'),
 si('zbek','zit',3838.2,80.4,7.4,'peace','2006','o',[18,202,9,1.35],'kt_beke hu_beke'),
 si('zpar','zit',4226,90,7.4,'monument','','o',[24,340,13,.6],'rad_o vets_rad'),
 si('rref','rad',6164.75,-127.3,21,'church','','o',[51,281,14,6.7],'rad_o bk7'),
 si('rosz','rad',6192,-120,4.4,'monument','1994','o',[9,342,8,.8],'vets_rad'),
 si('rkat','rad',6700.2,-414.5,12.8,'church','1893','o',[30,230,12,3.8],'rad_o')
].sort((a,b)=>TOUR_ORDER.indexOf(a.v)-TOUR_ORDER.indexOf(b.v)||a.x-b.x);
export const at=(list,y)=>{if(!list.length||y<list[0][0])return null;for(let i=1;i<list.length;i++)if(y<=list[i][0]){const a=list[i-1],b=list[i],t=(y-a[0])/(b[0]-a[0]);return{v:a[1]+(b[1]-a[1])*t,ex:t<.02||t>.98?(t>.5?b:a)[2]||'d':a[2]==='x'||b[2]==='x'?'x':null}}const l=list[list.length-1];return{v:l[1],ex:null}};
