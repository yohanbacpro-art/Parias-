# Night City Contrats — plan vers le jeu complet

Ce fichier dit **où on va**, dans quel ordre, et ce qui reste à décider.
`CLAUDE.md` dit comment le code est fait. Toute session commence par lire les deux.

Règle constante : **à la fin de chaque étape, le jeu est jouable** et `npm run smoke` passe.

---

## Qui fait quoi

| | |
|---|---|
| **Yohan** | l'histoire (réécriture complète), les personnages, les choix et leurs conséquences ; joue chaque version et dit ce qui ne va pas dans le ressenti |
| **Claude** | tout le code : systèmes, interface, outils, tests ; mise en forme de l'histoire dans le jeu ; sons synthétisés ; sprites provisoires au format final |
| **À trouver** | un ou une artiste pixel art (personnages et vêtements en calques, tuiles des quartiers) ; de la musique libre de droits ou commandée |

L'histoire actuelle (Acte 1 « Pièces détachées ») reste en place comme **contenu provisoire** : elle sert à tester les systèmes jusqu'à ce que la nouvelle arrive. On ne construit rien qui dépende de l'ancienne intrigue.

---

## Phase A — Les fondations (ne dépendent pas de l'histoire)

### A1. Le combat, pilier n°1
- Recherche de chemin pour l'IA ennemie et l'IA du combat auto. Ça corrige le blocage connu : le runner coincé derrière un décor face à un tireur trop proche pour tirer.
- Sons synthétisés : tirs par arme, impacts, lames, dash, Sandevistan, piratages, morts.
- Manette, et touches réassignables.
- Options : volume, intensité des tremblements, vitesse du texte, combat auto par défaut.

### A2. La sauvegarde
- Sauvegarde automatique à chaque changement de lieu. Une seule vie : la sauvegarde est **effacée à la mort**.
- Format versionné, pour que les sauvegardes survivent aux mises à jour du jeu.

### A3. Les personnages en calques (« paper doll »)
C'est ce qui permet à la fois la **qualité** et l'**habillage** : un personnage n'est plus dessiné d'un bloc, il est empilé en calques animés sur la même grille d'images.

- Calques : corps → tête → cheveux → bas → chaussures → haut → veste → accessoires → implants visibles → bras armé (orienté vers la visée par le moteur, comme aujourd'hui).
- Couleurs par échange de palette : une pièce dessinée une seule fois existe en autant de couleurs qu'on veut.
- Animations prévues : repos, course, dash, combo de 3 coups, tir (par type d'arme), touché, mort, décapitation, démembrement (morceaux séparés).
- Les PNJ et les ennemis utilisent le même système : les gangs se reconnaissent à leurs vêtements.
- **Sprites provisoires générés par Claude au format exact** de la planche finale. Le jour où l'artiste livre, ses fichiers remplacent les provisoires sans toucher au code.

### A4. La création de personnage
- Écran de création avec aperçu animé : classe, silhouette, peau, visage, coiffure et couleur, implants visibles (bras mantis, yeux Kiroshi, visière…), tenue de départ, nom.
- Le runner du joueur garde son apparence partout : en jeu, dans les dialogues (portrait généré à partir des mêmes choix) et à l'écran de fin.

### A5. La garde-robe en jeu
- Vêtements achetés en boutique ou trouvés sur les corps, changés chez soi ou en cabine.
- À décider : cosmétique pur, ou avec des effets (armure, discrétion, réputation auprès des gangs).

### A6. Le moteur narratif
Préparer le terrain pour l'histoire de Yohan :
- drapeaux et mémoire des choix (« a épargné X », « a trahi Y »), conditions sur les répliques et les choix ;
- réputation par fixer et par gang ;
- journal des contrats ;
- un **format d'écriture** simple, pour que Yohan écrive sans toucher au code (voir *Décisions*).

---

## Phase B — Le monde

### B1. Cartes en tuiles
- Passer des cartes peintes en code à des **tilemaps** éditées dans **Tiled** (gratuit) : Yohan ou l'artiste peuvent dessiner un lieu sans programmer.
- Les quatre lieux actuels sont refaits en tuiles, à l'identique pour commencer.

### B2. Night City par quartiers
- Carte de la ville, déplacement en taxi Delamain.
- Quartiers prévus : Watson, Westbrook, Heywood, puis d'autres. Chacun a un fixer, des boutiques, des gangs.

### B3. Les contrats
- Structure commune : briefing → négociation → préparation → mission → complication → retour → paiement → conséquences.
- Contrats écrits à la main pour l'histoire, plus des contrats secondaires pour la rejouabilité.

---

## Phase C — Le contenu (quand l'histoire est écrite)

- C1. Intégration de l'histoire réécrite, acte par acte. Chaque acte livré = une version jouable.
- C2. Équipe et romances : **conçues ensemble avant toute ligne de code**.
- C3. Devenir fixer, et les fins.

## Phase D — Finition et sortie

- Équilibrage, menus, accessibilité, performances.
- Musique et ambiances.
- Version navigateur (GitHub Pages / itch.io) et version PC téléchargeable.

---

## Décisions à prendre

1. **Taille des personnages.** Aujourd'hui ils font environ 25 px de haut dans un écran de 480×270 : trop petit pour lire des vêtements. Piste : 40 à 48 px, éventuellement avec un écran de 640×360. À trancher avec l'artiste, sur une scène d'essai que Claude prépare.
2. **Qui dessine.** Recommandation : une ou un artiste pixel art pour les personnages en calques et les tuiles. En attendant, Claude produit les provisoires au bon format.
3. **Vêtements :** cosmétiques ou avec effets ?
4. **Format d'écriture de l'histoire.** Deux options :
   - un modèle de texte simple (scènes, répliques, choix, conséquences) que Claude convertit en données de jeu ;
   - **Ink**, un langage fait pour les scénaristes de jeux, avec un éditeur gratuit (Inky).
5. **Droits.** Tant que le jeu se passe dans l'univers de Cyberpunk 2077, il reste un **jeu de fan gratuit**, sans les illustrations officielles. Pour pouvoir un jour le vendre, il faudrait un univers original. La réécriture de l'histoire est le bon moment pour décider.
6. **Plateformes de sortie** : navigateur seulement, ou aussi PC (itch.io, Steam) ? Mobile ?

---

## Ordre de travail proposé

A1 → A2 → A3 → A4 → A5 → A6 → B1 → B2 → B3, puis C dès que l'histoire est prête. A3/A4 et l'écriture de Yohan avancent en parallèle.
