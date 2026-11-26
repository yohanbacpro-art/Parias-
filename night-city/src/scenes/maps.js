// Une scène par carte. La logique propre à chaque lieu vit ici, dans logic(dt).
import {rnd,pick} from '../core/util.js';
import {G,S} from '../core/state.js';
import {WorldScene} from './WorldScene.js';
import {hostile,spawnEnemy} from '../game/combat.js';
import {showBanner,say} from '../game/flow.js';
import {sfx} from '../audio/sfx.js';

export class StreetScene extends WorldScene{
  constructor(){super('street')}
  logic(){
    if(S.map.fight&&!hostile()&&!G.p.dead){S.map.fight=false;G.tygerDone=true;G.rep+=15;showBanner('COMBAT DE RUE GAGNÉ','#ff2fa8',1.8);S.texts.push({x:G.p.x,y:G.p.y,z:48,t:'+15 REP',c:'#28f0e6',age:0,life:1.2});for(const e of S.ents)if(e.walker)e.sp=rnd(18,30)}
  }
}
export class PachinkoScene extends WorldScene{constructor(){super('pachinko')}}
export class ClinicScene extends WorldScene{constructor(){super('clinic')}}
export class WarehouseScene extends WorldScene{
  constructor(){super('warehouse')}
  create(data){super.create(data);if(!(data&&data.restore))G.runStart=G.time}
  // Arène : vagues successives, puis le Boucher.
  logic(dt){
    const m=S.map;
    if(!m.cleared&&!hostile()&&!G.p.dead){
      if(m.wave<m.waves.length-1){m.waveDelay-=dt;if(m.waveDelay<=0){m.wave++;m.waveDelay=1.8;
          const boss=m.wave===m.waves.length-1;sfx('wave');showBanner(boss?'LE BOUCHER':'VAGUE '+(m.wave+1)+' / '+m.waves.length,'#ff3b30',1.6);
          let first=null;for(const [t,s] of m.waves[m.wave]){const e=spawnEnemy(t,s);first=first||e}
          S.timers.push({t:.7,fn:()=>{if(first&&!first.dead)say(first,boss?'Viande fraîche ! Kage paie bien pour des yeux…':pick(['On va te désosser, choom !','Des pièces détachées !','Ses implants sont à moi !','Chair fraîche !']))}})}}
      else{m.cleared=true;G.runEnd=G.time}
    }
  }
}
