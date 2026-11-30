// Scène de jeu générique : une carte de Night City.
// Chaque carte a sa propre scène Phaser (voir maps.js pour les sous-classes), qui :
//  - construit la carte (maps.js) et en fait des textures Phaser (sol, décors, premier plan, néons) ;
//  - trie décors et personnages par profondeur au sol (depth = y), comme la version d'origine ;
//  - fait tourner la simulation (update.js), inchangée, avec le même pas de temps plafonné à 50 ms ;
//  - porte la logique propre à sa carte dans logic(dt) (vagues de l'entrepôt, combat de rue).
import Phaser from 'phaser';
import {W,H,mk,rnd,PF} from '../core/util.js';
import {G,S} from '../core/state.js';
import {bindPointer,clearPressed,pollPad} from '../core/input.js';
import {uiTick} from '../ui.js';
import {loadMap} from '../world/maps.js';
import {update,updateParts} from '../game/update.js';
import {dialogTick} from '../dialog/dialogs.js';
import {drawLow,drawEntity,drawHigh,drawOverlay} from '../render/render.js';
import {PixelCtx} from '../gfx/pixelctx.js';
import {saveGame,restoreMap} from '../game/save.js';
import {RigView,rigFor,rigKey} from '../render/rigs.js';
const GIB_PART={head:'tete',arm:'brasArriere',leg:'jambeG'};

// Ordre d'empilement. Tout ce qui est entre SORT et HIGH est trié par y au sol.
export const DEPTH={base:0,signs:1,decal:2,lights:3,low:4,sort:10,high:5000,fg:5001,overlay:5002};
let uid=0;

