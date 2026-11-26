import {rnd,pick} from '../core/util.js';
import {guy,G,S} from '../core/state.js';
import {touch,mouse,pad,act,actHeld} from '../core/input.js';
import {steer} from '../world/path.js';
import {sfx} from '../audio/sfx.js';
import {deleteSave} from './save.js';
import {PAL,WEAP,ET} from '../data/content.js';
import {los} from '../world/maps.js';
import {showDeath,showBanner,say,bleed,gib,addShake} from './flow.js';
/* ================= COMBAT ================= */
export function spawnEnemy(type,where){
  const T=ET[type],sp=S.map.spawns[where]||S.map.spawns.left;
  const e=guy({enemy:true,type,x:sp.x+rnd(-4,4),y:sp.y+rnd(-6,6),hp:T.hp,maxHp:T.hp,dmg:T.dmg,cols:PAL[T.cols],big:!!T.big,rep:T.rep,sp:T.sp,gun:T.gun||null,melee:type==='boss'?'cleaver':T.gun?null:'pipe',atkCd:rnd(.6,1.4),strafe:Math.random()<.5?1:-1});
  if(type==='boss'){e.name='Le Boucher';e.boss=true}
  S.ents.push(e);return e;
}
export const enemies=()=>S.ents.filter(e=>e.enemy&&!e.dead),hostile=()=>S.ents.some(e=>e.enemy&&!e.dead);
export function nearestEnemy(x,y,maxD){let b=null,bd=maxD;for(const e of S.ents){if(!e.enemy||e.dead)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
// gore: 0 none, 1 decapitate, 2 explode
export function applyHit(e,dmg,ang,kb,heavy,gore){
  if(e.dead)return;
  dmg=Math.round(dmg*rnd(.9,1.1));e.hp-=dmg;e.flash=.08;
  const armor=e.big&&(e.st==='wind'||e.st==='charge'||e.st==='chargeWind')&&!heavy;
  if(!armor){e.stun=e.big?(heavy?.3:.08):(heavy?.5:.26);e.st='hurt';e.vx=Math.cos(ang)*kb*(e.big?.35:1);e.vy=Math.sin(ang)*kb*(e.big?.35:1);if(heavy&&!e.big)e.vz=90}
  bleed(e.x,e.y,16,ang,Math.min(30,6+dmg));sfx(heavy?'heavy':'hit',{x:e.x});
  S.texts.push({x:e.x+rnd(-5,5),y:e.y,z:36+rnd(0,6),t:String(dmg),c:heavy?'#f3e600':'#ffffff',age:0,life:.6});
  S.hitstop=Math.max(S.hitstop,heavy?.07:.03);addShake(heavy?4:2);
  if(e.boss&&!e.summoned&&e.hp<e.maxHp/2){e.summoned=true;say(e,'Les gars ! Découpez-le !');spawnEnemy('thug','left');spawnEnemy('thug','right')}
  if(e.hp<=0){let g=gore||0;if(!g&&heavy&&Math.random()<.7)g=1;if(!g&&G.sandeT>0)g=1;if(g===1&&dmg>=45&&!e.big)g=2;kill(e,ang,g)}
}
export function kill(e,ang,gore){
  if(e.dead)return;
  e.dead=true;e.st='dead';e.t=0;e.f=Math.cos(ang)>=0?-1:1;e.vx=Math.cos(ang)*(e.big?60:140);e.vy=Math.sin(ang)*80;e.vz=70;e.poolR=0;e.burn=0;
  G.kills++;G.rep+=e.rep||3;bleed(e.x,e.y,18,ang,46,1.2);sfx(gore===2&&!e.big?'gib':'splat',{x:e.x});
  if(gore===2&&!e.big){e.gibbed=e.headless=e.armless=e.legless=true;gib(e,'head',ang);gib(e,'arm',ang);gib(e,'arm',ang);gib(e,'leg',ang);bleed(e.x,e.y,14,ang,70,1.4);e.spurt=1}
  else if(gore){e.headless=true;gib(e,'head',ang);if(Math.random()<.5){e.armless=true;gib(e,'arm',ang)}e.spurt=1.5}
  S.hitstop=Math.max(S.hitstop,.11);addShake(6);
  S.texts.push({x:e.x,y:e.y,z:48,t:'+'+(e.rep||3)+' REP',c:'#28f0e6',age:0,life:1});
  if(e.boss){showBanner('LE BOUCHER EST MORT','#ff3b30',2);S.pickups.push({k:'shard',x:e.x,y:e.y,z:8,vz:120,t:0})}
  const n=Math.random()<.25?2:1;for(let i=0;i<n;i++)S.pickups.push({k:i===1?'hp':'ed',x:e.x+rnd(-8,8),y:e.y+rnd(-6,6),z:8,vz:rnd(60,100),v:30+(Math.random()*60|0),t:0});
}
export function hurtPlayer(dmg,ang){
  const p=G.p;if(p.dead)return;
  if(p.inv>0){sfx('dodge');S.texts.push({x:p.x,y:p.y,z:40,t:'ESQUIVE',c:'#28f0e6',age:0,life:.6});return}
  if(G.impl.skin)dmg=Math.round(dmg*.8);
  sfx('hurt');p.hp-=dmg;p.flash=.1;p.stun=.16;p.st='hurt';p.vx=Math.cos(ang)*90;p.vy=Math.sin(ang)*60;p.inv=.3;G.hurtFx=.35;
  bleed(p.x,p.y,16,ang,10+dmg);addShake(4);S.hitstop=Math.max(S.hitstop,.05);
  if(G.impl.bio&&p.hp>0&&p.hp<p.maxHp*.25&&G.bioCd<=0){G.bioCd=45;p.hp=Math.min(p.maxHp,p.hp+45);S.texts.push({x:p.x,y:p.y,z:48,t:'BIOMONITEUR +45',c:'#7cff6b',age:0,life:1.2})}
  if(p.hp<=0){deleteSave();p.hp=0;p.dead=true;p.st='dead';p.f=Math.cos(ang)>=0?-1:1;bleed(p.x,p.y,18,ang,60,1.2);G.sandeT=0;sfx('flatline');showBanner('FLATLINE','#d4142e',3);S.timers.push({t:2,fn:showDeath})}
}
export function startAtk(){
  const p=G.p;p.combo=p.comboT>0?(p.combo+1)%3:0;p.comboT=.55;p.st='atk';p.t=0;p.hitDone=false;p.atkDur=p.combo===2?.32:.22;
  const sp=p.combo===2?150:70;p.vx=Math.cos(p.aim)*sp;p.vy=Math.sin(p.aim)*sp;
  sfx(G.cls==='edge'?'swing':'wire');
  if(G.cls==='edge')S.fx.push({k:'slash',x:p.x,y:p.y,z:18,a:p.aim,t:0,life:.15,big:p.combo===2,rev:p.combo===1});
  else S.fx.push({k:'wire',x:p.x,y:p.y,z:18,a:p.aim,t:0,life:.17,len:44,big:p.combo===2});
}
export function meleeHit(){
  const p=G.p,edge=G.cls==='edge',range=edge?28:42;let dmg=(edge?[18,18,34]:[13,13,26])[p.combo];if(G.sandeT>0)dmg*=1.5;let touched=false;
  for(const e of S.ents){if(!e.enemy||e.dead)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d>range)continue;let da=Math.abs(Math.atan2(dy,dx)-p.aim);if(da>Math.PI)da=Math.PI*2-da;
    if(da<1.2||d<10)touched=true,applyHit(e,dmg,Math.atan2(dy,dx),p.combo===2?180:70,p.combo===2,p.combo===2?1:0)}
  if(touched&&edge)sfx('shing');
}
export function fire(){
  const p=G.p,w=WEAP[G.weapon];if(G.reload>0||p.shootCd>0)return;
  if(G.mags[G.weapon]<=0){startReload();return}
  G.mags[G.weapon]--;sfx(G.weapon);p.shootCd=w.rate*(G.impl.smart?.85:1);
  const sp=w.spread*(G.impl.smart?.5:1),mx=p.x+Math.cos(p.aim)*14,my=p.y+Math.sin(p.aim)*14;
  for(let i=0;i<w.pel;i++){const a=p.aim+rnd(-sp,sp),s=w.spd*rnd(.9,1.05);S.bullets.push({x:mx,y:my,vx:Math.cos(a)*s,vy:Math.sin(a)*s,o:'p',dmg:w.dmg,life:w.pel>1?.35:1.2,age:0,kb:w.kb,pierce:w.pierce,sg:w.pel>1,gore:w.pel>1?2:w.pierce?1:0,heavy:w.dmg>=40||w.pel>1,hitL:[]})}
  S.fx.push({k:'muzzle',x:mx,y:my,a:p.aim,t:0,life:.06,big:w.pel>1||w.dmg>40});
  S.parts.push({k:'casing',x:p.x,y:p.y,z:18,vx:-Math.cos(p.aim)*rnd(20,50)+rnd(-20,20),vy:rnd(-15,15),vz:rnd(50,90),c:G.weapon==='shotgun'?'#c02020':'#d8b040',s:1});
  addShake(w.pel>1?4:w.dmg>40?3:1);
  if(w.pel>1){p.vx-=Math.cos(p.aim)*70;p.vy-=Math.sin(p.aim)*70}
  if(G.mags[G.weapon]<=0)startReload();
}
export function startReload(){const w=WEAP[G.weapon];if(G.reload>0||G.mags[G.weapon]>=w.mag)return;sfx('reload');G.reload=w.rl;G.reloadMax=w.rl}
export function cycleWeapon(){if(G.owned.length<2)return;const i=G.owned.indexOf(G.weapon);G.weapon=G.owned[(i+1)%G.owned.length];G.p.gun=G.weapon;G.reload=0;sfx('swap');S.texts.push({x:G.p.x,y:G.p.y,z:44,t:WEAP[G.weapon].name,c:'#f3e600',age:0,life:.7})}
export function doHack(n){
  const p=G.p,cost=[3,4,5][n];if(p.hackCd>0)return;
  if(G.ram<cost){sfx('empty');S.texts.push({x:p.x,y:p.y,z:44,t:'RAM INSUFFISANTE',c:'#28f0e6',age:0,life:.7});p.hackCd=.3;return}
  const tx=p.x+Math.cos(p.aim)*80,ty=p.y+Math.sin(p.aim)*80;const t=nearestEnemy(tx,ty,140)||nearestEnemy(p.x,p.y,260);
  if(!t){sfx('empty');S.texts.push({x:p.x,y:p.y,z:44,t:'AUCUNE CIBLE',c:'#28f0e6',age:0,life:.7});p.hackCd=.3;return}
  G.ram-=cost;p.hackCd=.55;p.st='hack';p.t=0;sfx('link');
  S.fx.push({k:'link',a:p,b:t,t:0,life:.35,c:['#28f0e6','#ff8a1a','#7cff6b'][n]});
  S.timers.push({t:.33,fn:()=>{
    if(t.dead)return;const ang=Math.atan2(t.y-p.y,t.x-p.x);sfx('hack'+(n+1),{x:t.x});
    if(n===0){S.texts.push({x:t.x,y:t.y,z:50,t:'COURT-CIRCUIT',c:'#28f0e6',age:0,life:.8});for(let i=0;i<18;i++)S.parts.push({k:'spark',x:t.x,y:t.y,z:rnd(8,28),vx:rnd(-90,90),vy:rnd(-40,40),vz:rnd(20,120),c:pick(['#28f0e6','#ffffff']),life:.4});applyHit(t,34,ang,20,false,0);if(!t.dead){t.stun=1.1;t.st='hurt'}}
    if(n===1){S.texts.push({x:t.x,y:t.y,z:50,t:'SURCHAUFFE',c:'#ff8a1a',age:0,life:.8});t.burn=6;t.burnAcc=0}
    if(n===2){S.texts.push({x:t.x,y:t.y,z:50,t:'CONTAGION',c:'#7cff6b',age:0,life:.8});applyHit(t,22,ang,30,false,0);
      for(const o of enemies())if(o!==t&&Math.hypot(o.x-t.x,o.y-t.y)<90){S.fx.push({k:'link',a:t,b:o,t:0,life:.25,c:'#7cff6b'});applyHit(o,16,Math.atan2(o.y-t.y,o.x-t.x),30,false,0)}}
  }});
}

/* ================= INPUT -> ACTIONS ================= */
export function autoInput(){
  const p=G.p,inp={mx:0,my:0};const es=enemies();if(!es.length)return inp;
  let t=es[0],bd=1e9;for(const e of es){const d=Math.hypot(e.x-p.x,e.y-p.y)+(e.boss?-30:0);if(d<bd){bd=d;t=e}}
  const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1;inp.aim=Math.atan2(dy,dx);
  const close=es.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<60).length;
  const threat=es.find(e=>(e.st==='wind'||e.st==='chargeWind')&&Math.hypot(e.x-p.x,e.y-p.y)<(e.boss?90:36)&&e.t<.25)||es.find(e=>e.st==='aim'&&e.t<.2&&los(e.x,e.y,p.x,p.y));
  if(threat&&p.dashCd<=0&&Math.random()<.75){inp.dash=true;const a=Math.atan2(p.y-threat.y,p.x-threat.x)+(Math.random()<.5?1.3:-1.3);inp.mx=Math.cos(a);inp.my=Math.sin(a);return inp}
  if(G.cls==='edge'&&G.sandeCd<=0&&G.sandeT<=0&&(close>=2||p.hp<p.maxHp*.45||t.boss))inp.sande=true;
  if(G.cls==='net'&&p.hackCd<=0){if(G.ram>=5&&close>=2)inp.h3=true;else if(G.ram>=4&&!t.burn&&t.hp>30)inp.h2=true;else if(G.ram>=7)inp.h1=true}
  const range=G.cls==='edge'?22:34;
  if(d>range+24&&los(p.x,p.y,t.x,t.y)&&(t.gun||d>100||t.boss)){
    inp.fire=true;
    if(G.owned.includes('shotgun')&&d<90&&G.weapon!=='shotgun')inp.swap='shotgun';
    else if(G.owned.includes('revolver')&&d>=90&&G.weapon!=='revolver')inp.swap='revolver';
    else if(G.owned.includes('smg')&&!G.owned.includes('revolver')&&d>=90&&G.weapon!=='smg')inp.swap='smg';
    const perp=inp.aim+Math.PI/2*(G.strafe||1);if(Math.random()<.01)G.strafe=-(G.strafe||1);
    if(t.boss&&d<70){inp.mx=-dx/d;inp.my=-dy/d}else if(G.reload>0||d<120&&t.gun){inp.mx=Math.cos(perp);inp.my=Math.sin(perp)}else if(d>170){[inp.mx,inp.my]=steer(p,t.x,t.y)}
    return inp}
  if(d<range)inp.atk=true;else{[inp.mx,inp.my]=steer(p,t.x,t.y)}
  return inp;
}
export function readInput(){
  if(G.auto&&hostile())return autoInput();
  // Commandes réassignables (options) ; le stick gauche de la manette s'ajoute comme le joystick tactile.
  let mx=(actHeld('right')?1:0)-(actHeld('left')?1:0)+touch.x+pad.x,my=(actHeld('down')?1:0)-(actHeld('up')?1:0)+touch.y+pad.y;
  const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
  const inp={mx,my,atk:act('melee'),fire:actHeld('fire'),dash:act('dash'),sande:act('special'),h1:act('hack1'),h2:act('hack2'),h3:act('hack3'),use:act('use'),reload:act('reload'),cycle:act('cycle')};
  if(pad.connected&&G.time-pad.aimT<.4&&pad.aim!==null){inp.aim=pad.aim}
  else if(G.time-mouse.t<3&&!touch.on){const wx=mouse.sx+S.cam.x,wy=mouse.sy+S.cam.y+14;inp.aim=Math.atan2(wy-G.p.y,wx-G.p.x)}
  else{const t=nearestEnemy(G.p.x,G.p.y,240);if(t)inp.aim=Math.atan2(t.y-G.p.y,t.x-G.p.x);else if(mx||my)inp.aim=Math.atan2(my,mx)}
  return inp;
}
