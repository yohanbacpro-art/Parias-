// Personnages en calques (A3) : un pantin habillé couche par couche.
//
// Chaque calque (src/assets/doll/<calque>-<variante>.png, 96×34) contient les six morceaux du
// pantin, de face, en niveaux de gris. Pour une tenue donnée (src/data/looks.js), on empile les
// calques dans l'ordre (corps → bas → chaussures → haut → veste → cheveux → accessoire → implant),
// on recolore les gris selon la couleur choisie, et on obtient six textures : une par morceau.
// Le résultat est un pantin comme les autres (rigs.js), animé par le même code, gore compris.
// Les textures d'une tenue sont fabriquées une fois, puis réutilisées par tous ceux qui la portent.
import dollData from '../assets/doll/doll.json';
import {S} from '../core/state.js';
import {RIGS,rigKey} from './rigs.js';

const files=import.meta.glob('../assets/doll/*.png',{eager:true,query:'?url',import:'default'});
export const DOLL=dollData;
const [CW,CH]=DOLL.case,SK=DOLL.squelette;

// Le squelette commun à tous les personnages en calques, au format des pantins (rigs.json).
export const DOLL_RIG={h:SK.h,pieds:SK.pieds,repos:SK.repos,main:SK.main,morceaux:{}};
for(const p of DOLL.cases){const [px,py]=SK.pivots[p];DOLL_RIG.morceaux[p]={x:0,y:0,w:CW,h:CH,px,py}}

// À appeler dans le preload() d'une scène, une fois.
export function preloadDoll(scene){
  for(const [p,url] of Object.entries(files))scene.load.image('dollsrc:'+p.split('/').pop().replace('.png',''),url);
}

// Pixels d'un calque, lus une fois.
const pixels={};
function layer(id){
  if(id in pixels)return pixels[id];
  const tm=S.game&&S.game.textures,key='dollsrc:'+id;
  if(!tm||!tm.exists(key))return pixels[id]=null;
  const img=tm.get(key).getSourceImage(),c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const g=c.getContext('2d');g.drawImage(img,0,0);return pixels[id]=g.getImageData(0,0,c.width,c.height);
}
// Rampe de 4 tons pour une couleur : contour, ombre, base, lumière.
const T=DOLL.tons,FACT={[T.contour]:.35,[T.ombre]:.7,[T.base]:1,[T.lumiere]:1.3};
function tone(hex,gray){
  const n=parseInt(hex.slice(1),16),k=FACT[gray]??gray/T.base;
  return [Math.min(255,(n>>16&255)*k|0),Math.min(255,(n>>8&255)*k|0),Math.min(255,(n&255)*k|0)];
}
function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)}
export const lookId=look=>DOLL.ordre.map(s=>look[s]?`${s}:${look[s].v}:${look[s].c}`:'').join('|');

// Nom du pantin de cette tenue (textures fabriquées à la première demande), ou null.
export function ensureDoll(look){
  const name='doll-'+hash(lookId(look));if(RIGS[name])return name;
  const tm=S.game&&S.game.textures;if(!tm||!layer('corps-standard'))return null;
  DOLL.cases.forEach((part,i)=>{
    const c=document.createElement('canvas');c.width=CW;c.height=CH;const g=c.getContext('2d'),out=g.createImageData(CW,CH);
    for(const slot of DOLL.ordre){const l=look[slot];if(!l)continue;const d=layer(`${slot}-${l.v}`);if(!d)continue;
      for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const si=(y*d.width+i*CW+x)*4,a=d.data[si+3];if(!a)continue;
        const r=d.data[si],gg=d.data[si+1],b=d.data[si+2],col=r===gg&&gg===b?tone(l.c,r):[r,gg,b],oi=(y*CW+x)*4;
        out.data[oi]=col[0];out.data[oi+1]=col[1];out.data[oi+2]=col[2];out.data[oi+3]=255}}
    g.putImageData(out,0,0);
    const key=rigKey(name,part);if(tm.exists(key))tm.remove(key);tm.addCanvas(key,c);
  });
  RIGS[name]=DOLL_RIG;return name;
}
