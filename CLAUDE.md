# VARDHEN — document fondateur

Ce fichier fait autorité. Il porte le **prompt maître** du projet, l'état réel du
code au regard de ce prompt, et la feuille de route. Toute session de travail
commence par le lire.

Le `README.md` documente ce qui existe et comment le vérifier. Ce fichier-ci dit
ce que le jeu **doit être**.

> Le dossier `night-city/` contient un **autre jeu**, *Night City Contrats*,
> indépendant de VARDHEN. Ses règles sont dans `night-city/CLAUDE.md` et son plan
> dans `night-city/PLAN.md`. Rien de ce qui suit ne s'y applique.

---

## 1. Le prompt maître

VARDHEN est un **RPG narratif dark fantasy** centré sur *Yohan de Karlsberg*, un
Paria parcourant un monde vivant. Le joueur ne se déplace pas librement dans un
espace 3D. Le jeu fonctionne par :

> carte du monde → déplacement → lieu → scène narrative → choix → conséquences →
> combat ou bataille éventuels → évolution du monde → nouvelle décision.

La sensation visée se situe entre un RPG narratif, *Crusader Kings* pour les
personnages et les dynasties, et un jeu de mercenaire.

### Principe absolu — le joueur ne voit jamais le code narratif

Les fichiers d'événements contiennent des embranchements et des spoilers
destinés **au moteur seul**. Quand un événement s'ouvre, l'interface montre
uniquement : l'illustration, la date et le lieu, le texte, les personnages
présents, et **les choix actuellement accessibles**. Après un choix, on affiche
la scène suivante — jamais le résultat complet de l'événement, jamais les
branches futures.

### Boucle de jeu

Le joueur doit pouvoir : consulter la carte · choisir une destination · voyager
(ce qui fait avancer le temps) · croiser un événement de route · arriver dans un
lieu · y choisir ses activités · accepter des contrats · parler aux PNJ ·
commercer et s'équiper · dormir · explorer · vivre des événements narratifs ·
combattre · mener des batailles · bâtir réputation, relations et richesse ·
reconstruire Karlsberg · recruter · peser dans les grandes crises.

**Il doit toujours rester possible de simplement voyager et prendre des
contrats.** La quête principale ne se force jamais.

### Monde vivant

Le monde évolue quand Yohan n'est pas là. Chaque PNJ majeur a un âge, une
culture, une maison, une localisation, des traits, des relations, des objectifs,
une opinion de Yohan et des autres, un statut, un conjoint éventuel, des
enfants, des ennemis, des alliés, et **la mémoire des événements importants**.
Alycia, Alarielle, Charles de Mont-Draken, Lucius Furius Augustus, Caleb de
Fort-aux-Princes, Tyrion, Eltharion, Anarion et Khal-Vaene agissent sans le
joueur : alliances, guerres, mariages, naissances, défaites, morts.

**Jamais de simulation purement aléatoire.** Personnalité, intérêts, relations
et situation politique décident.

### Mémoire narrative

Une décision importante ne se réduit pas à `relation −20`. Elle pose un
marqueur : `LORD_ARMAND_HUMILIATED_BY_YOHAN`. Des mois plus tard, cet homme peut
envoyer des tueurs, provoquer en duel, marcher sur Karlsberg — ou renoncer.

Un enfant sauvé revient adulte. Un dragon blessé réapparaît. Un ennemi épargné
devient allié ou cherche vengeance. Un village sauvé envoie des soldats vingt
ans plus tard. **Les conséquences longues sont un pilier du jeu.**

### Contrats

Un contrat est une aventure, pas un bouton « tuer X » :

> audience → questions → négociation → préparation → voyage → complication →
> découverte → confrontation → combat ou bataille → décision → retour →
> paiement → conséquences.

Pour les maisons concernées par la tradition des Parias, **les termes se fixent
avant toute action** : Or · noble adulte consentante · Or + noble · négocier ·
refuser. Les femmes concernées sont de vrais PNJ adultes avec une personnalité
et une volonté. Rien n'est automatique ensuite.

### Karlsberg

