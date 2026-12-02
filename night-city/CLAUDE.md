# Night City Contrats — guide pour Claude Code

Jeu indie en pixel art dans l'univers de Cyberpunk 2077 (jeu de fan, non commercial). Le joueur incarne un runner (edgerunner ou netrunner) qui prend des contrats auprès de fixers de Night City, explore la ville en 2D et se bat dans des arènes nerveuses et sanglantes, façon **Domina** (jeu de gladiateurs en pixel art). Toute l'interface et tous les dialogues sont en **français**.

Ce jeu vit dans le dossier `night-city/` du dépôt Parias-, à côté de VARDHEN, dont il est indépendant : toutes les commandes ci-dessous se lancent depuis `night-city/`.

## L'histoire

Toute la trame (actes, fins, équipe, personnages de la campagne JDR du joueur, quêtes annexes) est dans **[`STORY.md`](STORY.md)**, écrite par Yohan. La lire avant d'écrire une mission ou un dialogue. Ne jamais trancher seul les points marqués « À DÉCIDER AVEC LE JOUEUR », ni ce qu'un personnage de sa campagne (le Français, Cole Jackson, Caleb Doom) sait, possède ou a vécu.

## Lancer le jeu

Vite + Phaser 3. Node 18 ou plus.

```bash
npm install
npm run dev        # serveur de développement, rechargement à chaud
npm run build      # version publiable dans dist/ (chemins relatifs : GitHub Pages ou n'importe quel hébergeur statique)
npm run preview    # sert dist/ en local
```

Ouvrir `index.html` directement depuis le disque ne marche plus : il faut passer par Vite.

## Piliers de design (à respecter)

- **Une seule vie.** Si le runner meurt, la partie est finie. Aucun héritage entre runners.
- **Combat nerveux à la Domina.** Hit-stop, tremblements d'écran, dash avec frames d'invincibilité, télégraphes lisibles (« ! » rouge au-dessus des ennemis, laser de visée rouge avant un tir), knockback, gore (sang persistant au sol, flaques sous les corps, décapitations, démembrement au fusil à pompe).
- **Combat jouable OU automatique** (touche T). En auto, le runner se bat seul selon son équipement : armes, implants, piratages. La qualité de cette IA (`autoInput`) est un pilier, pas un bonus.
- **Deux classes.** Edgerunner (lames mantis + Sandevistan) et Netrunner (monofilament + 3 piratages, RAM). Les deux utilisent des armes à feu.
- **Beaucoup de dialogues, à choix multiples.** Ce qui se dit a des conséquences (prix négocié selon la réputation, combat ou paiement face aux Tyger Claws…).
- **Indie et faisable.** On préfère une boucle courte et finie à un système énorme à moitié fait.

## Règles d'écriture des dialogues

- Des répliques courtes qui sonnent comme de vraies conversations : interruptions, phrases inachevées, argot de Night City (choom, eddies, chrome, gonk, preem…). Pas de tirades bien construites.
- Les personnages canon (Wakako Okada, Delamain, etc.) apparaissent dans leur rôle habituel et sont décrits tels qu'ils sont vraiment dans l'œuvre : apparence, façon de parler, passé. Pas d'invention sur eux. Le runner du joueur **n'est pas V**.
- Le jeu ne fait jamais parler le runner en dehors des choix proposés au joueur.
- Une ligne de narration se marque avec `narr:1` sur le nœud de dialogue (affichée en italique gris).

## Droits et images

- N'intégrer **aucune** illustration officielle de CD Projekt ou d'autres ayants droit dans le dépôt.
- **Portraits peints** : images fournies par Yohan (pas des illustrations officielles), recadrées en 240×280 dans `src/assets/portraits/<clé>.jpg`. Un fichier = un portrait, repris automatiquement par `src/render/portraits.js` ; un PNJ prend celui de sa clé `key` (alias dans `ALIAS`, par exemple `doc` → `ishikawa`). Pour un personnage canon, choisir l'image la plus fidèle à l'œuvre ; pour un personnage de `STORY.md`, la plus fidèle à sa description (âge, rôle). Ne pas ajouter d'image qui contredit la bible.
- Sans portrait peint, le jeu dessine un buste pixel art (`drawBust`) ou une silhouette pour un personnage canon (`CANON`).
- Le joueur peut toujours remplacer un portrait en cliquant sur le cadre pendant un dialogue : son image reste dans son navigateur (localStorage, clé `ncc-portrait-<key>`) et passe avant celle du jeu.
- Fond de l'écran titre : `src/assets/titre-ville.jpg`.

## Architecture actuelle

