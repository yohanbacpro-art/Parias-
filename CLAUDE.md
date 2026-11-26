# Night City Contrats — guide pour Claude Code

Jeu indie en pixel art dans l'univers de Cyberpunk 2077 (jeu de fan, non commercial). Le joueur incarne un runner (edgerunner ou netrunner) qui prend des contrats auprès de fixers de Night City, explore la ville en 2D et se bat dans des arènes nerveuses et sanglantes, façon **Domina** (jeu de gladiateurs en pixel art). Toute l'interface et tous les dialogues sont en **français**.

## Lancer le jeu

Aucun build. Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
npx serve .        # ou : python3 -m http.server 8000
```

Le jeu est aussi déployable tel quel sur GitHub Pages.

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
- Les portraits des personnages canon sont des silhouettes : le joueur y met ses propres images en cliquant sur le cadre du portrait pendant un dialogue. Elles restent dans son navigateur (localStorage, clé `ncc-portrait-<key>`).
- Les personnages inventés pour le jeu (Kenji Mori, Doc Ishikawa, Yuki, le Boucher…) ont des portraits pixel art générés par `drawBust`.

## Architecture actuelle

Rendu Canvas 2D, résolution interne **480×270** (vue de dessus 3/4), mise à l'échelle en `image-rendering: pixelated`. Pas de moteur, pas de dépendances.

Les fichiers de `js/` sont des **scripts classiques chargés dans l'ordre** par `index.html`. Ils partagent la même portée globale : une variable `let`/`const` déclarée dans un fichier est visible dans les suivants. **Ne pas** les transformer en modules ES sans faire la migration complète (voir feuille de route).

| Fichier | Contenu |
|---|---|
| `00-core.js` | constantes (`W`, `H`), utilitaires (`rnd`, `clamp`, `shade`, `mk`), entrées clavier/souris, données (`PAL`, `WEAP`, `IMPL`, `ET`), état global (`G`, `map`, `ents`, `parts`, `bullets`…), fabrique `guy()` |
| `10-characters.js` | `drawChar` (sprites des personnages dessinés en code, poses, armes orientées selon la visée), `drawBust` (portraits), stockage des portraits |
| `20-maps.js` | construction des cartes (`buildStreet`, `buildPachinko`, `buildClinic`, `buildWarehouse`), décors (`addProp`), `loadMap`, collisions (`move`, `solidAt`, `los`) |
| `30-dialogs.js` | arbres de dialogue `DLGS(key)`, boutiques (`buyWeapon`, `buyImplant`), moteur de dialogue, cadre de portrait |
| `40-flow.js` | démarrage de partie, transitions (`goMap`), combat de rue, fin d'acte, mort, écrans de résultat, helpers d'effets (sang, gibs, flaques) |
| `50-combat.js` | ennemis, dégâts (`applyHit`, `kill`, `hurtPlayer`), mêlée, tir, piratages, **IA du combat auto** (`autoInput`), lecture des entrées (`readInput`) |
| `60-update.js` | mise à jour joueur, ennemis, PNJ, particules, balles, objets ramassables, vagues de l'arène |
| `70-render.js` | rendu du monde (tri par profondeur `y`), effets, HUD, objectifs |
| `90-main.js` | boucle principale, écran titre, boutons, contrôles tactiles, démarrage |

### Concepts clés

- **Cartes** : chaque carte a un canvas `base` (sol + murs du fond, pré-rendu), un canvas `fg` (premier plan), un canvas `decal` (sang et douilles qui restent au sol), une liste de `props` triés par profondeur avec les personnages, des `solids` (rectangles de collision ; `shot:false` laisse passer les balles), des `doors`, des `npcs`, des `lights` et des `signs` (néons animés).
- **Profondeur** : tout ce qui est dessiné entre le sol et le premier plan est trié par son `y` au sol. Un décor a une emprise au sol (`x,y,w,h`) et une hauteur visuelle `fh`.
- **Temps** : le Sandevistan ralentit les ennemis, leurs balles et les particules (`slow = 0.18`), pas le joueur. Le hit-stop gèle la mise à jour quelques centièmes de seconde.
- **Gore** : `applyHit(e, dmg, angle, knockback, heavy, gore)` avec `gore` = 0 (rien), 1 (décapitation), 2 (explosion en morceaux).

### Fil de l'histoire (`G.q`)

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
- **Une carte** : une fonction `buildXxx()` qui renvoie `newMap(...)`, enregistrée dans `BUILD`, et une porte (`m.doors`) qui y mène.

## Tester

Pas de tests automatisés pour l'instant. Pour vérifier un changement, lancer le jeu et jouer la boucle concernée. Avec Playwright, les variables globales sont accessibles directement : par exemple `G.q=2; G.auto=true; goMap('warehouse')` lance l'arène en combat auto.

## Feuille de route (par priorité)

1. **Migration vers Phaser 3** (ou au minimum vers des modules ES + Vite) : scènes par carte, tilemaps, animations de sprites, sans perdre le feeling actuel du combat.
2. **Vrais sprites** : planches de sprites dans `assets/sprites/` (Aseprite), avec des animations par étapes (élan, impact, chute) et des personnages découpés pour le démembrement. C'est ce qui manque le plus pour atteindre le niveau de Domina.
3. **Sauvegarde** de la partie en cours (sans casser la règle d'une seule vie : la sauvegarde est supprimée à la mort).
4. **Carte de Night City** quartier par quartier en 2D (Watson, Westbrook, Heywood…), avec d'autres fixers et des contrats générés.
5. **Acte 2 « La chaîne »** : remonter la piste de Kage, une corpo qui récupère des implants illégaux, des choix de camp, plusieurs fins.
6. **Équipe et romances** : à concevoir **avec le joueur** avant toute implémentation. Ne rien inventer de définitif sur ces points sans validation.
7. **Devenir fixer** en fin de partie.
