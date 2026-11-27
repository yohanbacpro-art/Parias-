import {WALKER_RIGS} from '../render/rigs.js';
import {mk,seeded,shade,W,H,rnd,clamp,pick} from '../core/util.js';
import {guy,G,S} from '../core/state.js';
import {walkerPal,PAL} from '../data/content.js';
import {showBanner} from '../game/flow.js';
/* ================= MAPS ================= */
export function newMap(id,w,h){const [base,g]=mk(w,h);const [fg,fgx]=mk(w,h);return {id,w,h,base,g,fg,fgx,solids:[],props:[],doors:[],npcs:[],lights:[],signs:[],spawns:{}}}
export function addProp(m,x,y,w,h,fh,draw,solid=true,shot=true){const [c,g]=mk(w,h+fh);draw(g,w,h,fh);m.props.push({x,y,w,h,fh,c,sy:y+h});if(solid)m.solids.push({x,y,w,h,shot})}
export function block(top,front){return (g,w,h,fh)=>{g.fillStyle=top;g.fillRect(0,0,w,h);g.fillStyle=front;g.fillRect(0,h,w,fh);g.fillStyle=shade(top,1.25);g.fillRect(0,0,w,1);g.fillStyle=shade(front,.7);g.fillRect(0,h+fh-1,w,1)}}
export function car(m,x,y,body,strip){addProp(m,x,y,58,16,12,(g,w,h,fh)=>{
  g.fillStyle=shade(body,1.15);g.fillRect(2,2,54,h-2);g.fillStyle='#0e0e14';g.fillRect(14,3,30,h-5);g.fillStyle='#2a3a52';g.fillRect(16,4,12,h-7);g.fillRect(30,4,12,h-7);
  g.fillStyle=body;g.fillRect(0,h,58,fh-3);g.fillStyle=strip;g.fillRect(2,h+3,54,1);g.fillStyle='#fff4c0';g.fillRect(55,h+1,3,2);g.fillStyle='#ff2a2a';g.fillRect(0,h+1,2,2);
  g.fillStyle='#050505';g.fillRect(7,h+fh-5,9,5);g.fillRect(42,h+fh-5,9,5)})}
export function lamp(m,x,y){addProp(m,x,y,4,3,62,(g,w,h,fh)=>{g.fillStyle='#2a2638';g.fillRect(1,4,2,fh+h-4);g.fillStyle='#3a3448';g.fillRect(0,2,4,2)});m.fgx.fillStyle='#3a3448';m.fgx.fillRect(x,y-60,12,2);m.fgx.fillStyle='#fff0c0';m.fgx.fillRect(x+7,y-58,5,1);m.lights.push({x:x+9,y:y-56,c:'255,230,170',r:38})}

