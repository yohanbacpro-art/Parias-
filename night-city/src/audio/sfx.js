// Sons synthétisés en direct (Web Audio) : aucun fichier, rien à télécharger.
// Chaque son est une petite recette : bruit filtré + oscillateur, avec enveloppe.
// sfx(nom, {x, slow, vol}) — x : position dans le monde, pour le panoramique gauche/droite ;
// slow : son plus grave et plus long (ennemis pendant le Sandevistan).
import {OPT} from '../core/options.js';
import {S} from '../core/state.js';
import {W} from '../core/util.js';

let ac=null,master=null,noise=null;
const last={};
export function unlockAudio(){
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
    master=ac.createGain();master.gain.value=OPT.volume;master.connect(comp);comp.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
}
export function setVolume(v){OPT.volume=v;if(master)master.gain.setTargetAtTime(v,ac.currentTime,.02)}
export const audioState=()=>ac?ac.state:'absent';

// --- briques ---
function env(g,t,a,dur,peak){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+dur)}
function N(out,t,o){// bruit filtré
  const s=ac.createBufferSource();s.buffer=noise;s.loop=true;
  const f=ac.createBiquadFilter();f.type=o.type||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(o.f0,t);if(o.f1)f.frequency.exponentialRampToValueAtTime(o.f1,t+o.d);
  const g=ac.createGain();env(g,t,o.a||.002,o.d,o.g);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*.5);s.stop(t+o.d+.05);
}
function T(out,t,o){// oscillateur
  const s=ac.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f0,t);if(o.f1)s.frequency.exponentialRampToValueAtTime(o.f1,t+o.d);
  const g=ac.createGain();env(g,t,o.a||.002,o.d,o.g);s.connect(g);g.connect(out);s.start(t);s.stop(t+o.d+.05);
}
// --- recettes ---  (n : bruit, t : ton ; d : durée, g : gain, f0→f1 : fréquence)
const R={
  pistol:  [['n',{f0:2200,f1:500,d:.12,g:.7,q:.8}],['t',{f0:150,f1:55,d:.1,g:.6}]],
  smg:     [['n',{f0:2800,f1:900,d:.07,g:.45,q:.9}],['t',{f0:190,f1:80,d:.06,g:.35}]],
  shotgun: [['n',{type:'lowpass',f0:3600,f1:250,d:.38,g:1}],['t',{f0:95,f1:32,d:.28,g:.9}],['n',{type:'highpass',f0:3000,d:.025,g:.35},.3],['n',{type:'highpass',f0:2400,d:.03,g:.35},.4]],
  revolver:[['n',{f0:3800,f1:600,d:.2,g:.9,q:.7}],['t',{f0:130,f1:38,d:.24,g:.9}],['n',{type:'lowpass',f0:900,d:.45,g:.18},.03]],
  eshot:   [['n',{f0:1500,f1:400,d:.11,g:.38,q:.8}],['t',{f0:120,f1:50,d:.09,g:.3}]],
  ric:     [['t',{w:'triangle',f0:2600,f1:1300,d:.05,g:.1}],['n',{type:'highpass',f0:4000,d:.03,g:.12}]],
  swing:   [['n',{f0:500,f1:2600,d:.13,g:.32,q:1.6,a:.02}]],
  eswing:  [['n',{f0:350,f1:1400,d:.16,g:.26,q:1.4,a:.03}]],
  shing:   [['t',{w:'square',f0:1900,f1:2700,d:.07,g:.07}],['n',{type:'highpass',f0:6000,d:.12,g:.22}]],
  wire:    [['t',{w:'sawtooth',f0:700,f1:3200,d:.11,g:.1}],['n',{type:'highpass',f0:5000,d:.09,g:.14}]],
  hit:     [['t',{f0:170,f1:70,d:.08,g:.7}],['n',{type:'lowpass',f0:1300,d:.07,g:.5}]],
  heavy:   [['t',{f0:130,f1:40,d:.16,g:.95}],['n',{type:'lowpass',f0:1000,f1:300,d:.16,g:.7}]],
  splat:   [['n',{type:'lowpass',f0:800,f1:180,d:.28,g:.85}],['t',{f0:95,f1:38,d:.2,g:.55}],['n',{f0:2500,d:.06,g:.25,q:2},.05]],
  gib:     [['n',{type:'lowpass',f0:600,f1:150,d:.35,g:.9}],['n',{f0:350,d:.2,g:.5,q:3},.06],['t',{f0:70,f1:30,d:.3,g:.6}]],
  hurt:    [['t',{w:'square',f0:230,f1:85,d:.16,g:.18}],['n',{type:'lowpass',f0:1600,d:.13,g:.55}]],
  dodge:   [['t',{f0:1300,f1:1900,d:.07,g:.12}]],
  dash:    [['n',{f0:1400,f1:350,d:.16,g:.32,q:1.2,a:.01}]],
  sandeOn: [['t',{w:'sawtooth',f0:900,f1:55,d:.65,g:.22}],['n',{type:'lowpass',f0:2500,f1:150,d:.55,g:.3}],['t',{f0:55,d:.9,g:.25,a:.1}]],
  sandeOff:[['t',{w:'sawtooth',f0:70,f1:800,d:.35,g:.16}]],
  hack1:   [['t',{w:'square',f0:400,f1:1800,d:.22,g:.09}],['n',{type:'highpass',f0:3500,d:.2,g:.2},.1]],
  hack2:   [['n',{f0:900,d:.5,g:.28,q:4}],['t',{w:'sawtooth',f0:140,f1:320,d:.45,g:.1}]],
  hack3:   [['t',{w:'square',f0:800,d:.05,g:.09}],['t',{w:'square',f0:1250,d:.05,g:.09},.07],['t',{w:'square',f0:600,d:.08,g:.09},.14]],
  link:    [['t',{w:'square',f0:2000,f1:600,d:.12,g:.05}]],
  reload:  [['n',{type:'highpass',f0:3800,d:.03,g:.3}],['n',{type:'highpass',f0:2600,d:.04,g:.3},.14]],
  cock:    [['n',{type:'highpass',f0:3000,d:.04,g:.35}],['t',{w:'square',f0:900,d:.02,g:.05},.03]],
  empty:   [['t',{w:'square',f0:1200,d:.025,g:.07}]],
  swap:    [['n',{type:'highpass',f0:3000,d:.03,g:.22}],['t',{f0:600,d:.03,g:.08},.02]],
  coin:    [['t',{w:'square',f0:1300,d:.05,g:.07}],['t',{w:'square',f0:1950,d:.08,g:.07},.05]],
  heal:    [['t',{f0:600,f1:950,d:.18,g:.13}]],
  shard:   [['t',{w:'triangle',f0:900,d:.1,g:.13}],['t',{w:'triangle',f0:1350,d:.1,g:.13},.09],['t',{w:'triangle',f0:1800,d:.25,g:.13},.18]],
  warn:    [['t',{f0:1500,d:.045,g:.06}]],
  charge:  [['t',{w:'sawtooth',f0:75,f1:48,d:.6,g:.28}],['n',{type:'lowpass',f0:500,d:.5,g:.25}]],
  wave:    [['t',{w:'sawtooth',f0:110,d:.5,g:.14,a:.05}],['t',{w:'sawtooth',f0:82,d:.6,g:.14,a:.05},.2]],
  door:    [['n',{type:'lowpass',f0:700,f1:200,d:.3,g:.18,a:.03}]],
  ui:      [['t',{w:'square',f0:950,d:.025,g:.045}]],
  flatline:[['t',{f0:880,d:1.8,g:.16,a:.01}]],
};
// Intervalle minimal entre deux occurrences d'un même son (ms) : évite les murs de bruit.
const GAP={hit:35,heavy:40,ric:45,warn:120,splat:60,eshot:30,coin:40,link:60,empty:120};
// Compteur d'appels par son (épreuves automatiques et réglages).
export const sfxStats={};
export function sfx(name,o={}){
  sfxStats[name]=(sfxStats[name]||0)+1;
  if(!ac||ac.state!=='running'||OPT.volume<=0)return;const r=R[name];if(!r)return;
  const now=performance.now();if(GAP[name]&&now-(last[name]||0)<GAP[name])return;last[name]=now;
  let vol=o.vol??1,pan=0;
  if(o.x!==undefined&&S.cam){const sx=o.x-S.cam.x-W/2;pan=Math.max(-1,Math.min(1,sx/(W/2)))*.6;if(Math.abs(sx)>W*.75)vol*=.5}
  const k=o.slow?.62:1,t0=ac.currentTime+.005;
  let out=ac.createGain();out.gain.value=vol;
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;out.connect(p);p.connect(master)}else out.connect(master);
  for(const [kind,p,delay] of r){const q=Object.assign({},p,{f0:p.f0*k,f1:p.f1&&p.f1*k,d:p.d/k});const t=t0+(delay||0)/k;kind==='n'?N(out,t,q):T(out,t,q)}
}
