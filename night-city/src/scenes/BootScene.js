// Attend la police pixel (les néons et le HUD sont dessinés avec), puis lance l'écran titre.
import Phaser from 'phaser';
import {PF} from '../core/util.js';
import {S} from '../core/state.js';
import {preloadRigs} from '../render/rigs.js';
import {preloadDoll} from '../render/doll.js';
export class BootScene extends Phaser.Scene{
  constructor(){super({key:'boot'})}
  preload(){preloadRigs(this);preloadDoll(this)}
  create(){
    S.scene=this;
    const fonts=document.fonts&&document.fonts.load?Promise.all([document.fonts.load(PF),document.fonts.load('700 16px Silkscreen')]):Promise.resolve();
    Promise.race([fonts,new Promise(r=>setTimeout(r,1500))]).catch(()=>{}).then(()=>{if(S.scene===this)this.scene.start('title')});
  }
}
