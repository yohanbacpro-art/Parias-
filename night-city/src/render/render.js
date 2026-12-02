import {rigFor,drawRigWeapon} from './rigs.js';
import {W,H,rnd,clamp,PF,PF16} from '../core/util.js';
import {G,S} from '../core/state.js';
import {touch,mouse} from '../core/input.js';
import {WEAP} from '../data/content.js';
import {drawChar,shadow,drawGib} from './characters.js';
import {solidAt} from '../world/maps.js';
// Rendu. Deux cibles :
//  - le monde, dessiné dans des Phaser.Graphics via PixelCtx (couches triées par profondeur par Phaser) ;
//  - la surcouche écran (textes, néons de dégâts, pluie, vignettes, HUD), dessinée en Canvas 2D dans
//    une CanvasTexture Phaser, parce qu'elle repose sur la police pixel et les dégradés.
// L'ordre d'empilement est celui de la version d'origine.
// `ctx` désigne la cible en cours : le code de dessin d'origine s'en sert tel quel.
let ctx=null;
export function txt(s,x,y,c,al){ctx.font=PF;ctx.textAlign=al||'left';ctx.textBaseline='top';ctx.fillStyle='#000';ctx.fillText(s,x+1,y+1);ctx.fillStyle=c;ctx.fillText(s,x,y)}

