// Pantins articulés : les personnages peints de la planche 5, animés en direct.
//
// tools/rig/make_rigs.py découpe chaque sprite en six morceaux (jambes, buste, bras arrière,
// bras avant, tête) et note leurs articulations dans src/assets/rigs/rigs.json. Ici, chaque
// personnage devient un Phaser.Container dont on fait tourner et bouger les morceaux selon son
// état de combat — le même état que lit drawChar (st, anim, t, aim, f, flash, dead, headless…) :
// la simulation ne sait pas qu'un personnage est un pantin.
//
// Les angles sont donnés pour un personnage tourné vers la droite ; le miroir (scaleX = -1)
// s'occupe de la gauche.
import rigsData from '../assets/rigs/rigs.json';
import {OPT} from '../core/options.js';
import {WEAP} from '../data/content.js';
import {G} from '../core/state.js';
import {lookFor} from '../data/looks.js';
import {ensureDoll} from './doll.js';

const files=import.meta.glob('../assets/rigs/*.png',{eager:true,query:'?url',import:'default'});
export const RIGS=rigsData;
const ORDER=['jambeG','jambeD','brasArriere','buste','tete','brasAvant'];
const ATTACHED={tete:1,brasArriere:1,brasAvant:1};// suivent le buste
export const rigKey=(rig,part)=>`rig:${rig}:${part}`;
export const WALKER_RIGS=['punk','manteau','jaune','blond','chrome'];

// À appeler dans le preload() d'une scène, une fois.
export function preloadRigs(scene){
  for(const [p,url] of Object.entries(files)){const n=p.split('/').pop().replace('.png','');const i=n.indexOf('-');
    scene.load.image(rigKey(n.slice(0,i),n.slice(i+1)),url)}
}

// Quel pantin pour cette entité ? null = dessin d'origine (drawChar).
// D'abord les personnages peints de la planche 5, sinon un personnage en calques habillé
// selon sa tenue (src/data/looks.js) ; sans tenue, le dessin d'origine.
export function rigFor(e){
  if(!OPT.paintedSprites||e.invisible||e.st==='tied')return null;
  if(!e.player){
    if(e.tyger)return 'tigre';
    if(e.walker)return e.rigWalker||null;
    if(e.enemy&&e.gun&&!e.boss)return 'soldat';
  }
  const look=lookFor(e,G);if(!look)return null;
  if(e._dollLook!==look||!e._doll){e._dollLook=look;e._doll=ensureDoll(look)}
  return e._doll;
}

const D2R=Math.PI/180,rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];

