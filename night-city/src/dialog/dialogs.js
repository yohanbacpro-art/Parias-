import {mk} from '../core/util.js';
import {G,S} from '../core/state.js';
import {clearPressed,hit,act,mouse,keys} from '../core/input.js';
import {OPT} from '../core/options.js';
import {sfx} from '../audio/sfx.js';
import {PAL,WEAP,IMPL} from '../data/content.js';
import {drawBust,getPortrait,setPortrait,CANON} from '../render/characters.js';
import {builtinPortrait} from '../render/portraits.js';
import {runnerBust} from '../render/doll.js';
import {LOOKS} from '../data/looks.js';
import {goMap,startStreetFight,endAct1,floatText} from '../game/flow.js';
/* ================= DIALOGS ================= */
export function DLGS(key){
  const wk='Wakako Okada';
  if(key==='wakako'){
    if(G.q>=1&&G.q<=3)return {n:{a:{who:wk,text:"Le gamin attend. Moi aussi. Et le thé refroidit."}}};
    if(G.q>=5)return {n:{a:{who:wk,text:"J'ai passé des appels. Personne veut parler de Kage. C'est mauvais signe.",next:'b'},b:{who:wk,text:"Reviens plus tard. Et garde ton holo allumé, ne ?"}}};
    if(G.q===4)return {n:{
      a:{who:wk,text:"Le gamin est rentré chez lui. Son père pleure. Bien.",next:'b'},
      b:{who:wk,text:"T'as autre chose. Ça se voit sur ta tête.",choices:[{t:"Le Boucher avait ça sur lui. Un éclat.",go:'d'},{t:"Rien. Paie-moi.",go:'c'}]},
      c:{who:wk,text:"Menteur. Mais un menteur qui ramène les gamins vivants. Montre.",next:'d'},
      d:{narr:1,who:wk,text:"Elle glisse l'éclat dans son terminal. Son visage ne bouge pas. Elle repose sa tasse.",next:'e'},
      e:{who:wk,text:"Des yeux Kiroshi qui sont pas encore sortis. Un acheteur qui signe KAGE.",next:'f'},
      f:{who:wk,text:"C'était pas un enlèvement. C'était une commande.",choices:[{t:"Qui est Kage ?",go:'g'},{t:"Ça change quoi pour moi ?",go:'h'}]},
      g:{who:wk,text:"Si je le savais, tu serais déjà mort. Moi aussi, peut-être.",next:'i'},
      h:{who:wk,text:"Ça veut dire que quelqu'un a perdu sa marchandise. Et que t'es le dernier à l'avoir eue entre les mains.",next:'i'},
      i:{who:wk,text:"T'as jamais vu cet éclat. Compris ? Maintenant, sors. J'ai des appels à passer.",after:endAct1},
    }};
    const ask=[{t:"Combien ?",go:'w4'},{t:"Ils sont combien, là-bas ?",go:'w3b'},{t:"Pourquoi moi ?",go:'w3c'}];
    return {n:{
      a:{who:wk,text:"Assieds-toi. Thé ?",choices:[{t:"Volontiers.",go:'a1'},{t:"Pas le temps pour le thé.",go:'a2'}]},
      a1:{who:wk,text:"Bien. Au moins t'as des manières.",next:'w1'},
      a2:{who:wk,text:"Tout le monde a le temps pour le thé. Ceux qui disent le contraire meurent jeunes.",next:'w1'},
      w1:{who:wk,text:"Les Désosseurs ont enlevé un gamin. Kenji Mori. Dix-neuf ans.",next:'w2'},
      w2:{who:wk,text:"Ils le gardent dans un entrepôt à Kabuki. S'ils commencent à le découper…",choices:ask},
      w3b:{who:wk,text:"Une dizaine. Et leur boucher. Un type qui découpe les gens pour le plaisir.",next:'w3x'},
      w3c:{who:wk,text:"Parce que t'es là. Et parce que t'as besoin d'argent. Je me trompe ?",next:'w3x'},
      w3x:{who:wk,text:"Alors ?",choices:ask},
      w4:{who:wk,text:"Trois mille. Vivant. Mort, il vaut zéro.",choices:[{t:"Ça marche.",go:'acc',fx:()=>G.reward=3000},{t:"Pour le Boucher ? Quatre mille.",go:()=>G.rep>=10?'nok':'nno'}]},
      nok:{who:wk,text:"Tsk… Trois mille cinq. Et prends pas l'habitude.",next:'acc',fx:()=>G.reward=3500},
      nno:{who:wk,text:"Personne connaît ton nom dans cette rue. Trois mille, ou je trouve quelqu'un d'autre.",choices:[{t:"D'accord. Trois mille.",go:'acc',fx:()=>G.reward=3000},{t:"Laisse tomber.",go:'end'}]},
      acc:{who:wk,text:"Passe voir Ishikawa à la clinique si t'as besoin de chrome. Yuki vend des flingues de l'autre côté de la rue. Le taxi t'attend au bout.",fx:()=>{G.q=1}},
    }};
  }
  if(key==='guard')return {n:{a:{who:'Garde du corps',text:G.q===0?"Madame Okada t'attend au fond. Garde tes mains là où je les vois.":"Circule."}}};
  if(key==='tyger'){const tc='Tyger Claw';return {n:{
    a:{who:tc,text:"Oi. Gaijin.",next:'b'},b:{who:tc,text:"C'est notre trottoir, ici. Tu passes, tu paies.",next:'c'},
    c:{who:tc,text:"Cent eddies. Maintenant.",choices:[{t:"Tiens. Prends-les.",go:()=>G.eddies>=100?'pay':'broke'},{t:"Viens les chercher.",go:'f1'},{t:"Je cherche pas d'embrouille.",go:'t3'}]},
    pay:{who:tc,text:"Sage décision. Dégage.",fx:()=>{G.eddies-=100}},
    broke:{who:tc,text:"T'as même pas cent balles ? Pathétique.",next:'f2'},
    t3:{who:tc,text:"Trop tard pour ça.",next:'f2'},
    f1:{who:tc,text:"Hah ! Il a des tripes, le gaijin. On va voir de quelle couleur.",next:'f2'},
    f2:{who:tc,text:"Yare !",after:startStreetFight}}}}
  if(key==='ramen')return {n:{
    a:{who:'Vendeur de ramen',text:"Irasshai ! Un bol ? Trente eddies, ça remet d'aplomb.",choices:[{t:"Un bol, s'il te plaît.",go:()=>G.eddies>=30?'b':'c'},{t:"Pas maintenant.",go:'end'}]},
    b:{who:'Vendeur de ramen',text:"Hai, dōzo ! Attention, c'est chaud.",fx:()=>{G.eddies-=30;G.p.hp=Math.min(G.p.maxHp,G.p.hp+50);floatText(G.p,'+50 PV','#7cff6b')}},
    c:{who:'Vendeur de ramen',text:"Pas d'eddies, pas de ramen. Désolé, mon pote."}}};
  if(key==='yuki'){
    const list=()=>[...Object.entries(WEAP).filter(([k])=>k!=='pistol').map(([k,w])=>({t:G.owned.includes(k)?`${w.name} · déjà à toi`:`${w.name} · ${w.price} €$`,off:G.owned.includes(k),go:()=>buyWeapon(k)})),{t:"Je regarde, c'est tout.",go:'end'}];
    return {n:{
      a:{who:'Yuki',text:"Yo. T'as une tête à avoir besoin de plomb. Saratoga pour arroser, Carnage pour repeindre les murs, Overture si tu sais viser.",choices:list},
      ok:{who:'Yuki',text:"Elle est à toi. Prends-en soin, elle te le rendra.",next:'a2'},
      poor:{who:'Yuki',text:"Pas d'eddies, pas de fer. C'est la règle.",next:'a2'},
      a2:{who:'Yuki',text:"Autre chose ?",choices:list}}};
  }
  if(key==='doc'){
    const list=()=>[...Object.entries(IMPL).filter(([k,i])=>!i.cls||i.cls===G.cls).map(([k,i])=>({t:G.impl[k]?`${i.name} · installé`:`${i.name} (${i.desc}) · ${i.price} €$`,off:!!G.impl[k],go:()=>buyImplant(k)})),
      {t:'Me rafistoler · 100 €$',go:()=>{if(G.eddies<100)return 'poor';G.eddies-=100;G.p.hp=G.p.maxHp;return 'heal'}},{t:"Rien pour l'instant.",go:'end'}];
    return {n:{
      a:{who:'Doc Ishikawa',text:"Encore un qui veut du chrome. Assieds-toi. Qu'est-ce qu'on installe ?",choices:list},
      ok:{who:'Doc Ishikawa',text:"C'est installé. Si tes doigts tremblent la nuit, c'est normal. Enfin, presque.",next:'a2'},
      heal:{who:'Doc Ishikawa',text:"Recousu. Essaie de garder ton sang à l'intérieur, cette fois.",next:'a2'},
      poor:{who:'Doc Ishikawa',text:"Reviens avec des eddies. Je fais pas crédit.",next:'a2'},
      a2:{who:'Doc Ishikawa',text:"Autre chose ?",choices:list}}};
  }
  if(key==='taxi'){const d='Delamain';
    if(G.q===1)return {n:{a:{who:d,text:"Bonsoir. Delamain, à votre service. Destination enregistrée : Kabuki, Watson. Un entrepôt… peu recommandable.",choices:[{t:"On y va.",go:'b'},{t:"Pas encore.",go:'end'}]},b:{who:d,text:"Très bien. Bouclez votre ceinture, je vous prie.",after:()=>{G.q=2;goMap('warehouse')}}}};
    return {n:{a:{who:d,text:G.q===0?"Bonsoir. Delamain, à votre service. Aucune course enregistrée. Je vous suggère de consulter votre fixer.":"Bonsoir. Aucune course en attente pour le moment."}}};}
  if(key==='kenji')return {n:{
    a:{who:'Kenji Mori',text:"T'es… t'es pas l'un d'eux ?",choices:[{t:"Wakako m'envoie. Lève-toi.",go:'b'},{t:"Ton père paie. Je livre.",go:'b'}]},
    b:{who:'Kenji Mori',text:"Ils parlaient de mes yeux. Le gros, là, le Boucher… il disait qu'un client les attendait.",next:'c'},
    c:{who:'Kenji Mori',text:"C'est des protos, mec. Mon père bosse chez Kiroshi. Il me les a posés en douce.",choices:[{t:"Qui est le client ?",go:'d'},{t:"On en parle plus tard. On se tire.",go:'end'}]},
    d:{who:'Kenji Mori',text:"J'en sais rien ! Ils disaient juste « Kage ». Kage veut ses yeux."}},
    after:()=>{G.q=4;G.eddies+=G.reward;G.rep+=20;goMap('street',1300,300);S.timers.push({t:1.3,fn:()=>openDialog('call',{key:'wakako',cols:PAL.wakako,name:'Wakako Okada'})})}};
  if(key==='call')return {n:{a:{who:'Wakako Okada · appel',text:`Le gamin est vivant. Bien. ${G.reward} eddies sur ton compte.`,next:'b'},b:{who:'Wakako Okada · appel',text:"Le Boucher avait un éclat, je me trompe ? Passe me voir. Pas au téléphone."}}};
}
export function buyWeapon(k){const w=WEAP[k];if(G.owned.includes(k))return 'a2';if(G.eddies<w.price)return 'poor';G.eddies-=w.price;G.owned.push(k);G.mags[k]=w.mag;G.weapon=k;G.p.gun=k;return 'ok'}
export function buyImplant(k){const i=IMPL[k];if(G.impl[k])return 'a2';if(G.eddies<i.price)return 'poor';G.eddies-=i.price;G.impl[k]=true;if(k==='deck2'){G.maxRam=14;G.ram=14}return 'ok'}

