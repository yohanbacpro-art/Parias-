# Night City Contrats

Prototype de jeu en pixel art dans l'univers de Cyberpunk 2077 : tu es un runner, tu prends des contrats chez les fixers de Night City et tu te bats dans des arènes nerveuses et sanglantes, en direct ou en combat automatique. Une seule vie.

Jeu de fan, non commercial. Cyberpunk 2077 et ses personnages appartiennent à CD Projekt.

## Jouer

Il faut Node 18 ou plus.

```bash
npm install
npm run dev
```

Puis ouvre l'adresse affichée (http://localhost:5173). Pour publier : `npm run build`, et mets en ligne le dossier `dist/` (GitHub Pages ou n'importe quel hébergeur statique).

Le jeu tourne sous **Phaser 3**, empaqueté par **Vite**.

## Commandes

Toutes les touches se changent dans **Options** (bouton sous l'écran, ou Échap). La manette est reconnue (disposition Xbox / PlayStation) : stick gauche pour bouger, stick droit pour viser, RT tirer, RB frapper, A dash, X recharger, Y changer d'arme, LB Sandevistan, croix ← ↑ → piratages, B parler, SELECT combat auto, START options.

Par défaut :

| Action | Clavier / souris |
|---|---|
| Bouger | ZQSD, WASD ou flèches |
| Viser | Souris |
| Tirer | Clic gauche ou K |
| Frapper | Clic droit ou J |
| Dash | Espace |
| Recharger | R |
| Changer d'arme | X ou molette |
| Sandevistan (edgerunner) | Shift |
| Piratages (netrunner) | 1, 2, 3 |
| Parler / entrer | E |
| Combat automatique | T |
| Options (pause) | Échap |

## Contenu

- Japantown (Westbrook) : rue explorable, salon de pachinko de Wakako, clinique du Doc Ishikawa, armurière, stand de ramen, Tyger Claws
- Acte 1 « Pièces détachées » : sauvetage de Kenji Mori dans l'entrepôt des Désosseurs, boss le Boucher
- 4 armes à feu, 6 implants, 3 piratages

Le détail de l'architecture et la feuille de route sont dans [`CLAUDE.md`](CLAUDE.md).
