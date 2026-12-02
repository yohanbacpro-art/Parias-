// Épreuve de l'étape A4 : la création de personnage.
//   npm run build && node tools/a4.cjs
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const root=path.join(__dirname,'..'),port=4193;let fails=0;
const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
(async()=>{
  const srv=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--port',String(port),'--strictPort','--bypass-lock'],{cwd:root});
  await new Promise(r=>srv.stdout.on('data',d=>String(d).includes(String(port))&&r()));
  const b=await chromium.launch();const page=await b.newPage({viewport:{width:1280,height:820}});
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.addInitScript(()=>{const btn=()=>({pressed:false,value:0});window.__pad={connected:true,id:'test',index:0,mapping:'standard',buttons:Array.from({length:17},btn),axes:[0,0,0,0]};
    navigator.getGamepads=()=>[window.__pad];window.__press=(i,v)=>{window.__pad.buttons[i]={pressed:v,value:v?1:0}}});
  const tap=async i=>{await page.evaluate(i=>__press(i,true),i);await page.waitForTimeout(80);await page.evaluate(i=>__press(i,false),i);await page.waitForTimeout(80)};
  const until=(f,ms=8000)=>page.waitForFunction(f,null,{timeout:ms,polling:50}).then(()=>true,()=>false);
  const atTitle=()=>until(()=>window.ncc&&ncc.S.scene&&ncc.S.scene.scene.key==='title');
  const inScene=k=>until(new Function(`return ncc.S.scene&&ncc.S.scene.scene.key==='${k}'&&ncc.G.mode==='play'`));
  const row=id=>`.cr-row[data-id="${id}"]`;
  const pv=()=>page.evaluate(()=>ncc.S.scene.pv&&ncc.S.scene.pv.name);
  try{
  await page.goto(`http://localhost:${port}/`);await atTitle();

  console.log('L\'écran de création');
  await page.click('#cEdge');await page.click('#startBtn');
  ok(await until(()=>ncc.G.mode==='create'&&!document.getElementById('creator').hidden),'ENTRER ouvre la création de personnage');
  ok(await until(()=>!!(ncc.S.scene.pv&&ncc.S.scene.pv.name),3000),'aperçu animé du runner');
  const st0=await page.evaluate(()=>ncc.S.scene.fake.st);await page.waitForTimeout(2200);
  ok(await page.evaluate(s=>ncc.S.scene.fake.st!==s,st0),'l\'aperçu change de pose (repos, course, combo, visée)');
  const a=await pv();
  await page.click(row('cheveux')+' .cr-arrow:last-of-type');await page.waitForTimeout(100);
  const b2=await pv();ok(a!==b2,'changer de coiffure change l\'aperçu');
  await page.click(row('cheveux')+' .swatch:nth-child(8)');await page.waitForTimeout(100);
  ok(await pv()!==b2&&await page.evaluate(()=>ncc.S.preview.look.cheveux.c==='#ff2fa8'),'couleur des cheveux appliquée');
  await page.click(row('veste')+' .cr-arrow:first-of-type');// blouson → aucune
  ok(await page.evaluate(()=>!ncc.S.preview.look.veste),'veste retirée (« aucun »)');
  await page.click(row('gabarit')+' .cr-arrow:last-of-type');
  ok(await page.evaluate(()=>ncc.S.preview.look.gabarit===1.1),'gabarit massif');
  // manette : ↓ jusqu'à « Accessoire », → lunettes, Y couleur suivante
  for(let i=0;i<12;i++){if(await page.evaluate(()=>document.querySelector('.cr-row.sel')?.dataset.id)==='accessoire')break;await tap(13)}
  await tap(15);ok(await page.evaluate(()=>ncc.S.preview.look.accessoire?.v==='lunettes'),'manette : ↓ puis → met des lunettes');
  const c0=await page.evaluate(()=>ncc.S.preview.look.accessoire.c);await tap(3);
  ok(await page.evaluate(c=>ncc.S.preview.look.accessoire.c!==c,c0),'manette : Y change la couleur');
  await page.click('#crRandom');ok(await page.evaluate(()=>!!ncc.S.preview.look.corps),'« Au hasard » compose une tenue complète');
  await page.click('#crClass');ok(await page.evaluate(()=>ncc.S.preview.look.haut.c==='#f3e600'),'« Tenue de la classe » rend celle de l\'edgerunner');
  await page.click(row('cheveux')+' .cr-arrow:last-of-type');await page.click(row('implant')+' .cr-arrow:last-of-type');
  await page.fill('#crName','Mara');
  await page.click('#crBack');ok(await until(()=>ncc.G.mode==='title'&&!document.getElementById('title').hidden&&!ncc.S.scene.pv),'RETOUR ramène au titre');
  await page.click('#startBtn');await until(()=>ncc.G.mode==='create');
  await page.click(row('cheveux')+' .cr-arrow:last-of-type');await page.click(row('implant')+' .cr-arrow:last-of-type');await page.fill('#crName','Mara');
  const chosen=await page.evaluate(()=>JSON.stringify(ncc.S.preview.look));

  console.log('En jeu');
  await page.click('#crStart');await inScene('street');
  ok(await page.evaluate(c=>JSON.stringify(ncc.G.look)===c,chosen),'le runner porte la tenue choisie');
  ok(await page.evaluate(()=>ncc.G.name==='Mara'),'il s\'appelle Mara');
  ok(await page.evaluate(()=>{const rv=ncc.S.scene.rigs.get(ncc.G.p);return rv&&rv.name===ncc.S.scene.rigs.get(ncc.G.p).name&&rv.name.startsWith('doll-')}),'son pantin est celui de la tenue');
  await page.evaluate(()=>ncc.goMap('pachinko'));await inScene('pachinko');
  await page.evaluate(()=>{ncc.G.p.x=372;ncc.G.p.y=146});await page.waitForTimeout(150);await page.keyboard.press('e');
  await until(()=>ncc.G.mode==='dialog');await page.keyboard.press('e');
  ok(await until(()=>!document.getElementById('dlgMe').hidden&&document.getElementById('dlgMe').src.startsWith('data:image')),'son portrait accompagne ses choix de réponse');
  for(let i=0;i<20&&await page.evaluate(()=>ncc.G.mode==='dialog');i++){await page.keyboard.press(await page.$('#dlgChoices button')?'1':'e');await page.waitForTimeout(60)}

  console.log('Sauvegarde');
  await page.reload();await atTitle();
  ok((await page.textContent('#contInfo')).startsWith('Mara · Edgerunner'),'le résumé de la sauvegarde commence par son nom');
  ok(await page.evaluate(()=>(document.getElementById('contMe').src||'').startsWith('data:image')),'et montre son portrait');
  await page.click('#contBtn');await inScene('pachinko');
  ok(await page.evaluate(c=>JSON.stringify(ncc.G.look)===c&&ncc.G.name==='Mara',chosen),'reprise : même tenue, même nom');
  // une sauvegarde d'avant A4 (version 1, sans tenue) se reprend avec la tenue de sa classe
  await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ncc-save'));s.v=1;delete s.G.look;delete s.G.name;localStorage.setItem('ncc-save',JSON.stringify(s));
    ncc.S.scene.scene.start('title',{})});
  await page.evaluate(()=>{ncc.G.mode='title'});await page.reload();await atTitle();
  ok(await page.evaluate(()=>!document.getElementById('contBox').hidden),'sauvegarde de la version 1 : migrée, reprenable');
  await page.click('#contBtn');await inScene('pachinko');
  ok(await page.evaluate(()=>ncc.G.look===null&&(ncc.S.scene.rigs.get(ncc.G.p)?.name||'').startsWith('doll-')),'elle reprend avec la tenue de la classe');

  console.log('Mort');
  await page.evaluate(()=>{ncc.G.name='Mara';ncc.G.q=2;ncc.goMap('warehouse')});await inScene('warehouse');
  await page.evaluate(()=>{ncc.G.p.hp=1});
  ok(await until(()=>!document.getElementById('result').hidden,40000),'FLATLINE');
  ok((await page.textContent('#resText')).startsWith('Flatline pour Mara.'),'l\'écran de mort le nomme');
  ok(await page.evaluate(()=>!document.getElementById('resMe').hidden&&document.getElementById('resMe').src.startsWith('data:image')),'et montre son portrait');
  }catch(e){console.log('ÉCHEC :',e.message);fails++}
  console.log(errs.length?'Erreurs JavaScript :\n  '+errs.join('\n  '):'Aucune erreur JavaScript.');
  await b.close();srv.kill();console.log(fails||errs.length?'KO':'OK');process.exit(fails||errs.length?1:0);
})();