Karlsberg commence en ruine. Sa reconstruction est une immense progression
**facultative**. Jamais « Reconstruire le château : 10 000 or ». Il faut de la
pierre, des ouvriers, un architecte, de la nourriture, des routes sûres, une
garnison, une population, des revenus, des alliances.

Progression visible : ruines → refuge → fort → château → domaine → puissance
régionale. Le joueur peut relever les Bannières du Loup. **Plus Karlsberg renaît,
moins l'identité de Yohan est cachable.**

### Suspicion

Jauge cachée ou semi-cachée sur l'identité de Yohan. Elle monte avec les
exploits, l'usage des pouvoirs devant témoins, les reliques Karlsberg, les liens
avec les Parias, la reconstruction. **Les seuils changent le monde**, ils
n'affichent pas un nombre : rumeurs → enquêtes → certaines puissances
comprennent → alliances, mariages, chasseurs, assassins → retour public.

### Romances

Jamais une barre à remplir. Séparer au minimum **relation / confiance /
attirance / compatibilité politique**. Alycia et Alarielle sont majeures et
facultatives. Elles peuvent aimer Yohan et être en désaccord avec lui, refuser,
rompre, ou préférer leurs propres intérêts.

### Temps et dynasties

Le temps est une mécanique réelle. Les personnages vieillissent, les enfants
deviennent adultes, les maisons évoluent, on meurt, on hérite, les guerres
commencent et finissent. Les descendants Karlsberg comptent sur une longue
campagne.

### Grande histoire

**Jamais d'« ACTE 1 » affiché.** L'histoire émerge : mercenaire paria → exploits
remarqués → identité dangereuse → acteur politique. Pendant ce temps courent la
guerre Eltharion/Anarion, les ambitions de Lucius, l'unification khesh, la
guerre de Kar-Durak, la Horde Homme-Bête et les rivalités humaines. Ces crises
doivent se dérouler différemment d'une partie à l'autre.

### Fin de partie

Pas de cinématique fixe. La fin lit l'état réel du monde : un siège de Karlsberg
possible, les alliés réellement gagnés, quelqu'un sauvé vingt ans plus tôt qui
revient, un enfant devenu adulte à la tête d'une unité, une maison humiliée
passée à l'ennemi, Alycia ou Alarielle présentes, absentes ou contre. Puis un
**épilogue historique dynamique**.

### Interface

Dark fantasy, élégante, lisible, immersive. Jamais un tableur : les systèmes
complexes se cachent derrière une présentation narrative simple.

### Méthode

Analyser avant de modifier. **Ne casser aucun système fonctionnel** — en
particulier le combat et la bataille, qui s'intègrent et ne se réécrivent pas.
Une sauvegarde unique. La boucle fondamentale d'abord. À chaque étape, **le jeu
reste jouable**.

---

## 2. Où en est le code

Audit au 24 août. Ce qui est là, ce qui manque, sans complaisance.

| Exigence du prompt | État | Où |
|---|---|---|
| Boucle carte → voyage → lieu → scène → choix → conséquence | **fait** | `lieu.js`, `offres.js`, `tour.js` |
| Le joueur ne voit jamais les branches futures | **fait** | `events_runner.js` ne rend que la scène active |
| Combat existant intégré, non réécrit | **fait** | `combat.js` (party vs groupe, PA, Fatigue) |
| Bataille existante intégrée, non réécrite | **fait** | `battle.js` (3 fronts, ordres, moral) |
| Sauvegarde unique et versionnée | **fait** | `save.js`, v8, migrations chaînées |
| Le temps passe, on vieillit, on a des enfants | **fait** | `lignee.js` |
| La succession jouable | **fait** | `succession.js` — on continue avec l'héritier, le monde reste |
| Contrats en aventures, pas en boutons | **fait** | `chaines.js` — 30 affaires sur 30 |
| Termes fixés avant toute action | **fait** | `prix.js` + `chaines.js` |
| Noble adulte réelle et consentante | **fait** | `data/maisons.js`, 19 femmes, droit de refus |
| Karlsberg progressif, jamais « payer X » | **fait** | `ressources.js` — pierre, bras, grain, faveurs · 11 ouvrages · 6 états |
| Suspicion qui change le monde | **fait** | `suspicion.js`, 4 paliers, 12 événements dédiés |
| Romances à axes séparés | **fait** | `liens.js` — relation / confiance / attirance / politique |
| Mémoire narrative longue | **fait** | `chaines_secretes.js` — 10 chaînes armées sur marqueur, en arrière-plan |
| Une décision se relit plus tard | **fait** | 99 % des drapeaux relus — `renforts.js`, `inimities.js`, `consequences.js` |
| PNJ majeurs qui agissent seuls | **fait** | `pnj.js` — 9 acteurs, objectifs, mémoire nominative, 32 actes |
| Crises régionales en étapes | **fait** | `crises.js` — 5 crises, 25 étapes nommées, poussées par l'état du monde |
| Fin lisant l'état réel du monde | **fait** | `epilogue.js`, 116 verdicts, 8 legs |
| Yohan grandit d'un acte à l'autre | **fait** | `murir()` dans `monde.js` — deux paliers, aux deux bascules |
| Interface dark fantasy non-tableur | **fait** | un seul écran de jeu, le lieu |