**Phaser 3 + Vite, modules ES.** Résolution interne **480×270** (vue de dessus 3/4), `pixelArt:true`, mise à l'échelle `Scale.FIT`. Les polices (Silkscreen, VT323) sont embarquées via `@fontsource`, sans appel réseau.

Le combat a été **porté, pas réécrit** : la simulation (dégâts, hit-stop, dash, Sandevistan, IA du combat auto, gore) est le code d'origine, au caractère près, à deux différences mécaniques : les variables globales partagées vivent dans `S`, et la logique propre à une carte vit dans sa scène. Le pas de temps est le même (delta brut de l'image, plafonné à 50 ms, `fps.smoothStep:false`).

| Fichier | Contenu |
|---|---|
| `src/main.js` | configuration Phaser, liste des scènes, `window.ncc` (accès console et tests) |
| `src/core/util.js` | constantes (`W`, `H`), utilitaires (`rnd`, `clamp`, `shade`, `mk`, `seeded`), polices |
| `src/core/state.js` | `G` (la partie), `S` (le monde en cours : `map`, `ents`, `parts`, `bullets`, `fx`, `texts`, `timers`, `cam`, `shake`, `hitstop`… et `scene`, `game`), fabrique `guy()` |
| `src/core/input.js` | clavier (par `e.key`, AZERTY compris), souris via Phaser, manette (`pollPad`) ; `act(action)` / `actHeld(action)` lisent les commandes réassignables |
| `src/core/options.js` | options du joueur (`OPT` : volume, tremblements, vitesse du texte, combat auto par défaut, commandes), gardées dans `localStorage` |
| `src/audio/sfx.js` | sons synthétisés en Web Audio (aucun fichier) : `sfx(nom, {x, slow})`, recettes dans `R` |
| `src/world/path.js` | recherche de chemin A* (grille de 8 px) : `steer(e, tx, ty)` |
| `src/data/content.js` | données : `PAL`, `WEAP`, `IMPL`, `ET`, `walkerPal` |
| `src/gfx/pixelctx.js` | `PixelCtx` : la surface `fillStyle` / `globalAlpha` / `fillRect` du Canvas 2D au-dessus d'un `Phaser.Graphics` |
| `src/render/characters.js` | `drawChar` (personnages dessinés en code, poses, armes orientées), `drawGib`, `drawBust` (portraits), stockage des portraits |
| `src/render/rigs.js` | **pantins** : personnages peints (planche 5 de Yohan) découpés en morceaux et animés en direct (`RigView`, `rigFor`, `drawRigWeapon`) |
| `src/render/doll.js` | **personnages en calques** (A3) : empile et recolore les calques d'une tenue en six textures de pantin (`ensureDoll`) |
| `src/data/looks.js` | tenues : runner (par classe), Désosseurs, Boucher, PNJ (`LOOKS`, `lookFor`) |
| `tools/doll/make_layers.py` | calques provisoires au format définitif → `src/assets/doll/` ; format décrit dans `art/doll/README.md` |
| `src/render/portraits.js` | portraits peints des dialogues |
| `tools/rig/make_rigs.py` | fabrique les pantins : détoure les sprites de `art/planches/`, les découpe (tête, buste, bras, jambes), note les articulations → `src/assets/rigs/` |
| `src/render/render.js` | couches du monde (`drawLow`, `drawEntity`, `drawHigh`), surcouche écran (`drawOverlay` : textes, pluie, vignettes, HUD), `drawFx`, objectifs |
| `src/world/maps.js` | construction des cartes (`buildStreet`, `buildPachinko`, `buildClinic`, `buildWarehouse`), décors (`addProp`), `loadMap`, collisions (`move`, `solidAt`, `los`) |
| `src/dialog/dialogs.js` | arbres de dialogue `DLGS(key)`, boutiques, moteur de dialogue (`openDialog`, `dialogTick`), cadre de portrait |
| `src/game/flow.js` | démarrage (`startGame`), reprise (`continueGame`), changement de carte (`goMap`), retour au titre, combat de rue, fin d'acte, mort, écrans de résultat, effets (sang, gibs, flaques) |
| `src/game/save.js` | sauvegarde à une seule vie : `saveGame`, `loadSave` (migrations `MIG`), `deleteSave`, `restoreMap`, `describeSave` |
| `src/game/combat.js` | ennemis, dégâts (`applyHit`, `kill`, `hurtPlayer`), mêlée, tir, piratages, **IA du combat auto** (`autoInput`), lecture des entrées (`readInput`) |
| `src/game/update.js` | mise à jour joueur, ennemis, PNJ, particules, balles, objets, caméra |
| `src/scenes/WorldScene.js` | scène générique d'une carte : textures, couches, tri par profondeur, boucle `update` |
| `src/scenes/maps.js` | une scène par carte (`StreetScene`, `PachinkoScene`, `ClinicScene`, `WarehouseScene`) et leur `logic(dt)` |
| `src/scenes/BootScene.js`, `TitleScene.js` | attente des polices, écran titre (la rue défile derrière le HTML) |
| `src/creator.js` | **création de personnage** (A4) : nom, classe, gabarit, calques et couleurs ; aperçu animé dessiné par `TitleScene` depuis `S.preview` ; manette |
| `src/ui.js` | HTML autour du jeu : choix de classe, écran d'options, barre des commandes (générée), bouton combat auto, tactile ; `uiTick()` pour la manette hors jeu |
| `src/style.css` | style des surcouches HTML |

