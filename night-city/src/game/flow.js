import {reduce,rnd,pick,BLOOD} from '../core/util.js';
import {guy,G,S} from '../core/state.js';
import {PAL} from '../data/content.js';
import {OPT} from '../core/options.js';
import {rigFor} from '../render/rigs.js';
import {runnerBust} from '../render/doll.js';
import {LOOKS} from '../data/looks.js';
import {saveGame,deleteSave,loadSave,runnerFrom} from './save.js';
import {sfx} from '../audio/sfx.js';
import {syncAuto,setupTouchSpecial,renderLegend} from '../ui.js';
/* ================= FLOW ================= */
const freshG=cls=>({cls,mode:'play',eddies:900,rep:0,q:0,reward:3000,tygerDone:false,auto:OPT.autoDefault,kills:0,time:0,runStart:0,runEnd:0,
    look:null,name:null,ram:10,maxRam:10,sandeT:0,sandeCd:0,owned:['pistol'],weapon:'pistol',mags:{pistol:15},reload:0,reloadMax:1,impl:{},bioCd:0,shard:false,hurtFx:0,sandeFlash:0});
function enterGame(){
  S.timers=[];S.hitstop=0;S.banner=null;
  document.getElementById('title').hidden=true;
  renderLegend();setupTouchSpecial();syncAuto();
}
// opts : { look, name } choisis à la création de personnage (A4)
export function startGame(cls,opts={}){
  deleteSave();Object.assign(G,freshG(cls));G.look=opts.look||null;G.name=opts.name||null;
  G.p=guy({player:true,cols:cls==='edge'?PAL.edge:PAL.net,hp:cls==='edge'?110:90,maxHp:cls==='edge'?110:90,weapon:cls==='edge'?'mantis':'wire',gun:'pistol',
    dashCd:0,shootCd:0,comboT:0,combo:0,hackCd:0,key:cls});
  enterGame();
  S.scene.scene.start('street',{}); // {} explicite : sans données, Phaser reprendrait celles du lancement précédent
  S.timers.push({t:2.4,fn:()=>showBanner('ACTE 1 · PIÈCES DÉTACHÉES','#f3e600',2.4)});
}
// Reprendre la partie sauvegardée : même runner, même lieu, même combat.
export function continueGame(){
  const s=loadSave();if(!s)return false;
  Object.assign(G,freshG(s.G.cls),JSON.parse(JSON.stringify(s.G)),{mode:'play'});
  G.p=runnerFrom(s);
  enterGame();
  S.scene.scene.start(s.map.id,{x:s.p.x,y:s.p.y,restore:s});
  S.timers.push({t:.6,fn:()=>showBanner('PARTIE REPRISE','#28f0e6',1.4)});
  return true;
}
// Changement de carte = changement de scène Phaser. Même transition qu'avant : 0,4 s vers le noir,
// on charge, 0,4 s retour ; le jeu est figé pendant ce temps (G.mode==='trans').
export function goMap(id,x,y){
  const sc=S.scene;if(!sc||G.mode==='trans')return;G.mode='trans';
  const cam=sc.cameras.main;sfx('door');
  cam.once('camerafadeoutcomplete',()=>sc.scene.start(id,{x,y,fade:true}));
  cam.fadeOut(400,0,0,0);
}
export function toTitle(){saveGame();G.mode='title';document.getElementById('title').hidden=false;if(S.scene)S.scene.scene.start('title',{})}
export function startStreetFight(){
  S.map.fight=true;let i=0;
  for(const e of S.ents)if(e.tyger){Object.assign(e,{npc:false,enemy:true,type:'thug',hp:50,maxHp:50,dmg:12,rep:5,sp:76,atkCd:rnd(.3,1),talk:null,strafe:1});if(i++===2){e.type='gunner';e.gun='pistol';e.melee=null;e.dmg=8}}
  for(const e of S.ents)if(e.walker){e.sp=80;e.dir=e.x<G.p.x?-1:1}
  showBanner('COMBAT DE RUE','#ff2fa8',1.6);const t=S.ents.find(e=>e.tyger);if(t)say(t,'Shine !');
}
export function endAct1(){
  G.q=5;
  const dur=Math.max(0,(G.runEnd||G.time)-(G.runStart||0)),m=Math.floor(dur/60),s=Math.floor(dur%60);
  showOverlay("FIN DE L'ACTE 1","Pièces détachées. Kenji est rentré chez lui, mais ses yeux valaient plus que lui. Quelqu'un qui signe Kage a perdu sa commande, et ton nom traîne maintenant dans les mauvaises conversations. À suivre : Acte 2, La chaîne.",
    `<dt>Ennemis abattus</dt><dd>${G.kills}</dd><dt>Paiement du contrat</dt><dd>€$ ${G.reward}</dd><dt>Eddies</dt><dd>€$ ${G.eddies}</dd><dt>Street Cred</dt><dd>${G.rep}</dd><dt>Temps dans l'entrepôt</dt><dd>${m}:${String(s).padStart(2,'0')}</dd>`,
    'CONTINUER À EXPLORER',()=>{G.mode='play'},false);
}
export function showDeath(){showOverlay('FLATLINE',(G.name?`Flatline pour ${G.name}.`:'Ton runner est mort.')+" À Night City, il n'y a pas de deuxième chance.",`<dt>Ennemis abattus</dt><dd>${G.kills}</dd><dt>Eddies</dt><dd>€$ ${G.eddies}</dd><dt>Street Cred</dt><dd>${G.rep}</dd>`,'NOUVEAU RUNNER',toTitle,true)}
export function showOverlay(title,text,stats,btn,cb,dead){
  G.mode='result';const box=document.getElementById('resBox');box.classList.toggle('dead',!!dead);
  const me=G.p&&runnerBust(G.look||LOOKS[G.cls],G.cls==='net'?'#28f0e6':'#f3e600'),meImg=document.getElementById('resMe');
  if(me){meImg.src=me;meImg.hidden=false;meImg.alt=G.name||''}else meImg.hidden=true;
  document.getElementById('resTitle').textContent=title;document.getElementById('resText').textContent=text;document.getElementById('resStats').innerHTML=stats;
  const b=document.getElementById('resBtn');b.textContent=btn;b.onclick=()=>{document.getElementById('result').hidden=true;cb()};
  document.getElementById('result').hidden=false;b.focus();
}

