# Night City Contrats — plan vers le jeu complet

Ce fichier dit **où on va**, dans quel ordre, et ce qui reste à décider.
`CLAUDE.md` dit comment le code est fait. Toute session commence par lire les deux.

Règle constante : **à la fin de chaque étape, le jeu est jouable** et `npm run smoke` passe.

---

## Qui fait quoi

| | |
|---|---|
| **Yohan** | l'histoire : la bible [`STORY.md`](STORY.md) (actes, fins, équipe, personnages de sa campagne, bac à sable) ; valide les déroulés d'actes et les points « à décider avec le joueur » ; joue chaque version et dit ce qui ne va pas dans le ressenti |
| **Claude** | tout le code : systèmes, interface, outils, tests ; mise en forme de l'histoire dans le jeu ; sons synthétisés ; sprites provisoires au format final |
| **À trouver** | un ou une artiste pixel art (personnages et vêtements en calques, tuiles des quartiers) ; de la musique libre de droits |

L'histoire est dans **`STORY.md`**. L'Acte 1 « Pièces détachées » du prototype en est l'Acte 1 ; la suite reste à construire.

---

## Phase A — Les fondations (ne dépendent pas de l'histoire)

### A1. Le combat, pilier n°1 — **fait (0.4)**
- Recherche de chemin pour l'IA ennemie et l'IA du combat auto. Ça corrige le blocage connu : le runner coincé derrière un décor face à un tireur trop proche pour tirer.
- Sons synthétisés : tirs par arme, impacts, lames, dash, Sandevistan, piratages, morts.
- Manette, et touches réassignables.
- Options : volume, intensité des tremblements, vitesse du texte, combat auto par défaut.
- Vérifié par `tools/a1.cjs`. À confirmer manette en main et casque sur les oreilles : le réglage fin des sons se fera sur tes retours.

### A2. La sauvegarde — **fait (0.5)**
- Sauvegarde automatique à chaque changement de lieu. Une seule vie : la sauvegarde est **effacée à la mort**.
- Format versionné, pour que les sauvegardes survivent aux mises à jour du jeu.
- Pas de retour en arrière : sauvegarde aussi toutes les 5 s et à la fermeture de la page, combat en cours compris. Bouton CONTINUER au titre, confirmation avant d'écraser une partie, « Sauvegarder et quitter » dans les options. Vérifié par `tools/a2.cjs`.

### A3. Les personnages en calques (« paper doll ») — **fait (0.7)**
- Format des calques fixé (`art/doll/README.md`) : 96×34 px, six morceaux de pantin, gris recolorés. Calques provisoires générés par `tools/doll/make_layers.py` : 1 corps, 3 bas, 2 chaussures, 3 hauts, 2 vestes, 5 coiffures, 4 accessoires, 4 implants visibles. Un fichier dessiné remplace le provisoire sans toucher au code.
- Le runner, les Désosseurs, le Boucher, Wakako, le garde, le Doc, Yuki, Kenji et le vendeur de ramen sont habillés (`src/data/looks.js`). Mêmes poses et même gore que les sprites peints, plus les mouvements du runner (lame, piratage, fantômes).
- Taille retenue : 34 px de haut, comme les sprites peints (×1,2 pour les grands gabarits, ×0,85 pour les petits). Révisable quand l'artiste sera là.

**Avant A3 (0.6)** : les 7 sprites de la planche 5 animés en pantins articulés (`src/render/rigs.js`, fabriqués par `tools/rig/make_rigs.py`) pour les Tyger Claws, les tireurs et les passants, gore compris. A3 reprend cette mécanique (morceaux + articulations, animés en direct) en y ajoutant les calques de vêtements.

C'est ce qui permet à la fois la **qualité** et l'**habillage** : un personnage n'est plus dessiné d'un bloc, il est empilé en calques animés sur la même grille d'images.

