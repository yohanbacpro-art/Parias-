// Entrées. Le clavier reste lu par `e.key` (AZERTY et QWERTY, touches & é " pour les piratages).
// La souris passe par Phaser, qui donne directement les coordonnées dans l'écran 480×270.
import {W,H} from './util.js';
import {G} from './state.js';
export const keys={},pressed={},touch={x:0,y:0,on:false};
export const mouse={sx:W/2,sy:H/2,t:-99,l:false,r:false};
export function clearPressed(){for(const k in pressed)delete pressed[k]}
export const hit=(...ks)=>ks.some(k=>pressed[k]),held=(...ks)=>ks.some(k=>keys[k]);

addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!keys[k])pressed[k]=true;keys[k]=true;
  if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k)&&G.mode!=='title')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false});

// À appeler dans create() de chaque scène de jeu.
export function bindPointer(scene){
  const inp=scene.input;
  inp.on('pointermove',p=>{if(p.wasTouch)return;mouse.sx=p.x;mouse.sy=p.y;mouse.t=G.time||0});
  inp.on('pointerdown',p=>{if(p.wasTouch)return;mouse.sx=p.x;mouse.sy=p.y;mouse.t=G.time||0;
    if(p.button===0){mouse.l=true;pressed.m0=true}if(p.button===2){mouse.r=true;pressed.m2=true}});
  const up=p=>{if(p.button===0)mouse.l=false;if(p.button===2)mouse.r=false};
  inp.on('pointerup',up);inp.on('pointerupoutside',up);
}
// Molette : écouteur natif, pour pouvoir bloquer le défilement de la page.
export function bindWheel(canvas){
  canvas.addEventListener('wheel',e=>{if(G.mode==='play'){e.preventDefault();pressed.wheel=true}},{passive:false});
}
