// Épreuve de l'étape A2 : la sauvegarde à une seule vie.
//   npm run build && node tools/a2.cjs
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const root=path.join(__dirname,'..'),port=4185;let fails=0;
const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
(async()=>{
  const srv=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:root});
  await new Promise(r=>srv.stdout.on('data',d=>String(d).includes(String(port))&&r()));
  const b=await chromium.launch();const page=await b.newPage({viewport:{width:1280,height:820}});
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  const until=(f,ms=8000)=>page.waitForFunction(f,null,{timeout:ms,polling:50}).then(()=>true,()=>false);
  const atTitle=()=>until(()=>window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='title');
  const inScene=k=>until(new Function(`return ncc.S.scene&&ncc.S.scene.scene.key==='${k}'&&ncc.G.mode==='play'`));
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ncc-save')));
  // Simule la page qui passe en arrière-plan (onglet changé, fenêtre fermée).
  const hide=()=>page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true})});
  await page.goto(`http://localhost:${port}/`);await atTitle();

  console.log('Première partie');
  ok(await page.evaluate(()=>document.getElementById('contBox').hidden),'pas de sauvegarde : pas de bouton CONTINUER');
  await page.click('#cNet');await page.click('#startBtn');await page.click('#crStart');await inScene('street');
  ok((await save())?.map.id==='street','sauvegarde dès l\'arrivée dans la rue');
  await page.evaluate(()=>{ncc.G.eddies=1234;ncc.goMap('pachinko')});await inScene('pachinko');
  await until(()=>JSON.parse(localStorage.getItem('ncc-save')||'{}').map?.id==='pachinko',3000);
  const s1=await save();ok(s1&&s1.map.id==='pachinko'&&s1.G.eddies===1234&&s1.v===2,'changement de lieu : sauvegardé (pachinko, 1234 €$, version 2)');

  console.log('Reprise');
  await page.evaluate(()=>{ncc.G.p.x=300;ncc.G.p.y=200});await hide();
  await page.reload();await atTitle();
  ok(!(await page.evaluate(()=>document.getElementById('contBox').hidden)),'au rechargement : bouton CONTINUER');
  const info=await page.textContent('#contInfo');ok(/Netrunner · Salon de pachinko Okada · 1\s?234 €\$/.test(info),'résumé : '+info);
  await page.click('#contBtn');await inScene('pachinko');
  const st=await page.evaluate(()=>({c:ncc.G.cls,e:ncc.G.eddies,x:Math.round(ncc.G.p.x),y:Math.round(ncc.G.p.y)}));
  ok(st.c==='net'&&st.e===1234&&st.x===300&&st.y===200,'même classe, mêmes eddies, même position ('+JSON.stringify(st)+')');

  console.log('En plein combat : pas de retour en arrière');
  await page.evaluate(()=>{ncc.G.q=2;ncc.goMap('warehouse')});await inScene('warehouse');
  await page.evaluate(()=>{window.__h=setInterval(()=>{if(!ncc.G.p.dead)ncc.G.p.inv=1},100)});
  await until(()=>ncc.S.map.wave>=1&&ncc.S.ents.filter(e=>e.enemy&&!e.dead).length>=3,20000);
  const before=await page.evaluate(()=>{const es=ncc.S.ents.filter(e=>e.enemy&&!e.dead);es[0].hp=7;ncc.G.p.hp=41;ncc.S.pickups.push({k:'ed',x:200,y:300,z:0,vz:0,v:55,t:1});
    return {wave:ncc.S.map.wave,n:es.length}});
  await hide();await page.reload();await atTitle();
  ok((await page.textContent('#contInfo')).includes('combat en cours'),'le résumé annonce un combat en cours');
  await page.click('#contBtn');await inScene('warehouse');
  const after=await page.evaluate(()=>{const es=ncc.S.ents.filter(e=>e.enemy&&!e.dead);return {wave:ncc.S.map.wave,n:es.length,hp:ncc.G.p.hp,low:es.some(e=>e.hp===7),ed:ncc.S.pickups.some(q=>q.k==='ed'&&q.v===55)}});
  ok(after.wave===before.wave&&after.n===before.n,`même vague (${after.wave+1}) et mêmes ennemis debout (${after.n})`);
  ok(after.hp===41&&after.low,'PV du runner et de l\'ennemi blessé conservés');
  ok(after.ed,'les eddies au sol sont toujours là');

  console.log('La mort efface tout');
  await page.evaluate(()=>{ncc.G.p.inv=0;ncc.G.p.hp=1});
  ok(await until(()=>ncc.G.p.dead,30000),'le runner meurt');
  ok(await page.evaluate(()=>localStorage.getItem('ncc-save')===null),'sauvegarde effacée à l\'instant de la mort');
  await hide();ok(await page.evaluate(()=>localStorage.getItem('ncc-save')===null),'fermer la page ne la recrée pas');
  await page.reload();await atTitle();ok(await page.evaluate(()=>document.getElementById('contBox').hidden),'au rechargement : plus de CONTINUER');

  console.log('Combat de rue repris');
  await page.click('#cEdge');await page.click('#startBtn');await page.click('#crStart');await inScene('street');
  await page.evaluate(()=>{ncc.G.p.x=1078;ncc.G.p.y=194});await page.waitForTimeout(150);await page.keyboard.press('e');
  await until(()=>ncc.G.mode==='dialog');
  for(let i=0;i<10&&await page.evaluate(()=>ncc.G.mode==='dialog');i++){const ch=await page.$$('#dlgChoices button');await page.keyboard.press(ch.length?'2':'e');await page.waitForTimeout(80)}
  ok(await until(()=>ncc.S.map.fight),'les Tyger Claws attaquent');
  await hide();await page.reload();await atTitle();await page.click('#contBtn');await inScene('street');
  const tg=await page.evaluate(()=>({fight:ncc.S.map.fight,en:ncc.S.ents.filter(e=>e.tyger&&e.enemy&&!e.dead).length,np:ncc.S.ents.filter(e=>e.tyger&&!e.enemy).length}));
  ok(tg.fight&&tg.en===3&&tg.np===0,'le combat reprend : 3 Tyger Claws hostiles, aucun en double ('+JSON.stringify(tg)+')');

  console.log('Nouvelle partie par-dessus une partie en cours');
  await page.keyboard.press('Escape');await until(()=>!document.getElementById('options').hidden);
  ok(!(await page.evaluate(()=>document.getElementById('oQuit').hidden)),'options en jeu : SAUVEGARDER ET QUITTER');
  await page.click('#oQuit');await atTitle();ok(!(await page.evaluate(()=>document.getElementById('contBox').hidden)),'retour au titre, partie gardée');
  await page.click('#cNet');await page.click('#startBtn');
  ok(await page.evaluate(()=>!document.getElementById('startWarn').hidden&&ncc.S.scene.scene.key==='title'),'premier clic : avertissement, rien n\'est effacé');
  await page.click('#startBtn');await page.click('#crStart');await inScene('street');
  const ng=await page.evaluate(()=>({scene:ncc.S.scene.scene.key,mode:ncc.G.mode,cls:ncc.G.cls,tg:ncc.G.tygerDone,fight:!!(ncc.S.map&&ncc.S.map.fight),warn:!document.getElementById('startWarn').hidden}));
  ok(ng.scene==='street'&&ng.cls==='net'&&!ng.tg&&!ng.fight,'second clic : nouvelle partie ('+JSON.stringify(ng)+')');

  console.log('Sauvegarde abîmée');
  // Au titre (en jeu, recharger la page sauvegarderait par-dessus).
  await page.keyboard.press('Escape');await until(()=>!document.getElementById('options').hidden);await page.click('#oQuit');await atTitle();
  await page.evaluate(()=>localStorage.setItem('ncc-save','{abîmé'));await page.reload();await atTitle();
  ok(await page.evaluate(()=>document.getElementById('contBox').hidden&&localStorage.getItem('ncc-save-ecartee')==='{abîmé'),'ignorée et mise de côté, sans planter');

  console.log(errs.length?'Erreurs JavaScript :\n  '+errs.join('\n  '):'Aucune erreur JavaScript.');
  await b.close();srv.kill();console.log(fails||errs.length?'KO':'OK');process.exit(fails||errs.length?1:0);
})();