const pcv=document.getElementById('portrait'),pctx=pcv.getContext('2d');pctx.imageSmoothingEnabled=false;
export const dlg=document.getElementById('dlg'),dName=document.getElementById('dlgName'),dText=document.getElementById('dlgText'),dCh=document.getElementById('dlgChoices'),dHint=document.getElementById('dlgHint');
export const pimg=document.getElementById('pimg'),pcap=document.getElementById('pcap'),pfile=document.getElementById('pfile');
let D=null;
export function openDialog(key,npc){const tree=DLGS(key);if(!tree)return;G.mode='dialog';D={tree,npc,node:null,shown:0,choices:[]};dlg.hidden=false;clearPressed();mouse.l=mouse.r=keys.mouse0=keys.mouse2=false;showPortrait(npc);goNode(Object.keys(tree.n)[0])}
export function goNode(id){
  if(typeof id==='function')id=id();
  const prev=D.node;if(id==='end'||!id){closeDialog(prev);return}
  const n=D.tree.n[id];D.node=n;D.shown=0;if(n.fx)n.fx();
  dName.textContent=n.who||'';dText.textContent='';dText.className=n.narr?'narr':'';dCh.innerHTML='';dHint.hidden=true;document.getElementById('dlgMe').hidden=true;
}
export function showChoices(){
  const n=D.node;dCh.innerHTML='';
  const ch=typeof n.choices==='function'?n.choices():n.choices;D.choices=ch||[];
  D.sel=-1;
  // le portrait du runner accompagne ses répliques possibles
  const me=document.getElementById('dlgMe'),bust=ch&&G.p?runnerBust(G.look||LOOKS[G.cls],G.cls==='net'?'#28f0e6':'#f3e600'):null;
  if(bust){me.src=bust;me.hidden=false}else me.hidden=true;
  if(ch){ch.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+c.t;b.id='ch'+i;if(c.off)b.className='off';b.onclick=()=>pickChoice(i);dCh.appendChild(b)});dHint.hidden=true}else dHint.hidden=false;
}
export function pickChoice(i){const c=D.choices[i];if(!c)return;sfx('ui');if(c.fx)c.fx();goNode(c.go)}
export function advance(){const n=D.node;if(D.shown<n.text.length){D.shown=n.text.length;dText.textContent=n.text;showChoices();return}if(n.choices)return;if(n.next)goNode(n.next);else closeDialog(n)}
export function closeDialog(n){dlg.hidden=true;const tree=D.tree;D=null;G.mode='play';clearPressed();if(n&&n.after)n.after();else if(tree.after)tree.after()}
dlg.addEventListener('click',e=>{if(!e.target.closest('button')&&D)advance()});
export function showPortrait(npc){
  const key=npc&&npc.key||'x';D.pkey=key;const data=getPortrait(key)||builtinPortrait(key);
  drawBust(pctx,npc&&npc.cols||{jacket:'#2b2342',skin:'#c98f6e',hair:'#111111',accent:'#ffb000'},key);
  if(data){pimg.src=data;pimg.hidden=false;pcap.textContent="Changer l'image"}else{pimg.hidden=true;pcap.textContent=CANON[key]?'Ajouter un portrait':"Changer l'image"}
}
document.getElementById('pframe').addEventListener('click',()=>{pfile.value='';pfile.click()});
pfile.addEventListener('change',()=>{const f=pfile.files&&pfile.files[0];if(!f||!D)return;const key=D.pkey;const rd=new FileReader();
  rd.onload=()=>{const im=new Image();im.onload=()=>{const [c,g]=mk(192,224);g.imageSmoothingEnabled=true;const s=Math.max(192/im.width,224/im.height);const w=im.width*s,h=im.height*s;g.drawImage(im,(192-w)/2,(224-h)/3,w,h);
    const data=c.toDataURL('image/jpeg',.85);setPortrait(key,data);if(D&&D.pkey===key){pimg.src=data;pimg.hidden=false;pcap.textContent="Changer l'image"}};im.src=rd.result};rd.readAsDataURL(f)});