/* ================= FX HELPERS ================= */
export function showBanner(t,c,d){S.banner={t,c,life:d||1.6,age:0}}
export function floatText(e,t,c){S.texts.push({x:e.x,y:e.y,z:40,t,c,age:0,life:.9})}
export function say(e,t){S.texts.push({x:e.x,y:e.y,z:44,t,c:'#ffffff',age:0,life:2.2,bubble:true})}
export function bleed(x,y,z,ang,n,force){for(let i=0;i<n;i++){const a=ang+rnd(-.7,.7),s=rnd(30,170)*(force||1);S.parts.push({k:'blood',x,y:y+rnd(-2,2),z:z+rnd(-4,4),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(-10,140),c:pick(BLOOD),s:Math.random()<.25?2:1})}}
export function gib(e,part,ang){const s=rnd(70,150),a=ang+rnd(-.6,.6);S.parts.push({k:'gib',part,cols:e.cols,rig:rigFor(e),x:e.x,y:e.y,z:part==='head'?28:18,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(90,160),bounce:2})}
export function stamp(x,y,c,s,v){S.dctx.fillStyle=c;const l=Math.min(4,1+Math.abs(v||0)/70|0);S.dctx.fillRect(x|0,y|0,s>1?2:l,1);if(s>1)S.dctx.fillRect((x|0)+1,(y|0)+1,1,1)}
export function pool(x,y,r,c){const ry=Math.max(1,Math.floor(r/2));for(let dy=-ry;dy<=ry;dy++){const k=dy/(ry+.5);const hw=Math.round(r*Math.sqrt(Math.max(0,1-k*k)));S.dctx.fillStyle=c;S.dctx.fillRect(Math.round(x-hw),Math.round(y+dy),hw*2,1)}}
export function addShake(v){if(!reduce&&OPT.shake>0)S.shake=Math.max(S.shake,v*OPT.shake)}