// Couche basse : objets au sol, corps, ombres, images fantômes du dash et du Sandevistan.
export function drawLow(c){
  ctx=c;
  for(const q of S.pickups){const y=q.y-q.z-(Math.sin(q.t*6)>0?1:0);shadow(ctx,q.x,q.y,6);
    if(q.k==='ed'){ctx.fillStyle='#f3e600';ctx.fillRect(q.x-2|0,y-4|0,5,3);ctx.fillStyle='#7a6a00';ctx.fillRect(q.x-1|0,y-3|0,3,1)}
    else if(q.k==='hp'){ctx.fillStyle='#7cff6b';ctx.fillRect(q.x-1|0,y-6|0,2,6);ctx.fillRect(q.x-3|0,y-4|0,6,2)}
    else{ctx.shadowColor='#28f0e6';ctx.shadowBlur=8;ctx.fillStyle='#28f0e6';ctx.fillRect(q.x-3|0,y-6|0,6,4);ctx.shadowBlur=0;ctx.fillStyle='#ffffff';ctx.fillRect(q.x-2|0,y-5|0,2,1)}}
  for(const e of S.ents)if(e.dead&&!e.invisible&&!rigFor(e))drawChar(ctx,e,Math.round(e.x),Math.round(e.y-e.z),null);
  for(const e of S.ents)if(!e.dead&&!e.invisible)shadow(ctx,e.x,e.y,e.big?18:13-Math.min(6,e.z/4));
  for(const gh of S.ghosts){if(rigFor(gh))continue;ctx.globalAlpha=(1-gh.age/gh.life)*.5;drawChar(ctx,gh,Math.round(gh.x),Math.round(gh.y),gh.gc)}ctx.globalAlpha=1;
}
// Un personnage vivant, dans son propre Graphics trié à sa profondeur au sol.
// rv : le pantin de ce personnage s'il en a un (le corps est alors une image, on ne dessine que l'arme et les signaux).
export function drawEntity(c,e,rv){
  ctx=c;const X=Math.round(e.x),Y=Math.round(e.y-e.z);
  if(e.st==='aim'||(e.st==='firing'&&e.burst>0)){ctx.globalAlpha=.55;ctx.fillStyle='#ff2a2a';const a=e.lockA;for(let i=16;i<220;i+=2){const lx=e.x+Math.cos(a)*i,ly=e.y+Math.sin(a)*i;if(solidAt(lx,ly,true))break;ctx.fillRect(lx|0,(ly-16)|0,1,1)}ctx.globalAlpha=1}
  if(e.st==='chargeWind'){ctx.globalAlpha=.35;ctx.fillStyle='#ff2a2a';for(let i=10;i<160;i+=3)ctx.fillRect(e.x+Math.cos(e.lockA)*i-1|0,e.y+Math.sin(e.lockA)*i-1|0,3,3);ctx.globalAlpha=1}
  if(rv)drawRigWeapon(ctx,e,rv);else drawChar(ctx,e,X,Y,e.flash>0?'#ffffff':null);
  if(e.enemy){const hy=Y-(e.big?44:38);
    if((e.st==='wind'||e.st==='aim'||e.st==='chargeWind')&&Math.sin(G.time*40)>-.3){ctx.fillStyle='#ff3b30';ctx.fillRect(X-1,hy-8,2,5);ctx.fillRect(X-1,hy-2,2,1)}
    if(e.hp<e.maxHp&&!e.boss){const w=14;ctx.fillStyle='#2a0a10';ctx.fillRect(X-w/2,hy+2,w,2);ctx.fillStyle='#ff2a4a';ctx.fillRect(X-w/2,hy+2,Math.max(0,w*e.hp/e.maxHp)|0,2)}}
}
// Couche haute (au-dessus des décors, sous le premier plan) : particules, balles, effets de coups.
export function drawHigh(c){
  ctx=c;
  for(const q of S.parts){const x=q.x,y=q.y-q.z;
    if(q.k==='gib'){if(!q.rig)drawGib(ctx,q,x,y);continue}// morceaux de pantin : des images, gérées par la scène
    if(q.k==='fire'||q.k==='spark'||q.k==='dust'){ctx.globalAlpha=Math.max(0,q.life*2.5);ctx.fillStyle=q.c;ctx.fillRect(x|0,y|0,1,q.k==='fire'?2:1);ctx.globalAlpha=1;continue}
    ctx.fillStyle=q.c;ctx.fillRect(x|0,y|0,q.s,q.s)}
  for(const b of S.bullets){const y=b.y-16,sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;ctx.fillStyle=b.o==='p'?'#fff4a0':'#ff6a3a';for(let i=0;i<5;i++){ctx.globalAlpha=1-i*.18;ctx.fillRect(b.x-ux*i|0,y-uy*i|0,1,1)}ctx.globalAlpha=1}
  for(const f of S.fx)drawFx(f);
}
// Surcouche écran, en Canvas 2D. (cx, cy) : défilement caméra de cette image, tremblement compris.
export function drawOverlay(c,cx,cy){
  ctx=c;ctx.clearRect(0,0,W,H);
  ctx.save();ctx.translate(-cx,-cy);
  for(const t of S.texts){const k=t.age/t.life,x=t.x,y=t.y-t.z-k*12;
    if(t.bubble){ctx.font=PF;const w=ctx.measureText(t.t).width+6;ctx.fillStyle='rgba(10,8,20,.88)';ctx.fillRect(x-w/2|0,y-2|0,w|0,11);txt(t.t,x|0,y|0,t.c,'center')}
    else{ctx.globalAlpha=1-Math.max(0,k-.6)*2.5;txt(t.t,x|0,y|0,t.c,'center');ctx.globalAlpha=1}}
  if(G.near&&G.mode==='play'){const e=G.near;const x=e.x,y=e.door?e.y-28:e.y-(e.invisible?34:e.big?52:46);const lab='[E] '+(e.door?e.label:e.talk==='taxi'?'TAXI':e.talk==='yuki'||e.talk==='doc'?'PARLER / ACHETER':'PARLER');ctx.font=PF;const w=ctx.measureText(lab).width+6;
    ctx.fillStyle='rgba(10,8,20,.88)';ctx.fillRect(x-w/2|0,y-1|0,w|0,11);txt(lab,x|0,y|0,'#f3e600','center')}
  ctx.restore();
  const map=S.map;
  if(map.rain){ctx.fillStyle='rgba(140,150,255,.33)';for(const r of S.rain)ctx.fillRect(r.x|0,r.y|0,1,r.l|0)}
  if(map.dust){ctx.fillStyle='rgba(255,200,180,.22)';for(let i=0;i<34;i++){const x=(i*53+G.time*6*(i%3+1))%W,y=(i*37+Math.sin(G.time+i)*6)%(H-20)+10;ctx.fillRect(x|0,y|0,1,1)}}
  if(map.kind!=='street'){const g=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  if(G.sandeT>0){ctx.fillStyle='rgba(40,255,160,.07)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<H;y+=2)ctx.fillRect(0,y,W,1)}
  if(G.sandeFlash>0){ctx.fillStyle=`rgba(200,255,230,${G.sandeFlash*1.6})`;ctx.fillRect(0,0,W,H)}
  if(G.hurtFx>0){const g=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.9);g.addColorStop(0,'rgba(180,0,20,0)');g.addColorStop(1,`rgba(180,0,20,${G.hurtFx*1.6})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  drawHUD();
  if(G.time-mouse.t<3&&!touch.on&&G.mode==='play'&&map.kind!=='interior'){const x=mouse.sx|0,y=mouse.sy|0;ctx.fillStyle='#f3e600';ctx.fillRect(x-5,y,3,1);ctx.fillRect(x+3,y,3,1);ctx.fillRect(x,y-5,1,3);ctx.fillRect(x,y+3,1,3)}
}
export function drawFx(f){
  const k=f.t/f.life,X=f.x,Y=f.y-(f.z||16);
  if(f.k==='slash'){const r=f.big?24:17,n=f.big?26:18;ctx.globalAlpha=1-k;
    for(let i=0;i<n;i++){const s=i/(n-1);if(s>Math.min(1,k*3))break;let o=-1.3+2.6*s;if(f.rev)o=-o;const a=f.a+o,px=X+Math.cos(a)*r,py=Y+Math.sin(a)*r*.75;
      ctx.fillStyle=f.big?'#ff3b5a':'#f3e600';ctx.fillRect(px|0,py|0,2,2);ctx.fillStyle='#ffffff';ctx.fillRect((px-Math.cos(a))|0,(py-Math.sin(a))|0,1,1)}ctx.globalAlpha=1;return}
  if(f.k==='swoosh'){const r=f.big?22:15;ctx.globalAlpha=(1-k)*.8;ctx.fillStyle='#ffb0a0';for(let i=0;i<12;i++){const a=f.a-1+2*i/11;ctx.fillRect((X+Math.cos(a)*r)|0,(Y+Math.sin(a)*r*.7)|0,1,1)}ctx.globalAlpha=1;return}
  if(f.k==='wire'){ctx.globalAlpha=1-k;ctx.fillStyle='#28f0e6';const L=f.len*Math.min(1,k*4),ux=Math.cos(f.a),uy=Math.sin(f.a);for(let i=0;i<L;i++){const w=Math.sin(i*.45+f.t*60)*(f.big?3:1.5)*(1-k);ctx.fillRect((X+ux*i-uy*w)|0,(Y+uy*i+ux*w)|0,1,1)}ctx.fillStyle='#ffffff';ctx.fillRect((X+ux*L)|0,(Y+uy*L)|0,2,1);ctx.globalAlpha=1;return}
  if(f.k==='muzzle'){const ux=Math.cos(f.a),uy=Math.sin(f.a),y=f.y-16,s=f.big?5:3;ctx.fillStyle='#fff4a0';ctx.fillRect((f.x+ux*2-s/2)|0,(y+uy*2-s/2)|0,s,s);ctx.fillStyle='#ffb000';for(let i=2;i<(f.big?10:6);i++)ctx.fillRect((f.x+ux*i)|0,(y+uy*i)|0,1,1);return}
  if(f.k==='link'){const ax=f.a.x,ay=f.a.y-26,bx=f.b.x,by=f.b.y-f.b.z-24;ctx.fillStyle=f.c;const n=30;for(let i=0;i<n;i++){if(i/n>k*3)break;if((i+(f.t*60|0))%3===0)continue;const s=i/n;ctx.fillRect((ax+(bx-ax)*s)|0,(ay+(by-ay)*s+Math.sin(s*9+f.t*50)*2)|0,1,1)}
    if(k>.5)for(let i=0;i<4;i++)ctx.fillRect((bx+rnd(-6,6))|0,(by+rnd(-6,6))|0,rnd(2,5)|0,1)}
}
export function objective(){
  if(S.map.fight)return 'COMBAT DE RUE · TYGER CLAWS';
  switch(G.q){case 0:return S.map.id==='pachinko'?'→ PARLE À WAKAKO, AU FOND':'→ WAKAKO, SALON DE PACHINKO';
    case 1:return S.map.id==='street'?'→ ÉQUIPE-TOI (CLINIQUE, YUKI) PUIS TAXI':'→ TAXI DELAMAIN, BOUT DE LA RUE';
    case 2:return S.map.cleared?"→ RAMASSE L'ÉCLAT DU BOUCHER":"NETTOIE L'ENTREPÔT";
    case 3:return '→ LIBÈRE KENJI (CAGE)';
    case 4:return S.map.id==='pachinko'?'→ PARLE À WAKAKO':'→ RETOURNE VOIR WAKAKO';
    default:return 'ACTE 1 TERMINÉ · EXPLORE JAPANTOWN'}
}
export function drawHUD(){
  const p=G.p,ec=G.cls==='edge'?'#f3e600':'#28f0e6';
  ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(4,4,140,42);ctx.fillStyle=ec;ctx.fillRect(4,4,140,1);
  txt((G.name||(G.cls==='edge'?'EDGERUNNER':'NETRUNNER')).toUpperCase(),8,7,ec);txt(Math.ceil(p.hp)+'/'+p.maxHp,140,7,'#e9e6ff','right');
  const seg=33,filled=Math.ceil(p.hp/p.maxHp*seg);
  for(let i=0;i<seg;i++){ctx.fillStyle=i<filled?(p.hp<p.maxHp*.3&&Math.sin(G.time*12)>0?'#ff8a96':'#ff2a4a'):'#2a0a10';ctx.fillRect(8+i*4,18,3,6)}
  if(G.cls==='edge'){const sMax=G.impl.sande2?6:4.5,ready=G.sandeCd<=0&&G.sandeT<=0,v=G.sandeT>0?G.sandeT/sMax:clamp(1-G.sandeCd/14,0,1);
    ctx.fillStyle='#10241a';ctx.fillRect(8,27,132,3);ctx.fillStyle=ready||G.sandeT>0?'#7cff6b':'#3a7a50';ctx.fillRect(8,27,132*v|0,3);
    txt(G.sandeT>0?'SANDEVISTAN ACTIF':ready?'SANDEVISTAN PRÊT':'SANDEVISTAN…',8,33,ready||G.sandeT>0?'#7cff6b':'#8b86a8')}
  else{for(let i=0;i<G.maxRam;i++){ctx.fillStyle=i<Math.floor(G.ram)?'#28f0e6':'#10303a';ctx.fillRect(8+i*9,27,7,3)}txt('RAM '+Math.floor(G.ram)+' · 1 2 3',8,33,'#8b86a8')}
  ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(W-90,4,86,26);txt('€$ '+G.eddies,W-8,7,'#f3e600','right');txt('REP '+G.rep,W-8,18,'#28f0e6','right');
  const w=WEAP[G.weapon];ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(W-120,H-36,116,32);
  txt(w.name,W-116,H-33,'#f3e600');txt(G.reload>0?'RECHARGE':G.mags[G.weapon]+' / '+w.mag,W-8,H-33,G.reload>0?'#ff7a30':'#e9e6ff','right');
  if(G.reload>0){ctx.fillStyle='#3a2010';ctx.fillRect(W-116,H-22,108,2);ctx.fillStyle='#ff7a30';ctx.fillRect(W-116,H-22,108*(1-G.reload/G.reloadMax)|0,2)}
  else for(let i=0;i<Math.min(w.mag,36);i++){ctx.fillStyle=i<G.mags[G.weapon]?'#e9e6ff':'#2a2638';ctx.fillRect(W-116+i*3,H-22,2,3)}
  txt(G.auto?'AUTO ON':'AUTO OFF [T]',W-116,H-14,G.auto?'#f3e600':'#8b86a8');
  if(G.owned.length>1)txt('[X] '+G.owned.length+' ARMES',W-8,H-14,'#8b86a8','right');
  const obj=objective();ctx.font=PF;const ow=ctx.measureText(obj).width+8;ctx.fillStyle='rgba(7,6,13,.75)';ctx.fillRect(4,H-15,ow,11);txt(obj,8,H-14,'#e9e6ff');
  const boss=S.ents.find(e=>e.boss&&!e.dead);
  if(boss){ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(W/2-90,52,180,14);txt('LE BOUCHER',W/2,54,'#ff3b30','center');ctx.fillStyle='#2a0a10';ctx.fillRect(W/2-86,63,172,2);ctx.fillStyle='#ff3b30';ctx.fillRect(W/2-86,63,Math.max(0,172*boss.hp/boss.maxHp)|0,2)}
  if(S.banner){const k=S.banner.age/S.banner.life;ctx.globalAlpha=k>.75?(1-k)*4:1;ctx.font=PF16;ctx.textAlign='center';ctx.textBaseline='top';
    const j=k<.15?Math.round(rnd(-2,2)):0;ctx.fillStyle='rgba(7,6,13,.6)';ctx.fillRect(0,92,W,26);
    ctx.fillStyle='#28f0e6';ctx.fillText(S.banner.t,W/2-1+j,96);ctx.fillStyle='#ff2fa8';ctx.fillText(S.banner.t,W/2+1-j,96);ctx.fillStyle=S.banner.c;ctx.fillText(S.banner.t,W/2,96);ctx.globalAlpha=1}
}
