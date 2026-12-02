// Épreuve de l'étape A1 : recherche de chemin, sons, manette, commandes réassignables, options.
//   npm run build && node tools/a1.cjs
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const root=path.join(__dirname,'..'),port=4182;let fails=0;
const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
(async()=>{
  const srv=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:root});
  await new Promise(r=>srv.stdout.on('data',d=>String(d).includes(String(port))&&r()));
  const b=await chromium.launch();const page=await b.newPage({viewport:{width:1280,height:820}});
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  // Manette simulée : le test modifie window.__pad.
  await page.addInitScript(()=>{const btn=()=>({pressed:false,value:0});window.__pad={connected:true,id:'test',index:0,mapping:'standard',buttons:Array.from({length:17},btn),axes:[0,0,0,0]};
    navigator.getGamepads=()=>[window.__pad];window.__press=(i,v)=>{window.__pad.buttons[i]={pressed:v,value:v?1:0}}});
  const until=(f,ms=8000)=>page.waitForFunction(f,null,{timeout:ms,polling:50}).then(()=>true,()=>false);
  const tap=async i=>{await page.evaluate(i=>__press(i,true),i);await page.waitForTimeout(80);await page.evaluate(i=>__press(i,false),i);await page.waitForTimeout(80)};
  await page.goto(`http://localhost:${port}/`);await until(()=>window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='title');
  await page.evaluate(()=>localStorage.removeItem('ncc-options'));

  console.log('Manette');
  await tap(15);ok(await page.evaluate(()=>document.querySelector('.cls[aria-pressed="true"]')?.dataset.c)==='edge','croix → : première classe');
  await tap(15);ok(await page.evaluate(()=>document.querySelector('.cls[aria-pressed="true"]')?.dataset.c)==='net','croix → : choix de classe');
  await tap(0);ok(await until(()=>ncc.G.mode==='create'),'A : création du personnage');
  await tap(0);ok(await until(()=>ncc.S.scene.scene.key==='street'&&ncc.G.mode==='play'),'A : la partie démarre');
  ok(await page.evaluate(()=>ncc.G.cls)==='net','classe netrunner');
  const x0=await page.evaluate(()=>ncc.G.p.x);await page.evaluate(()=>__pad.axes[0]=1);await page.waitForTimeout(700);await page.evaluate(()=>__pad.axes[0]=0);
  ok(await page.evaluate(()=>ncc.G.p.x)-x0>30,'stick gauche : le runner avance');
  await tap(9);ok(await until(()=>ncc.G.mode==='pause'&&!document.getElementById('options').hidden),'START : options ouvertes, jeu en pause');
  const t0=await page.evaluate(()=>ncc.G.time);await page.waitForTimeout(300);ok(await page.evaluate(t=>ncc.G.time===t,t0),'le temps de jeu est figé');
  await tap(1);ok(await until(()=>ncc.G.mode==='play'&&document.getElementById('options').hidden),'B : options fermées, reprise');

  console.log('Commandes réassignables');
  await page.keyboard.press('Escape');await until(()=>!document.getElementById('options').hidden);
  await page.click('#oBinds button[data-a="dash"]');await page.keyboard.press('n');
  ok(await page.evaluate(()=>ncc.OPT.binds.dash[0]==='n'&&!ncc.OPT.binds.dash.includes(' ')&&ncc.OPT.binds.dash.includes('pad:a')),'dash → N (la manette reste)');
  await page.selectOption('#oText','100000');await page.selectOption('#oShake','0.5');
  await page.click('#oClose');ok(await page.evaluate(()=>document.getElementById('legendKeys').textContent.includes('N dash')),'la barre des commandes affiche N');
  await page.keyboard.press('n');ok(await until(()=>ncc.G.p.st==='dash'||ncc.G.p.dashCd>0,1500),'N déclenche le dash');
  await page.reload();await until(()=>window.ncc&&ncc.S.scene);
  ok(await page.evaluate(()=>ncc.OPT.binds.dash[0]==='n'&&ncc.OPT.textSpeed===100000&&ncc.OPT.shake===.5),'options gardées après rechargement');
  await page.evaluate(()=>{localStorage.removeItem('ncc-options');localStorage.removeItem('ncc-save')});await page.reload();await until(()=>window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='title');

  console.log('Recherche de chemin');
  await page.click('#cEdge');await page.click('#startBtn');await page.click('#crStart');await until(()=>ncc.S.scene.scene.key==='street'&&ncc.G.mode==='play');
  await page.evaluate(()=>{ncc.G.q=2;ncc.goMap('warehouse')});await until(()=>ncc.S.scene.scene.key==='warehouse'&&ncc.G.mode==='play');
  // Plus de vagues : on pose nous-mêmes la scène. Caisse en (300,190)-(322,206).
  await page.evaluate(()=>{const m=ncc.S.map;m.wave=m.waves.length;m.cleared=true;window.__inv=setInterval(()=>{ncc.G.p.inv=1},100)});
  // 1) Combat auto : un tireur immobile juste derrière la caisse. En ligne droite, le runner butait dessus.
  await page.evaluate(()=>{const p=ncc.G.p;p.x=311;p.y=226;const e=ncc.spawnEnemy('gunner','top');e.x=311;e.y=182;e.sp=0;e.atkCd=1e9;window.__t=e;ncc.G.auto=true});
  ok(await until(()=>window.__t.dead,8000),'combat auto : contourne la caisse et abat le tireur');
  // 2) Ennemi : un cogneur derrière la caisse doit rejoindre un runner immobile.
  await page.evaluate(()=>{ncc.G.auto=false;const p=ncc.G.p;p.x=311;p.y=226;const e=ncc.spawnEnemy('thug','top');e.x=311;e.y=182;e.atkCd=1e9;window.__t=e});
  ok(await until(()=>Math.hypot(__t.x-ncc.G.p.x,__t.y-ncc.G.p.y)<24,6000),'ennemi : contourne la caisse et rejoint le runner');
  // 3) En terrain dégagé, rien ne change : pas de chemin calculé.
  await page.evaluate(()=>{__t.hp=0;__t.dead=true;__t.st='dead';const p=ncc.G.p;p.x=200;p.y=300;const e=ncc.spawnEnemy('thug','top');e.x=200;e.y=250;e.atkCd=1e9;window.__t=e});
  await page.waitForTimeout(400);ok(await page.evaluate(()=>!__t.path),'terrain dégagé : ligne droite, comme avant');
  await page.evaluate(()=>{__t.atkCd=0});await page.waitForTimeout(900);await page.keyboard.press(' ');await page.waitForTimeout(200);
  await page.evaluate(()=>{clearInterval(__inv)});

  console.log('Sons');
  const st=await page.evaluate(()=>({s:ncc.sfxStats,a:ncc.audioState()}));
  ok(st.a==='running','contexte audio actif après une action du joueur ('+st.a+')');
  for(const n of ['swing','shing','hit','splat','warn','eswing','dash','door']) ok(st.s[n]>0,`son « ${n} » joué (${st.s[n]||0}×)`);
  console.log(errs.length?'Erreurs JavaScript :\n  '+errs.join('\n  '):'Aucune erreur JavaScript.');
  await b.close();srv.kill();console.log(fails||errs.length?'KO':'OK');process.exit(fails||errs.length?1:0);
})();
