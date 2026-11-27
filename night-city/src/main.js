// Night City Contrats — point d'entrée (Vite + Phaser 3).
import Phaser from 'phaser';
import '@fontsource/silkscreen/400.css';
import '@fontsource/silkscreen/700.css';
import '@fontsource/vt323/400.css';
import './style.css';
import {W,H} from './core/util.js';
import {G,S} from './core/state.js';
import {bindWheel} from './core/input.js';
import './ui.js';
import {BootScene} from './scenes/BootScene.js';
import {TitleScene} from './scenes/TitleScene.js';
import {StreetScene,PachinkoScene,ClinicScene,WarehouseScene} from './scenes/maps.js';
import {startGame,goMap} from './game/flow.js';
import {spawnEnemy,applyHit} from './game/combat.js';
import {OPT} from './core/options.js';
import {sfxStats,audioState} from './audio/sfx.js';

const game=new Phaser.Game({
  type:Phaser.AUTO,parent:'wrap',width:W,height:H,backgroundColor:'#000000',
  pixelArt:true,roundPixels:true,disableContextMenu:true,banner:false,
  audio:{noAudio:true},
  // Même pas de temps qu'avant : delta brut de l'image, sans lissage (le hit-stop se compte en centièmes).
  fps:{smoothStep:false},
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[BootScene,TitleScene,StreetScene,PachinkoScene,ClinicScene,WarehouseScene],
  callbacks:{postBoot:g=>{g.canvas.id='game';g.canvas.setAttribute('aria-label','Écran de jeu');bindWheel(g.canvas)}},
});
S.game=game;
// Accès console et tests automatisés : ncc.G, ncc.S, ncc.goMap('warehouse')…
window.ncc={G,S,game,startGame,goMap,spawnEnemy,applyHit,OPT,sfxStats,audioState};
