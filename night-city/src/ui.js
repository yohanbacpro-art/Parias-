// Interface HTML autour du canevas : choix de classe, bouton combat auto, contrôles tactiles.
import {G} from './core/state.js';
import {keys,pressed,touch} from './core/input.js';
import {startGame} from './game/flow.js';

/* ================= UI ================= */
const startBtn=document.getElementById('startBtn');let chosen=null;
for(const b of document.querySelectorAll('.cls'))b.addEventListener('click',()=>{chosen=b.dataset.c;for(const o of document.querySelectorAll('.cls'))o.setAttribute('aria-pressed',o===b?'true':'false');startBtn.disabled=false;startBtn.focus()});
startBtn.addEventListener('click',()=>{if(chosen)startGame(chosen)});
const autoBtn=document.getElementById('autoBtn');
export function syncAuto(){autoBtn.setAttribute('aria-pressed',G.auto?'true':'false');autoBtn.textContent='COMBAT AUTO : '+(G.auto?'ON':'OFF')}
autoBtn.addEventListener('click',()=>{if(G.mode==='title')return;G.auto=!G.auto;syncAuto();autoBtn.blur()});
const touchEl=document.getElementById('touch');if(matchMedia('(pointer: coarse)').matches){touchEl.hidden=false;touch.on=true}
export function setupTouchSpecial(){const b=document.getElementById('tSpecial');if(G.cls==='net'){b.textContent='HACK';b.dataset.k='hack'}else{b.textContent='SANDE';b.dataset.k='shift'}}
for(const b of touchEl.querySelectorAll('button')){
  const down=e=>{e.preventDefault();const k=b.dataset.k;if(k==='hack'){const n=(b.dataset.n=((+b.dataset.n||0)%3)+1);pressed[String(n)]=true;return}if(!keys[k])pressed[k]=true;keys[k]=true};
  const up=()=>{keys[b.dataset.k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)}
const stick=document.getElementById('stick'),knob=document.getElementById('knob');let sid=null;
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)moveStick(e)});
const endStick=()=>{sid=null;touch.x=0;touch.y=0;knob.style.left='38px';knob.style.top='38px'};stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
export function moveStick(e){const r=stick.getBoundingClientRect();let dx=e.clientX-r.left-60,dy=e.clientY-r.top-60;const d=Math.hypot(dx,dy),m=40;if(d>m){dx=dx/d*m;dy=dy/d*m}knob.style.left=(38+dx)+'px';knob.style.top=(38+dy)+'px';touch.x=Math.abs(dx)>8?dx/m:0;touch.y=Math.abs(dy)>8?dy/m:0}