export function buildStreet(){
  const m=newMap('street',1400,440);const g=m.g,r=seeded(11);m.kind='street';m.name='JAPANTOWN · WESTBROOK';m.rain=true;
  let gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#07051a');gr.addColorStop(1,'#3a1238');g.fillStyle=gr;g.fillRect(0,0,m.w,150);
  let x=0;while(x<m.w){const bw=10+r()*26|0,bh=40+r()*80|0;g.fillStyle=r()<.5?'#140f26':'#170f2a';g.fillRect(x,150-bh-40,bw,bh+40);
    for(let wy=150-bh-37;wy<140;wy+=3)for(let wx=x+2;wx<x+bw-2;wx+=3)if(r()<.1){g.fillStyle=r()<.65?'#3a2d5a':pick(['#f3e600','#28f0e6','#ff2fa8']);g.fillRect(wx,wy,1,1)}x+=bw+(r()*3|0)}
  const segs=[[0,160],[160,300],[300,520,'pachinko'],[520,610],[610,700],[700,860,'clinic'],[860,1000],[1000,1160,'club'],[1160,1280],[1280,1400]];
  for(const [x0,x1,type] of segs){
    const top=type?26:18+r()*40|0,bw=x1-x0,col=type==='pachinko'?'#2a1420':type==='clinic'?'#1a2228':pick(['#1e1830','#221a2c','#1a1a2e']);
    g.fillStyle=col;g.fillRect(x0,top,bw,150-top);g.fillStyle=shade(col,1.5);g.fillRect(x0,top,bw,3);g.fillStyle=shade(col,.6);g.fillRect(x1-2,top,2,150-top);
    for(let wy=top+12;wy<92;wy+=17)for(let wx=x0+8;wx<x1-14;wx+=17){const lit=r()<.35;g.fillStyle=lit?(r()<.5?'#5a4a2a':'#2a4a5a'):'#120e1c';g.fillRect(wx,wy,10,10);g.fillStyle='#0c0a14';g.fillRect(wx,wy+10,10,1);if(lit&&r()<.4){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(wx,wy,10,4)}
      if(r()<.12){g.fillStyle='#3a3448';g.fillRect(wx-1,wy+11,12,5);g.fillStyle='#2a2436';g.fillRect(wx,wy+12,10,1)}}
    g.fillStyle=shade(col,.75);g.fillRect(x0,98,bw,52);
    if(!type){for(let sx=x0+4;sx<x1-30;sx+=44){g.fillStyle='#211c2c';g.fillRect(sx,108,38,42);for(let ly=110;ly<150;ly+=3){g.fillStyle='#1a1624';g.fillRect(sx,ly,38,1)}
      if(r()<.45){g.fillStyle=pick(['#5a2a3a','#2a4a5a','#4a4a2a']);g.fillRect(sx+6+(r()*20|0),112,9,12)}}}
  }
  g.fillStyle='#4a1426';g.fillRect(310,106,80,40);g.fillRect(440,106,72,40);
  for(let i=0;i<8;i++)for(let j=0;j<3;j++){g.fillStyle=pick(['#f3e600','#28f0e6','#ff5a8a']);g.fillRect(314+i*9,110+j*12,5,8);if(i<7)g.fillRect(444+i*9,110+j*12,5,8)}
  g.fillStyle='#ffd0a0';g.fillRect(400,112,30,38);g.fillStyle='#ff9a5a';g.fillRect(402,114,26,36);g.fillStyle='#b08a3a';g.fillRect(300,100,220,2);
  for(const lx of [310,506]){g.fillStyle='#d62b3a';g.fillRect(lx,88,8,11);g.fillStyle='#ff6a6a';g.fillRect(lx+1,89,2,9);g.fillStyle='#1a1a1a';g.fillRect(lx+2,86,4,2)}
  g.fillStyle='#9ad8c8';g.fillRect(712,108,44,36);g.fillRect(800,108,48,36);g.fillStyle='#cfeee6';for(let i=0;i<4;i++)g.fillRect(714+i*11,110,8,32);g.fillStyle='#e8fff8';g.fillRect(766,112,22,38);g.fillStyle='#bfe8dc';g.fillRect(768,114,18,36);
  g.fillStyle='#7cff6b';g.fillRect(820,84,4,12);g.fillRect(816,88,12,4);
  g.fillStyle='#120a14';g.fillRect(1004,100,152,50);g.fillStyle='#ff2fa8';g.fillRect(1064,110,1,40);g.fillRect(1092,110,1,40);g.fillRect(1064,110,29,1);g.fillStyle='#2a0a20';g.fillRect(1065,111,27,39);
  for(let ly=112;ly<150;ly+=3){g.fillStyle='#1a0614';g.fillRect(1065,ly,27,1)}
  for(let i=0;i<6;i++){g.fillStyle='#ff8a1a';g.fillRect(1012+i*5,104+i*4,10,1);g.fillRect(1110+i*5,104+i*4,10,1)}
  g.fillStyle='#2a2438';g.fillRect(0,150,m.w,40);for(let sx=0;sx<m.w;sx+=18){g.fillStyle='#221d2e';g.fillRect(sx,150,1,40)}g.fillRect(0,170,m.w,1);
  g.fillStyle='#3d3550';g.fillRect(0,188,m.w,3);g.fillStyle='#110f18';g.fillRect(0,191,m.w,97);g.fillStyle='#3d3550';g.fillRect(0,287,m.w,3);
  for(let sx=0;sx<m.w;sx+=30){g.fillStyle='#5a4c18';g.fillRect(sx,239,14,2)}
  for(let i=0;i<8;i++){g.fillStyle='#bcbcc8';g.fillRect(600+i*8,196,5,88)}
  for(let i=0;i<20;i++){const px=r()*m.w|0,py=196+r()*88|0,pw=12+r()*28|0;g.fillStyle='#1b1928';g.fillRect(px,py,pw,3);g.fillStyle='#262436';g.fillRect(px+2,py,pw-6,1)}
  for(const [sx,col] of [[415,'#f3e600'],[777,'#7cff6b'],[1078,'#ff2fa8'],[330,'#ff5a8a']]){const g2=g.createLinearGradient(0,192,0,286);g2.addColorStop(0,col);g2.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.1;g.fillStyle=g2;g.fillRect(sx-14,192,28,94);g.globalAlpha=1}
  g.fillStyle='#2a2438';g.fillRect(0,290,m.w,40);for(let sx=0;sx<m.w;sx+=18){g.fillStyle='#221d2e';g.fillRect(sx,290,1,40)}
  g.fillStyle='#1b1726';g.fillRect(0,330,m.w,110);g.fillStyle='#2e2640';g.fillRect(0,330,m.w,3);g.fillStyle='#0e0c16';g.fillRect(0,333,m.w,2);
  x=0;while(x<m.w){const bw=90+r()*120|0;g.fillStyle='#14111d';g.fillRect(x,335,2,105);
    for(let i=0;i<3;i++){const ax=x+10+r()*(bw-30)|0,ay=345+r()*70|0;g.fillStyle='#3a3448';g.fillRect(ax,ay,14,10);g.fillStyle='#2a2436';g.fillRect(ax+2,ay+2,10,1);g.fillRect(ax+2,ay+5,10,1)}
    if(r()<.5){const tx=x+bw/2|0;g.fillStyle='#2a2232';g.fillRect(tx,360,20,20);g.fillStyle='#3a3046';g.fillRect(tx,360,20,3)}
    x+=bw}
  m.solids.push({x:0,y:0,w:m.w,h:150,shot:true},{x:0,y:330,w:m.w,h:110,shot:true});
  for(const lx of [120,520,880,1240])lamp(m,lx,184);
  car(m,140,252,'#2a1a3a','#ff2fa8');car(m,880,206,'#1a2a2a','#28f0e6');car(m,1300,252,'#1a1a22','#ffb000');
  addProp(m,250,300,60,24,22,(g,w,h,fh)=>{g.fillStyle='#5a3a22';g.fillRect(0,0,w,h);g.fillStyle='#3a2414';g.fillRect(0,h,w,fh);for(let i=0;i<5;i++){g.fillStyle=i%2?'#b2202a':'#d6303a';g.fillRect(i*12,h,11,9);g.fillStyle='#ffffff';g.fillRect(i*12+4,h+3,3,3)}
    g.fillStyle='#e8e0d0';for(let i=0;i<3;i++)g.fillRect(8+i*18,4,7,5);g.fillStyle='#ffb35a';g.fillRect(2,h+10,w-4,2)});
  addProp(m,560,300,64,24,24,(g,w,h,fh)=>{g.fillStyle='#2a2a30';g.fillRect(0,0,w,h);g.fillStyle='#1a1a20';g.fillRect(0,h,w,fh);g.fillStyle='#ff7a30';g.fillRect(0,h,w,2);
    for(let i=0;i<4;i++){g.fillStyle='#4a4a56';g.fillRect(6+i*14,6,10,2);g.fillStyle='#2a2a30';g.fillRect(8+i*14,8,2,3)}g.fillStyle='#ff7a30';g.fillRect(4,h+6,w-8,8);g.fillStyle='#1a1a20';for(let i=0;i<7;i++)g.fillRect(6+i*8,h+8,5,4)});
  for(const vx of [180,660,1190]){const col=pick(['#28f0e6','#ff2fa8','#f3e600']);addProp(m,vx,158,14,8,24,(g,w,h,fh)=>{g.fillStyle='#3a3a50';g.fillRect(0,0,w,h);g.fillStyle='#24243a';g.fillRect(0,h,w,fh);g.fillStyle=col;g.fillRect(2,h+2,10,10);g.fillStyle='#0a0a12';g.fillRect(3,h+15,8,3)})}
  const f2=m.fgx;for(const [x0,x1] of [[300,520],[1000,1160]]){for(let xx=x0;xx<x1;xx+=2){const k=(xx-x0)/(x1-x0);const yy=120+Math.sin(k*Math.PI)*14;f2.fillStyle='#1a1a1a';f2.fillRect(xx,yy|0,2,1);if((xx-x0)%20===0){f2.fillStyle=(xx/20)%2?'#d62b3a':'#f0e8d8';f2.fillRect(xx-2,(yy|0)+1,5,6);f2.fillStyle='#1a1a1a';f2.fillRect(xx-1,(yy|0)+7,3,1)}}}
  m.signs=[{x:322,y:70,t:'PACHINKO',c:'#f3e600',fl:.004},{x:302,y:30,t:'OKADA',c:'#ff2fa8',vert:true},{x:724,y:84,t:'CLINIQUE',c:'#7cff6b'},{x:1040,y:78,t:'CLUB TORA',c:'#ff2fa8',fl:.006},
    {x:1290,y:76,t:'TAXI',c:'#ffb000'},{x:560,y:40,t:'KIROSHI',c:'#7c5cff'},{x:640,y:28,t:'NOODLES',c:'#ff5a3a',vert:true,fl:.02},{x:1200,y:40,t:'HOTEL',c:'#28f0e6',vert:true},{x:40,y:50,t:'RAMEN',c:'#28f0e6',vert:true},{x:575,y:288,t:'YUKI',c:'#ff7a30'}];
  m.lights.push({x:415,y:130,c:'255,150,90',r:46},{x:314,y:94,c:'255,60,80',r:22},{x:510,y:94,c:'255,60,80',r:22},{x:777,y:130,c:'124,255,107',r:36},{x:1078,y:130,c:'255,47,168',r:36},{x:280,y:300,c:'255,180,90',r:34},{x:592,y:300,c:'255,122,48',r:30});
  m.doors.push({x:398,y:150,w:34,h:12,to:'pachinko',sx:240,sy:250,label:'ENTRER'},{x:762,y:150,w:30,h:12,to:'clinic',sx:200,sy:236,label:'ENTRER'});
  m.npcs.push(guy({npc:true,name:'Vendeur de ramen',key:'ramen',x:280,y:298,f:1,cols:PAL.ramen,talk:'ramen',range:28}));
  m.npcs.push(guy({npc:true,name:'Yuki',key:'yuki',x:592,y:298,f:1,cols:PAL.yuki,talk:'yuki',range:28,gun:'shotgun'}));
  m.npcs.push(guy({npc:true,name:'Delamain',key:'delamain',invisible:true,x:1329,y:286,talk:'taxi',range:40}));
  if(!G.tygerDone){const hairs=['#2ad4ff','#ff2fa8','#f3e600'];
    [[1058,170],[1078,180],[1100,168]].forEach(([x,y],i)=>m.npcs.push(guy({npc:true,tyger:true,name:'Tyger Claw',key:'tyger',x,y,f:-1,cols:Object.assign({},PAL.tyger,{hair:hairs[i]}),melee:'katana',talk:i===1?'tyger':null,range:30})))}
  for(let i=0;i<7;i++)m.npcs.push(guy({walker:true,rigWalker:pick(WALKER_RIGS),x:rnd(0,1400),y:pick([rnd(158,184),rnd(294,300)]),cols:walkerPal(),dir:Math.random()<.5?-1:1,sp:rnd(18,30),small:Math.random()<.2}));
  m.spawns.start={x:60,y:176};
  return m;
}
export function interiorShell(m,wallCol,floorDraw,wallH){
  const g=m.g;floorDraw(g);g.fillStyle=wallCol;g.fillRect(0,0,m.w,wallH);g.fillStyle=shade(wallCol,.6);g.fillRect(0,wallH-3,m.w,3);
  g.fillStyle=shade(wallCol,.5);g.fillRect(0,0,10,m.h);g.fillRect(m.w-10,0,10,m.h);
  m.fgx.fillStyle=shade(wallCol,.45);m.fgx.fillRect(0,m.h-8,m.w,8);
  m.solids.push({x:0,y:0,w:m.w,h:wallH,shot:true},{x:0,y:0,w:10,h:m.h,shot:true},{x:m.w-10,y:0,w:10,h:m.h,shot:true},{x:0,y:m.h-6,w:m.w,h:6,shot:true});
}
export function buildPachinko(){
  const m=newMap('pachinko',480,280);m.kind='interior';m.name='SALON DE PACHINKO OKADA';const r=seeded(3);
  interiorShell(m,'#3a1020',g=>{for(let y=0;y<280;y+=8)for(let x=0;x<480;x+=8){g.fillStyle=((x+y)/8)%2?'#4a1020':'#3a0c1a';g.fillRect(x,y,8,8)}
    for(let y=4;y<280;y+=16)for(let x=4;x<480;x+=16){g.fillStyle='#8a6a20';g.fillRect(x,y,2,2)}},80);
  const g=m.g;
  for(let i=0;i<14;i++){const x=16+i*22;g.fillStyle='#1a0a10';g.fillRect(x,22,18,52);g.fillStyle=pick(['#f3e600','#28f0e6','#ff5a8a']);g.fillRect(x+2,26,14,16);g.fillStyle='#0a0a0a';g.fillRect(x+4,28,10,12);
    for(let k=0;k<6;k++){g.fillStyle='#d8d8e0';g.fillRect(x+5+(r()*8|0),29+(r()*10|0),1,1)}g.fillStyle='#b08a3a';g.fillRect(x+2,46,14,2);g.fillStyle='#5a1a2a';g.fillRect(x+2,52,14,18)}
  g.fillStyle='#2a1a10';g.fillRect(330,6,140,72);g.fillStyle='#b08a3a';g.fillRect(330,6,140,2);
  for(let a=0;a<40;a++){const ang=a/40*Math.PI*2;g.fillStyle='#b08a3a';g.fillRect(400+Math.cos(ang)*22|0,40+Math.sin(ang)*22|0,2,2)}
  g.fillStyle='#3a2a14';g.fillRect(392,30,16,20);g.fillStyle='#b08a3a';g.fillRect(395,33,10,2);g.fillRect(395,38,10,2);g.fillRect(395,43,10,2);
  for(let i=0;i<2;i++){const iy=118+i*76;addProp(m,30,iy,250,14,26,(g,w,h,fh)=>{g.fillStyle='#2a1018';g.fillRect(0,0,w,h);g.fillStyle='#1a0a10';g.fillRect(0,h,w,fh);
      for(let k=0;k<11;k++){g.fillStyle=pick(['#f3e600','#28f0e6','#ff5a8a']);g.fillRect(4+k*22,h+3,16,12);g.fillStyle='#0a0a0a';g.fillRect(6+k*22,h+5,12,8);g.fillStyle='#b08a3a';g.fillRect(4+k*22,h+18,16,2)}
      g.fillStyle='#b08a3a';g.fillRect(0,0,w,1)});
    for(let k=0;k<11;k++)addProp(m,36+k*22,iy+44,8,4,6,(g,w,h,fh)=>{g.fillStyle='#d62b3a';g.fillRect(0,0,w,h);g.fillStyle='#3a3a3a';g.fillRect(3,h,2,fh)},false)}
  addProp(m,330,138,110,18,14,(g,w,h,fh)=>{g.fillStyle='#3a2414';g.fillRect(0,0,w,h);g.fillStyle='#5a3a20';g.fillRect(0,0,w,2);g.fillStyle='#24160c';g.fillRect(0,h,w,fh);
    g.fillStyle='#b08a3a';g.fillRect(40,4,8,6);g.fillRect(48,6,3,2);g.fillRect(41,2,4,2);for(let i=0;i<3;i++){g.fillStyle='#d8c070';g.fillRect(60+i*8,8,4,3)}g.fillStyle='#e8e0d0';g.fillRect(80,5,14,9);g.fillStyle='#8a8a8a';for(let i=0;i<3;i++)g.fillRect(82,7+i*2,10,1);
    g.fillStyle='#d8d8d8';g.fillRect(12,6,8,5);g.fillStyle='#8a8a8a';g.fillRect(14,7,4,3)});
  addProp(m,448,100,18,10,30,(g,w,h,fh)=>{g.fillStyle='#2a1a10';g.fillRect(3,h+fh-10,12,10);g.fillStyle='#1a5a2a';for(let i=0;i<20;i++)g.fillRect(r()*16|0,r()*(h+fh-12)|0,3,2)});
  m.lights.push({x:400,y:40,c:'255,200,120',r:60},{x:150,y:60,c:'255,80,140',r:70},{x:240,y:200,c:'255,90,150',r:60});
  m.npcs.push(guy({npc:true,name:'Wakako Okada',key:'wakako',x:384,y:134,f:-1,cols:PAL.wakako,small:true,talk:'wakako',range:42}));
  m.npcs.push(guy({npc:true,name:'Garde du corps',key:'guard',x:312,y:164,f:-1,cols:PAL.guard,big:true,talk:'guard',range:24}));
  m.doors.push({x:216,y:262,w:48,h:12,to:'street',sx:415,sy:172,label:'SORTIR'});
  m.spawns.start={x:240,y:250};return m;
}
export function buildClinic(){
  const m=newMap('clinic',400,270);m.kind='interior';m.name='CLINIQUE ISHIKAWA';const r=seeded(9);
  interiorShell(m,'#1e2c2c',g=>{for(let y=0;y<270;y+=10)for(let x=0;x<400;x+=10){g.fillStyle=((x+y)/10)%2?'#8a9894':'#7a8884';g.fillRect(x,y,10,10)}
    for(let i=0;i<14;i++){g.fillStyle='#5a3a3a';g.fillRect(r()*400|0,90+r()*170|0,2+r()*5|0,1+r()*2|0)}},76);
  const g=m.g;for(let i=0;i<5;i++){const x=20+i*76;g.fillStyle='#0a1414';g.fillRect(x,16,40,26);g.fillStyle='#0f2a1f';g.fillRect(x+2,18,36,22);g.fillStyle='#7cff6b';for(let k=0;k<34;k++)g.fillRect(x+3+k,29+Math.round(Math.sin(k*.7+i)*5*(k%9<3?1:.2)),1,1)}
  for(let i=0;i<4;i++){g.fillStyle='#2a3838';g.fillRect(30+i*90,48,50,26);g.fillStyle='#3a4a48';g.fillRect(30+i*90,48,50,2);g.fillStyle='#5a6a66';g.fillRect(52+i*90,56,6,2)}
  addProp(m,170,128,54,16,14,(g,w,h,fh)=>{g.fillStyle='#2a2a30';g.fillRect(4,0,w-8,h);g.fillStyle='#4a5a58';g.fillRect(6,2,w-12,h-4);g.fillStyle='#6a0c14';g.fillRect(20,6,12,3);g.fillStyle='#1a1a20';g.fillRect(20,h,14,fh);g.fillStyle='#8a8a94';g.fillRect(0,4,4,2);g.fillRect(w-4,4,4,2)});
  addProp(m,262,112,14,8,34,(g,w,h,fh)=>{g.fillStyle='#2a2a30';g.fillRect(6,0,2,h+fh);g.fillStyle='#0a1414';g.fillRect(0,4,14,10);g.fillStyle='#28f0e6';g.fillRect(2,6,10,6)});
  m.fgx.fillStyle='#d8e8e0';m.fgx.fillRect(186,84,22,4);m.fgx.fillStyle='#3a4a48';m.fgx.fillRect(196,70,2,14);
  m.lights.push({x:197,y:96,c:'220,255,240',r:70},{x:120,y:30,c:'124,255,107',r:50});
  m.npcs.push(guy({npc:true,name:'Doc Ishikawa',key:'doc',x:240,y:124,f:-1,cols:PAL.doc,talk:'doc',range:36}));
  m.doors.push({x:176,y:252,w:48,h:12,to:'street',sx:777,sy:172,label:'SORTIR'});
  m.spawns.start={x:200,y:236};return m;
}
export function buildWarehouse(){
  const m=newMap('warehouse',640,420);m.kind='arena';m.name='ENTREPÔT DES DÉSOSSEURS · KABUKI';const r=seeded(5);
  interiorShell(m,'#1d1516',g=>{g.fillStyle='#181312';g.fillRect(0,0,640,420);for(let x=0;x<640;x+=32){g.fillStyle='#120e0d';g.fillRect(x,0,1,420)}for(let y=0;y<420;y+=24){g.fillStyle='#120e0d';g.fillRect(0,y,640,1)}
    for(let i=0;i<60;i++){g.fillStyle=r()<.5?'#100c0b':'#26100f';g.fillRect(r()*640|0,90+r()*320|0,2+r()*10|0,1+r()*3|0)}
    g.fillStyle='#0a0808';g.fillRect(310,250,16,8);g.fillStyle='#2a2424';for(let i=0;i<5;i++)g.fillRect(312+i*3,251,1,6)},86);
  const g=m.g;
  for(let y=6;y<84;y+=10)for(let x=((y/10|0)%2)*12-12;x<640;x+=24){g.fillStyle=r()<.5?'#2a1c1c':'#241818';g.fillRect(x,y,23,9);if(r()<.06){g.fillStyle='#3a0c10';g.fillRect(x+4,y+2,6,7)}}
  g.fillStyle='#2a2223';g.fillRect(0,30,640,4);g.fillStyle='#3a3031';g.fillRect(0,30,640,1);
  for(const gx of [110,470]){g.fillStyle='#8a1018';g.fillRect(gx,44,16,12);g.fillRect(gx+3,56,10,4);g.fillStyle='#241818';g.fillRect(gx+3,47,4,4);g.fillRect(gx+9,47,4,4);g.fillStyle='#8a1018';for(let i=0;i<4;i++)g.fillRect(gx+2+i*4,60,1,4+(r()*10|0))}
  for(const cx of [230,250,400]){for(let y=6;y<64;y+=3){g.fillStyle=y%6?'#3a3436':'#2a2426';g.fillRect(cx,y,1,2)}g.fillStyle='#6a6a70';g.fillRect(cx-1,64,3,1);g.fillRect(cx+1,65,1,3)}
  for(const [dx2,dy2,w2,h2] of [[300,46,40,40],[0,230,10,44],[630,230,10,44]]){g.fillStyle='#0a0606';g.fillRect(dx2,dy2,w2,h2)}
  for(const [px,py] of [[150,170],[480,170],[150,300],[480,300]])addProp(m,px,py,14,10,72,block('#2a2223','#1e1819'));
  for(const [tx,ty] of [[240,116],[380,330]])addProp(m,tx,ty,40,16,12,(g,w,h,fh)=>{g.fillStyle='#b7c2c8';g.fillRect(0,0,w,h);g.fillStyle='#e8f6ff';g.fillRect(2,2,w-4,h-4);g.fillStyle='#9ad0ff';g.fillRect(6,4,8,4);g.fillRect(20,7,10,3);g.fillStyle='#9aa4aa';g.fillRect(0,h,w,fh);g.fillStyle='#6a0c14';g.fillRect(4,h+2,3,8);g.fillRect(24,h+3,2,6)});
  for(const [cx,cy] of [[80,236],[548,232],[300,190],[250,360]])addProp(m,cx,cy,22,16,18,(g,w,h,fh)=>{g.fillStyle='#5a4428';g.fillRect(0,0,w,h);g.fillStyle='#4a3620';g.fillRect(0,h,w,fh);g.fillStyle='#3a2a18';g.fillRect(0,h+fh/2|0,w,1);g.fillRect(w/2|0,h,1,fh);g.fillStyle='#6a5232';g.fillRect(0,0,w,1)});
  addProp(m,330,110,44,10,14,(g,w,h,fh)=>{g.fillStyle='#4a4a52';g.fillRect(0,0,w,h);g.fillStyle='#5a0a12';g.fillRect(10,3,20,3);g.fillStyle='#2a2a30';g.fillRect(4,h,3,fh);g.fillRect(w-7,h,3,fh);g.fillStyle='#8a8a94';for(let i=0;i<4;i++)g.fillRect(34+i*2,2,1,4)});
  addProp(m,552,122,66,4,44,(g,w,h,fh)=>{g.fillStyle='#3a3a40';g.fillRect(0,0,w,3);for(let x=0;x<w;x+=6){g.fillStyle='#4a4a52';g.fillRect(x,2,2,h+fh-2)}g.fillStyle='#3a3a40';g.fillRect(0,h+fh-3,w,3);g.fillStyle='#2a2a30';g.fillRect(26,16,8,8);g.fillStyle='#ff3b30';g.fillRect(29,19,2,2)},true,false);
  m.solids.push({x:552,y:86,w:4,h:40,shot:false},{x:614,y:86,w:4,h:40,shot:false});
  m.lights=[];for(let x=60;x<640;x+=130)m.lights.push({x,y:16,c:'255,40,40',r:56,fl:true});m.lights.push({x:352,y:96,c:'200,230,255',r:44});
  m.dust=true;
  m.npcs.push(guy({npc:true,name:'Kenji Mori',key:'kenji',x:586,y:112,f:-1,st:'tied',cols:PAL.kenji,talk:'kenji',locked:true,range:44}));
  m.spawns={start:{x:60,y:390},left:{x:24,y:252},right:{x:612,y:252},top:{x:320,y:106}};
  m.waves=[[['thug','left'],['thug','right'],['gunner','top']],[['thug','left'],['smgger','right'],['gunner','top'],['thug','right'],['thug','left']],[['boss','top'],['thug','left'],['smgger','right']]];
  m.wave=-1;m.waveDelay=1.6;m.cleared=false;
  return m;
}
export const BUILD={street:buildStreet,pachinko:buildPachinko,clinic:buildClinic,warehouse:buildWarehouse};

