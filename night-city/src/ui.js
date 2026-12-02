// Interface HTML autour du canevas : choix de classe, options, barre des commandes, bouton combat auto,
// contrôles tactiles ; et la navigation à la manette dans ces écrans (uiTick).
import {G} from './core/state.js';
import {keys,pressed,touch,hit,act,capture,clearPressed} from './core/input.js';
import {OPT,ACTIONS,saveOpt,resetBinds,rebind,keyName} from './core/options.js';
import {sfx,setVolume,unlockAudio} from './audio/sfx.js';
import {continueGame,toTitle} from './game/flow.js';
import {openCreator,creatorTick} from './creator.js';
import {runnerBust} from './render/doll.js';
import {LOOKS} from './data/looks.js';
import {loadSave,describeSave} from './game/save.js';
import {builtinPortrait} from './render/portraits.js';

/* ================= UI ================= */
for(const img of document.querySelectorAll('img[data-portrait]'))img.src=builtinPortrait(img.dataset.portrait)||'';
const startBtn=document.getElementById('startBtn');let chosen=null;
for(const b of document.querySelectorAll('.cls'))b.addEventListener('click',()=>{chosen=b.dataset.c;for(const o of document.querySelectorAll('.cls'))o.setAttribute('aria-pressed',o===b?'true':'false');startBtn.disabled=false;startBtn.focus()});
// Une partie en cours ne s'efface pas sur un seul clic : il faut confirmer.
let confirmUntil=0;
startBtn.addEventListener('click',()=>{
  if(!chosen)return;
  if(loadSave()&&performance.now()>confirmUntil){confirmUntil=performance.now()+6000;document.getElementById('startWarn').hidden=false;sfx('empty');return}
  document.getElementById('startWarn').hidden=true;openCreator(chosen)});
const contBtn=document.getElementById('contBtn');
contBtn.addEventListener('click',()=>{unlockAudio();continueGame()});
// Appelé par l'écran titre à chaque affichage.
export function refreshTitle(){
  const s=loadSave(),box=document.getElementById('contBox');box.hidden=!s;
  document.getElementById('startWarn').hidden=true;confirmUntil=0;
  if(s){document.getElementById('contInfo').textContent=describeSave(s);contBtn.focus();
    const me=runnerBust(s.G.look||LOOKS[s.G.cls],s.G.cls==='net'?'#28f0e6':'#f3e600'),img=document.getElementById('contMe');if(me)img.src=me;else img.removeAttribute('src')}
}
const autoBtn=document.getElementById('autoBtn');
export function syncAuto(){autoBtn.setAttribute('aria-pressed',G.auto?'true':'false');autoBtn.textContent='COMBAT AUTO : '+(G.auto?'ON':'OFF')}
autoBtn.addEventListener('click',()=>{if(G.mode==='title')return;G.auto=!G.auto;sfx('ui');syncAuto();autoBtn.blur()});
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

/* ================= BARRE DES COMMANDES (générée depuis les options) ================= */
const kb=k=>`<kbd>${keyName(k)}</kbd>`;
const keysOf=a=>OPT.binds[a].filter(k=>!k.startsWith('pad:'));
export function renderLegend(){
  const one=(a,label,n=2)=>{const ks=keysOf(a).slice(0,n);return ks.length?`<span>${ks.map(kb).join('/')} ${label}</span>`:''};
  const mv=i=>['up','left','down','right'].map(a=>keysOf(a)[i]).filter(Boolean);
  const m0=mv(0),m1=mv(1),single=a=>a.length===4&&a.every(k=>k.length===1);
  let move=single(m0)?kb(m0.join('')):m0.map(kb).join('');if(single(m1))move+='/'+kb(m1.join(''));
  const special=G.cls==='net'?`<span>${['hack1','hack2','hack3'].map(a=>kb(keysOf(a)[0]||'?')).join('')} piratages</span>`:one('special','Sandevistan',1);
  document.getElementById('legendKeys').innerHTML=[`<span>${move} bouger</span>`,'<span><kbd>SOURIS</kbd> viser</span>',one('fire','tirer'),one('melee','frapper'),one('dash','dash',1),
    one('reload','recharger',1),one('cycle','arme'),special,one('use','parler / entrer',1),one('auto','auto',1),one('options','options',1)].join('');
}
renderLegend();

