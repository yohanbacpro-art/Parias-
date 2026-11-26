import {shade,clamp} from '../core/util.js';
import {WEAP} from '../data/content.js';
/* ================= CHARACTER DRAW ================= */
export function drawChar(g,e,X,Y,mono){
  const c=e.cols,f=e.f>=0?1:-1;
  const C=k=>mono||(k[0]==='#'?k:c[k]);
  const R=(lx,ly,w,h,k)=>{g.fillStyle=C(k);g.fillRect(f>0?X+lx:X-lx-w,Y+ly,w,h)};
  const RD=(lx,ly,w,h,k,s)=>{g.fillStyle=mono||shade(k[0]==='#'?k:c[k],s);g.fillRect(f>0?X+lx:X-lx-w,Y+ly,w,h)};
  const LINE=(x0,y0,dx,dy,len,th,k)=>{for(let i=0;i<len;i++)R(Math.round(x0+dx*i),Math.round(y0+dy*i),th,th,k)};
  const big=e.big,sm=e.small;
  if(e.st==='dead'){
    if(!e.gibbed&&!e.legless){R(2,-3,11,3,'pants');R(13,-3,3,3,'boot')}
    R(-9,-5,12,5,'jacket');R(-9,-5,12,1,'accent');if(c.apron)R(-7,-4,8,3,'#6a1010');
    if(!e.headless){R(-15,-6,6,6,'skin');R(-15,-6,3,6,'hair')}else{R(-11,-4,2,4,'#7a0010');R(-12,-3,1,2,'#c4102b')}
    if(!e.armless&&!e.gibbed)R(-6,-1,7,2,'pants');
    if(e.gibbed){R(3,-4,2,3,'#7a0010');R(-10,-2,1,2,'#c4102b')}
    return;
  }
  if(e.st==='tied'){
    const sh=Math.sin(e.anim*22)>.85?1:0;
    R(-5,-4,10,4,'pants');R(-7,-3,3,3,'boot');
    R(-4+sh,-16,9,12,'jacket');RD(-4+sh,-16,2,12,'jacket',.7);R(-4+sh,-12,9,1,'#a08a5a');R(-4+sh,-8,9,1,'#a08a5a');
    R(-6+sh,-14,2,8,'skin');
    R(-3+sh,-23,7,7,'skin');R(-3+sh,-23,7,2,'hair');R(-4+sh,-22,1,4,'hair');R(1+sh,-20,1,1,'#111111');R(2+sh,-18,2,1,'#7a0010');
    return;
  }
  const lh=sm?8:big?13:11,tw=big?14:sm?9:10,th=big?15:sm?10:12,hw=tw>>1;
  let la=0,lb=0,bob=0,lean=0;
  if(e.st==='run'){const s=Math.sin(e.anim*14);la=Math.round(s*3);lb=-la;bob=Math.abs(Math.cos(e.anim*14))>.75?-1:0}
  else if(e.st==='idle'){bob=Math.sin(e.anim*3)>.7?-1:0}
  else if(e.st==='dash'||e.st==='charge'){la=-4;lb=4;lean=2}
  else if(e.st==='hurt'){lean=-2}
  else if(e.st==='atk'){la=-3;lb=3;lean=1}
  const lx=big?-5:-4;
  R(lx+la,-lh,3,lh-(la>1?1:0),'pants');RD(lx+la,-lh,1,lh,'pants',.7);
  R(1+lb,-lh,3,lh-(lb>1?1:0),'pants');
  R(lx+la,-3,4,3,'boot');R(1+lb,-3,4,3,'boot');
  const ty=-lh-th+bob;
  RD(-hw-2+lean,ty+2,3,big?10:8,'jacket',.6);
  R(-hw+lean,ty,tw,th,'jacket');RD(-hw+lean,ty,2,th,'jacket',.72);RD(hw-1+lean,ty+1,1,th-2,'jacket',1.2);
  R(-hw+lean,ty,tw,1,'accent');R(-hw+lean,ty+th-3,tw,1,'boot');
  if(c.stripe)R(hw-3+lean,ty+2,1,th-5,'accent');
  if(c.apron){R(-hw+1+lean,ty+3,tw-2,th-2,'#8a8270');R(-hw+2+lean,ty+5,3,2,'#7a0010');R(1+lean,ty+8,4,3,'#8a0010')}
  if(c.mono)R(-1+lean,ty+1,1,th-3,'#9aa4a0');
  const hx=-3+lean+(big?1:0),hy=ty-7;
  if(!e.headless){
    R(hx,hy,7,7,'skin');RD(hx,hy+1,1,5,'skin',.8);
    R(hx,hy,7,2,'hair');R(hx-1,hy+1,1,4,'hair');R(hx,hy+2,2,2,'hair');
    if(c.bun)R(hx-1,hy-3,4,3,'hair');
    if(c.mohawk)R(hx+2,hy-3,2,3,'hair');
    if(c.visor)R(hx+2,hy+3,5,1,'accent');else{R(hx+4,hy+3,1,1,c.mask?'accent':'#101010');R(hx+6,hy+3,1,1,'#101010')}
    if(c.mono)R(hx+3,hy+2,3,3,'accent');
    if(c.mask)R(hx+3,hy+4,4,3,'#2b2b2b');else R(hx+4,hy+5,2,1,shade(c.skin,.7));
    if(big)R(hx+1,hy+6,5,2,'#2b2b2b');
  }else{R(hx+2,hy+5,3,2,'#8a0018');R(hx+3,hy+4,1,1,'#c4102b')}
  const sx=hw-3+lean,sy=ty+2;
  let dx=.15,dy=1,blade=false;
  const st=e.st;
  if(st==='atk'){const p=clamp(e.t/(e.atkDur||.25),0,1);const sweep=(e.combo%2?1:-1)*(-1.3+2.6*Math.min(1,p*1.6));const a=Math.atan2(Math.sin(e.aim),Math.cos(e.aim)*f)+sweep;dx=Math.cos(a);dy=Math.sin(a);blade=true}
  else if(st==='wind'){dx=-.55;dy=-.85}
  else if(st==='rec'||st==='charge'){dx=1;dy=.25}
  else if(e.gun||st==='hack'){dx=Math.cos(e.aim)*f;dy=Math.sin(e.aim)}
  else if(st==='run'){dx=.15+Math.sin(e.anim*14)*.5;dy=1}
  const al=big?7:6,at=big?3:2;
  if(e.gun&&!blade&&st!=='wind'&&st!=='rec'){
    LINE(sx,sy,dx,dy,al,at,'jacket');R(Math.round(sx+dx*al),Math.round(sy+dy*al),2,2,'skin');
    const W2=WEAP[e.gun];if(W2){const hx2=sx+dx*(al+1),hy2=sy+dy*(al+1);LINE(hx2,hy2,dx,dy,W2.len,2,W2.col);
      R(Math.round(hx2+dx*2),Math.round(hy2+dy*2+2),1,2,W2.col);if(e.gun==='smg')R(Math.round(hx2+dx*3),Math.round(hy2+dy*3+2),2,3,'#111111');
      if(e.gun==='shotgun')LINE(hx2-dx*2,hy2-dy*2+1,dx,dy,4,2,'#5a3a22');if(e.gun==='revolver')R(Math.round(hx2+dx*2),Math.round(hy2+dy*2)-1,3,1,'#c8c8d0')}
  }else{
    LINE(sx,sy,dx,dy,al,at,'jacket');const hx2=Math.round(sx+dx*al),hy2=Math.round(sy+dy*al);R(hx2,hy2,at,at,'skin');
    if(blade&&e.weapon==='mantis'){for(let i=1;i<12;i++)R(Math.round(hx2+dx*i),Math.round(hy2+dy*i-i*.15),1,1,i<9?'#ff8a96':'#ffffff')}
    if(blade&&e.weapon==='wire')R(hx2+1,hy2,1,1,'accent');
    if(st==='hack')R(hx2,hy2-1,2,2,'accent');
    if(e.melee==='pipe')LINE(hx2,hy2,dx,dy,11,1,'#7a7a86');
    if(e.melee==='cleaver'){LINE(hx2,hy2,dx,dy,8,2,'#6a5040');const bx=Math.round(hx2+dx*8),by=Math.round(hy2+dy*8);R(bx-1,by-2,5,5,'#b8b8c0');R(bx-1,by-2,5,1,'#e8e8f0')}
    if(e.melee==='katana')LINE(hx2,hy2,dx,dy,14,1,'#d8e0f0');
  }
}
export function shadow(g,x,y,w){g.fillStyle='rgba(0,0,0,.42)';g.fillRect(Math.round(x-w/2),Math.round(y-1),w,3);g.fillRect(Math.round(x-w/2)+2,Math.round(y-2),w-4,5)}

