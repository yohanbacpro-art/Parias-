// Épreuve de bout en bout : joue l'Acte 1 dans un vrai navigateur.
//   npm run build && npm run smoke            (Playwright requis : npm i -D playwright && npx playwright install chromium)
// Options : --class=net (netrunner), --shots=dossier (captures), --nohelp (arène sans soins : vraie IA, vraie mort possible).
// Échoue sur toute erreur JavaScript, et si une étape de l'histoire ne s'enchaîne pas.
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');const fs=require('fs');
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith('--'+k));return a?(a.split('=')[1]??true):d};
const cls=arg('class','edge'),shots=arg('shots',null),nohelp=!!arg('nohelp',false),port=4179;
const root=path.join(__dirname,'..');
function log(...a){console.log('·',...a)}
(async()=>{
  // vite lancé directement par node (pas via npx) pour que srv.kill() arrête bien le serveur.
  const srv=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:root,stdio:'pipe'});
  await new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('vite preview ne démarre pas')),20000);srv.stdout.on('data',d=>{if(String(d).includes(String(port))){clearTimeout(t);res()}})});
  const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1280,height:820}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const shot=async n=>{if(shots){fs.mkdirSync(shots,{recursive:true});await page.screenshot({path:path.join(shots,n+'.png')})}};
  const until=async(fn,ms=15000,what='condition')=>{try{await page.waitForFunction(fn,null,{timeout:ms,polling:100})}catch(e){throw new Error('Délai dépassé : '+what)}};
  const sceneIs=k=>until(`window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='${k}'&&ncc.G.mode!=='trans'`,15000,'scène '+k);
  let ok=false;
  try{
    await page.goto(`http://localhost:${port}/`);await sceneIs('title');await page.waitForTimeout(400);await shot('0-titre');
    await page.click(cls==='net'?'#cNet':'#cEdge');await page.click('#startBtn');await page.click('#crStart');
    await sceneIs('street');await until(`ncc.G.mode==='play'`);log('rue chargée, classe',cls);await page.waitForTimeout(800);await shot('1-rue');
    // Dialogue de Wakako : on avance avec E et on prend toujours le premier choix.
    await page.evaluate(()=>ncc.goMap('pachinko'));await sceneIs('pachinko');
    await page.evaluate(()=>{ncc.G.p.x=372;ncc.G.p.y=146});await page.waitForTimeout(150);
    await page.keyboard.press('e');await until(`ncc.G.mode==='dialog'`,3000,'ouverture du dialogue');await shot('2-dialogue');
    for(let i=0;i<30&&!(await page.evaluate(()=>ncc.G.q===1&&ncc.G.mode==='play'));i++){
      const ch=await page.$('#dlgChoices button');await page.keyboard.press(ch?'1':'e');await page.waitForTimeout(60)}
    if(await page.evaluate(()=>ncc.G.q)!==1)throw new Error('le contrat de Wakako ne s\'accepte pas');log('contrat accepté, prime',await page.evaluate(()=>ncc.G.reward));
    // L'arène, en combat automatique.
    await page.evaluate(()=>{ncc.G.q=2;ncc.G.auto=true;ncc.goMap('warehouse')});await sceneIs('warehouse');
    const t0=Date.now();let mid=false,stuck=false,lastK=0,lastKT=Date.now(),nudges=0;
    if(!nohelp)await page.evaluate(()=>{window.__heal=setInterval(()=>{const p=ncc.G.p;if(p&&!p.dead)p.hp=p.maxHp},500)});
    for(;;){const st=await page.evaluate(()=>({c:ncc.S.map.cleared,d:ncc.G.p.dead,w:ncc.S.map.wave,k:ncc.G.kills,hp:ncc.G.p.hp}));
      if(!mid&&st.k>=2){mid=true;await shot('3-arene')}
      if(st.c||st.d){log(st.c?'arène nettoyée':'runner mort','en',((Date.now()-t0)/1000).toFixed(1)+' s','· vague',st.w+1,'· ennemis abattus',st.k,'· PV',Math.ceil(st.hp));break}
      // Avant la recherche de chemin (A1), l'IA auto pouvait rester bloquée derrière un décor. Si ça revient,
      // c'est une régression : l'épreuve échoue, mais décale le runner pour aller au bout et tout montrer.
      if(st.k!==lastK){lastK=st.k;lastKT=Date.now()}
      else if(!nohelp&&Date.now()-lastKT>25000){nudges++;lastKT=Date.now();stuck=true;log('✗ IA auto bloquée (vague',st.w+1+') : runner décalé vers sa cible');
        await page.evaluate(()=>{const e=ncc.S.ents.find(x=>x.enemy&&!x.dead);if(e){ncc.G.p.x=e.x+(e.x<320?40:-40);ncc.G.p.y=e.y}})}
      if(Date.now()-t0>180000)throw new Error('arène non terminée en 3 min (vague '+(st.w+1)+')');await page.waitForTimeout(500)}
    await page.evaluate(()=>clearInterval(window.__heal));await page.waitForTimeout(600);await shot('4-apres-combat');
    if(await page.evaluate(()=>ncc.G.p.dead)){await until(`!document.getElementById('result').hidden`,5000,'écran FLATLINE');await shot('5-flatline');
      await page.click('#resBtn');await sceneIs('title');log('mort → écran FLATLINE → retour au titre');ok=true}
    else{
      const decal=await page.evaluate(()=>{const s=ncc.S.scene;return s.decal&&s.decal.width});log('couche de sang au sol',decal?'présente':'absente');
      await page.evaluate(()=>{ncc.G.auto=false;const s=ncc.S.pickups.find(q=>q.k==='shard');if(s){ncc.G.p.x=s.x;ncc.G.p.y=s.y}});
      await until(`ncc.G.q===3`,4000,'ramassage de l\'éclat');log('éclat ramassé');
      await page.evaluate(()=>{ncc.G.p.x=570;ncc.G.p.y=130});await page.waitForTimeout(150);await page.keyboard.press('e');await until(`ncc.G.mode==='dialog'`,3000,'dialogue de Kenji');
      for(let i=0;i<20&&await page.evaluate(()=>ncc.G.mode==='dialog');i++){const ch=await page.$('#dlgChoices button');await page.keyboard.press(ch?'1':'e');await page.waitForTimeout(60)}
      await sceneIs('street');await until(`ncc.G.q===4`,3000,'retour de Kenji');log('Kenji libéré, retour dans la rue, prime versée :',await page.evaluate(()=>ncc.G.eddies));
      await until(`ncc.G.mode==='dialog'`,4000,'appel de Wakako');log('appel de Wakako reçu');ok=!stuck}
    await page.waitForTimeout(300);
  }catch(e){console.error('ÉCHEC :',e.message);await shot('echec')}
  if(errors.length){console.error('Erreurs JavaScript :\n  '+[...new Set(errors)].join('\n  '));ok=false}
  await browser.close();srv.kill();
  console.log(ok?'OK':'KO');process.exit(ok?0:1);
})();