- Calques : corps → tête → cheveux → bas → chaussures → haut → veste → accessoires → implants visibles → bras armé (orienté vers la visée par le moteur, comme aujourd'hui).
- Couleurs par échange de palette : une pièce dessinée une seule fois existe en autant de couleurs qu'on veut.
- Animations prévues : repos, course, dash, combo de 3 coups, tir (par type d'arme), touché, mort, décapitation, démembrement (morceaux séparés).
- Les PNJ et les ennemis utilisent le même système : les gangs se reconnaissent à leurs vêtements.
- **Sprites provisoires générés par Claude au format exact** de la planche finale. Le jour où l'artiste livre, ses fichiers remplacent les provisoires sans toucher au code.

### A4. La création de personnage — **fait (0.8)**
- Écran de création avec aperçu animé : classe, silhouette, peau, visage, coiffure et couleur, implants visibles (bras mantis, yeux Kiroshi, visière…), tenue de départ, nom.
- Le runner du joueur garde son apparence partout : en jeu, dans les dialogues (portrait généré à partir des mêmes choix) et à l'écran de fin.
- Fait : nom, classe, gabarit (svelte, standard, massif), peau, visage (cicatrice, barbe, bouc, tatouage), coiffure, implant visible, haut, veste, bas, chaussures, accessoire, chacun avec sa couleur ; « Au hasard » et « Tenue de la classe » ; aperçu animé (repos, course, combo, visée ou piratage) ; manette. Portrait du runner près de ses choix de réponse, sur l'écran de fin et dans le résumé de la sauvegarde ; son nom dans le HUD. Vérifié par `tools/a4.cjs`.
- La tenue de départ est cosmétique : les stats des vêtements arrivent avec A5.

### A5. La garde-robe en jeu
- Vêtements achetés en boutique ou trouvés sur les corps, changés chez soi ou en cabine.
- **Les vêtements ont des stats** (décidé) : armure, et d'autres effets à définir (discrétion, réputation auprès des gangs…). L'IA du combat auto en tient compte, comme pour les armes et les implants.

### A6. Le moteur narratif
Préparer le terrain pour l'histoire de Yohan :
- drapeaux et mémoire des choix (« a épargné X », « a trahi Y »), conditions sur les répliques et les choix ;
- réputation par fixer et par gang ;
- journal des contrats ;
- l'intégration du **fichier d'histoire et de jeu** que Yohan prépare : son format est le sien, Claude l'adapte au moteur à réception.

### A7. L'humanité et la cyberpsychose
Demandé par Yohan. Le chrome a un prix : chaque implant entame l'humanité de celui qui le porte.
- **Une jauge d'humanité** par personnage (le runner, et les recrues de l'équipe qui reçoivent des implants). Chaque implant en coûte plus ou moins ; on en regagne par la thérapie, le temps à la planque, les liens avec l'équipe, certains choix.
- **Des paliers qui se voient sans chiffre** : d'abord des symptômes (image qui se brouille, voix, mains qui tremblent, répliques plus dures proposées dans les dialogues), puis des **crises en combat** (le runner perd la main un instant et frappe tout ce qui bouge, alliés compris), enfin la **cyberpsychose**.
- **Lien avec l'histoire** : les cyberpsychos que chasse Regina Jones (acte 2) sont ce qui attend le runner s'il abuse du chrome. Une recrue trop chromée peut basculer et devenir un boss à affronter.
- **À décider avec Yohan** : jauge visible ou cachée ; la cyberpsychose complète est-elle une fin de partie (le runner devient la cible de Regina ou du MaxTac) ou un état dont on peut revenir ; l'usage intensif du Sandevistan et des piratages compte-t-il aussi.

---

## Phase B — Le monde

### B1. Cartes en tuiles
- Passer des cartes peintes en code à des **tilemaps** éditées dans **Tiled** (gratuit) : Yohan ou l'artiste peuvent dessiner un lieu sans programmer.
- Les quatre lieux actuels sont refaits en tuiles, à l'identique pour commencer.

### B2. Night City par quartiers
- Carte de la ville, déplacement en taxi Delamain.
- Quartiers prévus : Watson, Westbrook, Heywood, puis d'autres. Chacun a un fixer, des boutiques, des gangs.

### B3. Les coéquipiers en combat
- **Recruter une équipe** fait partie du jeu (décidé). Côté moteur, ça se prépare sans l'histoire : des alliés qui se battent à côté du runner, avec la même IA que le combat auto, leur équipement, leurs vêtements (calques), leur mort définitive possible.
- Qui on recrute, comment, et ce que ça change dans l'histoire : dans le fichier de Yohan.

### B4. Les contrats
- Structure commune : briefing → négociation → préparation → mission → complication → retour → paiement → conséquences.
- Contrats écrits à la main pour l'histoire, plus des contrats secondaires pour la rejouabilité.

---

## Phase C — Le contenu (d'après `STORY.md`)

Méthode, pour chaque acte : Claude écrit le **déroulé** (missions, scènes, choix, conséquences) → Yohan le valide ou le corrige → Claude écrit les dialogues et le code → Yohan joue.

- C1. **Acte 2 · La chaîne** : Regina Jones (Watson, cyberpsychos), Padre (Heywood, Valentinos disparus), la trahison du Doc Ishikawa et ses trois issues, Kage qui lance des tueurs, première apparition de Cole Jackson.
- C2. **Acte 3 · Le plan** : Rogue à l'Afterlife, contrat « gold », les cinq préparations du casse à approches multiples, l'**alerte Kang Tao**.
- C3. **Acte 4 · La tour** : étages-arènes, équipe en combat auto, mort définitive ; Cole au sommet (combat ou marché).
- C4. **Les fins** : Fixer, Légende de Night City, Mort en légende (une mort pendant l'assaut avec assez de réputation devient une fin, pas un simple FLATLINE), Vendu, Les Badlands.
- C5. **L'équipe façon Domina** : Kenji, Yuki, Reiko Tan, Dusty Ramos, Moth ; équipement, implants, loyauté, départ ou trahison.
- C6. **Le bac à sable** : tournoi de combat de rue par quartier avec paris, chasses aux cyberpsychos, courses contre Caleb Doom (mini-jeu de conduite), scanner de la police, gigs générés avec retournements, réputation par gang, événements de rue, planque, lieux de vie.
- Romances : **à décider avec Yohan** avant toute écriture (cf. `STORY.md`, section 5).

## Phase D — Finition

- Équilibrage, menus, accessibilité, performances.
- Musique et ambiances.
- Le jeu n'est **pas destiné à sortir** : il se joue en local (`npm run dev`) ou depuis une page privée.

---

## Décisions prises

- **Droits** : jeu de fan, privé, ni publié ni vendu. On reste dans l'univers de Cyberpunk 2077, sans aucune illustration officielle dans le dépôt.
- **Vêtements** : avec des stats.
- **Équipe** : on pourra recruter des coéquipiers.
- **Histoire** : la bible `STORY.md` de Yohan fait référence. Les dialogues s'écrivent dans le code du jeu, d'après les déroulés d'actes validés par Yohan.

## Images de Yohan

Planches fournies par Yohan, recadrées dans `src/assets/portraits/` :
- **en jeu** : Wakako, Ishikawa (le Doc), Yuki ; portraits des cartes de classe ; fond de l'écran titre ;
- **prêts pour la suite** : Regina Jones, Padre, Rogue, le Français, Cole Jackson, Caleb Doom, Reiko, Moth, Dusty, Lucy, le Boucher ;
- **rivaux proposés sur la planche « Rivaux edgerunners »** (Vargas « Reaper », Kaze, Ricko « Blitz », Ivana « Razor », Silas « Onyx ») : portraits gardés, mais ces personnages ne sont pas dans `STORY.md`. **À décider avec Yohan** : les ajouter à l'histoire (rivaux, chasseurs de prime, équipes concurrentes) ou non.
- Écartés : les images qui contredisent la bible (Ishikawa en cadre d'Arasaka, le Français en fixer, le Boucher chez les Tyger Claws, Kenji adulte). Aucun portrait ne montre un Kenji de 19 ans : il garde son buste pixel art.

## Décisions à prendre

1. **Taille des personnages.** Fixée provisoirement à 34 px (A3), lisible pour les vêtements dans l'écran de 480×270. À revoir avec l'artiste.
2. **Qui dessine.** Pour la qualité visée, une ou un artiste pixel art (personnages en calques, tuiles). En attendant, Claude produit les provisoires au bon format.

## Ordre de travail proposé

A1 → A2 → A3 → A4 → A5 → A6 → A7 → B1 → B2 → B3 → B4, puis C acte par acte. Les déroulés d'actes peuvent s'écrire et se valider pendant que les fondations avancent.
