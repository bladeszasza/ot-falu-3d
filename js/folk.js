// Az egyes jelenetek emberei és állatai. Egyikük sem ismert személy; a ruhák a korra jellemző, egyszerűsített öltözetek.
import * as THREE from 'three';
import {human,sheep,dog,horse,cow,tarka,goose,hen,WORK,WVP,TONE,VP,VPL,FP,FR,NR,PO} from './people.js';
import {clip,frames,CLIPS,uClip} from './work.js';
import './moves.js';
import './crafts.js';
import './dance.js';
import './village.js';
import {ALLAT} from './beasts.js';
import {patch,depthMat,CAST} from './materials.js';
import {ground} from './land.js';
import {Ring} from './util.js';
const PM=new THREE.Matrix4(),PV=new THREE.Vector3(),PS=new THREE.Vector3(),PQ=new THREE.Quaternion(),MOVED=new Set();
export const K={
  // őskor: vászon és bőr
  nffi:{hem:.62,pant:'#8a6f4e',beard:1,hair:'#33241a',belt:'#6a4a2c'},nas:{hem:.62,pant:'#7a6246',beard:1,tool:'aso',bare:1,hair:'#3b2a1c'},nno:{fem:1,gown:1,hem:.24,long:1,hair:'#2f2118'},nno2:{fem:1,gown:1,hem:.24,kneel:1,long:1,hair:'#3a281b'},nnok:{fem:1,gown:1,hem:.22,tool:'kosar',long:1,hair:'#2a1d15'},ngy:{kid:1,hem:.55,slim:1,hair:'#4a3424',pant:'#8a6f4e'},ngy2:{kid:1,fem:1,gown:1,hem:.34,long:1,hair:'#4a3424'},
  // római kor
  leg:{hem:.52,pant:'#c9977a',over:'lorica',hat:'romai',hc:'#a5a9ac',shield:'#8c2a22',tool:'landzsa',shoe:'#4a3020',beard:1},legm:{hem:.52,pant:'#c9977a',over:'lorica',mail:1,hat:'romai',hc:'#a5a9ac',tool:'landzsa',shoe:'#4a3020'},cent:{hem:.50,pant:'#c9977a',over:'kopeny',oc:'#7c211c',ti:'#c9a04c',hat:'romai',hc:'#b7a468',shoe:'#4a3020',beard:1},civ:{gown:1,hem:.35,over:'kopeny',oc:'#8a7a56',ti:0,beard:1},gerf:{hem:.62,pant:'#5e5a4a',beard:1,over:'kopeny',oc:'#4f5640',ti:0,hair:'#8a6238'},
  // avar kor
  av:{hem:.45,pant:'#5b4a38',boot:1,shoe:'#33241a',beard:1,long:1,hair:'#1f1712',belt:'#b99548',band:'#8a6a34'},avl:{hem:.45,pant:'#5b4a38',boot:1,shoe:'#33241a',beard:1,ride:1,hair:'#1f1712',belt:'#b99548',hat:'suveg',hc:'#5e4630'},avn:{fem:1,gown:1,hem:.10,hat:'fatyol',hc:'#e2d5bd'},avgy:{kid:1,hem:.5,pant:'#6a563e',slim:1,hair:'#251a13'},
  // középkor
  ffi:{hem:.60,pant:'#6c5b45',beard:1,hair:'#4b3421'},ffij:{hem:.62,pant:'#6c5b45',beard:1,hat:'szalma',hc:'#cdb077',hair:'#4b3421'},ffias:{hem:.62,pant:'#6c5b45',beard:1,tool:'aso',bare:1,hair:'#4b3421'},ffiz:{hem:.62,pant:'#6c5b45',beard:1,tool:'zsak',hair:'#5a4028'},hal:{hem:.72,pant:'#9b8a68',bare:1,beard:1,hat:'szalma',hc:'#c9ab70',hair:'#3f2d1e'},hale:{hem:.72,pant:'#9b8a68',bare:1,beard:1,tool:'evezo',hair:'#3f2d1e'},halk:{hem:.72,pant:'#9b8a68',bare:1,beard:1,tool:'kosar',load:'#a9b4b8',hair:'#4a3524'},bar:{gown:1,hem:.05,wide:1,hat:'csuklya',hc:'#1f1c1a',hair:'#6b5a48',belt:'#2c2622'},
  no:{fem:1,gown:1,hat:'fatyol',hc:'#efe7d6'},nok:{fem:1,gown:1,hat:'fatyol',hc:'#e9dfcb',tool:'kosar'},not:{fem:1,gown:1,hat:'fatyol',hc:'#f1ebde',kneel:1},gy:{kid:1,hem:.52,pant:'#75644c',hair:'#7a5634',slim:1},
  // török kor, 1606
  tor:{gown:1,hem:.12,wide:1,over:'kopeny',oc:'#2f5a4a',ti:'#d0a94e',hat:'turban',hc:'#f1ece0',beard:1,hair:'#2a1e16',belt:'#a5302a'},tor2:{gown:1,hem:.16,wide:1,hat:'turban',hc:'#efe9dc',beard:1,hair:'#5d5148',belt:'#d0a94e'},jan:{hem:.40,pant:'#2f4a6e',hat:'suveg',hc:'#efe9dc',hb:'#c9a04c',tool:'landzsa',shoe:'#c9a13a',hair:'#1f1712'},
  csasz:{hem:.62,pant:'#2b2a30',top:'#24232a',sleeve:'#24232a',over:'kopeny',oc:'#1f2026',ti:'#8a8f96',hat:'kalap',hc:'#1d1c1f',boot:1,shoe:'#2a201a',beard:1,hair:'#5a4632'},magy:{hem:.34,pant:'#7b2622',boot:1,shoe:'#c79a3a',over:'szur',oc:'#5a2530',ti:'#d0a94e',hat:'suveg',hc:'#7b2622',hb:'#3a2a1e',beard:1,hair:'#2f2118'},hajdu:{hem:.45,pant:'#33466b',boot:1,shoe:'#2a1e16',hat:'suveg',hc:'#33466b',beard:1,tool:'landzsa',hair:'#2f2118'},
  // 18-19. század
  paraszt:{hem:.60,pant:'#dcd2bc',boot:1,shoe:'#231c18',over:'melleny',oc:'#26344f',ti:'#c9ccd0',hat:'kalap',hc:'#211d1b',hair:'#4a3423'},parp:{hem:.60,pant:'#e6dcc6',boot:1,shoe:'#231c18',over:'melleny',oc:'#23262e',ti:'#c9ccd0',hat:'kalap',hc:'#1c1918',hair:'#5a4230'},paras:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',bare:1,tool:'aso',hat:'kalap',hc:'#2a2420',hair:'#4a3423'},parz:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',tool:'zsak',hair:'#4a3423'},
  parv:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',hair:'#4a3423'},part:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',bare:1,hat:'kalap',hc:'#2a2420',hair:'#3a291c'},szur:{hem:.55,pant:'#d9cdb4',beard:1,crook:1,tool:'bot',over:'szur',oc:'#cfc3a6',ti:'#8f8468',hat:'kalap',hc:'#2f2822',boot:1,hair:'#6e6257'},
  asszony:{fem:1,gown:1,hem:.12,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#e9e2d2',hat:'kendo',hc:'#a1322c',dots:'#f0e6d0'},asszk:{fem:1,gown:1,hem:.12,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#22304c',hat:'kendo',hc:'#e9e0cc',tool:'kosar'},assz2:{fem:1,gown:1,hem:.12,top:'#2b3a57',sleeve:'#2b3a57',over:'koto',oc:'#1d2536',hat:'kendo',hc:'#26262e'},asszt:{fem:1,gown:1,hem:.12,top:'#efe8da',sleeve:'#efe8da',hat:'kendo',hc:'#d9cfb8',kneel:1},asszj:{fem:1,gown:1,hem:.12,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#2c3f5e',hat:'kendo',hc:'#8f2f2b'},lany:{kid:1,fem:1,gown:1,hem:.24,top:'#f2ecdf',sleeve:'#f2ecdf',over:'koto',oc:'#c8433a',long:1,hair:'#6a4527'},fiu:{kid:1,hem:.60,pant:'#e0d6c0',slim:1,hair:'#6a4a2e',hat:'kalap',hc:'#2a2420'},molnar:{hem:.62,pant:'#e6dfd0',over:'koto',oc:'#f0ebe0',tool:'zsak',load:'#efe9da',hair:'#8a7a68'},
  // 20. század
  ffi20:{mod:1,pant:'#3a3a3e',shoe:'#1f1a17',over:'dzseki',oc:'#3f4348',hat:'kalap',hc:'#34302c',hair:'#4a3a2c'},ffi20j:{mod:1,pant:'#4a453c',shoe:'#1f1a17',over:'dzseki',oc:'#5a5140',hat:'kalap',hc:'#3b352e',hair:'#4a3a2c'},no20:{mod:1,fem:1,gown:1,hem:.32,skirt:'#33303a',shoe:'#1f1a19',hat:'kendo',hc:'#4b5b7a',over:'dzseki',oc:'#4d4a50'},no20k:{mod:1,fem:1,gown:1,hem:.34,skirt:'#4a3a3c',shoe:'#1f1a19',hat:'kendo',hc:'#b9ac94',tool:'kosar',load:'#8d8a80'},gy20:{kid:1,mod:1,pant:'#55503f',shoe:'#2a211b',slim:1,hair:'#6a4a2e'},kat:{mod:1,pant:'#4d5138',shoe:'#1c1815',over:'dzseki',oc:'#555a3d',hat:'kalap',hc:'#4a4f35',hb:'#3a3e2a',hair:'#3a2c20'},kate:{mod:1,pant:'#4d5138',shoe:'#1c1815',over:'dzseki',oc:'#555a3d',tool:'evezo',hair:'#3a2c20'},munk:{mod:1,pant:'#4a5a73',shoe:'#3a2c22',bare:1,hat:'kalap',hc:'#c9c0aa',hair:'#4a3626'},
  mno:{mod:1,fem:1,pant:'#2d3a52',shoe:'#e6e1d6',long:1,hair:'#5c3b22'},mno2:{mod:1,fem:1,gown:1,hem:.42,skirt:'#3e5364',shoe:'#2b2320',bun:1,hair:'#a59d94'},mffi:{mod:1,pant:'#3b4048',shoe:'#d9d4c8',hair:'#3b2a1c',pack:'#34584a'},mffi2:{mod:1,pant:'#4b4436',shoe:'#3b3029',over:'dzseki',oc:'#44576b',hair:'#8c857c'},mgy:{kid:1,mod:1,pant:'#4a5d80',shoe:'#c14b3a',hair:'#8a6239',slim:1}};
Object.assign(K,{
  // Izsa, ünneplő: rövid rakott szoknya alsószoknyákkal, kötény, liptyő; férfin bő gatya, ezüstgombos mellény, fekete kalap. A színek saját választás.
  izl:{fem:1,gown:1,hem:.49,pett:1,band:'#d9b04a',lip:'#7d1f33',sleeve:'#7d1f33',ti:'#d9b04a',cuff:'#d9b04a',over:'koto',oc:'#1f2430',kd:'#d8514a',apron:.50,pant:'#241f22',shoe:'#1c1819',boot:1,braid:'#c8322b',hair:'#5c3b22'},izl2:{fem:1,gown:1,hem:.49,pett:1,band:'#d9b04a',lip:'#24507a',sleeve:'#24507a',ti:'#e0bf62',cuff:'#e0bf62',over:'koto',oc:'#ece4d2',kd:'#2f6f9a',apron:.50,pant:'#241f22',shoe:'#1c1819',boot:1,braid:'#2f7a4a',hair:'#6d4a2a'},
  izk:{fem:1,gown:1,hem:.49,pett:1,band:'#d9b04a',lip:'#2c6a48',sleeve:'#2c6a48',ti:'#e0bf62',cuff:'#e0bf62',over:'koto',oc:'#ece4d2',kd:'#c8322b',apron:.50,pant:'#241f22',shoe:'#1c1819',boot:1,braid:'#c8322b',hair:'#7a5634'},
  izkb:{fem:1,gown:1,hem:.49,pett:1,band:'#d9b04a',lip:'#7d1f33',sleeve:'#7d1f33',ti:'#d9b04a',cuff:'#d9b04a',over:'koto',oc:'#1f2430',kd:'#d8514a',apron:.50,pant:'#241f22',shoe:'#1c1819',boot:1,braid:'#2f7a4a',hair:'#4a3020'},izkc:{fem:1,gown:1,hem:.49,pett:1,band:'#d9b04a',lip:'#24507a',sleeve:'#24507a',ti:'#e0bf62',cuff:'#e0bf62',over:'koto',oc:'#ece4d2',kd:'#2f6f9a',apron:.50,pant:'#241f22',shoe:'#1c1819',boot:1,braid:'#c8322b',hair:'#8a6239'},
  izm:{fem:1,gown:1,hem:.44,pett:1,band:'#c9a24a',lip:'#4a2f63',sleeve:'#4a2f63',ti:'#d9b04a',cuff:'#d9b04a',over:'koto',oc:'#1f2430',kd:'#e6d7a6',apron:.45,pant:'#241f22',shoe:'#1c1819',boot:1,hat:'konty',hc:'#ece4d2',hair:'#4a3020'},izm2:{fem:1,gown:1,hem:.44,pett:1,band:'#c9a24a',lip:'#1f4a4a',sleeve:'#1f4a4a',ti:'#d9b04a',cuff:'#d9b04a',over:'koto',oc:'#5a1f2a',kd:'#e6d7a6',apron:.45,pant:'#241f22',shoe:'#1c1819',boot:1,hat:'konty',hc:'#a5302a',hair:'#3a2819'},
  izo:{fem:1,gown:1,hem:.26,skirt:'#1d1b20',lip:'#1d1b20',sleeve:'#1d1b20',ti:'#4a4650',over:'koto',oc:'#26242b',apron:.28,shoe:'#1c1819',hat:'kendo',hc:'#201e24'},
  izf:{hem:.86,gatya:.27,boot:1,shoe:'#1c1819',pant:'#f1ecdf',over:'melleny',oc:'#1c1b20',ti:'#c9ccd0',shirt:'#f6f1e6',hat:'kalap',hc:'#17161a',vir:1,hair:'#3a2819'},izfj:{hem:.86,gatya:.27,boot:1,shoe:'#1c1819',pant:'#f1ecdf',over:'melleny',oc:'#1c1b20',ti:'#c9ccd0',shirt:'#f6f1e6',hat:'kalap',hc:'#17161a',vir:1,hair:'#4a3423'},
  // Pat, a Dunánál: egyszerű hétköznapi ruha, a vidékre jellemző
  mosk:{fem:1,gown:1,hem:.24,skirt:'#4f4438',top:'#d8cfbd',sleeve:'#d8cfbd',hat:'kendo',hc:'#c9b48a',tool:'kosar',load:'#f4f0e6'},kisl:{kid:1,fem:1,gown:1,hem:.36,top:'#e9dfcb',sleeve:'#e9dfcb',pant:'#c9977a',shoe:'#c9977a',braid:'#b0413a',hair:'#7a5634'},
  // Zsitvatő, 8. század: lovas a sírokban talált övveretekkel, hajszorítóval, fülbevalóval; a ruha elképzelt
  avv:{hem:.46,pant:'#5b4a38',boot:1,shoe:'#33241a',beard:1,long:1,hair:'#1f1712',belt:'#33200f',band:'#c9a04c',veret:'#e0b85a',fonat:1,fulb:1},
  // vizafogás, 16. század: vászoning, bő gatya, süveg; télen szűr
  vizh:{hem:.70,gatya:.34,pant:'#e2d8c2',beard:1,hat:'suveg',hc:'#4a3a2c',hb:'#2f241b',hair:'#3f2d1e'},vizh2:{hem:.70,pant:'#8d7b5c',boot:1,shoe:'#3a291c',bare:1,hair:'#5a4028'},vizsz:{hem:.68,gatya:.34,pant:'#e2d8c2',beard:1,tool:'szigony',hat:'suveg',hc:'#5b4632',hb:'#33271c',hair:'#3a281b'},vizc:{hem:.70,pant:'#8d7b5c',bare:1,beard:1,tool:'evezo',hat:'suveg',hc:'#4a3a2c',hair:'#3f2d1e'},vizl:{hem:.70,pant:'#8d7b5c',bare:1,hat:'suveg',hc:'#54422f',hair:'#5a4028'},
  dezs:{hem:.30,pant:'#4a3b33',boot:1,shoe:'#2a1e16',belt:'#2a1a10',hat:'suveg',hc:'#5a2530',hb:'#3a2a1e',beard:1,hair:'#6b5a48'},
  viztl:{hem:.50,pant:'#6a5a44',boot:1,shoe:'#2f2219',beard:1,hat:'suveg',hc:'#4a3828',hb:'#6a5238',hair:'#3a281b'},viztl2:{hem:.46,pant:'#5a4a38',boot:1,shoe:'#2f2219',hat:'suveg',hc:'#6a5a46',hb:'#3a2c20',hair:'#5a4028'},vizts:{hem:.48,pant:'#6a5a44',boot:1,shoe:'#2f2219',beard:1,tool:'szigony',hat:'suveg',hc:'#3f3125',hb:'#6a5238',hair:'#3a281b'},viztn:{hem:.55,pant:'#d9cdb4',beard:1,over:'szur',oc:'#d2c6aa',ti:'#8f8468',hat:'suveg',hc:'#4a3828',hb:'#6a5238',boot:1,shoe:'#2f2219',hair:'#6e6257'},
  // molnárbál, 19. század: fehér gatya, mellény; a nőkön bő szoknya, kötény
  moj:{hem:.86,gatya:.30,boot:1,shoe:'#1c1819',pant:'#f1ecdf',over:'melleny',oc:'#2b3b57',ti:'#c9ccd0',shirt:'#f6f1e6',hat:'kalap',hc:'#201d1b',hair:'#4a3423'},moj2:{hem:.86,gatya:.30,boot:1,shoe:'#1c1819',pant:'#f1ecdf',over:'melleny',oc:'#3a2a26',ti:'#c9ccd0',shirt:'#f6f1e6',hair:'#6a4a2e'},mot:{hem:.86,gatya:.30,boot:1,shoe:'#1c1819',pant:'#f1ecdf',over:'melleny',oc:'#23262e',ti:'#c9ccd0',shirt:'#f6f1e6',hat:'kalap',hc:'#1c1918',hair:'#3a2819'},mon:{fem:1,gown:1,hem:.20,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#e9e2d2',shoe:'#1c1819',long:1,hair:'#5c3b22'},mon2:{fem:1,gown:1,hem:.20,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#22304c',shoe:'#1c1819',hat:'kendo',hc:'#d8c9a0'},mon3:{fem:1,gown:1,hem:.20,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#e9e2d2',shoe:'#1c1819',long:1,hair:'#4a3020'},
  cehm:{hem:.40,pant:'#26262e',boot:1,shoe:'#1c1819',top:'#23304a',sleeve:'#23304a',belt:0,hat:'kalap',hc:'#17161a',beard:1,hair:'#8a8078'},
  zenh:{hem:.60,pant:'#2c2a30',boot:1,shoe:'#1c1819',over:'melleny',oc:'#5a2530',ti:'#c9a04c',tool:'hegedu',skin:'#b98a68',hair:'#1f1712',hat:'kalap',hc:'#1c1918'},zenb:{hem:.60,pant:'#2c2a30',boot:1,shoe:'#1c1819',over:'melleny',oc:'#33466b',ti:'#c9ccd0',tool:'bogo',hair:'#2f2118'},
  fest:{mod:1,fem:1,gown:1,hem:.32,skirt:'#33303a',shoe:'#1f1a19',hat:'kendo',hc:'#4b5b7a',over:'koto',oc:'#5d6f8c',apron:.42,tool:'ecset'},
  // csónakosok: középkor és 19–20. század
  halt:{hem:.72,pant:'#9b8a68',bare:1,beard:1,hat:'szalma',hc:'#c9ab70',hair:'#3f2d1e'},haleu:{hem:.62,pant:'#dcd2bc',bare:1,tool:'evezo',hat:'kalap',hc:'#2a2420',hair:'#4a3423'},halu:{hem:.62,pant:'#dcd2bc',bare:1,hat:'szalma',hc:'#cdb077',hair:'#5a4230'},
  gulyas:{hem:.60,pant:'#cfc4ab',boot:1,shoe:'#231c18',over:'melleny',oc:'#3a3f46',ti:'#8d9094',hat:'kalap',hc:'#2a2420',tool:'bot',hair:'#6e6257'},
  // munka közben: a mozdulat a js/work.js azonos nevű sora szerint. 18. századi falépítés
  dong:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',bare:1,work:'dongol',hat:'kalap',hc:'#2a2420',hair:'#3a291c'},asok:{hem:.62,pant:'#dcd2bc',boot:1,shoe:'#231c18',bare:1,work:'lapat',hat:'kalap',hc:'#2a2420',hair:'#4a3423'},sart:{hem:.70,gatya:.50,pant:'#c9977a',shoe:'#c9977a',bare:1,work:'tapos',hand:['lap','lap'],hat:'szalma',hc:'#cdb077',hair:'#5a4230'},tapo:{fem:1,gown:1,hem:.14,top:'#efe8da',sleeve:'#efe8da',bare:1,hat:'kendo',hc:'#d9cfb8',work:'tapaszt',hand:['lap','tart']},
  // 1970-es évek: kőműves, téglaadogatók, homoklapátoló
  komu:{mod:1,pant:'#59543f',shoe:'#3a2c22',bare:1,work:'falaz',hand:['mark','tart'],hat:'kalap',hc:'#d9d4c4',hair:'#4a3626'},tead:{mod:1,pant:'#4a5a73',shoe:'#3a2c22',bare:1,work:'ad',hand:['tart','tart'],hair:'#3f2d1e'},teve:{mod:1,pant:'#6a5a44',shoe:'#3a2c22',bare:1,work:'vesz',hand:['tart','tart'],hat:'kalap',hc:'#c9c0aa',hair:'#6a5238'},homo:{mod:1,pant:'#4a5a73',shoe:'#3a2c22',bare:1,work:'lapat',fe:1,load:'#bfa67c',hair:'#4a3626'},
  // mosás a Dunánál
  mosv:{fem:1,gown:1,hem:.52,skirt:'#33405c',top:'#d9d2c2',sleeve:'#d9d2c2',bare:1,hat:'kendo',hc:'#8f3a33',dots:'#efe6d2',pant:'#c9977a',shoe:'#c9977a',work:'sulykol',hand:['mark','tart']},most:{fem:1,gown:1,hem:.12,skirt:'#4a3a44',top:'#c9d0d2',sleeve:'#c9d0d2',bare:1,hat:'kendo',hc:'#e2dac8',kneel:1,pant:'#c9977a',shoe:'#c9977a',work:'sulykolt',hand:['mark','tart']},mosr:{fem:1,gown:1,hem:.56,skirt:'#3a4a3f',top:'#e2dccb',sleeve:'#e2dccb',bare:1,hat:'kendo',hc:'#2f4a6e',dots:'#e9e2d2',pant:'#c9977a',shoe:'#c9977a',work:'oblit',hand:['tart','tart']},moste:{fem:1,gown:1,hem:.34,skirt:'#5a3a3a',top:'#e2dccb',sleeve:'#e2dccb',bare:1,hat:'kendo',hc:'#c9b48a',pant:'#c9977a',shoe:'#c9977a',work:'terit',hand:['tart','tart']}});
// ugyanaz az alak munka közben: [új név, kitől, mozdulat a js/crafts.js-ből, kézforma]
for(const[k,a,w,h]of[
  ['nnor','nno2','orol','lap lap'],['nnoa','nno2','agyag','tart tart'],['nnof','nno2','kever','mark tart'],['nask','nas','kapal'],['nfft','nffi','tuz','mark tart'],['nngy','ngy','guggol','mark tart'],
  ['notd','not','dagaszt','mark mark'],['notk','not','kever','mark tart'],['ffia','ffias','as'],['para','paras','as'],['gygu','gy','guggol','mark tart'],['ffir','ffi','rakodik','tart tart'],['ffin','ffi','fonoz','mark tart'],
  ['halh','hal','kothuzb'],['halj','hal','kothuzj'],['hale','hale','evez'],['halt2','halt','tol'],['haleu','haleu','evez'],['vizc','vizc','evez'],['kate','kate','evez'],['parte','part','evez'],
  ['vizh','vizh','kothuzb'],['vizh2','vizh2','kothuzj'],['viztl','viztl','kothuzb'],['viztl2','viztl2','kothuzj'],['vizsa','vizsz','szigonyos'],['viztsa','vizts','szigonyos'],['haltn','halt','nyomja','lap lap'],['viztn2','vizl','tol'],
  ['halu','halu','ulf','laza laza'],['vizlu','vizl','ulf','laza laza'],['haltu','halt','ulf','laza laza'],['asszu','asszony','uln','tart tart'],['assu2','assz2','uln','tart tart'],['parpu','parp','ulf','laza laza'],['lanyu','lany','ulgy','tart laza'],['no20u','no20','uln','tart tart'],['gy20u','gy20','ulgy','tart laza'],['ffi20u','ffi20','ulf','laza laza'],['asszi','asszt','imad','lap lap'],
  ['motc','mot','csf','lap lap'],['monc','mon3','csn','lap lap'],['zenhj','zenh','hegedul','mark mark'],['zenbj','zenb','bogoz','mark mark'],['cehk','cehm','kialt','lap laza'],['parpt','parp','tapsol','lap lap'],['parat','paraszt','tapsol','lap lap'],['asszkt','asszk','tapsol','lap lap'],['assz2t','assz2','tapsol','lap lap'],['lanyt','lany','ugral','lap lap'],['fiut','fiu','ugral','lap lap'],
  ['asszv','asszony','kut'],['partv','part','vodor'],['parav','paraszt','vodor'],['assz2v','assz2','vodor'],['asszjv','asszj','vodor'],['ffv','parv','vodor'],['partl','part','loccs'],['kisle','kisl','etet','laza tart'],['asszd','asszony','dohany','tart tart'],['munkt','munk','talicska'],['festk','fest','festo'],
  ['parar','paraszt','rakodik','tart tart'],['partal','part','talicska'],['partau','part','talicska'],['partt','part','tol'],['fiug','fiu','guggol','mark tart'],['ffi20r','ffi20','rakodik','tart tart'],['kata','kat','as'],['munka','munk','as'],['partm','part','merit'],['partf','part','vodfut','mark laza'],['no20p','no20','padn','laza laza'],['munku','munk','talicska'],
  ['mffip','mffi2','padf','laza laza'],['mnop','mno2','padn','laza laza'],['mffib','mffi','bicaj'],['mnob','mno','bicaj'],['mgyb','mgy','bicaj']
]){const{tool,...o}=K[a];K[k]={...o,work:w,...(h&&{hand:h.split(' ')}),...(CLIPS[w].ul&&{ul:1})}}
K.partau.load=K.munku.load=0;{const{tool,...o}=K.molnar;K.molnu=o;K.katz={...K.kat,tool:'zsak',load:'#b3a684'};K.munkz={...K.munk,tool:'zsak',load:'#b3a684'}}
const AN={lof:q=>horse(q,{fal:1}),juh:sheep,kutya:dog,lo:horse,marha:cow,lud:goose,tarka,tyuk:hen};
// melyik alak hogyan áll és hogyan jár, ha a jelenet mást nem mond
for(const r of('leg or menet|legm or menet|jan or|hajdu or|cent mutatas|dezs mutatas|mffi2 mutatas|szur botall|gulyas botall|izm csipo|izf csipo|avl nyereg lovagol|avv avv|vizsz or|vizts or').split('|')){const[k,c,g]=r.split(' ');K[k].c=c;if(g)K[k].g=g}
const all=(k,w)=>{if(ALLAT[k])return ALLAT[k][w>=.5?1:0];const o=K[k];return o.work||o.c||(o.tool==='kosar'?'kosall':o.tool==='zsak'?'zsakall':o.kid?'gyall':o.fem?'alln':'all')},jar=k=>{if(ALLAT[k])return ALLAT[k][2];const o=K[k];return o.g||(o.tool==='kosar'?'kosjar':o.tool==='zsak'?'zsakjar':o.kid?'gyjar':o.fem&&(o.gown||!o.mod)?'jarn':'jar')};
const MM={},GEO={},W3={un:{uClip}},kd=k=>K[k]?0:1;
function mats(a){const k='hu3'+a;return MM[a]||={m:patch(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),{key:k,vpars:VPL+WVP,vert:WORK(true)+TONE,fpars:(a?'\n#define ALLAT\n':'')+FP,frag:FR,nrm:NR,post:PO,...W3}),d:depthMat({vert:WORK(false),vpars:VP+WVP,key:'hu3',...W3})}}
const FINE={avv:1,asszd:1};// közelről mutatott alakok: telefonon is a részletes változat
const geo=(k,q)=>GEO[k+(q=FINE[k]?1:q)]||=(AN[k]?AN[k](q):human(q,K[k]||(()=>{throw Error('nincs alak: '+k)})())).geo();
// egy alak vagy mozdulatsor előre elkészítése; hamis, ha nincs ilyen, vagy már megvan
export const prep=(k,q)=>{if(Object.hasOwn(K,k)||Object.hasOwn(AN,k)){for(const p of q>LO?[q,LO]:[q])if(!GEO[k+(FINE[k]?1:p)]){geo(k,p);return true}if(kd(k))for(const w of ALLAT[k])if(kell(w))return true;if(K[k])for(const w of[all(k),jar(k)])if(kell(w))return true}return kell(k)};
const kell=w=>{const c=CLIPS[w];if(!c||c.row!=null||c.M)return false;frames(w);return true};
// egyszerű változat minősége: telefonon mindig ez, nagy gépen a távolabb álló alakoké
const LO=.55;
const UP=new THREE.Vector3(0,1,0),c=new THREE.Color(),SP=new THREE.Sphere();
// lista: [alak, x, z, irány, méret, szín, {c: mozdulat állva, g: járás, t: hol tart benne (0..1), path:[[x,z],..], v: m/s, ph: melyik lábbal indul, y: talajhoz képest, Y: abszolút, loop, only: csak oda (1) vagy csak vissza (-1) látszik,
//         ro: elfordulva halad, lat: az úttól oldalra, fo: merre fordul meg (1 balra, -1 jobbra)}]
const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),sms=t=>t*t*(3-2*t),SOR=(c,f)=>c.row+((Math.floor(f)%c.n)+c.n)%c.n;
// A sarkokat rövid Bézier-ívekkel kötjük össze. A lépésekhez és a kocsikhoz
// ugyanazon a vonalon mérjük a ténylegesen megtett utat.
export function route(points,X=0,Z=0){
  const P=[],l=[],heading=[],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const push=(x,z)=>{
    const p=[x+X,z+Z],d=P.length?dist(P[P.length-1],p):0;
    if(P.length&&d<1e-6)return;
    l.push((l[l.length-1]||0)+d);P.push(p)
  };
  const path=points.filter((p,i)=>!i||dist(p,points[i-1])>1e-6);
  for(let i=0;i<path.length;i++){
    const a=path[i-1],b=path[i],c=path[i+1];
    if(!a||!c){push(...b);continue}
    const u=dist(a,b),v=dist(b,c),r=Math.min(1.05,.32*u,.32*v);
    const dx=(b[0]-a[0])/u,dz=(b[1]-a[1])/u,ex=(c[0]-b[0])/v,ez=(c[1]-b[1])/v;
    const bend=dx*ex+dz*ez;
    if(bend>.9999||bend<-.97){push(...b);continue}
    for(let n=0;n<=8;n++){
      const t=n/8,start=r*(1-t)**2,end=r*t*t;
      push(b[0]-dx*start+ex*end,b[1]-dz*start+ez*end)
    }
  }
  for(let j=1;j<P.length;j++){
    const a=P[j-1],b=P[j],angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
    heading.push(angle)
  }
  return {P,l,L:l[l.length-1],heading}
}
export class Folk{
  static on(w,s,offset=0){
    const {P,l,L,heading}=w;
    if(!L)return [P[0][0],P[0][1],0];
    s=Math.max(0,Math.min(L,s));
    let lo=0,hi=l.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(l[mid]<s)lo=mid;else hi=mid}
    const t=(s-l[lo])/(l[hi]-l[lo]),a=P[lo],b=P[hi];
    // Két szomszédos szakasz iránya között mindig a rövidebb íven fordulunk.
    const delta=heading[t<.5?lo-1:hi]-heading[lo];
    const ry=heading[lo]+(Number.isFinite(delta)?Math.atan2(Math.sin(delta),Math.cos(delta))*(.5-Math.min(t,1-t)):0);
    return [a[0]+(b[0]-a[0])*t+Math.cos(ry)*offset,a[1]+(b[1]-a[1])*t-Math.sin(ry)*offset,ry]
  }
  constructor(list,q=1,X=0,Z=0){this.g=new THREE.Group();this.w=[];this.L=[];const by={};for(const p of list)(by[p[0]]||=[]).push(p);let n=0;
    // nagy gépen minden ember külön háló, hogy a részletessége a távolságához igazodjon; az állatok fajtánként egyben maradnak
    for(const k in by)for(let l0=by[k],cs=q<=LO||kd(k)?l0.length:l0.length>12?2:1,f=0;f<l0.length;f+=cs){const A=l0.slice(f,f+cs),mt=mats(kd(k)),G=(q>LO&&!FINE[k]?[q,LO]:[q]).map(p=>{const g0=geo(k,p),g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);g.setIndex(g0.index);return g}),g=G[0],ph=new Float32Array(A.length*4),tn=new Float32Array(A.length*3),m=new THREE.InstancedMesh(g,mt.m,A.length);let mv=0;
      A.forEach((p,i)=>{const o=p[6]||{},id=(++n*1.73)%6.28,s=p[4]||1;c.set(p[5]||'#ffffff');c.offsetHSL(0,-.06,.02);tn.set([c.r,c.g,c.b],i*3);const motion=o.c||all(k,o.w),C=clip(motion);
        // A beszélgető párok azonos mozdulatot játszanak fél ciklus eltéréssel.
        const talk=motion==='beszel'||motion==='beszeln';
        ph.set([talk?-id:id,C.row,C.n+C.fps/100,o.t??(K[k]?.work?0:(n*.618)%1)],i*4);
        const path=o.path?.length?route(o.path,X,Z):null;
        if(path?.L){const {L}=path,w={m,i,...path,s:L*(o.t??((n*.37)%1)),v:o.v||1,d:1,sc:s,ph,ry:0,y:o.y||0,loop:o.loop,only:o.only||0,Y:o.Y,hf:o.hf?(x,z)=>o.hf(x-X,z-Z):null,ro:o.ro||0,lat:o.lat||0,st:0,t:0,fo:o.fo||(n&1?1:-1)};
          // az út egész számú fél lépéspár, így mindig egymás mellett járó lábbal áll meg
          {const J=w.J=clip(o.g||jar(k)),e=(J.L||0)*s;w.H=CLIPS[(o.g||jar(k))+'_']?clip((o.g||jar(k))+'_'):J;w.C=C;w.e=o.loop||!e?e:2*L/Math.max(1,Math.round(2*L/e));w.u=(o.ph??(o.loop?(n*.37)%1:.31+.5*(n&1)))+(o.loop||!e?0:w.s/w.e);w.f=(n*.618)%1*C.n}
          mv=1;this.w.push(w)}
        else this.put(m,i,p[1]+X,o.Y??ground(p[1]+X,p[2]+Z)+(o.y||0),p[2]+Z,p[3],s)});
      const aP=new THREE.InstancedBufferAttribute(ph,4),aT=new THREE.InstancedBufferAttribute(tn,3);for(const h of G){h.setAttribute('aPh',aP);h.setAttribute('aTint',aT)}if(mv)m.userData.rp=new Ring(aP);m.userData.G=G;if(G[1])this.L.push(m);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=mt.d;CAST.near.add(m);this.g.add(m)}
    this.tick(0)}
  put(m,i,x,y,z,ry,s){PM.compose(PV.set(x,y,z),PQ.setFromAxisAngle(UP,ry),PS.set(s,s,s)).toArray(m.userData.ri?.d||m.instanceMatrix.array,i*16)}
  // hol: a csónak, amelyben ülnek, ha a helyek ahhoz képest értendők. D méteren túl és a képen kívül az egyszerű változat is elég (az árnyékához)
  lod(c,D,fr){const H=this.hol?.matrixWorld;for(const m of this.L){const a=m.userData.ri?.d||m.instanceMatrix.array,G=m.userData.G;let e=(m.geometry===G[0]?D+1:D)**2,k=1;for(let j=0;j<m.count*16;j+=16){PV.set(a[j+12],a[j+13]+1,a[j+14]);if(H)PV.applyMatrix4(H);if(PV.distanceToSquared(c)<e&&fr.intersectsSphere(SP.set(PV,1.7))){k=0;break}}m.geometry=G[k]}}
  // jár, lassít, megáll, vár, helyben lépkedve megfordul, elindul. st: 0 jár, 1 megáll, 2 áll, 3 fordulni készül, 4 fordul, 5 indul
  tick(dt){for(const w of this.w){const{J,H,C}=w;let a,b,k;
      if(w.st===0){const edge=Math.min(w.s,w.L-w.s),v=w.loop?w.v:w.v*(.25+.75*sms(Math.min(1,edge/.87)));const h=w.loop?v*dt:Math.min(v*dt,w.d>0?w.L-w.s:w.s);w.s+=w.d*h;w.u+=w.e?h/w.e:dt*J.fps/J.n;if(w.loop){if(w.L>0)w.s%=w.L}else if(w.s>=w.L&&w.d>0||w.s<=0&&w.d<0){w.s=w.d>0?w.L:0;w.st=1;w.t=0;w.wait=4+w.L*.06}
        if(J){const f=(w.u-Math.floor(w.u))*J.n;a=SOR(J,f);b=SOR(J,f+1);k=f-Math.floor(f);w.r=a}}
      else if(w.st===1){w.t+=dt/.45;a=w.r;b=C&&SOR(C,w.f);k=sms(Math.min(1,w.t));if(w.t>=1)w.st=2}
      else if(w.st===2){w.wait-=dt;if(C){w.f+=dt*C.fps;a=SOR(C,w.f);b=SOR(C,w.f+1);k=w.f-Math.floor(w.f);if(w.wait<=0)w.r=a}if(w.wait<=0){w.st=3;w.t=0}}
      else if(w.st===3){w.t+=dt/.35;if(H){a=w.r;b=SOR(H,.31*H.n);k=sms(Math.min(1,w.t))}if(w.t>=1){w.st=4;w.t=0;w.r0=w.ry;w.d*=-1}}
      else if(w.st===4){w.t+=dt/2.1;const e=ease(Math.min(1,w.t));w.ry=w.r0+w.fo*Math.PI*e;if(H){const f=(.31+2*e)%1*H.n;a=SOR(H,f);b=SOR(H,f+1);k=f-Math.floor(f);w.r=a}if(w.t>=1){w.st=5;w.t=0}}
      else{w.t+=dt/.3;if(J){a=w.r;b=SOR(J,(w.u-Math.floor(w.u))*J.n);k=sms(Math.min(1,w.t))}if(w.t>=1)w.st=0}
      if(J){w.ph[w.i*4+1]=a;w.ph[w.i*4+2]=-(b+1);w.ph[w.i*4+3]=k}
      const [x,z,heading]=Folk.on(w,w.s,w.lat);
      if(w.st===0||w.st===5)w.ry=heading+w.ro+(w.d<0?Math.PI:0);
      this.put(w.m,w.i,x,(w.hf?w.hf(x,z):w.Y??ground(x,z)+.02)+w.y,z,w.ry,w.only&&w.only!==w.d?0:w.sc);MOVED.add(w.m)}
    for(const m of MOVED){m.instanceMatrix=(m.userData.ri||=new Ring(m.instanceMatrix)).next();if(m.userData.rp){const p=m.userData.rp.next();for(const g of m.userData.G)g.setAttribute('aPh',p)}}MOVED.clear()}}
