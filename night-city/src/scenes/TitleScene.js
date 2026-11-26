// Écran titre : la rue de Japantown défile derrière le choix de classe (HTML).
import Phaser from 'phaser';
import {W} from '../core/util.js';
import {G,S} from '../core/state.js';
import {clearPressed,pollPad} from '../core/input.js';
import {uiTick,refreshTitle} from '../ui.js';
import {buildStreet} from '../world/maps.js';

let attract=null;
export class TitleScene extends Phaser.Scene{
  constructor(){super({key:'title'})}
  create(){
    S.scene=this;G.mode='title';refreshTitle();
    if(!attract){attract=buildStreet();this.textures.addCanvas('attract-base',attract.base);this.textures.addCanvas('attract-fg',attract.fg)}
    this.base=this.add.image(0,-40,'attract-base').setOrigin(0);this.fg=this.add.image(0,-40,'attract-fg').setOrigin(0);this.x=0;
  }
  update(time,delta){
    pollPad();uiTick();const dt=Math.min(.05,delta/1000);this.x=(this.x+dt*14)%(attract.w-W);
    this.base.x=this.fg.x=-Math.round(this.x);clearPressed();
  }
}