**La tranche verticale demandée existe et tourne.** `tools/smoke-tranche.js` en
est l'épreuve d'acceptation : elle marche le chemin exact — nouvelle partie →
carte → voyage → lieu → récit à embranchements → combat → conséquence
enregistrée → sauvegarde → rechargement — et vérifie au passage qu'aucune
branche non prise n'apparaît jamais à l'écran.

Plus aucun contenu générique : le registre de 50 contrats dérivés de 10
archétypes et les 200 variantes d'événements générés ont été supprimés, et
remplacés par 9 affaires écrites placées là où le jeu manquait, plus 8 passages
courts pour un lieu qu'on a vidé.

Inventaire : 20 lieux · 4 régions · 24 routes · 75 créatures · 12 champions ·
29 troupes · 12 champs de bataille · 130 événements écrits illustrés · **39
affaires en chaînes (124 étapes)** · **10
chaînes secrètes armées sur marqueur (30 étapes, 184 scènes, 110 choix, 32
issues)** · **5 crises régionales en 25 étapes nommées** · **9 acteurs autonomes
(32 actes, 45 souvenirs possibles)** · 60 affaires locales + 20 dénouements · 50 contrats au registre · 25 maisons nobles ·
**11 ouvrages de Karlsberg en 6 états, 25 sources de ressources** ·
116 verdicts d'épilogue · **9 inimitiés et 12 soutiens levés sur ce qu'on a
fait, 535 lignes de chanson lues sur drapeau**.

---

## 3. Feuille de route

Dans cet ordre. À chaque étape, le jeu reste jouable et les épreuves passent.

1. ~~Les 30 affaires écrites en chaînes depuis les canevas du pack.~~ **Fait** :
   30 affaires, 101 étapes, 564 scènes, 313 choix, 142 issues.
2. ~~Les 10 chaînes secrètes.~~ **Fait** : `src/data/chaines_secretes.js`,
   30 étapes, 184 scènes, 110 choix, 32 issues. Elles ne se proposent ni ne
   s'acceptent : `armerChainesDeFond()` les arme en silence sur un marqueur
   (`declencheur:{flags,sansFlags,apres}`), trois au plus de front, et elles
   reviennent des mois plus tard pendant qu'on est occupé ailleurs. C'est le
   pilier « conséquences longues » rendu visible.
3. ~~Les crises régionales en cinq étapes.~~ **Fait** : `src/data/crises.js` et
   `src/crises.js`. Elfes, Astrah, Peaux-Vertes, Khesh, Hommes-Bêtes, cinq
   étapes nommées chacune, franchies dans l'ordre. Ce qui les pousse se lit
   dans l'état réel de la partie (`pression()` rend des **raisons**, pas un
   coefficient) ; `hero.tensions` en est désormais dérivé, ce qui laisse
   intacts les édits, les `tensionMin` et les verdicts d'épilogue.
