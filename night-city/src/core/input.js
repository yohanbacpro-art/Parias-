// Entrées : clavier (par e.key, AZERTY et QWERTY), souris (via Phaser), manette (Gamepad API).
// Tout passe par la même table : keys[k] (maintenu) et pressed[k] (appuyé cette image), où k est une
// touche, une pseudo-touche souris (mouse0, mouse2, wheel) ou manette (pad:a…). Les actions du jeu
// se lisent avec act() / actHeld(), à travers les commandes réassignables d'OPT.binds.
import {W,H} from './util.js';
import {G} from './state.js';
import {OPT} from './options.js';
import {unlockAudio} from '../audio/sfx.js';
export const keys={},pressed={},touch={x:0,y:0,on:false};
export const mouse={sx:W/2,sy:H/2,t:-99,l:false,r:false};
// Manette : stick gauche (déplacement, analogique), stick droit (visée).
export const pad={connected:false,x:0,y:0,aim:null,aimT:-99};
export function clearPressed(){for(const k in pressed)delete pressed[k]}
export const hit=(...ks)=>ks.some(k=>pressed[k]),held=(...ks)=>ks.some(k=>keys[k]);
export const act=a=>hit(...OPT.binds[a]),actHeld=a=>held(...OPT.binds[a]);
// Pendant qu'on choisit une nouvelle touche dans les options, le clavier est capturé.
export const capture={fn:null};

function down(k){if(!keys[k])pressed[k]=true;keys[k]=true}
addEventListener('keydown',e=>{unlockAudio();const k=e.key.toLowerCase();
  if(capture.fn){e.preventDefault();e.stopPropagation();const f=capture.fn;capture.fn=null;f(k);return}
  down(k);
  if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k)&&G.mode!=='title'&&G.mode!=='pause'&&G.mode!=='create')e.preventDefault()},true);
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false});
addEventListener('pointerdown',unlockAudio,true);

// À appeler dans create() de chaque scène de jeu.
export function bindPointer(scene){
  const inp=scene.input;
  inp.on('pointermove',p=>{if(p.wasTouch)return;mouse.sx=p.x;mouse.sy=p.y;mouse.t=G.time||0});
  inp.on('pointerdown',p=>{if(p.wasTouch)return;mouse.sx=p.x;mouse.sy=p.y;mouse.t=G.time||0;
    if(p.button===0){mouse.l=true;down('mouse0')}if(p.button===2){mouse.r=true;down('mouse2')}});
  const up=p=>{if(p.button===0){mouse.l=false;keys.mouse0=false}if(p.button===2){mouse.r=false;keys.mouse2=false}};
  inp.on('pointerup',up);inp.on('pointerupoutside',up);
}
// Molette : écouteur natif, pour pouvoir bloquer le défilement de la page.
export function bindWheel(canvas){
  canvas.addEventListener('wheel',e=>{if(G.mode==='play'){e.preventDefault();pressed.wheel=true}},{passive:false});
}

// Disposition standard (Xbox / PlayStation via le navigateur).
const PADB=['a','b','x','y','lb','rb','lt','rt','back','start','ls','rs','up','down','left','right'];
const dz=(v,z)=>Math.abs(v)<z?0:(v-Math.sign(v)*z)/(1-z);
// Lue une fois par image, au début de update(), par la scène active.
export function pollPad(){
  const list=navigator.getGamepads?navigator.getGamepads():[];let gp=null;
  for(const g of list)if(g&&g.connected){gp=g;break}
  pad.connected=!!gp;if(!gp){pad.x=pad.y=0;return}
  PADB.forEach((n,i)=>{const b=gp.buttons[i];if(!b)return;const on=b.pressed||b.value>.4,k='pad:'+n;
    if(on){if(!keys[k]){pressed[k]=true;unlockAudio()}keys[k]=true}else keys[k]=false});
  const lx=dz(gp.axes[0]||0,.22),ly=dz(gp.axes[1]||0,.22);pad.x=lx;pad.y=ly;
  const rx=gp.axes[2]||0,ry=gp.axes[3]||0;
  if(Math.hypot(rx,ry)>.45){pad.aim=Math.atan2(ry,rx);pad.aimT=G.time||0}
}
