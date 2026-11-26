'use strict';
// Night City Contrats — 70-render.js
/* ================= RENDER ================= */
function txt(s,x,y,c,al){ctx.font=PF;ctx.textAlign=al||'left';ctx.textBaseline='top';ctx.fillStyle='#000';ctx.fillText(s,x+1,y+1);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function render(){
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const sx=shake?Math.round(rnd(-shake,shake)):0,sy=shake?Math.round(rnd(-shake,shake)*.6):0;
  const cx=Math.round(cam.x)-sx,cy=Math.round(cam.y)-sy;ctx.translate(-cx,-cy);
  ctx.drawImage(map.base,0,0);
  for(const s of map.signs){if(s.x<cx-90||s.x>cx+W+10)continue;ctx.font=PF;ctx.textBaseline='top';ctx.textAlign='left';
    const off=s.fl&&Math.sin(G.time*23+s.x)>1-s.fl*40;const draw=()=>{if(s.vert)[...s.t].forEach((ch,i)=>ctx.fillText(ch,s.x,s.y+i*9));else ctx.fillText(s.t,s.x,s.y)};
    if(off){ctx.fillStyle='#2a2233';draw();continue}ctx.shadowColor=s.c;ctx.shadowBlur=8;ctx.fillStyle=s.c;draw();ctx.shadowBlur=0;ctx.globalAlpha=.4;ctx.fillStyle='#ffffff';draw();ctx.globalAlpha=1}
  ctx.drawImage(map.decal,0,0);
  ctx.globalCompositeOperation='lighter';
  for(const l of map.lights){if(l.x<cx-80||l.x>cx+W+80)continue;let a=.2;if(l.fl)a*=Math.sin(G.time*3+l.x)>-.2?1:.3;const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);g.addColorStop(0,`rgba(${l.c},${a})`);g.addColorStop(1,`rgba(${l.c},0)`);ctx.fillStyle=g;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)}
  ctx.globalCompositeOperation='source-over';
  for(const q of pickups){const y=q.y-q.z-(Math.sin(q.t*6)>0?1:0);shadow(ctx,q.x,q.y,6);
    if(q.k==='ed'){ctx.fillStyle='#f3e600';ctx.fillRect(q.x-2|0,y-4|0,5,3);ctx.fillStyle='#7a6a00';ctx.fillRect(q.x-1|0,y-3|0,3,1)}
    else if(q.k==='hp'){ctx.fillStyle='#7cff6b';ctx.fillRect(q.x-1|0,y-6|0,2,6);ctx.fillRect(q.x-3|0,y-4|0,6,2)}
    else{ctx.shadowColor='#28f0e6';ctx.shadowBlur=8;ctx.fillStyle='#28f0e6';ctx.fillRect(q.x-3|0,y-6|0,6,4);ctx.shadowBlur=0;ctx.fillStyle='#ffffff';ctx.fillRect(q.x-2|0,y-5|0,2,1)}}
  for(const e of ents)if(e.dead&&!e.invisible)drawChar(ctx,e,Math.round(e.x),Math.round(e.y-e.z),null);
  const list=[];for(const e of ents)if(!e.dead&&!e.invisible)list.push({y:e.y,e});for(const pr of map.props)list.push({y:pr.sy,pr});
  list.sort((a,b)=>a.y-b.y);
  for(const it of list)if(it.e)shadow(ctx,it.e.x,it.e.y,it.e.big?18:13-Math.min(6,it.e.z/4));
  for(const gh of ghosts){ctx.globalAlpha=(1-gh.age/gh.life)*.5;drawChar(ctx,gh,Math.round(gh.x),Math.round(gh.y),gh.gc)}ctx.globalAlpha=1;
  for(const it of list){
    if(it.pr){const pr=it.pr;if(pr.x>cx+W||pr.x+pr.w<cx)continue;ctx.drawImage(pr.c,pr.x,pr.y-pr.fh);continue}
    const e=it.e,X=Math.round(e.x),Y=Math.round(e.y-e.z);
    if(e.st==='aim'||(e.st==='firing'&&e.burst>0)){ctx.globalAlpha=.55;ctx.fillStyle='#ff2a2a';const a=e.lockA;for(let i=16;i<220;i+=2){const lx=e.x+Math.cos(a)*i,ly=e.y+Math.sin(a)*i;if(solidAt(lx,ly,true))break;ctx.fillRect(lx|0,(ly-16)|0,1,1)}ctx.globalAlpha=1}
    if(e.st==='chargeWind'){ctx.globalAlpha=.35;ctx.fillStyle='#ff2a2a';for(let i=10;i<160;i+=3)ctx.fillRect(e.x+Math.cos(e.lockA)*i-1|0,e.y+Math.sin(e.lockA)*i-1|0,3,3);ctx.globalAlpha=1}
    drawChar(ctx,e,X,Y,e.flash>0?'#ffffff':null);
    if(e.enemy){const hy=Y-(e.big?44:38);
      if((e.st==='wind'||e.st==='aim'||e.st==='chargeWind')&&Math.sin(G.time*40)>-.3){ctx.fillStyle='#ff3b30';ctx.fillRect(X-1,hy-8,2,5);ctx.fillRect(X-1,hy-2,2,1)}
      if(e.hp<e.maxHp&&!e.boss){const w=14;ctx.fillStyle='#2a0a10';ctx.fillRect(X-w/2,hy+2,w,2);ctx.fillStyle='#ff2a4a';ctx.fillRect(X-w/2,hy+2,Math.max(0,w*e.hp/e.maxHp)|0,2)}}
  }
  for(const q of parts){const x=q.x,y=q.y-q.z;
    if(q.k==='gib'){drawGib(ctx,q,x,y);continue}
    if(q.k==='fire'||q.k==='spark'||q.k==='dust'){ctx.globalAlpha=Math.max(0,q.life*2.5);ctx.fillStyle=q.c;ctx.fillRect(x|0,y|0,1,q.k==='fire'?2:1);ctx.globalAlpha=1;continue}
    ctx.fillStyle=q.c;ctx.fillRect(x|0,y|0,q.s,q.s)}
  for(const b of bullets){const y=b.y-16,sp=Math.hypot(b.vx,b.vy)||1,ux=b.vx/sp,uy=b.vy/sp;ctx.fillStyle=b.o==='p'?'#fff4a0':'#ff6a3a';for(let i=0;i<5;i++){ctx.globalAlpha=1-i*.18;ctx.fillRect(b.x-ux*i|0,y-uy*i|0,1,1)}ctx.globalAlpha=1}
  for(const f of fx)drawFx(f);
  ctx.drawImage(map.fg,0,0);
  for(const t of texts){const k=t.age/t.life,x=t.x,y=t.y-t.z-k*12;
    if(t.bubble){ctx.font=PF;const w=ctx.measureText(t.t).width+6;ctx.fillStyle='rgba(10,8,20,.88)';ctx.fillRect(x-w/2|0,y-2|0,w|0,11);txt(t.t,x|0,y|0,t.c,'center')}
    else{ctx.globalAlpha=1-Math.max(0,k-.6)*2.5;txt(t.t,x|0,y|0,t.c,'center');ctx.globalAlpha=1}}
  if(G.near&&G.mode==='play'){const e=G.near;const x=e.x,y=e.door?e.y-28:e.y-(e.invisible?34:e.big?52:46);const lab='[E] '+(e.door?e.label:e.talk==='taxi'?'TAXI':e.talk==='yuki'||e.talk==='doc'?'PARLER / ACHETER':'PARLER');ctx.font=PF;const w=ctx.measureText(lab).width+6;
    ctx.fillStyle='rgba(10,8,20,.88)';ctx.fillRect(x-w/2|0,y-1|0,w|0,11);txt(lab,x|0,y|0,'#f3e600','center')}
  ctx.restore();
  if(map.rain){ctx.fillStyle='rgba(140,150,255,.33)';for(const r of rain)ctx.fillRect(r.x|0,r.y|0,1,r.l|0)}
  if(map.dust){ctx.fillStyle='rgba(255,200,180,.22)';for(let i=0;i<34;i++){const x=(i*53+G.time*6*(i%3+1))%W,y=(i*37+Math.sin(G.time+i)*6)%(H-20)+10;ctx.fillRect(x|0,y|0,1,1)}}
  if(map.kind!=='street'){const g=ctx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  if(G.sandeT>0){ctx.fillStyle='rgba(40,255,160,.07)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<H;y+=2)ctx.fillRect(0,y,W,1)}
  if(G.sandeFlash>0){ctx.fillStyle=`rgba(200,255,230,${G.sandeFlash*1.6})`;ctx.fillRect(0,0,W,H)}
  if(G.hurtFx>0){const g=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.9);g.addColorStop(0,'rgba(180,0,20,0)');g.addColorStop(1,`rgba(180,0,20,${G.hurtFx*1.6})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  drawHUD();
  if(G.time-mouse.t<3&&!touch.on&&G.mode==='play'&&map.kind!=='interior'){const x=mouse.sx|0,y=mouse.sy|0;ctx.fillStyle='#f3e600';ctx.fillRect(x-5,y,3,1);ctx.fillRect(x+3,y,3,1);ctx.fillRect(x,y-5,1,3);ctx.fillRect(x,y+3,1,3)}
  if(trans){const a=trans.t<.4?trans.t/.4:Math.max(0,1-(trans.t-.4)/.4);ctx.fillStyle=`rgba(0,0,0,${a})`;ctx.fillRect(0,0,W,H)}
}
function drawFx(f){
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
function objective(){
  if(map.fight)return 'COMBAT DE RUE · TYGER CLAWS';
  switch(G.q){case 0:return map.id==='pachinko'?'→ PARLE À WAKAKO, AU FOND':'→ WAKAKO, SALON DE PACHINKO';
    case 1:return map.id==='street'?'→ ÉQUIPE-TOI (CLINIQUE, YUKI) PUIS TAXI':'→ TAXI DELAMAIN, BOUT DE LA RUE';
    case 2:return map.cleared?"→ RAMASSE L'ÉCLAT DU BOUCHER":"NETTOIE L'ENTREPÔT";
    case 3:return '→ LIBÈRE KENJI (CAGE)';
    case 4:return map.id==='pachinko'?'→ PARLE À WAKAKO':'→ RETOURNE VOIR WAKAKO';
    default:return 'ACTE 1 TERMINÉ · EXPLORE JAPANTOWN'}
}
function drawHUD(){
  const p=G.p,ec=G.cls==='edge'?'#f3e600':'#28f0e6';
  ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(4,4,140,42);ctx.fillStyle=ec;ctx.fillRect(4,4,140,1);
  txt(G.cls==='edge'?'EDGERUNNER':'NETRUNNER',8,7,ec);txt(Math.ceil(p.hp)+'/'+p.maxHp,140,7,'#e9e6ff','right');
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
  const boss=ents.find(e=>e.boss&&!e.dead);
  if(boss){ctx.fillStyle='rgba(7,6,13,.8)';ctx.fillRect(W/2-90,52,180,14);txt('LE BOUCHER',W/2,54,'#ff3b30','center');ctx.fillStyle='#2a0a10';ctx.fillRect(W/2-86,63,172,2);ctx.fillStyle='#ff3b30';ctx.fillRect(W/2-86,63,Math.max(0,172*boss.hp/boss.maxHp)|0,2)}
  if(banner){const k=banner.age/banner.life;ctx.globalAlpha=k>.75?(1-k)*4:1;ctx.font=PF16;ctx.textAlign='center';ctx.textBaseline='top';
    const j=k<.15?Math.round(rnd(-2,2)):0;ctx.fillStyle='rgba(7,6,13,.6)';ctx.fillRect(0,92,W,26);
    ctx.fillStyle='#28f0e6';ctx.fillText(banner.t,W/2-1+j,96);ctx.fillStyle='#ff2fa8';ctx.fillText(banner.t,W/2+1-j,96);ctx.fillStyle=banner.c;ctx.fillText(banner.t,W/2,96);ctx.globalAlpha=1}
}