4. ~~Les neuf PNJ majeurs comme acteurs autonomes.~~ **Fait** :
   `src/data/pnj_autonomes.js` et `src/pnj.js`. Chacun a un âge, un lieu, une
   maison, des traits, des ambitions, un `objectif()` qui suit l'état du monde,
   un `retient[]` — sa mémoire, nominative et datée, de ce que Yohan a fait —
   et des actes qu'il pose de lui-même. `poids()` décide, pas un dé : chaque
   saison, au plus deux d'entre eux agissent, et ce sont les plus décidés.
5. ~~Les romances à axes séparés.~~ **Fait** : `src/liens.js`. Relation,
   confiance, attirance sont posées par les choix ; la compatibilité politique
   est **dérivée du monde**. Un palier en exige plusieurs à la fois, un refus
   porte sa raison écrite, une trahison casse la confiance toute seule, et deux
   liens simultanés ne gênent que si une promesse a été faite.
6. ~~Karlsberg payé autrement qu'en or.~~ **Fait** : `src/data/ressources.js`
   et `src/ressources.js`. Pierre, bras, grain, faveurs — aucun ne s'achète :
   ils viennent de 25 sources ouvertes en jouant ailleurs (une carrière rendue à
   ses hommes, un refuge tenu, une route rouverte, une dette naine soldée), et
   rapportent chaque saison. S'y ajoutent quatre conditions qui ne sont pas des
   stocks : une route sûre, une garnison, quelqu'un qui sache bâtir, assez
   d'habitants. Onze ouvrages, six états nommés : ruines → refuge → fort →
   château → domaine → puissance régionale.
7. ~~La succession jouable.~~ **Fait** : `src/succession.js`. Yohan meurt de
   vieillesse — probable à partir de soixante-six ans, certain à
   quatre-vingt-quatre — ou transmet de son vivant. On continue avec l'héritier
   majeur, dans le même monde : les crises en sont où elles en sont, les neuf se
   souviennent encore de ce que le père a fait, Karlsberg est bâtie comme il l'a
   bâtie, les carrières qu'il a rouvertes travaillent toujours. Ce qui ne se
   transmet pas : le niveau, les pouvoirs, ceux qui l'aimaient, et la moitié de
   ce que le monde soupçonnait. Sans héritier majeur, c'est l'épilogue.

8. ~~Qu'une décision se relise plus tard.~~ **Fait**. Le jeu posait
   996 drapeaux et n'en relisait que 437 : plus d'une décision sur deux était
   une case cochée. Écrire 559 suites une par une aurait pris des mois et
   alourdi le jeu ; on a construit les trois consommateurs qui les lisent en
   masse. `proto/acte3/renforts.js` — douze soutiens qui montent au siège
   parce qu'on a fait quelque chose pour eux neuf ans plus tôt, y compris
   trois maisons qui montent pour n'avoir **pas** eu à payer la coutume ;
   deux d'entre eux n'amènent pas d'hommes mais retirent une compagnie à
   l'autre bord, un troisième recoud la veille. `proto/acte3/consequences.js`
   — 535 lignes dans la voix du barde, une par drapeau, dont la chronique ne
   garde que les plus lourdes de chaque section : deux parties ne produisent
   pas la même chanson ni la même longueur. Et `inimities.js`, qui existait
   déjà, en lit sa part. **99 % des drapeaux sont désormais relus quelque
   part** (`node tools/audit-acte2.js` l'imprime à chaque passage).

**Les huit étapes de la feuille de route sont faites.** Ce qui suit relève de
l'écriture et de l'équilibrage, plus de l'architecture.

---

## 4. Règles de travail

- **Rien ne casse.** `node tools/validate.js` puis les quinze épreuves de
  navigateur avant tout commit (voir README, *Vérifier une modification*).
- **Pas de bundler.** Scripts classiques en portée globale ; l'ordre de
  chargement dans `index.html` est le contrat de dépendances.
- **Le contenu vit dans `src/data/`**, le moteur dans `src/`.
- **Une étape de chaîne est un événement écrit ordinaire.** On n'ajoute pas de
  rendu : on écrit des scènes.
- **`design/narratif/` est la source d'écriture**, pas du contenu jouable. Le
  canon vient de là ; les scènes, les choix et leurs coûts s'écrivent en JS.
- **Le français du jeu est soigné** : pas de fautes d'accord, d'élision ni de
  pluriel dans les textes générés.
