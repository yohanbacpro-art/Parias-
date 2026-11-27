import {W,H,rnd,clamp,pick,BLOOD} from '../core/util.js';
import {G,S} from '../core/state.js';
import {touch,mouse,act} from '../core/input.js';
import {steer} from '../world/path.js';
import {sfx} from '../audio/sfx.js';
import {WEAP} from '../data/content.js';
import {drawGib} from '../render/characters.js';
import {solidAt,move,los} from '../world/maps.js';
import {openDialog} from '../dialog/dialogs.js';
import {goMap,showBanner,say,bleed,stamp,pool,addShake} from './flow.js';
import {applyHit,kill,hurtPlayer,startAtk,meleeHit,fire,startReload,cycleWeapon,doHack,readInput,hostile} from './combat.js';
import {syncAuto} from '../ui.js';
/* ================= UPDATE ================= */
export function updatePlayer(dt){
  const p=G.p;p.anim+=dt;p.flash-=dt;
  if(p.dead){move(p,p.vx*dt,p.vy*dt);p.vx*=.9;p.vy*=.9;return}
  const inp=readInput();
  if(inp.aim!==undefined)p.aim=inp.aim;p.f=Math.cos(p.aim)>=0?1:-1;
  p.inv=Math.max(0,p.inv-dt);p.dashCd-=dt;p.shootCd-=dt;p.comboT-=dt;p.hackCd-=dt;G.bioCd-=dt;
  if(G.reload>0){G.reload-=dt;if(G.reload<=0){G.reload=0;G.mags[G.weapon]=WEAP[G.weapon].mag;sfx('cock')}}
  if(G.cls==='net')G.ram=Math.min(G.maxRam,G.ram+dt*(G.impl.deck2?1.35:.9));
  const sMax=G.impl.sande2?6:4.5;
  if(G.sandeT>0){G.sandeT-=dt;if(G.sandeT<=0){sfx('sandeOff');showBanner('FIN SANDEVISTAN','#28f0e6',.7)}}else G.sandeCd-=dt;
  if(inp.swap&&G.owned.includes(inp.swap)){if(G.weapon!==inp.swap)sfx('swap');G.weapon=inp.swap;p.gun=inp.swap;G.reload=0}
  if(inp.cycle)cycleWeapon();if(inp.reload)startReload();
  if(p.stun>0){p.stun-=dt;move(p,p.vx*dt,p.vy*dt);p.vx*=.86;p.vy*=.86;if(p.stun<=0)p.st='idle';return}
  if(p.st==='dash'){p.t+=dt;move(p,p.vx*dt,p.vy*dt);if(p.t>.16){p.st='idle';p.vx*=.2;p.vy*=.2}return}
  if(inp.dash&&p.dashCd<=0&&p.st!=='atk'){
    let dx=inp.mx,dy=inp.my;if(!dx&&!dy){dx=Math.cos(p.aim);dy=Math.sin(p.aim)}const l=Math.hypot(dx,dy)||1;
    sfx('dash');p.st='dash';p.t=0;p.vx=dx/l*300;p.vy=dy/l*300;p.inv=G.impl.kerenzikov?.28:.22;p.dashCd=G.impl.kerenzikov?.25:.45;
    for(let i=0;i<7;i++)S.parts.push({k:'dust',x:p.x,y:p.y,z:1,vx:-p.vx*rnd(.05,.2),vy:-p.vy*rnd(.05,.2),vz:rnd(5,25),c:'#6a6080',life:.35});return}
  if(inp.sande&&G.cls==='edge'&&G.sandeCd<=0&&G.sandeT<=0){sfx('sandeOn');G.sandeT=sMax;G.sandeCd=14;showBanner('SANDEVISTAN','#7cff6b',1);G.sandeFlash=.25}
  if(G.cls==='net'&&S.map.kind!=='interior'){if(inp.h1)doHack(0);else if(inp.h2)doHack(1);else if(inp.h3)doHack(2)}
  if(p.st==='atk'){p.t+=dt;move(p,p.vx*dt,p.vy*dt);p.vx*=.8;p.vy*=.8;if(!p.hitDone&&p.t>=.07){p.hitDone=true;meleeHit()}if(inp.atk)p.buf=true;
    if(p.t>=p.atkDur){p.st='idle';if(p.buf){p.buf=false;startAtk()}}return}
  if(p.st==='hack'){p.t+=dt;if(p.t>.22)p.st='idle';else return}
  if(inp.atk&&S.map.kind!=='interior'){startAtk();return}
  if(inp.fire&&S.map.kind!=='interior'&&(S.map.kind!=='street'||hostile()))fire();
  if(inp.mx||inp.my){move(p,inp.mx*92*dt,inp.my*92*dt);p.st='run'}else p.st='idle';
  if(Math.abs(p.vx)>1||Math.abs(p.vy)>1){move(p,p.vx*dt,p.vy*dt);p.vx*=.8;p.vy*=.8}
  G.near=null;
  if(!hostile()){
    let bd=1e9;
    for(const e of S.ents){if(!e.talk||(e.locked&&!(S.map.cleared&&G.shard)))continue;const r=e.range||24;const d=Math.hypot(e.x-p.x,(e.y-p.y)*1.3);if(d<r&&d<bd){bd=d;G.near=e}}
    for(const d2 of S.map.doors){if(p.x>d2.x-6&&p.x<d2.x+d2.w+6&&p.y>d2.y-14&&p.y<d2.y+d2.h+6)G.near={door:d2,x:d2.x+d2.w/2,y:d2.y+8,label:d2.label}}
    if(G.near&&inp.use){if(G.near.door){const d2=G.near.door;goMap(d2.to,d2.sx,d2.sy)}else openDialog(G.near.talk,G.near)}
  }
}
export function updateEnemy(e,dt){
  e.flash-=dt;e.anim+=dt;
  if(e.z>0||e.vz>0){e.vz-=420*dt;e.z+=e.vz*dt;if(e.z<=0){e.z=0;e.vz=0;if(e.dead){bleed(e.x,e.y,2,Math.atan2(e.vy,e.vx),12);addShake(2)}}}
  if(Math.abs(e.vx)>.5||Math.abs(e.vy)>.5){if(e.st!=='charge'){move(e,e.vx*dt,e.vy*dt);const k=Math.pow(.004,dt);e.vx*=k;e.vy*=k}}
  if(e.dead){e.t+=dt;
    if(e.z<=0){const mx=e.big?15:11;if(e.poolR<mx){const old=e.poolR|0;e.poolR+=dt*(e.headless?5:2.5);if((e.poolR|0)>old)pool(e.x+e.f*4,e.y,e.poolR|0,e.poolR<4?'#7a0010':'#5e000c')}}
    if(e.spurt>0){e.spurt-=dt;if(Math.random()<.6){const d=-e.f;S.parts.push({k:'blood',x:e.x+d*12,y:e.y,z:3,vx:d*rnd(20,80),vy:rnd(-20,20),vz:rnd(40,120),c:pick(BLOOD),s:1})}}
    return}
  if(e.burn>0){e.burn-=dt;e.burnAcc=(e.burnAcc||0)+dt*8;if(Math.random()<.5)S.parts.push({k:'fire',x:e.x+rnd(-4,4),y:e.y,z:rnd(4,26),vx:rnd(-8,8),vy:0,vz:rnd(20,40),c:pick(['#ff8a1a','#ffcf3a','#ff3a1a']),life:.45});
    if(e.burnAcc>=1){const d=e.burnAcc|0;e.burnAcc-=d;e.hp-=d;e.flash=.03;if(e.hp<=0)kill(e,Math.random()*6,0)}if(e.dead)return}
  if(e.stun>0){e.stun-=dt;if(e.stun<=0)e.st='idle';return}
  const p=G.p,dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
  e.aim=Math.atan2(dy,dx);if(e.st!=='charge')e.f=dx>=0?1:-1;e.atkCd-=dt;
  if(e.st==='wind'){e.t-=dt;if(e.t<=0){const range=e.big?34:26;e.st='rec';e.t=e.big?.5:.32;
      S.fx.push({k:'swoosh',x:e.x,y:e.y,a:e.lockA,t:0,life:.12,big:e.big});sfx('eswing',{x:e.x,slow:G.sandeT>0});
      let da=Math.abs(Math.atan2(p.y-e.y,p.x-e.x)-e.lockA);if(da>Math.PI)da=Math.PI*2-da;
      if(Math.hypot(p.x-e.x,p.y-e.y)<range&&da<1.1)hurtPlayer(e.dmg,e.lockA);
      if(e.big){addShake(3);for(let i=0;i<8;i++)S.parts.push({k:'dust',x:e.x+Math.cos(e.lockA)*18,y:e.y+Math.sin(e.lockA)*10,z:1,vx:rnd(-40,40),vy:rnd(-20,20),vz:rnd(10,40),c:'#5a5050',life:.4})}}return}
  if(e.st==='chargeWind'){e.t-=dt;if(e.t<=0){e.st='charge';e.t=.55;e.vx=Math.cos(e.lockA)*290;e.vy=Math.sin(e.lockA)*290;e.hitP=false;e.f=Math.cos(e.lockA)>=0?1:-1}return}
  if(e.st==='charge'){e.t-=dt;const ox=e.x,oy=e.y;move(e,e.vx*dt,e.vy*dt);if(Math.random()<.5)S.parts.push({k:'dust',x:e.x,y:e.y,z:1,vx:rnd(-20,20),vy:rnd(-10,10),vz:rnd(5,20),c:'#5a5050',life:.3});
    if(!e.hitP&&Math.hypot(p.x-e.x,p.y-e.y)<16){e.hitP=true;hurtPlayer(35,e.lockA)}
    if(e.t<=0||(Math.abs(e.x-ox)<.1&&Math.abs(e.y-oy)<.1)){if(e.t>0){addShake(5);e.stun=.8;e.st='hurt';S.texts.push({x:e.x,y:e.y,z:50,t:'SONNÉ',c:'#f3e600',age:0,life:.8})}else e.st='rec';e.t=.7;e.vx=e.vy=0}return}
  if(e.st==='rec'){e.t-=dt;if(e.t<=0)e.st='idle';return}
  if(e.st==='aim'){e.t-=dt;e.aim=e.lockA;if(e.t<=0){e.burst=e.gun==='smg'?4:1;e.st='firing';e.t=0}return}
  if(e.st==='firing'){e.t-=dt;e.aim=e.lockA;if(e.t<=0){if(e.burst-->0){const a=e.lockA+rnd(-.08,.08);sfx('eshot',{x:e.x,slow:G.sandeT>0});S.bullets.push({x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*14,vx:Math.cos(a)*250,vy:Math.sin(a)*250,o:'e',dmg:e.dmg,life:2,age:0});
      S.fx.push({k:'muzzle',x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*14,a,t:0,life:.06});e.t=.09}else{e.st='rec';e.t=.45;e.atkCd=rnd(1.3,2.2)}}return}
  if(p.dead){e.st='idle';return}
  let tx,ty;
  if(e.gun){
    const want=130,perp=e.aim+Math.PI/2*e.strafe;tx=p.x-dx/d*want+Math.cos(perp)*40;ty=p.y-dy/d*want+Math.sin(perp)*30;
    if(Math.random()<.004)e.strafe*=-1;
    if(d<220&&d>40&&e.atkCd<=0&&los(e.x,e.y,p.x,p.y)){e.st='aim';e.t=e.gun==='smg'?.6:.5;e.lockA=e.aim;sfx('warn',{x:e.x});return}
  }else{
    const range=e.big?28:20;tx=p.x-dx/d*(range-6);ty=p.y-dy/d*(range-6);
    if(e.boss&&d>70&&d<200&&e.atkCd<=0&&Math.random()<.02){e.st='chargeWind';e.t=.7;e.lockA=e.aim;e.atkCd=2.4;sfx('charge',{x:e.x});say(e,'VIANDE !');return}
    if(d<range&&e.atkCd<=0){e.st='wind';e.t=e.big?.6:.42;e.lockA=e.aim;e.atkCd=e.big?1.5:rnd(1,1.6);sfx('warn',{x:e.x});return}
  }
  const mx=tx-e.x,my=ty-e.y,md=Math.hypot(mx,my);
  // Ligne droite si elle est libre (comme avant), sinon chemin autour du décor.
  if(md>3){const [ux,uy]=steer(e,tx,ty);move(e,ux*e.sp*dt,uy*e.sp*.85*dt);e.st='run'}else e.st='idle';
  for(const o of S.ents){if(o===e||!o.enemy||o.dead)continue;const ox=e.x-o.x,oy=e.y-o.y;if(Math.abs(ox)<12&&Math.abs(oy)<8)move(e,(ox>=0?1:-1)*24*dt,(oy>=0?1:-1)*18*dt)}
}
export function updateNpc(e,dt){e.anim+=dt;if(e.walker){e.x+=e.dir*e.sp*dt;e.f=e.dir;e.st='run';if(e.x>S.map.w+12)e.x=-12;if(e.x<-12)e.x=S.map.w+12}else if(e.gun&&G.p){e.aim=Math.atan2(G.p.y-e.y,G.p.x-e.x)*.2+Math.PI*.05;}}
export function updateParts(dt){
  for(let i=S.parts.length-1;i>=0;i--){const q=S.parts[i];
    if(q.k==='fire'||q.k==='spark'||q.k==='dust'){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt*.3;q.z+=q.vz*dt;if(q.k!=='fire')q.vz-=200*dt;if(q.z<0)q.z=0;if(q.life<=0)S.parts.splice(i,1);continue}
    q.vz-=380*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
    if(q.k==='gib'&&q.z>0&&Math.random()<.5)S.parts.push({k:'blood',x:q.x,y:q.y,z:q.z,vx:rnd(-10,10),vy:rnd(-5,5),vz:rnd(0,20),c:pick(BLOOD),s:1});
    if(q.z<=0){
      if(q.k==='gib'&&q.bounce>0){q.bounce--;q.z=0;q.vz=-q.vz*.35;q.vx*=.5;q.vy*=.5;stamp(q.x,q.y,'#7a0010',2);continue}
      if(q.k==='gib'){if(q.rig)S.stamps.push({rig:q.rig,part:q.part,x:q.x,y:q.y,r:q.r||0,f:q.vx<0?-1:1});else drawGib(S.dctx,q,q.x,q.y);pool(q.x,q.y+1,3,'#6e000e');S.parts.splice(i,1);continue}
      if(q.k==='casing'){S.dctx.fillStyle=q.c==='#c02020'?'#7a1818':'#8a7030';S.dctx.fillRect(q.x|0,q.y|0,q.c==='#c02020'?2:1,1);S.parts.splice(i,1);continue}
      stamp(q.x,q.y,q.c,q.s,q.vx);S.parts.splice(i,1)}
  }
}
export function updateBullets(dt,edt){
  for(let i=S.bullets.length-1;i>=0;i--){const b=S.bullets[i],d=b.o==='p'?dt:edt;b.x+=b.vx*d;b.y+=b.vy*d;b.life-=d;b.age+=d;
    let gone=b.life<=0||b.x<0||b.x>S.map.w||b.y<0||b.y>S.map.h;
    if(!gone&&solidAt(b.x,b.y,true)){gone=true;sfx('ric',{x:b.x});for(let k=0;k<4;k++)S.parts.push({k:'spark',x:b.x,y:b.y,z:14,vx:rnd(-50,50)-b.vx*.1,vy:rnd(-20,20)-b.vy*.1,vz:rnd(10,70),c:'#ffe08a',life:.25})}
    if(!gone){
      if(b.o==='p'){for(const e of S.ents){if(!e.enemy||e.dead||b.hitL.includes(e))continue;const r=e.big?9:7;if(Math.abs(e.y-b.y)<r&&Math.abs(e.x-b.x)<r){
            const close=!b.sg||b.age<.12;applyHit(e,b.dmg*(b.sg&&close?1.4:1),Math.atan2(b.vy,b.vx),b.kb,b.heavy,close?b.gore:0);b.hitL.push(e);if(!b.pierce){gone=true;break}}}}
      else{const p=G.p;if(!p.dead&&Math.abs(p.y-b.y)<6&&Math.abs(p.x-b.x)<6){hurtPlayer(b.dmg,Math.atan2(b.vy,b.vx));gone=true}}
    }
    if(gone)S.bullets.splice(i,1)}
}
export function updatePickups(dt){
  const p=G.p;
  for(let i=S.pickups.length-1;i>=0;i--){const q=S.pickups[i];q.t+=dt;
    if(q.z>0||q.vz>0){q.vz-=300*dt;q.z=Math.max(0,q.z+q.vz*dt);if(q.z===0)q.vz=0}
    const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy)||1;
    if(q.t>.5&&d<50&&!p.dead&&q.k!=='shard'){q.x+=dx/d*170*dt;q.y+=dy/d*170*dt}
    if(q.t>.5&&d<(q.k==='shard'?16:8)&&!p.dead){
      if(q.k==='ed'){sfx('coin');G.eddies+=q.v;S.texts.push({x:p.x,y:p.y,z:40,t:'+'+q.v+' €$',c:'#f3e600',age:0,life:.7})}
      else if(q.k==='hp'){sfx('heal');p.hp=Math.min(p.maxHp,p.hp+20);S.texts.push({x:p.x,y:p.y,z:40,t:'+20 PV',c:'#7cff6b',age:0,life:.7})}
      else{sfx('shard');G.shard=true;G.q=3;showBanner('ÉCLAT DE DONNÉES RÉCUPÉRÉ','#28f0e6',1.8)}
      S.pickups.splice(i,1)}
  }
}
export function update(dt){
  G.time+=dt;const slow=G.sandeT>0?.18:1,edt=dt*slow;
  updatePlayer(dt);
  for(const e of S.ents){if(e.enemy)updateEnemy(e,edt);else if(!e.player)updateNpc(e,e.walker?edt:dt)}
  updateBullets(dt,edt);updateParts(G.sandeT>0?dt*.35:dt);updatePickups(dt);
  for(let i=S.fx.length-1;i>=0;i--){S.fx[i].t+=dt;if(S.fx[i].t>=S.fx[i].life)S.fx.splice(i,1)}
  for(let i=S.texts.length-1;i>=0;i--){S.texts[i].age+=dt;if(S.texts[i].age>=S.texts[i].life)S.texts.splice(i,1)}
  for(let i=S.timers.length-1;i>=0;i--){S.timers[i].t-=dt;if(S.timers[i].t<=0){const f=S.timers[i].fn;S.timers.splice(i,1);f()}}
  const p=G.p;S.ghostT-=dt;
  if((G.sandeT>0||p.st==='dash')&&S.ghostT<=0&&!p.dead){S.ghostT=.03;S.ghosts.push(Object.assign({},p,{life:G.sandeT>0?.32:.18,age:0,gc:pick(['#28f0e6','#ff2fa8','#7cff6b'])}))}
  for(let i=S.ghosts.length-1;i>=0;i--){S.ghosts[i].age+=dt;if(S.ghosts[i].age>=S.ghosts[i].life)S.ghosts.splice(i,1)}
  const look=G.time-mouse.t<3&&!G.auto&&!touch.on,lookX=look?(mouse.sx-W/2)*.15:0,lookY=look?(mouse.sy-H/2)*.15:0;
  const tx=clamp(p.x-W/2+lookX,0,Math.max(0,S.map.w-W)),ty=clamp(p.y-H/2-14+lookY,0,Math.max(0,S.map.h-H));
  S.cam.x+=(tx-S.cam.x)*Math.min(1,dt*6);S.cam.y+=(ty-S.cam.y)*Math.min(1,dt*6);
  S.shake=Math.max(0,S.shake-dt*18);G.hurtFx=Math.max(0,G.hurtFx-dt);G.sandeFlash=Math.max(0,G.sandeFlash-dt);
  if(S.banner){S.banner.age+=dt;if(S.banner.age>=S.banner.life)S.banner=null}
  for(const r of S.rain){r.y+=r.s*dt*slow;r.x-=r.s*.25*dt*slow;if(r.y>H){r.y=-6;r.x=rnd(0,W+60)}}
  if(S.scene&&S.scene.logic)S.scene.logic(dt); // logique propre à la carte : voir src/scenes/
  if(act('auto')){G.auto=!G.auto;sfx('ui');syncAuto()}
}
