// Sauvegarde d'une partie. Une seule vie : il n'y a qu'un emplacement, et il est effacé à la mort.
//
// Pour qu'on ne puisse pas « recharger » un combat raté, la sauvegarde suit la partie de près :
// à chaque changement de lieu, toutes les 5 s de jeu, et quand la page est cachée ou fermée.
// En plein combat, elle garde la vague en cours, les ennemis encore debout (avec leurs PV) et ce
// qui traîne au sol : on reprend exactement là où on en était.
//
// Le format est versionné (VERSION). Une sauvegarde d'une version antérieure passe par les
// migrations MIG, dans l'ordre ; une sauvegarde illisible ou plus récente que le jeu est mise de
// côté (clé « ncc-save-ecartee ») au lieu d'être effacée.
import {G,S,guy} from '../core/state.js';
import {PAL} from '../data/content.js';

export const VERSION=2;
const KEY='ncc-save';
// MIG[n] transforme une sauvegarde de version n en version n+1. Exemple pour plus tard :
//   MIG[1]=s=>{s.G.cred=s.G.rep;s.v=2;return s};
const MIG={
  1:s=>{s.G.look=s.G.look||null;s.G.name=s.G.name||null;s.v=2;return s},// A4 : tenue et nom du runner (avant : tenue de la classe)
};

const G_FIELDS=['look','name','cls','eddies','rep','q','reward','tygerDone','auto','kills','time','runStart','runEnd','ram','maxRam','sandeCd','owned','weapon','mags','impl','bioCd','shard'];
const E_FIELDS=['type','name','x','y','hp','maxHp','dmg','rep','sp','gun','melee','big','boss','summoned','tyger','strafe','burn','cols'];
const pick=(o,fs)=>{const r={};for(const f of fs)if(o[f]!==undefined)r[f]=o[f];return r};

function store(){try{return window.localStorage}catch(e){return null}}

// Écrit la partie en cours. Ne fait rien hors jeu, pendant une transition, ou si le runner est mort.
export function saveGame(){
  const ls=store(),p=G.p,m=S.map;
  if(!ls||!p||p.dead||!m||!S.scene||!S.scene.mapId||G.mode==='title'||G.mode==='trans')return false;
  const data={v:VERSION,at:Date.now(),
    G:JSON.parse(JSON.stringify(pick(G,G_FIELDS))),
    p:{hp:p.hp,maxHp:p.maxHp,x:p.x,y:p.y,f:p.f,aim:p.aim},
    map:{id:m.id,wave:m.wave,waveDelay:m.waveDelay,cleared:m.cleared,fight:!!m.fight},
    enemies:S.ents.filter(e=>e.enemy&&!e.dead).map(e=>pick(e,E_FIELDS)),
    pickups:S.pickups.map(q=>({k:q.k,x:q.x,y:q.y,v:q.v}))};
  try{ls.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}
}
export function deleteSave(){const ls=store();try{ls&&ls.removeItem(KEY)}catch(e){}}

// Lit la sauvegarde, migrée à la version courante, ou null.
export function loadSave(){
  const ls=store();if(!ls)return null;let raw=null;
  try{raw=ls.getItem(KEY)}catch(e){return null}
  if(!raw)return null;
  let s=null;try{s=JSON.parse(raw)}catch(e){s=null}
  while(s&&typeof s.v==='number'&&s.v<VERSION&&MIG[s.v])s=MIG[s.v](s);
  if(!s||s.v!==VERSION||!s.G||!s.p||!s.map||!['edge','net'].includes(s.G.cls)){
    try{ls.setItem(KEY+'-ecartee',raw);ls.removeItem(KEY)}catch(e){}
    return null;
  }
  return s;
}

// Le runner tel que la sauvegarde le décrit (même fabrique que pour une nouvelle partie).
export function runnerFrom(s){
  const cls=s.G.cls;
  return guy({player:true,cols:cls==='edge'?PAL.edge:PAL.net,hp:s.p.hp,maxHp:s.p.maxHp,weapon:cls==='edge'?'mantis':'wire',gun:s.G.weapon||'pistol',
    dashCd:0,shootCd:0,comboT:0,combo:0,hackCd:0,key:cls,f:s.p.f||1,aim:s.p.aim||0});
}

// Appelé par la scène juste après loadMap(), quand on reprend une partie : remet la carte dans
// l'état sauvegardé (vague, combat de rue, ennemis encore debout, objets au sol).
export function restoreMap(s){
  const m=S.map,st=s.map;
  if(st.wave!==undefined&&m.waves){m.wave=st.wave;m.waveDelay=st.waveDelay;m.cleared=!!st.cleared}
  if(st.fight){m.fight=true;S.ents=S.ents.filter(e=>!e.tyger)}// les Tyger Claws reviennent en ennemis, pas en passants
  for(const d of s.enemies||[])S.ents.push(guy(Object.assign({enemy:true,atkCd:.8+Math.random()*.8,strafe:1},d)));
  S.pickups=(s.pickups||[]).map(q=>({k:q.k,x:q.x,y:q.y,z:0,vz:0,v:q.v,t:1}));
}

// Résumé pour l'écran titre.
const PLACES={street:'Japantown',pachinko:'Salon de pachinko Okada',clinic:'Clinique Ishikawa',warehouse:'Entrepôt des Désosseurs'};
export function describeSave(s){
  const fmt=n=>new Intl.NumberFormat('fr-FR').format(Math.round(n));
  const min=Math.floor((s.G.time||0)/60),when=new Date(s.at);
  const date=when.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+' à '+when.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  const fight=(s.enemies||[]).length?' · combat en cours':'';
  return `${s.G.name?s.G.name+' · ':''}${s.G.cls==='edge'?'Edgerunner':'Netrunner'} · ${PLACES[s.map.id]||s.map.id}${fight} · ${fmt(s.G.eddies)} €$ · REP ${fmt(s.G.rep)} · ${min} min de jeu · sauvegardé le ${date}`;
}

// Sauvegarde quand la page passe en arrière-plan ou se ferme.
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveGame()});
addEventListener('pagehide',()=>saveGame());
