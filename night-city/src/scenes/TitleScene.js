// Écran titre : la rue de Japantown défile derrière le choix de classe (HTML).
// Pendant la création de personnage (G.mode==='create'), la scène dessine aussi l'aperçu animé
// du runner (S.preview), avec le même pantin et les mêmes poses qu'en jeu, agrandi ×3.
import Phaser from 'phaser';
import {W} from '../core/util.js';
import {G,S} from '../core/state.js';
import {clearPressed,pollPad} from '../core/input.js';
import {uiTick,refreshTitle} from '../ui.js';
import {buildStreet} from '../world/maps.js';
import {RigView,drawRigWeapon} from '../render/rigs.js';
import {ensureDoll} from '../render/doll.js';
import {PixelCtx} from '../gfx/pixelctx.js';
import {PAL} from '../data/content.js';

const ZOOM=3;
let attract=null;
export class TitleScene extends Phaser.Scene{
  constructor(){super({key:'title'})}
  create(){
    S.scene=this;G.mode='title';refreshTitle();
    if(!attract){attract=buildStreet();this.textures.addCanvas('attract-base',attract.base);this.textures.addCanvas('attract-fg',attract.fg)}
    this.base=this.add.image(0,-40,'attract-base').setOrigin(0);this.fg=this.add.image(0,-40,'attract-fg').setOrigin(0);this.x=0;
    this.pv=null;this.pvT=0;this.fake={anim:0};
    this.pvBg=this.add.graphics().setDepth(20);
    this.pvW=new PixelCtx(this.add.graphics().setDepth(40).setScale(ZOOM));
  }
  update(time,delta){
    pollPad();uiTick();const dt=Math.min(.05,delta/1000);this.x=(this.x+dt*14)%(attract.w-W);
    this.base.x=this.fg.x=-Math.round(this.x);
    if(G.mode==='create'&&S.preview)this.preview(dt);else this.hidePreview();
    clearPressed();
  }
  hidePreview(){if(this.pv){this.pv.destroy();this.pv=null}this.pvBg.clear();this.pvW.clear()}
  // Aperçu : repos, course, combo, puis visée (ou piratage pour le netrunner), en boucle.
  preview(dt){
    const P=S.preview,name=ensureDoll(P.look);if(!name)return;
    if(!this.pv||this.pv.name!==name){if(this.pv)this.pv.destroy();this.pv=new RigView(this,name)}
    this.pvT+=dt;const T=this.pvT%7,e=this.fake;
    Object.assign(e,{x:Math.round(W*.2),y:228,z:0,f:1,_dollLook:P.look,zoom:ZOOM,gun:'pistol',weapon:P.cls==='edge'?'mantis':'wire',cols:PAL[P.cls],dead:false,flash:0});
    if(T<1.6){e.st='idle';e.anim+=dt;e.aim=.15}
    else if(T<3.4){e.st='run';e.anim+=dt;e.aim=0}
    else if(T<4.9){e.st='atk';const k=(T-3.4)/.3;e.combo=Math.floor(k)%3;e.atkDur=.3;e.t=(k%1)*.3;e.aim=0}
    else if(T<5.9&&P.cls==='net'){e.st='hack';e.aim=-.35}
    else{e.st='idle';e.anim+=dt;e.aim=Math.sin(this.pvT*1.6)*.6}
    this.pv.update(e,30);
    const g=this.pvBg;g.clear();g.fillStyle(0x07060d,.55).fillRect(e.x-62,e.y-150,124,170);
    g.lineStyle(1,P.cls==='net'?0x28f0e6:0xf3e600,.6).strokeRect(e.x-62,e.y-150,124,170);
    g.fillStyle(0x000000,.45).fillEllipse(e.x,e.y+2,56,9);
    const h=this.pv.handWorld;this.pvW.clear();
    if(h)drawRigWeapon(this.pvW,e,{name,handWorld:{x:h.x/ZOOM,y:h.y/ZOOM,dir:h.dir,f:h.f}});
  }
}