/* ================= OPTIONS ================= */
const optEl=document.getElementById('options'),$=id=>document.getElementById(id);
let optFrom=null,optReturn=null;
export const optionsOpen=()=>!optEl.hidden;
export function openOptions(){
  if(optionsOpen())return;optReturn=document.activeElement;
  if(G.mode==='play'||G.mode==='dialog'){optFrom=G.mode;G.mode='pause'}else optFrom=null;
  syncOptions();$('oQuit').hidden=!optFrom;optEl.hidden=false;$('oClose').focus();sfx('ui');
}
export function closeOptions(){
  if(!optionsOpen())return;capture.fn=null;optEl.hidden=true;saveOpt();renderLegend();
  if(optFrom&&G.mode==='pause')G.mode=optFrom;optFrom=null;clearPressed();if(optReturn&&optReturn.focus)optReturn.focus();
}
function syncOptions(){
  $('oVol').value=OPT.volume;$('oShake').value=String(OPT.shake);$('oAuto').checked=!!OPT.autoDefault;$('oSprites').checked=!!OPT.paintedSprites;
  const ts=[30,55,110,100000].reduce((b,v)=>Math.abs(v-OPT.textSpeed)<Math.abs(b-OPT.textSpeed)?v:b);$('oText').value=String(ts);
  renderBinds();
}
function renderBinds(waiting){
  const tb=$('oBinds').querySelector('tbody');tb.innerHTML='';
  for(const [a,label] of ACTIONS){
    const tr=document.createElement('tr');const kbm=OPT.binds[a].filter(k=>!k.startsWith('pad:')),pd=OPT.binds[a].filter(k=>k.startsWith('pad:'));
    tr.innerHTML=`<td>${label}</td><td>${kbm.map(kb).join(' ')||'—'}</td><td>${pd.map(kb).join(' ')||'—'}</td><td></td>`;
    const b=document.createElement('button');b.type='button';b.className='mini'+(waiting===a?' wait':'');b.dataset.a=a;
    b.textContent=waiting===a?'Appuie sur une touche… (Échap : annuler)':'Changer';
    b.onclick=()=>{renderBinds(a);capture.fn=k=>{if(k!=='escape')rebind(a,k);renderBinds();renderLegend();const nb=tb.querySelector(`button[data-a="${a}"]`);if(nb)nb.focus()};
      const nb=tb.querySelector(`button[data-a="${a}"]`);if(nb)nb.focus()};
    tr.lastChild.appendChild(b);tb.appendChild(tr);
  }
}
$('oVol').addEventListener('input',e=>{unlockAudio();setVolume(+e.target.value);saveOpt()});
$('oTest').addEventListener('click',()=>{unlockAudio();setTimeout(()=>{sfx('pistol');setTimeout(()=>sfx('hit'),120)},30)});
$('oShake').addEventListener('change',e=>{OPT.shake=+e.target.value;saveOpt()});
$('oAuto').addEventListener('change',e=>{OPT.autoDefault=e.target.checked;saveOpt()});
$('oSprites').addEventListener('change',e=>{OPT.paintedSprites=e.target.checked;saveOpt()});
$('oText').addEventListener('change',e=>{OPT.textSpeed=+e.target.value;saveOpt()});
$('oReset').addEventListener('click',()=>{resetBinds();renderBinds();renderLegend()});
$('oClose').addEventListener('click',closeOptions);
$('oQuit').addEventListener('click',()=>{const from=optFrom;closeOptions();if(from)toTitle()});
$('optBtn').addEventListener('click',()=>{openOptions();$('optBtn').blur()});
$('optBtnTitle').addEventListener('click',openOptions);
optEl.addEventListener('click',e=>{if(e.target===optEl)closeOptions()});

/* ================= MANETTE ET RACCOURCIS HORS JEU ================= */
// Appelé une fois par image par la scène active, avant que les « appuyés » soient effacés.
const clsBtns=()=>[...document.querySelectorAll('.cls')];
export function uiTick(){
  if(act('options')){optionsOpen()?closeOptions():(G.mode!=='trans'&&G.mode!=='result'&&openOptions());return}
  if(optionsOpen()){if(hit('pad:b'))closeOptions();return}
  if(G.mode==='create'){creatorTick();return}
  if(G.mode==='title'){
    if(hit('pad:left','pad:right')){const bs=clsBtns(),i=bs.findIndex(b=>b.dataset.c===chosen);bs[(i<0?0:(i+(hit('pad:right')?1:bs.length-1)))%bs.length].click()}
    const canCont=!document.getElementById('contBox').hidden;
    if(hit('pad:x')&&canCont||hit('pad:a')&&canCont&&!chosen)contBtn.click();
    else if(hit('pad:a','pad:start')&&chosen)startBtn.click();
  }
  if(G.mode==='result'&&hit('pad:a','enter'))document.getElementById('resBtn').click();
}