// Néon : une version allumée (halo) et, s'il clignote, une version éteinte.
function signCanvases(s){
  const pad=10,[,m]=mk(1,1);m.font=PF;
  const chars=[...s.t],w=Math.ceil(s.vert?Math.max(...chars.map(ch=>m.measureText(ch).width)):m.measureText(s.t).width)+1,h=s.vert?chars.length*9:10;
  const make=on=>{const [c,g]=mk(w+pad*2,h+pad*2);g.font=PF;g.textBaseline='top';g.textAlign='left';
    const draw=()=>{if(s.vert)chars.forEach((ch,i)=>g.fillText(ch,pad,pad+i*9));else g.fillText(s.t,pad,pad)};
    if(!on){g.fillStyle='#2a2233';draw();return c}
    g.shadowColor=s.c;g.shadowBlur=8;g.fillStyle=s.c;draw();g.shadowBlur=0;g.globalAlpha=.4;g.fillStyle='#ffffff';draw();return c};
  return {on:make(true),off:s.fl?make(false):null,pad};
}
// Lumière : dégradé radial plein, dont l'intensité est donnée par l'alpha de l'image (mélange additif).
function lightKey(scene,c,r){
  const k=`light:${c}:${r}`;
  if(!scene.textures.exists(k)){const [cv,g]=mk(r*2,r*2);const gr=g.createRadialGradient(r,r,0,r,r,r);gr.addColorStop(0,`rgba(${c},1)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(0,0,r*2,r*2);scene.textures.addCanvas(k,cv)}
  return k;
}

export class WorldScene extends Phaser.Scene{
  constructor(key){super({key});this.mapId=key}
  create(data){
    data=data||{};S.scene=this;
    loadMap(this.mapId,data.x,data.y);
    if(data.restore)restoreMap(data.restore);
    const m=S.map;this.texKeys=[];
    const tex=c=>{const k=`${this.mapId}#${++uid}`;this.textures.addCanvas(k,c);this.texKeys.push(k);return k};
    this.add.image(0,0,tex(m.base)).setOrigin(0).setDepth(DEPTH.base);
    this.signs=m.signs.map(s=>{const sc=signCanvases(s);
      const on=this.add.image(s.x-sc.pad,s.y-sc.pad,tex(sc.on)).setOrigin(0).setDepth(DEPTH.signs);
      const off=sc.off?this.add.image(s.x-sc.pad,s.y-sc.pad,tex(sc.off)).setOrigin(0).setDepth(DEPTH.signs).setVisible(false):null;
      return {s,on,off}});
    // Sang et douilles : on dessine dans un Graphics hors scène, vidé une fois par image dans une RenderTexture.
    this.decal=this.add.renderTexture(0,0,m.w,m.h).setOrigin(0).setDepth(DEPTH.decal);
    this.decalG=this.make.graphics({x:0,y:0},false);this.decalDirty=false;
    S.dctx=new PixelCtx(this.decalG,()=>{this.decalDirty=true});
    this.lightImgs=m.lights.map(l=>({l,img:this.add.image(l.x,l.y,lightKey(this,l.c,l.r)).setDepth(DEPTH.lights).setBlendMode(Phaser.BlendModes.ADD).setAlpha(.2)}));
    for(const pr of m.props)this.add.image(pr.x,pr.y-pr.fh,tex(pr.c)).setOrigin(0).setDepth(DEPTH.sort+pr.sy);
    this.add.image(0,0,tex(m.fg)).setOrigin(0).setDepth(DEPTH.fg);
    this.low=new PixelCtx(this.add.graphics().setDepth(DEPTH.low));
    this.high=new PixelCtx(this.add.graphics().setDepth(DEPTH.high));
    this.views=new Map();this.rigs=new Map();this.ghostRigs=new Map();this.gibs=new Map();S.stamps=[];
    const ok=`overlay#${++uid}`;this.ov=this.textures.createCanvas(ok,W,H);this.texKeys.push(ok);
    this.add.image(0,0,ok).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.overlay);
    bindPointer(this);
    this.events.once('shutdown',()=>{this.views.clear();this.decalG.destroy();for(const k of this.texKeys)this.textures.remove(k);this.texKeys=[]});
    if(data.fade){const cam=this.cameras.main;cam.once('camerafadeincomplete',()=>{if(G.mode==='trans')G.mode='play';saveGame()});cam.fadeIn(400,0,0,0)}
    this.draw();
    this.saveT=0;if(!data.restore)saveGame(); // nouveau lieu : on sauvegarde
  }
  update(time,delta){
    const dt=Math.min(.05,delta/1000);pollPad();uiTick();
    if(G.mode==='dialog')dialogTick(dt);
    if(G.mode==='play'){if(S.hitstop>0){S.hitstop-=dt;updateParts(dt*.15)}else update(dt)}
    this.draw();
    // Sauvegarde régulière, en jeu comme en dialogue (le runner vivant).
    if(G.mode==='play'||G.mode==='dialog'){this.saveT+=dt;if(this.saveT>=5){this.saveT=0;saveGame()}}
    clearPressed();
  }
  draw(){
    const sx=S.shake?Math.round(rnd(-S.shake,S.shake)):0,sy=S.shake?Math.round(rnd(-S.shake,S.shake)*.6):0;
    const cx=Math.round(S.cam.x)-sx,cy=Math.round(S.cam.y)-sy;
    this.cameras.main.setScroll(cx,cy);
    for(const n of this.signs){const s=n.s,off=!!(s.fl&&Math.sin(G.time*23+s.x)>1-s.fl*40);n.on.setVisible(!off);if(n.off)n.off.setVisible(off)}
    if(this.decalDirty){this.decal.draw(this.decalG);this.decalG.clear();this.decalDirty=false}
    for(const {l,img} of this.lightImgs){let a=.2;if(l.fl)a*=Math.sin(G.time*3+l.x)>-.2?1:.3;img.setAlpha(a)}
    this.low.clear();drawLow(this.low);
    // Pantins (personnages peints) : un Container par personnage, vivant ou mort.
    const seenRig=new Set();
    for(const e of S.ents){if(e.invisible)continue;const rn=rigFor(e);if(!rn)continue;seenRig.add(e);
      let rv=this.rigs.get(e);if(!rv||rv.name!==rn){if(rv)rv.destroy();rv=new RigView(this,rn);this.rigs.set(e,rv)}
      rv.update(e,e.dead?DEPTH.low-.5:DEPTH.sort+e.y-.002)}
    for(const [e,rv] of this.rigs)if(!seenRig.has(e)){rv.destroy();this.rigs.delete(e)}
    // Images fantômes (dash, Sandevistan) des personnages en calques : le pantin, teinté et transparent.
    const seenGhost=new Set();
    for(const gh of S.ghosts){const rn=rigFor(gh);if(!rn)continue;seenGhost.add(gh);
      let rv=this.ghostRigs.get(gh);if(!rv){rv=new RigView(this,rn);this.ghostRigs.set(gh,rv)}
      rv.update(gh,DEPTH.low+.1,{tint:parseInt(gh.gc.slice(1),16),alpha:(1-gh.age/gh.life)*.5})}
    for(const [gh,rv] of this.ghostRigs)if(!seenGhost.has(gh)){rv.destroy();this.ghostRigs.delete(gh)}
    const seen=new Set();
    for(const e of S.ents){if(e.dead||e.invisible)continue;seen.add(e);
      let v=this.views.get(e);if(!v){v=new PixelCtx(this.add.graphics());this.views.set(e,v)}
      v.clear();drawEntity(v,e,this.rigs.get(e));v.g.setDepth(DEPTH.sort+e.y-.001)}// à y égal, le décor passe devant
    for(const [e,v] of this.views)if(!seen.has(e)){v.g.destroy();this.views.delete(e)}
    // Morceaux de pantin qui volent (décapitation, fusil à pompe), puis tamponnés au sol.
    const seenGib=new Set();
    for(const q of S.parts){if(q.k!=='gib'||!q.rig)continue;seenGib.add(q);
      let img=this.gibs.get(q);if(!img){img=this.add.image(0,0,rigKey(q.rig,GIB_PART[q.part])).setDepth(DEPTH.high-1);this.gibs.set(q,img)}
      q.r=(q.r||0)+(q.vx>=0?.22:-.22);img.setPosition(Math.round(q.x),Math.round(q.y-q.z)).setRotation(q.r)}
    for(const [q,img] of this.gibs)if(!seenGib.has(q)){img.destroy();this.gibs.delete(q)}
    while(S.stamps.length){const st=S.stamps.shift(),key=rigKey(st.rig,GIB_PART[st.part]);
      if(this.textures.exists(key)){const im=this.make.image({x:st.x,y:st.y-1,key},false).setRotation(st.r);this.decal.draw(im);im.destroy()}}
    this.high.clear();drawHigh(this.high);
    drawOverlay(this.ov.context,cx,cy);this.ov.refresh();
  }
}
