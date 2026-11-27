// Portraits peints des personnages (images fournies par Yohan, recadrées en 240×280).
// Chaque fichier de src/assets/portraits/ devient un portrait : son nom (sans .jpg) est sa clé.
// Un PNJ prend le portrait de sa clé `key`, ou de l'alias ci-dessous. Sans portrait peint,
// le jeu dessine le buste pixel art (drawBust). Le joueur peut toujours remplacer une image
// en cliquant sur le cadre pendant un dialogue : la sienne passe avant.
const files=import.meta.glob('../assets/portraits/*.jpg',{eager:true,query:'?url',import:'default'});
export const PORTRAITS={};
for(const [p,url] of Object.entries(files))PORTRAITS[p.split('/').pop().replace('.jpg','')]=url;
// clé de PNJ → nom du fichier, quand ils diffèrent
const ALIAS={doc:'ishikawa',boss:'boucher',edge:'classe-edge',net:'classe-net'};
export const builtinPortrait=key=>PORTRAITS[ALIAS[key]||key]||null;
