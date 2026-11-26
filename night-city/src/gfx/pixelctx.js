// Pont entre le dessin « au pixel » d'origine et Phaser.
// Tout le dessin du monde (personnages, sang, particules, balles, effets) n'utilise que
// fillStyle / globalAlpha / fillRect. PixelCtx expose exactement cette surface au-dessus d'un
// Phaser.GameObjects.Graphics : le code de dessin reste identique au pixel près, mais c'est
// Phaser (WebGL, rendu par lots) qui affiche, trie par profondeur et gère la caméra.
// Quand de vraies planches de sprites arriveront (feuille de route, étape 2), on remplacera
// drawChar par des Phaser.Sprite animés sans toucher au combat.
const cache=new Map();
function parse(c){
  let v=cache.get(c);if(v)return v;
  if(c[0]==='#'){let h=c.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');v=[parseInt(h,16),1]}
  else{const m=/rgba?\(([^)]+)\)/.exec(c);const p=m?m[1].split(',').map(Number):[255,255,255,1];v=[(p[0]<<16)|(p[1]<<8)|p[2],p.length>3?p[3]:1]}
  cache.set(c,v);return v;
}
export class PixelCtx{
  constructor(g,onDraw){this.g=g;this.onDraw=onDraw||null;this.globalAlpha=1;this.shadowBlur=0;this.shadowColor='#000000';this._s='#000000';this._c=0;this._a=1}
  set fillStyle(c){this._s=c;const v=parse(c);this._c=v[0];this._a=v[1]}
  get fillStyle(){return this._s}
  clear(){this.g.clear();this.globalAlpha=1;this.shadowBlur=0}
  fillRect(x,y,w,h){
    if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
    const a=this._a*this.globalAlpha;if(a<=0||!w||!h)return;
    if(this.shadowBlur>0){// halo approché du shadowBlur du Canvas 2D
      const [sc]=parse(this.shadowColor),r=this.shadowBlur/4;
      for(let i=2;i>=1;i--){this.g.fillStyle(sc,.16*a/i);this.g.fillRect(x-r*i,y-r*i,w+2*r*i,h+2*r*i)}}
    this.g.fillStyle(this._c,a>1?1:a);this.g.fillRect(x,y,w,h);
    if(this.onDraw)this.onDraw();
  }
}