export class RigView{
  constructor(scene,name){
    this.name=name;const R=RIGS[name];this.R=R;
    this.c=scene.add.container(0,0);this.parts={};
    const [fx,fy]=R.pieds;
    for(const p of ORDER){const m=R.morceaux[p];if(!m)continue;
      const img=scene.add.image(0,0,rigKey(name,p)).setOrigin((m.px-m.x)/m.w,(m.py-m.y)/m.h);
      img.base={x:m.px-fx,y:m.py-fy};this.parts[p]=img;this.c.add(img)}
    this.stump=scene.add.rectangle(0,0,3,1,0x9c0018).setVisible(false);this.c.add(this.stump);
    const t=R.morceaux.buste;this.torsoPivot={x:t.px-fx,y:t.py-fy};
    const a=R.morceaux.brasAvant;this.shoulder={x:a.px-fx,y:a.py-fy};this.hand={x:R.main[0]-fx,y:R.main[1]-fy};
    const h=R.morceaux.tete;this.neck={x:h.px-fx,y:h.py-fy};
  }
  destroy(){this.c.destroy()}
  // Pose de l'instant, d'après l'état du personnage.
  pose(e){
    const P={jambeG:[0,0,0],jambeD:[0,0,0],buste:[0,0,0],tete:[0,0,0],brasArriere:[0,0,0],brasAvant:null,root:0};
    const f=e.f>=0?1:-1,st=e.st,R=this.R;
    // direction du bras avant (degrés, 0 = devant, 90 = vers le bas), dans le repère « tourné vers la droite »
    let arm=R.repos;
    if(e.gun&&st!=='wind'&&st!=='rec'&&!e.dead)arm=Math.atan2(Math.sin(e.aim),Math.cos(e.aim)*f)/D2R;
    if(st==='run'){const s=Math.sin(e.anim*14),c=Math.cos(e.anim*14);
      P.jambeG=[0,-Math.max(0,s)*3,s*7];P.jambeD=[0,-Math.max(0,-s)*3,s*7];P.buste=[0,-Math.abs(c),0];
      P.brasArriere=[0,0,-s*22];if(!e.gun)arm=R.repos+s*22}
    else if(st==='idle'){if(Math.sin(e.anim*3)>.7)P.buste=[0,-1,0]}
    else if(st==='dash'||st==='charge'){P.root=12;P.jambeG=[0,0,-18];P.jambeD=[0,0,14];P.brasArriere=[0,0,-35]}
    else if(st==='hurt'){P.root=-8;P.buste=[-1,0,-6];P.tete=[0,0,-10];P.brasArriere=[0,0,20]}
    else if(st==='wind'||st==='chargeWind'){arm=-125;P.buste=[-1,0,-5];P.tete=[0,0,-4]}
    else if(st==='rec'){arm=35;P.buste=[1,0,7];P.root=4}
    else if(st==='aim'||st==='firing'){P.buste=[0,0,-2]}
    else if(st==='atk'){// combo du runner : le bras balaie comme dans drawChar
      const p=Math.min(1,Math.max(0,e.t/(e.atkDur||.25))),sweep=(e.combo%2?1:-1)*(-1.3+2.6*Math.min(1,p*1.6));
      arm=(Math.atan2(Math.sin(e.aim),Math.cos(e.aim)*f)+sweep)/D2R;P.root=6;P.buste=[1,0,6];P.jambeG=[0,0,-12];P.jambeD=[0,0,10]}
    else if(st==='hack'){arm=Math.atan2(Math.sin(e.aim),Math.cos(e.aim)*f)/D2R;P.buste=[0,0,-3]}
    P.brasAvant=[0,0,arm-R.repos];P.armDir=arm;
    return P;
  }
  // look : { tint, alpha } pour les images fantômes du dash et du Sandevistan
  update(e,depth,look){
    const c=this.c,f=e.f>=0?1:-1,P=this.pose(e),k=(e.small?.85:e.big?1.2:1)*((e._dollLook&&e._dollLook.gabarit)||1)*(e.zoom||1);
    c.setPosition(Math.round(e.x),Math.round(e.y-e.z)).setScale(f*k,k).setDepth(depth);
    let root=P.root*D2R*f;
    if(e.dead){const t=Math.min(1,(e.t||0)/.28);root=-90*t*D2R*f;P.jambeG=[0,0,-10*t];P.jambeD=[0,0,8*t];P.brasArriere=[0,0,40*t];P.brasAvant=[0,0,60*t-0];P.armDir=this.R.repos+60*t}
    c.setRotation(root);
    const tp=this.torsoPivot,[tx,ty,tr]=P.buste,ta=tr*D2R;
    for(const [p,img] of Object.entries(this.parts)){
      const [dx,dy,r]=P[p]||[0,0,0];let x=img.base.x+dx,y=img.base.y+dy,a=r*D2R;
      if(ATTACHED[p]){[x,y]=rot(img.base.x-tp.x,img.base.y-tp.y,ta);x+=tp.x+tx+dx;y+=tp.y+ty+dy;a+=ta}
      else if(p==='buste'){x+=tx;y+=ty;a=ta}
      img.setPosition(x,y).setRotation(a);
      if(look&&look.tint!==undefined)img.setTintFill(look.tint);else if(e.flash>0)img.setTintFill(0xffffff);else img.clearTint();
    }
    // gore : comme pour les personnages dessinés en code
    const head=this.parts.tete;if(head)head.setVisible(!e.headless&&!e.gibbed);
    if(this.parts.brasArriere)this.parts.brasArriere.setVisible(!e.armless&&!e.gibbed);
    if(this.parts.brasAvant)this.parts.brasAvant.setVisible(!e.gibbed);
    for(const l of ['jambeG','jambeD'])if(this.parts[l])this.parts[l].setVisible(!e.legless&&!e.gibbed);
    if(e.headless||e.gibbed){const [nx,ny]=rot(this.neck.x-tp.x,this.neck.y-tp.y,ta);this.stump.setPosition(nx+tp.x+tx,ny+tp.y+ty+.5).setVisible(true)}
    else this.stump.setVisible(false);
    // main du bras avant, en coordonnées du monde : là où le jeu dessine l'arme
    const sh=this.shoulder,ad=(P.armDir-this.R.repos)*D2R;
    let [hx,hy]=rot(this.hand.x-sh.x,this.hand.y-sh.y,ad);
    [hx,hy]=rot(hx+sh.x-tp.x,hy+sh.y-tp.y,ta);hx+=tp.x+tx;hy+=tp.y+ty;
    [hx,hy]=rot(hx*f*k,hy*k,root);
    this.handWorld={x:c.x+hx,y:c.y+hy,dir:P.armDir*D2R,f};
    c.setAlpha(look&&look.alpha!==undefined?look.alpha:1);
  }
}

// Arme tenue par un pantin (sauf le soldat, dont le fusil fait partie du sprite) : mêmes formes
// et couleurs que drawChar, posées à la main du bras avant.
export function drawRigWeapon(g,e,rv){
  if(!rv.handWorld||e.dead||rv.name==='soldat')return;
  const h=rv.handWorld,X=Math.round(h.x),Y=Math.round(h.y);
  const dx=Math.cos(h.dir)*h.f,dy=Math.sin(h.dir);
  const R=(x,y,w,hh,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,hh)};
  const LINE=(x0,y0,len,th,col)=>{for(let i=0;i<len;i++)R(x0+dx*i,y0+dy*i,th,th,col)};
  const accent=(e.cols&&e.cols.accent)||'#28f0e6';
  if(e.st==='atk'){// lames mantis ou monofilament, comme drawChar
    if(e.weapon==='mantis')for(let i=1;i<12;i++)R(X+dx*i,Y+dy*i-i*.15,1,1,i<9?'#ff8a96':'#ffffff');
    if(e.weapon==='wire')R(X+1,Y,1,1,accent);
    return}
  if(e.st==='hack'){R(X,Y-1,2,2,accent);return}
  if(e.gun){const W2=WEAP[e.gun];if(W2){LINE(X,Y,W2.len,2,W2.col);if(e.gun==='revolver')R(X+dx*2,Y+dy*2-1,3,1,'#c8c8d0')}return}
  if(e.melee==='katana')LINE(X,Y,14,1,'#d8e0f0');
  else if(e.melee==='pipe')LINE(X,Y,11,1,'#7a7a86');
  else if(e.melee==='cleaver'){LINE(X,Y,8,2,'#6a5040');R(X+dx*8-1,Y+dy*8-2,5,5,'#b8b8c0')}
}
