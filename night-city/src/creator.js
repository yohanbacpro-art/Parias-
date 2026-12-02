// Création de personnage (A4) : nom, classe, gabarit, peau, visage, coiffure, implant, tenue de départ.
// L'aperçu animé est dessiné par la scène titre (TitleScene) à partir de S.preview ; ce module ne
// gère que les réglages (HTML) et la manette. COMMENCER lance la partie avec cette tenue et ce nom.
import {G,S} from './core/state.js';
import {hit} from './core/input.js';
import {LOOKS,CREATOR,PALETTES,GABARITS,VARIANT_NAMES,RUNNER_NAMES,cloneLook,randomLook} from './data/looks.js';
import {sfx} from './audio/sfx.js';
import {startGame} from './game/flow.js';

const $=id=>document.getElementById(id);
const el=$('creator'),rowsEl=$('crRows'),nameEl=$('crName');
const CLASSES=[['edge','EDGERUNNER'],['net','NETRUNNER']];
const cr={cls:'edge',look:null,sel:0};
const pick=a=>a[Math.random()*a.length|0];

export const creatorOpen=()=>!el.hidden;
export function openCreator(cls){
  cr.cls=cls||'edge';cr.look=cloneLook(LOOKS[cr.cls]);cr.look.gabarit=1;cr.sel=0;
  nameEl.value=pick(RUNNER_NAMES);
  G.mode='create';$('title').hidden=true;el.hidden=false;render();sfx('ui');
  $('crStart').focus();
}
export function closeCreator(){el.hidden=true;S.preview=null}
function back(){closeCreator();G.mode='title';$('title').hidden=false;sfx('ui')}
function start(){
  const name=(nameEl.value||'').trim().slice(0,12)||pick(RUNNER_NAMES);
  closeCreator();startGame(cr.cls,{look:cloneLook(cr.look),name});
}

// Les lignes : [classe, gabarit, puis un calque par ligne de CREATOR]
function lines(){
  return [
    {id:'cls',label:'Classe',value:()=>CLASSES.find(c=>c[0]===cr.cls)[1],step:d=>{const i=CLASSES.findIndex(c=>c[0]===cr.cls);cr.cls=CLASSES[(i+d+CLASSES.length)%CLASSES.length][0]}},
    {id:'gabarit',label:'Gabarit',value:()=>VARIANT_NAMES[GABARITS.find(g=>g[1]===cr.look.gabarit)?.[0]]||'standard',
      step:d=>{const i=GABARITS.findIndex(g=>g[1]===cr.look.gabarit);cr.look.gabarit=GABARITS[(Math.max(0,i)+d+GABARITS.length)%GABARITS.length][1]}},
    ...CREATOR.map(r=>({id:r.slot,label:r.label,row:r,
      value:()=>{const l=cr.look[r.slot];return r.slot==='corps'?'':(l?VARIANT_NAMES[l.v]||l.v:'aucun')},
      step:r.variants.length>1?d=>{const cur=cr.look[r.slot]?cr.look[r.slot].v:null;const i=r.variants.indexOf(cur);const v=r.variants[(i+d+r.variants.length)%r.variants.length];
        if(v===null)delete cr.look[r.slot];else cr.look[r.slot]={v,c:cr.look[r.slot]?.c||PALETTES[r.pal][0]}}:null,
      color:d=>{const l=cr.look[r.slot];if(!l)return;const P=PALETTES[r.pal];const i=P.indexOf(l.c);l.c=P[(i+d+P.length)%P.length]}})),
  ];
}
function render(){
  const L=lines();rowsEl.innerHTML='';
  L.forEach((ln,i)=>{
    const row=document.createElement('div');row.className='cr-row'+(i===cr.sel?' sel':'');row.dataset.id=ln.id;
    const lab=document.createElement('span');lab.className='cr-lab';lab.textContent=ln.label;row.appendChild(lab);
    const val=document.createElement('span');val.className='cr-val';
    if(ln.step){const a=document.createElement('button');a.type='button';a.className='mini cr-arrow';a.textContent='◀';a.setAttribute('aria-label',ln.label+' : précédent');a.onclick=()=>change(i,()=>ln.step(-1));val.appendChild(a)}
    const t=document.createElement('span');t.className='cr-txt';t.textContent=ln.value();val.appendChild(t);
    if(ln.step){const b=document.createElement('button');b.type='button';b.className='mini cr-arrow';b.textContent='▶';b.setAttribute('aria-label',ln.label+' : suivant');b.onclick=()=>change(i,()=>ln.step(1));val.appendChild(b)}
    row.appendChild(val);
    if(ln.row&&cr.look[ln.row.slot]){const sw=document.createElement('span');sw.className='cr-sw';
      for(const c of PALETTES[ln.row.pal]){const b=document.createElement('button');b.type='button';b.className='swatch'+(cr.look[ln.row.slot].c===c?' on':'');b.style.background=c;
        b.setAttribute('aria-label',ln.label+' : couleur '+c);b.onclick=()=>change(i,()=>{cr.look[ln.row.slot].c=c});sw.appendChild(b)}
      row.appendChild(sw)}
    // (pas de sélection au survol : la liste se redessine sous la souris et volerait la place à la manette)
    rowsEl.appendChild(row);
  });
  S.preview={cls:cr.cls,look:cloneLook(cr.look)};
}
function change(i,fn){cr.sel=i;fn();sfx('ui');render()}
$('crRandom').addEventListener('click',()=>{cr.look=randomLook();nameEl.value=pick(RUNNER_NAMES);sfx('ui');render()});
$('crClass').addEventListener('click',()=>{const g=cr.look.gabarit;cr.look=cloneLook(LOOKS[cr.cls]);cr.look.gabarit=g;sfx('ui');render()});
$('crBack').addEventListener('click',back);
$('crStart').addEventListener('click',start);
nameEl.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nameEl.blur()}});

// Manette et flèches (hors saisie du nom) : ↑↓ ligne, ←→ variante, X / Y couleur, A commencer, B retour.
export function creatorTick(){
  if(!creatorOpen())return;
  if(document.activeElement===nameEl)return;
  const L=lines();
  if(hit('pad:down','arrowdown')){cr.sel=(cr.sel+1)%L.length;render();return}
  if(hit('pad:up','arrowup')){cr.sel=(cr.sel-1+L.length)%L.length;render();return}
  const ln=L[cr.sel];
  if(hit('pad:left','arrowleft')&&ln.step)return change(cr.sel,()=>ln.step(-1));
  if(hit('pad:right','arrowright')&&ln.step)return change(cr.sel,()=>ln.step(1));
  if(hit('pad:x')&&ln.color)return change(cr.sel,()=>ln.color(-1));
  if(hit('pad:y')&&ln.color)return change(cr.sel,()=>ln.color(1));
  if(hit('pad:a','pad:start'))return start();
  if(hit('pad:b'))return back();
}
