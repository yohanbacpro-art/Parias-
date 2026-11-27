// État global du jeu.
// G : la partie (runner, eddies, quête, implants…).
// S : le monde en cours (carte, entités, effets) et les références Phaser (jeu, scène active).
// Les modules ES ne peuvent pas réassigner une variable importée : tout ce qui était un `let` global
// dans la version à scripts classiques vit maintenant ici, sous S.
export const G={mode:'title',time:0,auto:false};
export const S={
  game:null,scene:null,
  map:null,ents:[],parts:[],fx:[],bullets:[],texts:[],ghosts:[],pickups:[],timers:[],
  dctx:null,stamps:[],cam:{x:0,y:0},shake:0,hitstop:0,banner:null,ghostT:0,rain:[],
};
export function guy(o){return Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,f:1,aim:0,st:'idle',t:0,anim:Math.random()*5,hp:50,maxHp:50,flash:0,stun:0,inv:0,dead:false,atkCd:0},o)}
