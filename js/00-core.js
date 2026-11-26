'use strict';
// Night City Contrats — 00-core.js
const W=480,H=270;
const cv=document.getElementById('game'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
const pcv=document.getElementById('portrait'),pctx=pcv.getContext('2d');pctx.imageSmoothingEnabled=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.random()*a.length|0];
function mk(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]}
function seeded(s){return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}}
const shc={};function shade(h,k){const key=h+k;if(shc[key])return shc[key];const n=parseInt(h.slice(1),16);let r=n>>16&255,g=n>>8&255,b=n&255;r=clamp(r*k|0,0,255);g=clamp(g*k|0,0,255);b=clamp(b*k|0,0,255);return shc[key]='#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
const BLOOD=['#b3001b','#8a0013','#d4142e','#6e000e','#9c0018'];
const PF='8px Silkscreen, "Courier New", monospace',PF16='16px Silkscreen, "Courier New", monospace';

/* ================= INPUT ================= */
const keys={};let pressed={};const touch={x:0,y:0,on:false};
const mouse={sx:W/2,sy:H/2,t:-99,l:false,r:false};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!keys[k])pressed[k]=true;keys[k]=true;
  if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k)&&G.mode!=='title')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false});
function cpos(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;[mouse.sx,mouse.sy]=cpos(e);mouse.t=G.time||0});
cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;[mouse.sx,mouse.sy]=cpos(e);mouse.t=G.time||0;if(e.button===0){mouse.l=true;pressed.m0=true}if(e.button===2){mouse.r=true;pressed.m2=true}});
addEventListener('pointerup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(G.mode==='play'){e.preventDefault();pressed.wheel=true}},{passive:false});
const hit=(...ks)=>ks.some(k=>pressed[k]),held=(...ks)=>ks.some(k=>keys[k]);

/* ================= DATA ================= */
const PAL={
 edge:{skin:'#d8a07a',hair:'#15131f',jacket:'#2b2342',pants:'#18151f',accent:'#f3e600',boot:'#0b0a10',stripe:1},
 net:{skin:'#c98f6e',hair:'#c22fd0',jacket:'#121a2c',pants:'#101420',accent:'#28f0e6',boot:'#0b0a10',visor:1},
 scav:{skin:'#b0846a',hair:'#2a2420',jacket:'#4a4c36',pants:'#2a2824',accent:'#ff3b30',boot:'#151210',mask:1},
 scavG:{skin:'#9c7058',hair:'#3a2a20',jacket:'#5b3b2a',pants:'#26221e',accent:'#ff7a30',boot:'#151210',mask:1},
 boss:{skin:'#9a6a50',hair:'#1a1a1a',jacket:'#5a2420',pants:'#22201e',accent:'#ff3b30',boot:'#111111',mask:1,apron:1},
 tyger:{skin:'#e0b48e',hair:'#2ad4ff',jacket:'#141414',pants:'#1c1c22',accent:'#ff2fa8',boot:'#0a0a0a',mohawk:1},
 wakako:{skin:'#e3bb98',hair:'#cfcfd8',jacket:'#2a2a24',pants:'#1d1424',accent:'#b08a3a',boot:'#0a0a0a',bun:1},
 guard:{skin:'#c99878',hair:'#0e0e0e',jacket:'#121216',pants:'#121216',accent:'#7a7a86',boot:'#050505',visor:1},
 doc:{skin:'#d8b090',hair:'#8a8a8a',jacket:'#cfd8d0',pants:'#3a4440',accent:'#7cff6b',boot:'#1a1a1a',mono:1},
 yuki:{skin:'#c88a64',hair:'#e8e8e8',jacket:'#3a2a1a',pants:'#22201e',accent:'#ff7a30',boot:'#111111'},
 kenji:{skin:'#e0b896',hair:'#101010',jacket:'#7a7a8e',pants:'#3a3a48',accent:'#9a9aae',boot:'#222222'},
 ramen:{skin:'#d9a982',hair:'#222222',jacket:'#e8e4dc',pants:'#2a2a33',accent:'#c0392b',boot:'#111111'},
};
function walkerPal(){return {skin:pick(['#e0b48e','#c98f6e','#8d5a3c','#f0c8a8','#6b4430']),hair:pick(['#111111','#3a2a1a','#d2d2d2','#ff7ad9','#2ad4ff','#7a3a1a']),
  jacket:pick(['#2a2a3a','#3a1d2a','#1d2a3a','#33302a','#402040']),pants:pick(['#1a1a22','#22222a','#2a2018']),accent:pick(['#28f0e6','#ff2fa8','#f3e600','#7cff6b','#888888']),boot:'#0a0a0a'}}
const WEAP={
 pistol:{name:'LEXINGTON',dmg:16,rate:.2,mag:15,rl:1,spread:.04,pel:1,spd:430,len:5,col:'#2a2a30',kb:50,price:0},
 smg:{name:'SARATOGA',dmg:9,rate:.075,mag:32,rl:1.4,spread:.11,pel:1,spd:460,len:7,col:'#1e1e24',kb:30,price:900},
 shotgun:{name:'CARNAGE',dmg:11,rate:.72,mag:4,rl:1.8,spread:.32,pel:8,spd:380,len:10,col:'#3a2a1e',kb:150,price:1400},
 revolver:{name:'OVERTURE',dmg:48,rate:.55,mag:6,rl:1.6,spread:.01,pel:1,spd:560,len:7,col:'#9a9aa6',kb:120,price:1800,pierce:1},
};
const IMPL={
 skin:{name:'Peau sous-dermique',desc:'-20 % dégâts subis',price:700},
 kerenzikov:{name:'Kerenzikov',desc:'dash plus fréquent',price:800},
 smart:{name:'Liaison Smart',desc:'tir plus précis et rapide',price:900},
 bio:{name:'Biomoniteur',desc:'injection auto sous 25 % PV',price:750},
 sande2:{name:'Sandevistan Mk.2',desc:'6 s au lieu de 4,5 s',price:1200,cls:'edge'},
 deck2:{name:'Cyberdeck Tetratronic',desc:'RAM 14, recharge +50 %',price:1200,cls:'net'},
};
const ET={
 thug:{hp:55,dmg:12,cols:'scav',rep:3,sp:72},
 gunner:{hp:40,dmg:8,cols:'scavG',rep:4,sp:60,gun:'pistol'},
 smgger:{hp:42,dmg:6,cols:'scavG',rep:5,sp:60,gun:'smg'},
 boss:{hp:440,dmg:28,cols:'boss',rep:30,sp:52,big:1},
};

/* ================= STATE ================= */
const G={mode:'title',time:0,auto:false};
let map=null,ents=[],parts=[],fx=[],bullets=[],texts=[],ghosts=[],pickups=[],timers=[];
let dctx=null,cam={x:0,y:0},shake=0,hitstop=0,banner=null,ghostT=0,trans=null,rain=[];
function guy(o){return Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,f:1,aim:0,st:'idle',t:0,anim:Math.random()*5,hp:50,maxHp:50,flash:0,stun:0,inv:0,dead:false,atkCd:0},o)}
