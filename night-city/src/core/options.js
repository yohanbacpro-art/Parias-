// Options du joueur, gardées dans le navigateur (localStorage « ncc-options »).
// Les commandes sont des listes de « touches » : e.key en minuscules, plus des pseudo-touches
// pour la souris (mouse0, mouse2, wheel) et la manette (pad:a, pad:rt…). La même liste sert
// au clavier, à la souris et à la manette : réassigner une action, c'est changer sa liste.
export const ACTIONS=[
  ['up','Haut'],['down','Bas'],['left','Gauche'],['right','Droite'],
  ['fire','Tirer'],['melee','Frapper'],['dash','Dash'],['reload','Recharger'],['cycle','Changer d\'arme'],
  ['special','Sandevistan'],['hack1','Piratage 1 · Court-circuit'],['hack2','Piratage 2 · Surchauffe'],['hack3','Piratage 3 · Contagion'],
  ['use','Parler / entrer'],['auto','Combat auto'],['options','Options'],
];
export const DEFAULT_BINDS={
  up:['z','w','arrowup'],down:['s','arrowdown'],left:['q','a','arrowleft'],right:['d','arrowright'],
  fire:['k','mouse0','pad:rt'],melee:['j','mouse2','pad:rb'],dash:[' ','l','pad:a'],reload:['r','pad:x'],cycle:['x','wheel','pad:y'],
  special:['shift','v','pad:lb'],hack1:['1','&','pad:left'],hack2:['2','é','pad:up'],hack3:['3','"','pad:right'],
  use:['e','enter','pad:b'],auto:['t','tab','pad:back'],options:['escape','pad:start'],
};
const DEF={volume:.7,shake:1,textSpeed:55,autoDefault:false,paintedSprites:true};
function load(){
  let o={};try{o=JSON.parse(localStorage.getItem('ncc-options'))||{}}catch(e){o={}}
  const binds={};for(const [a] of ACTIONS)binds[a]=Array.isArray(o.binds&&o.binds[a])?o.binds[a]:[...DEFAULT_BINDS[a]];
  return Object.assign({},DEF,o,{binds});
}
export const OPT=load();
export function saveOpt(){try{localStorage.setItem('ncc-options',JSON.stringify(OPT))}catch(e){}}
export function resetBinds(){for(const [a] of ACTIONS)OPT.binds[a]=[...DEFAULT_BINDS[a]];saveOpt()}
// Une touche du clavier ne sert qu'à une action : la poser sur une action l'enlève des autres.
export function rebind(action,key){
  for(const [a] of ACTIONS)OPT.binds[a]=OPT.binds[a].filter(k=>k!==key);
  OPT.binds[action]=[key,...OPT.binds[action].filter(k=>isPadOrMouse(k))];saveOpt();
}
export const isPadOrMouse=k=>k.startsWith('pad:')||k.startsWith('mouse')||k==='wheel';
const NAMES={' ':'ESPACE',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',shift:'MAJ',control:'CTRL',alt:'ALT',enter:'ENTRÉE',escape:'ÉCHAP',tab:'TAB',
  backspace:'RETOUR',mouse0:'CLIC G',mouse2:'CLIC D',wheel:'MOLETTE'};
const PAD={a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',back:'SELECT',start:'START',up:'CROIX ↑',down:'CROIX ↓',left:'CROIX ←',right:'CROIX →',ls:'L3',rs:'R3'};
export function keyName(k){if(k.startsWith('pad:'))return PAD[k.slice(4)]||k;return NAMES[k]||k.toUpperCase()}
