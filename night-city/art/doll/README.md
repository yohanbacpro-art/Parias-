# Format des calques de personnages (pour l'artiste)

Les personnages du jeu sont des **pantins articulés habillés en calques**. Ce dossier décrit
le format des images. Les calques actuels sont provisoires (générés par
`tools/doll/make_layers.py`) : chacun peut être remplacé par un dessin, sans toucher au code.

## Un calque = une image PNG de 96 × 34 px

- Fichier : `src/assets/doll/<calque>-<variante>.png`, par exemple `veste-blouson.png`.
- Six cases de **16 × 34 px**, côte à côte, dans cet ordre :
  `jambeG` · `jambeD` · `brasArriere` · `buste` · `tete` · `brasAvant`.
- Chaque case est **toute la silhouette** : on ne dessine dans la case `tete` que ce qui
  appartient à la tête (cheveux, visage, lunettes…), dans `buste` ce qui appartient au buste, etc.
  Les morceaux sont ensuite superposés exactement à leur place, puis animés.
- Personnage **de face (3/4)**, tourné vers la droite du lecteur, **pieds sur la dernière ligne**,
  corps centré sur **x = 8**. Le moteur le retourne pour regarder à gauche.

## Articulations (ne pas déplacer)

| Morceau | Pivote autour de (x, y) |
|---|---|
| tête | (8, 8,5) : le cou |
| buste | (8, 20) : les hanches |
| bras arrière | (3, 9,5) : l'épaule gauche (à l'écran) |
| bras avant | (12,5, 9,5) : l'épaule droite ; la **main** est en (12,5, 20,5) |
| jambe gauche | (6, 20) |
| jambe droite | (10, 20) |

Le bras avant est celui qui tient l'arme : le moteur le fait pivoter vers la cible, et dessine
l'arme à la main.

## Couleurs : des gris recolorés par le jeu

Pour qu'une même veste existe en toutes les couleurs, on la dessine **en gris**, avec 4 tons exacts :

| Gris (r = g = b) | Ton | Devient |
|---|---|---|
| 50 | contour | 35 % de la couleur choisie |
| 105 | ombre | 70 % |
| 165 | base | la couleur choisie |
| 225 | lumière | 130 % |

Tout pixel **coloré** (r, g, b différents) garde sa couleur : yeux, sang sur un tablier,
semelles, lumières d'implant fixes…

## Ordre d'empilement

corps → visage → bas → chaussures → haut → veste → cheveux → accessoire → implant.

## Remplacer un calque provisoire

Déposer le dessin à la place du fichier, même nom, même format. Le générateur
(`python3 tools/doll/make_layers.py`) n'écrase jamais un fichier existant, sauf avec `--force`.

## Ajouter une variante

1. Dessiner `src/assets/doll/<calque>-<nouvelle-variante>.png` au format ci-dessus.
2. L'ajouter à la liste `variantes` de `src/assets/doll/doll.json` (ou relancer le générateur
   après l'avoir déclarée dans `make_layers.py`).
3. L'utiliser dans une tenue (`src/data/looks.js`).
