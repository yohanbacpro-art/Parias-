// Tenues des personnages (A3) : pour chaque calque, une variante et une couleur.
// Calques et variantes disponibles : src/assets/doll/doll.json (fabriqués par tools/doll/make_layers.py).
// Une tenue sert au runner, aux PNJ et aux ennemis : les gangs se reconnaissent à leurs vêtements.
// Le runner du joueur prendra la sienne à la création de personnage (A4) ; en attendant, celle de sa classe.
const L=(corps,bas,chaussures,haut,veste,cheveux,accessoire,implant)=>{
  const o={};const set=(k,v)=>{if(v)o[k]={v:v[0],c:v[1]}};
  set('corps',corps);set('bas',bas);set('chaussures',chaussures);set('haut',haut);set('veste',veste);set('cheveux',cheveux);set('accessoire',accessoire);set('implant',implant);
  return o;
};
export const LOOKS={
  edge:  L(['standard','#d8a07a'],['pantalon','#18151f'],['bottes','#0b0a10'],['tshirt','#f3e600'],['blouson','#2b2342'],['courts','#15131f']),
  net:   L(['standard','#c98f6e'],['cargo','#101420'],['baskets','#28f0e6'],['sweat','#121a2c'],null,['longs','#c22fd0'],null,['visiere','#28f0e6']),
  // Désosseurs : masques, débardeurs kaki, treillis
  scav:  L(['standard','#b0846a'],['cargo','#2a2824'],['bottes','#151210'],['debardeur','#4a4c36'],null,['rase','#2a2420'],['masque','#2b2b2b']),
  scavG: L(['standard','#9c7058'],['cargo','#26221e'],['bottes','#151210'],['debardeur','#5b3b2a'],['blouson','#5b3b2a'],['courts','#3a2a20'],['masque','#2b2b2b']),
  boss:  L(['standard','#9a6a50'],['pantalon','#22201e'],['bottes','#111111'],['debardeur','#5a2420'],null,['rase','#1a1a1a'],['tablier','#8a8270']),
  // PNJ
  wakako:L(['standard','#e3bb98'],['pantalon','#1d1424'],['baskets','#0a0a0a'],['tshirt','#2a2a24'],['manteau','#2a2a24'],['chignon','#cfcfd8']),
  guard: L(['standard','#c99878'],['pantalon','#121216'],['bottes','#050505'],['tshirt','#2a2a30'],['blouson','#121216'],['courts','#0e0e0e'],['lunettes','#3a3a46']),
  doc:   L(['standard','#d8b090'],['pantalon','#3a4440'],['baskets','#1a1a1a'],['tshirt','#3a4440'],['manteau','#cfd8d0'],['courts','#8a8a8a'],null,['kiroshi','#7cff6b']),
  yuki:  L(['standard','#c88a64'],['cargo','#22201e'],['bottes','#111111'],['debardeur','#3a2a1a'],null,['courts','#e8e8e8'],['bandana','#ff7a30']),
  kenji: L(['standard','#e0b896'],['pantalon','#3a3a48'],['baskets','#222222'],['sweat','#7a7a8e'],null,['courts','#101010'],null,['kiroshi','#28d8ff']),
  ramen: L(['standard','#d9a982'],['pantalon','#2a2a33'],['baskets','#111111'],['tshirt','#e8e4dc'],null,['courts','#222222'],['tablier','#c0392b']),
};
// Tenue d'une entité du jeu, ou null (dessin d'origine).
export function lookFor(e,G){
  if(e.player)return G.look||LOOKS[G.cls]||null;
  if(e.look)return e.look;
  if(e.enemy&&e.type==='boss')return LOOKS.boss;
  if(e.enemy&&e.type==='thug')return LOOKS.scav;
  if(e.enemy&&(e.type==='gunner'||e.type==='smgger'))return LOOKS.scavG;
  return LOOKS[e.key]||null;
}

// ---- Création de personnage (A4) ----
// Couleurs proposées, par famille.
export const PALETTES={
  peau:['#f0c8a8','#e0b48e','#d8a07a','#c98f6e','#b0846a','#8d5a3c','#6b4430','#4a2e22'],
  cheveux:['#15131f','#3a2a1a','#7a3a1a','#d8b060','#e8e8e8','#8a8a8a','#c22fd0','#ff2fa8','#28f0e6','#f3e600','#7cff6b','#ff7a30'],
  tissu:['#18151f','#2b2342','#121a2c','#3a3448','#4a4c36','#5b3b2a','#7a1a22','#e8e4dc','#cfd8d0','#f3e600','#ff2fa8','#28f0e6','#ff7a30','#7cff6b'],
  implant:['#28f0e6','#ff2fa8','#f3e600','#7cff6b','#ff3b30','#c8c8d0'],
};
// Lignes du créateur : un calque, les variantes proposées (null = aucune), la famille de couleurs.
export const CREATOR=[
  {slot:'corps',label:'Peau',variants:['standard'],pal:'peau'},
  {slot:'visage',label:'Visage',variants:[null,'cicatrice','barbe','bouc','tatouage'],pal:'cheveux'},
  {slot:'cheveux',label:'Coiffure',variants:['courts','crete','longs','chignon','rase'],pal:'cheveux'},
  {slot:'implant',label:'Implant visible',variants:[null,'kiroshi','visiere','plaques','mantis'],pal:'implant'},
  {slot:'haut',label:'Haut',variants:['tshirt','debardeur','sweat'],pal:'tissu'},
  {slot:'veste',label:'Veste',variants:[null,'blouson','manteau'],pal:'tissu'},
  {slot:'bas',label:'Bas',variants:['pantalon','cargo','short'],pal:'tissu'},
  {slot:'chaussures',label:'Chaussures',variants:['bottes','baskets'],pal:'tissu'},
  {slot:'accessoire',label:'Accessoire',variants:[null,'lunettes','masque','bandana'],pal:'tissu'},
];
// Gabarit : une échelle d'affichage (la zone de coups ne change pas).
export const GABARITS=[['svelte',.92],['standard',1],['massif',1.1]];
export const VARIANT_NAMES={standard:'standard',cicatrice:'cicatrice',barbe:'barbe',bouc:'bouc',tatouage:'tatouage',
  courts:'courts',crete:'crête',longs:'longs',chignon:'chignon',rase:'rasés',kiroshi:'yeux Kiroshi',visiere:'visière',plaques:'plaques faciales',mantis:'avant-bras mantis',
  tshirt:'t-shirt',debardeur:'débardeur',sweat:'sweat',blouson:'blouson',manteau:'long manteau',pantalon:'pantalon',cargo:'treillis',short:'short',
  bottes:'bottes',baskets:'baskets',lunettes:'lunettes',masque:'masque respiratoire',bandana:'bandana',svelte:'svelte',massif:'massif'};
export const RUNNER_NAMES=['Rook','Jinx','Vex','Mako','Rhea','Sol','Dex','Lux','Zed','Ash','Ryo','Nix','Juno','Kaito','Mara','Sasha'];
// Copie indépendante d'une tenue (pour la modifier sans toucher aux modèles).
export const cloneLook=l=>JSON.parse(JSON.stringify(l));
const any=a=>a[Math.random()*a.length|0];
export function randomLook(){
  const o={gabarit:any(GABARITS)[1]};
  for(const r of CREATOR){const v=r.slot==='corps'?'standard':any(r.variants);if(v)o[r.slot]={v,c:any(PALETTES[r.pal])}}
  if(o.visage&&o.cheveux&&(o.visage.v==='barbe'||o.visage.v==='bouc'))o.visage.c=o.cheveux.c;
  return o;
}