// Morceau de corps (tête, bras, jambe) : en vol dans la couche haute, puis tamponné au sol.
export function drawGib(g,q,X,Y){const c=q.cols;X=Math.round(X);Y=Math.round(Y);
  if(q.part==='head'){g.fillStyle=c.skin;g.fillRect(X-3,Y-5,7,5);g.fillStyle=c.hair;g.fillRect(X-3,Y-5,7,2);g.fillStyle='#8a0018';g.fillRect(X-3,Y-1,7,1);if(c.mask){g.fillStyle='#2b2b2b';g.fillRect(X,Y-3,4,2)}}
  else if(q.part==='leg'){g.fillStyle=c.pants;g.fillRect(X-4,Y-2,8,3);g.fillStyle=c.boot;g.fillRect(X+4,Y-2,3,3);g.fillStyle='#8a0018';g.fillRect(X-5,Y-2,1,3)}
  else{g.fillStyle=c.jacket;g.fillRect(X-3,Y-2,6,2);g.fillStyle=c.skin;g.fillRect(X+3,Y-2,2,2);g.fillStyle='#8a0018';g.fillRect(X-4,Y-2,1,2)}}

/* ================= PORTRAITS ================= */
export const CANON={wakako:1,delamain:1};
export function drawBust(g,c,key){
  g.clearRect(0,0,48,56);
  const bg=g.createLinearGradient(0,0,0,56);bg.addColorStop(0,'#140f22');bg.addColorStop(1,shade(c.accent||'#2b2342',.35));g.fillStyle=bg;g.fillRect(0,0,48,56);
  for(let y=0;y<56;y+=2){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,y,48,1)}
  if(CANON[key]){
    g.fillStyle='#231c38';g.fillRect(10,40,28,16);g.fillRect(16,14,16,22);g.fillRect(14,18,20,16);g.fillRect(19,36,10,5);
    if(key==='wakako')g.fillRect(19,8,10,7);
    if(key==='delamain'){g.fillStyle='#ffb000';g.fillRect(18,20,12,12);g.fillStyle='#231c38';g.fillRect(21,23,6,6);g.fillStyle='#ffb000';g.fillRect(23,25,2,2)}
    else{g.fillStyle='rgba(243,230,0,.55)';g.fillRect(21,20,6,2);g.fillRect(25,22,2,3);g.fillRect(23,25,2,2);g.fillRect(23,29,2,2)}
    return;
  }
  const P=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  P(6,42,36,14,c.jacket);P(6,42,6,14,shade(c.jacket,.7));P(36,42,6,14,shade(c.jacket,.8));P(6,42,36,2,c.accent);
  if(c.apron){P(12,44,24,12,'#8a8270');P(16,47,6,4,'#7a0010')}
  if(c.stripe)P(30,44,2,12,c.accent);
  P(19,34,10,9,shade(c.skin,.75));
  P(14,12,20,24,c.skin);P(14,12,3,24,shade(c.skin,.82));P(31,14,3,20,shade(c.skin,1.08));
  P(13,9,22,6,c.hair);P(12,12,4,10,c.hair);P(32,12,3,6,c.hair);
  if(c.bun)P(18,3,12,7,c.hair);
  if(c.mohawk){P(21,0,6,12,c.hair);P(13,12,2,8,'#0a0a0a');P(33,12,2,8,'#0a0a0a')}
  if(c.visor){P(14,22,20,4,c.accent);P(14,22,20,1,'#ffffff')}else{P(18,23,4,2,'#151515');P(27,23,4,2,'#151515');P(19,23,1,1,'#ffffff');P(28,23,1,1,'#ffffff');P(17,20,6,1,shade(c.hair,.9));P(26,20,6,1,shade(c.hair,.9))}
  if(c.mono){P(25,20,8,7,c.accent);P(27,22,4,3,'#0a1a10')}
  if(c.mask){P(16,28,18,8,'#2b2b2b');P(18,31,2,2,c.accent);P(28,31,2,2,c.accent);P(16,28,18,1,'#4a4a4a')}else{P(21,31,7,1,shade(c.skin,.6));P(23,28,2,2,shade(c.skin,.78))}
  if(key==='kenji'){P(15,25,3,4,'#5a1018');P(27,29,4,2,'#5a1018');P(27,23,4,2,'#28d8ff')}
  if(key==='edge'||key==='net'){P(33,24,1,6,c.accent);P(33,24,3,1,c.accent)}
}
export const portraitStore={};
export function getPortrait(key){if(portraitStore[key])return portraitStore[key];try{return localStorage.getItem('ncc-portrait-'+key)}catch(e){return null}}
export function setPortrait(key,data){portraitStore[key]=data;try{localStorage.setItem('ncc-portrait-'+key,data)}catch(e){}}