L'HTML de `index.html` (titre, boîte de dialogue, écran de résultat, barre de commandes, tactile) reste du DOM au-dessus du canevas : c'est plus lisible et accessible que du texte dans le canevas, et le portrait se change par un vrai sélecteur de fichier.

### Concepts clés

- **Scènes** : une scène Phaser par carte, clé = id de la carte (`'street'`, `'pachinko'`, `'clinic'`, `'warehouse'`). `goMap(id, x, y)` fait un fondu caméra de 0,4 s, démarre la scène cible, qui construit la carte dans `create()` et refait le fondu inverse. Pendant ce temps `G.mode==='trans'` et rien ne bouge. La scène active est dans `S.scene`.
- **Cartes** : `buildXxx()` dessine toujours dans des canevas (`base` : sol et murs du fond ; `fg` : premier plan ; un canevas par décor), que la scène transforme en textures Phaser. Une carte a des `props` triés par profondeur avec les personnages, des `solids` (rectangles de collision ; `shot:false` laisse passer les balles), des `doors`, des `npcs`, des `lights` (images en mélange additif) et des `signs` (néons pré-rendus, allumés/éteints).
- **Couches** (de bas en haut, `DEPTH` dans `WorldScene.js`) : sol → néons → sang au sol (`RenderTexture`, alimentée par `S.dctx`) → lumières → objets, corps, ombres, images fantômes → **décors et personnages triés par `y` au sol** (un `Graphics` par personnage, `depth = 10 + y`) → particules, balles, effets de coups → premier plan → surcouche écran (une `CanvasTexture` 480×270 : textes, pluie, vignettes, HUD).
- **PixelCtx** : tout le dessin du monde n'utilise que `fillStyle`, `globalAlpha` et `fillRect`. `PixelCtx` rejoue ces appels dans un `Phaser.Graphics`, donc `drawChar`, le sang et les effets sont au pixel près ceux d'avant. C'est le point d'entrée pour les vrais sprites : remplacer, dans `WorldScene.draw()`, le `Graphics` d'un personnage par un `Phaser.Sprite` animé.
- **Pantins (personnages peints)** : `rigFor(e)` décide qui en est un (Tyger Claws → « tigre », tireurs → « soldat », passants → un des cinq autres ; les autres sont habillés en calques, voir plus bas). La simulation ne change pas : `RigView.update()` lit le même état que `drawChar` (`st`, `anim`, `aim`, `f`, `flash`, `dead`, `headless`, `armless`, `legless`, `gibbed`) et pose les morceaux d'un `Phaser.Container`. Le bras avant suit la visée ; l'arme est dessinée à la main (`drawRigWeapon`), sauf le fusil du soldat qui fait partie du sprite. Au gore, les vrais morceaux du sprite volent (`S.parts` avec `rig`), puis sont tamponnés dans le sang au sol (`S.stamps` → `RenderTexture`). L'option « Personnages peints » (`OPT.paintedSprites`) rend les dessins d'origine. Ajouter un personnage : un sprite sur une planche dans `art/planches/`, ses coupes dans `PERSOS` de `make_rigs.py`, `python3 tools/rig/make_rigs.py`, puis un cas dans `rigFor`.
- **Personnages en calques (A3)** : tous ceux qui n'ont pas de sprite peint (le runner, les Désosseurs, le Boucher, les PNJ) sont des pantins habillés. Une tenue (`looks.js`) = pour chaque calque (corps, bas, chaussures, haut, veste, cheveux, accessoire, implant) une variante et une couleur. `ensureDoll(tenue)` empile les calques gris de `src/assets/doll/`, les recolore (rampe de 4 tons) et fabrique les six textures une seule fois ; le pantin obtenu passe par le même `RigView` que les sprites peints, donc mêmes poses, même gore. Le runner y ajoute ses mouvements : balayage du combo avec lame mantis ou monofilament, pose de piratage, images fantômes teintées du dash et du Sandevistan (`ghostRigs`). `e.big` agrandit (×1,2), `e.small` réduit (×0,85). Taille commune : 34 px, comme les sprites peints. Pour un nouveau vêtement : un PNG au format de `art/doll/README.md`, déclaré dans `doll.json`, utilisé dans une tenue.
- **Création de personnage (A4)** : ENTRER ouvre `#creator` (`G.mode==='create'`). Les lignes viennent de `CREATOR`, `PALETTES` et `GABARITS` (`looks.js`) : ajouter une variante ou une couleur au créateur, c'est l'ajouter là. COMMENCER appelle `startGame(cls, {look, name})` ; la tenue et le nom vivent dans `G.look` / `G.name`, sauvegardés (version 2 de la sauvegarde ; une sauvegarde de version 1 reprend avec la tenue de la classe). Le gabarit (`look.gabarit`) n'est qu'une échelle d'affichage : la zone de coups ne change pas. `runnerBust(tenue)` (`doll.js`) tire du même pantin le portrait du runner, montré à côté de ses choix de réponse, sur l'écran de fin et dans le résumé de la sauvegarde ; le HUD affiche son nom.
- **Profondeur** : un décor a une emprise au sol (`x,y,w,h`) et une hauteur visuelle `fh`. À `y` égal, le décor passe devant le personnage.
- **Temps** : le Sandevistan ralentit les ennemis, leurs balles et les particules (`slow = 0.18`), pas le joueur. Le hit-stop (`S.hitstop`) gèle la mise à jour quelques centièmes de seconde. La caméra (`S.cam`, `S.shake`) est calculée par le jeu puis appliquée à la caméra Phaser, arrondie au pixel.
- **Gore** : `applyHit(e, dmg, angle, knockback, heavy, gore)` avec `gore` = 0 (rien), 1 (décapitation), 2 (explosion en morceaux).
- **Commandes** : ne jamais tester une touche en dur dans le jeu. Une action = une entrée de `ACTIONS` / `DEFAULT_BINDS` (`options.js`), lue par `act('dash')`. Les listes mélangent clavier (`e.key` en minuscules), souris (`mouse0`, `mouse2`, `wheel`) et manette (`pad:a`, `pad:rt`, `pad:up`…). Une touche du clavier ne sert qu'à une action.
- **Déplacements** : ennemis et combat auto passent par `steer()`. Si la ligne droite vers la cible est libre, `steer` rend la ligne droite (le combat est celui d'avant) ; sinon un chemin A*, recalculé au plus tous les 0,35 s.
- **Sons** : un événement de combat = un `sfx()` à l'endroit où il se produit, avec `x` pour le panoramique. Pendant le Sandevistan, les sons des ennemis passent `slow:true` (plus graves, plus lents). Ajouter un son = une recette dans `R`, éventuellement un intervalle minimal dans `GAP`.
- **Sauvegarde** : un seul emplacement (`localStorage`, clé `ncc-save`), écrit à chaque arrivée dans un lieu, toutes les 5 s de jeu et quand la page est cachée ou fermée ; **effacé à l'instant de la mort** (`hurtPlayer`). En combat, il garde la vague, les ennemis debout (`E_FIELDS`) et les objets au sol : reprendre ne fait pas revenir en arrière. Ajouter un état de partie = l'ajouter à `G_FIELDS` ; changer le format = monter `VERSION` et écrire la migration dans `MIG`. Une sauvegarde illisible est mise de côté sous `ncc-save-ecartee`.
- **Lancer une scène** : toujours `scene.start(clé, {...})` avec un objet, même vide. Sans données, Phaser repasse celles du lancement précédent (une nouvelle partie reprenait l'ancienne sauvegarde).
- **Pause** : `G.mode==='pause'` pendant les options ; la scène continue de dessiner mais ne met plus le monde à jour.
- **Modules** : un module ne peut pas réassigner une variable importée. Tout état partagé et réassignable va dans `G` ou `S`, jamais dans un `let` exporté.

### Fil de l'histoire (`G.q`)

L'Acte 1 du prototype est l'Acte 1 de `STORY.md`. La suite (actes 2 à 4, fins) est décrite là-bas.

| `G.q` | Étape de l'Acte 1 « Pièces détachées » |
|---|---|
| 0 | Aller voir Wakako au salon de pachinko |
| 1 | Contrat accepté : s'équiper (clinique, Yuki), puis taxi Delamain |
| 2 | Entrepôt des Désosseurs : 2 vagues, puis le boss (le Boucher) |
| 3 | Éclat de données ramassé : libérer Kenji |
| 4 | Retour dans la rue : débriefing chez Wakako |
| 5 | Acte 1 terminé. Accroche de l'Acte 2 : l'acheteur « Kage » |

## Ajouter du contenu

- **Un PNJ qui parle** : l'ajouter dans `m.npcs` du builder de carte avec `talk:'cle'`, `key:'cle'` (portrait), `range`, puis ajouter la branche `if(key==='cle')` dans `DLGS`. Un nœud = `{who, text, next}` ou `{who, text, choices:[{t, go, fx}]}` ; `go` peut être une fonction qui renvoie l'id du nœud ; `after` lance une action à la fermeture.
- **Une arme** : une entrée dans `WEAP` (dégâts, cadence, chargeur, dispersion, nombre de plombs, vitesse, longueur du sprite, couleur, recul, prix). Yuki la vend automatiquement.
- **Un implant** : une entrée dans `IMPL`, puis son effet là où il s'applique (cherche `G.impl.`).
- **Un type d'ennemi** : une entrée dans `ET`, et une palette dans `PAL` si besoin.
- **Une carte** : une fonction `buildXxx()` qui renvoie `newMap(...)`, enregistrée dans `BUILD` (`src/world/maps.js`) ; une scène `class XxxScene extends WorldScene` avec la même clé dans `src/scenes/maps.js`, ajoutée à la liste `scene` de `src/main.js` ; une porte (`m.doors`) qui y mène. La logique propre au lieu va dans `logic(dt)` de la scène.

## Tester

`tools/smoke.cjs` joue l'Acte 1 dans Chromium : titre → rue → dialogue de Wakako (contrat accepté) → arène en combat auto → éclat → Kenji → retour dans la rue → appel de Wakako. Il échoue sur toute erreur JavaScript.

```bash
npm i -D playwright && npx playwright install chromium   # une fois
npm run build && npm run smoke                           # options : --class=net  --shots=captures  --nohelp
```

`tools/a1.cjs` vérifie l'étape A1 : manette simulée, commandes réassignables et options gardées, contournement d'une caisse par le combat auto et par un ennemi (scénario qui échoue sans la recherche de chemin), ligne droite inchangée en terrain dégagé, sons déclenchés.

```bash
npm run build && node tools/a1.cjs
```

`tools/a2.cjs` vérifie l'étape A2 : sauvegarde à l'arrivée dans un lieu, reprise (classe, eddies, position), reprise en plein combat sans retour en arrière (vague, ennemis et leurs PV, objets au sol), combat de rue repris, effacement à la mort, confirmation avant d'écraser une partie, sauvegarde abîmée ignorée.

```bash
npm run build && node tools/a2.cjs
```

`tools/pantins.cjs` vérifie les personnages peints et en calques (A3 : tenues distinctes, Boucher agrandi, Wakako réduite, fantômes du dash, lame du combo, décapitation d'un personnage habillé) : qui est un pantin, le fusil qui suit la visée, la décapitation (tête qui vole puis reste au sol, cou qui saigne, corps couché), le démembrement au fusil à pompe, l'option qui rend les dessins d'origine.

```bash
npm run build && node tools/pantins.cjs
```

`tools/a4.cjs` vérifie la création de personnage : aperçu animé, variantes et couleurs à la souris et à la manette, « Au hasard », « Tenue de la classe », retour ; en jeu la tenue et le nom choisis, le portrait près des choix ; la sauvegarde (nom, portrait, reprise, migration de la version 1) ; l'écran de mort.

```bash
npm run build && node tools/a4.cjs
```

Par défaut l'épreuve soigne le runner pendant l'arène, pour que la boucle aille au bout. `--nohelp` laisse l'IA se battre seule : on y voit si elle survit, et sinon que l'écran FLATLINE et le retour au titre marchent.

Dans la console du navigateur (ou depuis Playwright), l'état est exposé sous `ncc` : `ncc.G.q=2; ncc.G.auto=true; ncc.goMap('warehouse')` lance l'arène en combat auto (il faut d'abord avoir lancé une partie).

## Feuille de route

**Elle est dans [`PLAN.md`](PLAN.md)** : phases, ordre de travail, qui fait quoi, décisions en attente. À lire en début de session.

Fait : migration vers Phaser 3 + Vite + modules ES, une scène par carte, combat intact (0.3). A1 : recherche de chemin, sons, manette, commandes réassignables, options (0.4). A2 : sauvegarde à une seule vie (0.5). Portraits peints et personnages peints animés en pantins (0.6). A3 : personnages en calques (0.7). A4 : création de personnage (0.8).