// Appelé à chaque image par la scène tant qu'un dialogue est ouvert : texte qui défile (vitesse réglable),
// E / Entrée / Espace / A pour avancer ; 1 à 7 (ou & é " ' ( - è en AZERTY sans Maj) pour choisir,
// ou flèches / croix de la manette pour se déplacer dans les choix, puis Entrée / A.
const CHK=['&','é','"',"'",'(','-','è'];
function highlight(i){D.sel=i;[...dCh.children].forEach((b,j)=>b.classList.toggle('sel',j===i))}
export function dialogTick(dt){
  if(!D)return;const n=D.node;
  if(D.shown<n.text.length){D.shown=Math.min(n.text.length,D.shown+dt*OPT.textSpeed);dText.textContent=n.text.slice(0,D.shown|0);if(D.shown>=n.text.length)showChoices()}
  const ready=D.shown>=n.text.length,nch=ready?D.choices.length:0;
  if(nch&&hit('arrowdown','pad:down'))highlight((D.sel+1)%nch);
  if(nch&&hit('arrowup','pad:up'))highlight((D.sel-1+nch)%nch);
  if(act('use')||hit('enter',' ','pad:a')){if(nch&&D.sel>=0)pickChoice(D.sel);else advance()}
  for(let i=0;i<7;i++)if(D&&hit(String(i+1),CHK[i])&&D.shown>=D.node.text.length)pickChoice(i);
}