export function loadMap(id,sx,sy){
  // Construit la carte (données + canevas pré-rendus). La scène Phaser en tire ensuite ses textures,
  // et fournit S.dctx (la couche de sang et de douilles qui reste au sol).
  const m=BUILD[id]();S.map=m;
  const p=G.p;p.x=sx??m.spawns.start.x;p.y=sy??m.spawns.start.y;p.st='idle';p.vx=p.vy=0;p.z=0;
  S.ents=[p,...m.npcs];S.parts=[];S.fx=[];S.bullets=[];S.texts=[];S.ghosts=[];S.pickups=[];
  S.cam.x=clamp(p.x-W/2,0,Math.max(0,m.w-W));S.cam.y=clamp(p.y-H/2-14,0,Math.max(0,m.h-H));
  showBanner(m.name,'#ffffff',2);
  S.rain=[];if(m.rain)for(let i=0;i<130;i++)S.rain.push({x:rnd(0,W),y:rnd(0,H),s:rnd(170,250),l:rnd(3,7)});
}

/* ================= COLLISION ================= */
export function solidAt(x,y,shot){for(const s of S.map.solids){if(shot&&!s.shot)continue;if(x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h)return s}return null}
export function boxHit(x,y,rx){for(const s of S.map.solids)if(x+rx>s.x&&x-rx<s.x+s.w&&y+2>s.y&&y-3<s.y+s.h)return true;return x<rx||x>S.map.w-rx||y<4||y>S.map.h-4}
export function move(e,dx,dy){const rx=e.big?7:5;if(dx&&!boxHit(e.x+dx,e.y,rx))e.x+=dx;else if(dx)e.vx=0;if(dy&&!boxHit(e.x,e.y+dy,rx))e.y+=dy;else if(dy)e.vy=0}
export function los(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/5);for(let i=1;i<n;i++){const k=i/n;if(solidAt(x1+(x2-x1)*k,y1+(y2-y1)*k,true))return false}return true}
