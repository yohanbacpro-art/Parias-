'use strict';
// Night City Contrats — 90-main.js
/* ================= LOOP ================= */
let last=performance.now();
const CHK=['&','é','"',"'",'(','-','è'];
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(G.mode==='dialog'&&D){const n=D.node;if(D.shown<n.text.length){D.shown=Math.min(n.text.length,D.shown+dt*55);dText.textContent=n.text.slice(0,D.shown|0);if(D.shown>=n.text.length)showChoices()}
    if(hit('e','enter',' '))advance();for(let i=0;i<7;i++)if(D&&hit(String(i+1),CHK[i])&&D.shown>=D.node.text.length)pickChoice(i)}
  if(G.mode==='trans'&&trans){trans.t+=dt;if(trans.t>=.4&&!trans.done){trans.done=true;trans.cb()}if(trans.t>=.8){trans=null;if(G.mode==='trans')G.mode='play'}}
  if(G.mode==='play'){if(hitstop>0){hitstop-=dt;updateParts(dt*.15)}else update(dt)}
  if(map&&G.p&&G.mode!=='title')render();else drawAttract(dt);
  pressed={};requestAnimationFrame(loop);
}
let attract=null;
function drawAttract(dt){if(!attract)attract={m:buildStreet(),x:0};attract.x=(attract.x+dt*14)%(attract.m.w-W);ctx.drawImage(attract.m.base,-Math.round(attract.x),-40);ctx.drawImage(attract.m.fg,-Math.round(attract.x),-40)}

/* ================= UI ================= */
const startBtn=document.getElementById('startBtn');let chosen=null;
for(const b of document.querySelectorAll('.cls'))b.addEventListener('click',()=>{chosen=b.dataset.c;for(const o of document.querySelectorAll('.cls'))o.setAttribute('aria-pressed',o===b?'true':'false');startBtn.disabled=false;startBtn.focus()});
startBtn.addEventListener('click',()=>{if(chosen)startGame(chosen)});
const autoBtn=document.getElementById('autoBtn');
function syncAuto(){autoBtn.setAttribute('aria-pressed',G.auto?'true':'false');autoBtn.textContent='COMBAT AUTO : '+(G.auto?'ON':'OFF')}
autoBtn.addEventListener('click',()=>{if(G.mode==='title')return;G.auto=!G.auto;syncAuto();autoBtn.blur()});
const touchEl=document.getElementById('touch');if(matchMedia('(pointer: coarse)').matches){touchEl.hidden=false;touch.on=true}
function setupTouchSpecial(){const b=document.getElementById('tSpecial');if(G.cls==='net'){b.textContent='HACK';b.dataset.k='hack'}else{b.textContent='SANDE';b.dataset.k='shift'}}
for(const b of touchEl.querySelectorAll('button')){
  const down=e=>{e.preventDefault();const k=b.dataset.k;if(k==='hack'){const n=(b.dataset.n=((+b.dataset.n||0)%3)+1);pressed[String(n)]=true;return}if(!keys[k])pressed[k]=true;keys[k]=true};
  const up=()=>{keys[b.dataset.k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up)}
const stick=document.getElementById('stick'),knob=document.getElementById('knob');let sid=null;
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)moveStick(e)});
const endStick=()=>{sid=null;touch.x=0;touch.y=0;knob.style.left='38px';knob.style.top='38px'};stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
function moveStick(e){const r=stick.getBoundingClientRect();let dx=e.clientX-r.left-60,dy=e.clientY-r.top-60;const d=Math.hypot(dx,dy),m=40;if(d>m){dx=dx/d*m;dy=dy/d*m}knob.style.left=(38+dx)+'px';knob.style.top=(38+dy)+'px';touch.x=Math.abs(dx)>8?dx/m:0;touch.y=Math.abs(dy)>8?dy/m:0}

(document.fonts&&document.fonts.load?Promise.race([document.fonts.load(PF),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).catch(()=>{}).then(()=>requestAnimationFrame(loop));
