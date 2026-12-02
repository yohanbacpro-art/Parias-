// Épreuve des personnages peints (pantins articulés, src/render/rigs.js) et des personnages en calques (A3, src/render/doll.js).
//   npm run build && node tools/pantins.cjs
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const root=path.join(__dirname,'..'),port=4190;let fails=0;
const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
(async()=>{
  const srv=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:root});
  await new Promise(r=>srv.stdout.on('data',d=>String(d).includes(String(port))&&r()));
  const b=await chromium.launch();const page=await b.newPage({viewport:{width:1280,height:820}});
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  const until=(f,ms=8000)=>page.waitForFunction(f,null,{timeout:ms,polling:50}).then(()=>true,()=>false);
  const inScene=k=>until(new Function(`return ncc.S.scene&&ncc.S.scene.scene.key==='${k}'&&ncc.G.mode==='play'`));
  try{
  await page.goto(`http://localhost:${port}/`);await until(()=>window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='title');
  ok(await page.evaluate(()=>ncc.game.textures.exists('rig:tigre:tete')&&ncc.game.textures.exists('rig:soldat:brasAvant')),'morceaux des pantins chargés');
  await page.click('#cEdge');await page.click('#startBtn');await page.click('#crStart');await inScene('street');await page.waitForTimeout(300);

  console.log('Dans la rue');
  const rue=await page.evaluate(()=>{const R=ncc.S.scene.rigs;const tg=ncc.S.ents.filter(e=>e.tyger),wk=ncc.S.ents.filter(e=>e.walker);
    return {tg:tg.filter(e=>R.get(e)?.name==='tigre').length,ntg:tg.length,wk:wk.filter(e=>R.get(e)).length,nwk:wk.length,runner:(R.get(ncc.G.p)?.name||'').startsWith('doll-')}});
  ok(rue.tg===rue.ntg&&rue.ntg===3,`les ${rue.ntg} Tyger Claws sont des pantins « tigre »`);
  ok(rue.wk===rue.nwk&&rue.nwk>0,`les ${rue.nwk} passants sont des pantins`);
  ok(rue.runner,'le runner n\'est pas un sprite peint');

  console.log('À l\'entrepôt');
  await page.evaluate(()=>{ncc.G.q=2;ncc.goMap('warehouse')});await inScene('warehouse');
  await page.evaluate(()=>{const m=ncc.S.map;m.wave=m.waves.length;m.cleared=true;const P=ncc.G.p;P.x=320;P.y=300;window.__i=setInterval(()=>{P.inv=1},100);
    const a=ncc.spawnEnemy('gunner','top');a.x=400;a.y=300;a.sp=0;a.atkCd=1e9;window.__a=a;
    const t=ncc.spawnEnemy('thug','top');t.x=250;t.y=360;t.sp=0;t.atkCd=1e9;window.__t=t});
  await page.waitForTimeout(300);
  ok(await page.evaluate(()=>ncc.S.scene.rigs.get(__a)?.name==='soldat'&&(ncc.S.scene.rigs.get(__t)?.name||'').startsWith('doll-')),'tireur → pantin « soldat » ; cogneur des Désosseurs → personnage en calques');
  // le fusil suit la visée : on vise vers le haut puis vers le bas, la main doit suivre
  const hand=async ang=>page.evaluate(a=>{__a.st='aim';__a.t=99;__a.lockA=__a.aim=a;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const h=ncc.S.scene.rigs.get(__a).handWorld;r({x:h.x,y:h.y})})))},ang);
  const up=await hand(-Math.PI*0.75),down=await hand(Math.PI*0.75);
  ok(up.y<down.y-4,`le fusil vise : main en ${Math.round(up.y)} quand il vise en haut, ${Math.round(down.y)} en bas`);

  console.log('Gore');
  await page.evaluate(()=>{__a.hp=1;ncc.applyHit(__a,30,0,60,false,1)});// décapitation
  await page.waitForTimeout(60);
  const dec=await page.evaluate(()=>{const rv=ncc.S.scene.rigs.get(__a);return {dead:__a.dead,headless:__a.headless,head:rv.parts.tete.visible,stump:rv.stump.visible,
    flying:[...ncc.S.scene.gibs.keys()].some(q=>q.rig==='soldat'&&q.part==='head')}});
  ok(dec.dead&&dec.headless&&!dec.head&&dec.stump,'décapité : la tête disparaît du corps, le cou saigne');
  ok(dec.flying,'la tête du sprite vole');
  await until(()=>!ncc.S.parts.some(q=>q.k==='gib'&&q.rig),6000);
  ok(await page.evaluate(()=>ncc.S.scene.gibs.size===0&&ncc.S.stamps.length===0),'la tête retombe et reste peinte au sol (tamponnée dans le sang)');
  ok(await page.evaluate(()=>{const rv=ncc.S.scene.rigs.get(__a);return Math.abs(Math.abs(rv.c.rotation)-Math.PI/2)<.05}),'le corps est couché');
  await page.evaluate(()=>{const b2=ncc.spawnEnemy('gunner','top');b2.x=380;b2.y=340;b2.sp=0;b2.atkCd=1e9;window.__b=b2});await page.waitForTimeout(100);
  await page.evaluate(()=>{__b.hp=1;ncc.applyHit(__b,60,0,150,true,2)});await page.waitForTimeout(60);// fusil à pompe : en morceaux
  const gib=await page.evaluate(()=>{const rv=ncc.S.scene.rigs.get(__b);return {torso:rv.parts.buste.visible,limbs:['tete','brasArriere','brasAvant','jambeG','jambeD'].every(p=>!rv.parts[p].visible),
    pieces:[...ncc.S.scene.gibs.keys()].filter(q=>q.rig==='soldat').length}});
  ok(gib.torso&&gib.limbs,'démembré : il ne reste que le buste');
  ok(gib.pieces>=4,`tête, bras et jambes volent (${gib.pieces} morceaux)`);

  console.log('A3 · personnages en calques');
  const a3=await page.evaluate(()=>{const R=ncc.S.scene.rigs,P=ncc.G.p;
    const b=ncc.spawnEnemy('boss','top');b.x=200;b.y=380;b.sp=0;b.atkCd=1e9;window.__boss=b;return {runner:R.get(P)?.name}});
  await page.waitForTimeout(150);
  const a3b=await page.evaluate(()=>{const R=ncc.S.scene.rigs,b=R.get(__boss),t=R.get(__t),P=R.get(ncc.G.p);
    return {boss:b?.name,bossScale:b?.c.scaleY,thug:t?.name,distinct:new Set([b?.name,t?.name,P?.name]).size,
      tex:['tete','buste','jambeG'].every(p=>ncc.game.textures.exists('rig:'+b.name+':'+p))}});
  ok(a3.runner&&a3.runner.startsWith('doll-'),'le runner est habillé en calques (tenue de sa classe)');
  ok(a3b.distinct===3,'runner, Désosseur et Boucher : trois tenues différentes');
  ok(a3b.bossScale>1.1,'le Boucher est plus grand ('+a3b.bossScale+')');
  ok(a3b.tex,'les textures de la tenue sont fabriquées (tête, buste, jambes…)');
  // fantômes du dash
  await page.evaluate(()=>{ncc.G.p.x=320;ncc.G.p.y=300});await page.keyboard.down('d');await page.keyboard.press(' ');await page.waitForTimeout(80);
  const gh=await page.evaluate(()=>({n:ncc.S.scene.ghostRigs.size,ghosts:ncc.S.ghosts.length}));await page.keyboard.up('d');
  ok(gh.n>0&&gh.n===gh.ghosts,`dash : images fantômes du runner habillé (${gh.n})`);
  // coup de lame
  await page.waitForTimeout(400);await page.keyboard.press('j');await page.waitForTimeout(40);
  ok(await page.evaluate(()=>ncc.G.p.st==='atk'&&!!ncc.S.scene.rigs.get(ncc.G.p).handWorld),'combo : le bras balaie et porte la lame');
  // décapitation d'un personnage en calques
  await page.waitForTimeout(400);
  await page.evaluate(()=>{__t.hp=1;__t.atkCd=1e9;ncc.applyHit(__t,30,0,60,false,1)});await page.waitForTimeout(60);
  const dt=await page.evaluate(()=>{const rv=ncc.S.scene.rigs.get(__t);return {head:rv.parts.tete.visible,fly:[...ncc.S.scene.gibs.keys()].some(q=>q.rig===rv.name&&q.part==='head')}});
  ok(!dt.head&&dt.fly,'Désosseur décapité : sa tête (masque compris) vole');
  // Wakako, au pachinko
  await page.evaluate(()=>{clearInterval(__i);ncc.goMap('pachinko')});await inScene('pachinko');await page.waitForTimeout(200);
  ok(await page.evaluate(()=>{const w=ncc.S.ents.find(e=>e.key==='wakako');const rv=ncc.S.scene.rigs.get(w);return !!rv&&rv.name.startsWith('doll-')&&rv.c.scaleY<1}),'Wakako est habillée en calques, plus petite');
  await page.evaluate(()=>{ncc.G.q=2;ncc.goMap('warehouse')});await inScene('warehouse');

  console.log('Option « personnages peints »');
  await page.evaluate(()=>{ncc.OPT.paintedSprites=false});await page.waitForTimeout(200);
  ok(await page.evaluate(()=>ncc.S.scene.rigs.size===0),'décochée : retour immédiat aux personnages d\'origine');
  await page.evaluate(()=>{ncc.OPT.paintedSprites=true});await page.waitForTimeout(200);
  ok(await page.evaluate(()=>ncc.S.scene.rigs.size>0),'recochée : les pantins reviennent');
  }catch(e){console.log('ÉCHEC :',e.message);fails++}
  console.log(errs.length?'Erreurs JavaScript :\n  '+errs.join('\n  '):'Aucune erreur JavaScript.');
  await b.close();srv.kill();console.log(fails||errs.length?'KO':'OK');process.exit(fails||errs.length?1:0);
})();
