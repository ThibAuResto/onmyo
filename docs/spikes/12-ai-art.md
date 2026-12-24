# Spike #12 : pipeline IA d'art (créature + morceau de tileset), et tiles en code

> **Clos.** Pipeline abandonné : `art:clean`, ses fonctions et son renard ont été retirés au #236 (voir l'historique git). L'art est dessiné en code (ADR 0011).

**Question** : est-ce qu'un générateur d'images gratuit, suivi d'un script de nettoyage, donne un art utilisable ? (GAME_DESIGN.md §9.2)

## Ce qui a été fait

- **Sources** : 4 images générées par Gemini à partir de descriptions textuelles seules : une créature (renard-esprit bleu à trois queues), de l'herbe, un chemin de terre et un mur de pierre. Ce sont des carrés de 512×512 en RGB, sans transparence. Elles sont rangées dans `assets-src/ai/`, hors git. Aucun sprite de pack n'a servi d'entrée.
- **Script** : `bun run art:clean` ([scripts/clean-art.ts](../../scripts/clean-art.ts)). Les opérations sur les pixels sont des fonctions pures testées dans [src/core/art/pixels.ts](../../src/core/art/pixels.ts). La lecture et l'écriture des PNG sont dans [scripts/png.ts](../../scripts/png.ts), sans dépendance.
  1. **Détourage** (créature seulement) : remplissage depuis les bords, avec une tolérance sur la couleur du coin. Le blanc à l'intérieur du sujet (yeux, brume) reste.
  2. **Recadrage** : carré autour de la créature. Pour les tiles, soit la texture entière, soit un coin de 128 px.
  3. **Réduction en 16×16**, de deux façons :
     - **plus proche voisin, puis palette** : la recette de §9.2 ;
     - **palette en pleine taille, puis majorité** : chaque pixel garde la couleur la plus fréquente de son bloc.
  4. **Palette provisoire** : ENDESGA 32 (Lospec, libre), dans [data/palette.ts](../../data/palette.ts). Ce n'est pas la palette maîtresse.
- **En jeu** : l'espèce de test « Aobi », sauvage au sud de la route de départ, qu'on peut combattre. Les tiles IA ont d'abord été posées en jeu, puis remplacées par les tiles en code (voir plus bas). Elles restent dans l'image de comparaison.

## Résultats

![Comparaison](12-ai-art-compare.png)

Colonnes : la source, puis entière + plus proche voisin, entière + majorité, coin + plus proche voisin, coin + majorité.

| Asset | Variante retenue | Verdict |
|---|---|---|
| Herbe | entière + plus proche voisin | **Utilisable.** Elle se répète sans raccord visible. Elle est plus « bruitée » que l'herbe Ninja Adventure, et des fleurs isolées deviennent des pixels jaunes perdus. Avec la majorité, elle devient un aplat vert sans vie. |
| Chemin | entière + plus proche voisin | **Utilisable.** C'est le meilleur des trois : une texture fine résiste bien à la réduction. |
| Mur | entière + plus proche voisin | **Moyen.** Il se répète, mais les pierres deviennent un motif gris confus sans lecture « mur ». Le coin recadré garde de belles grosses pierres, mais elles ne se raccordent plus d'une tile à l'autre. |
| Créature | majorité | **Faible en 16×16.** La silhouette (flammes bleues) se lit, mais les yeux, le visage et le corps disparaissent. Le plus proche voisin donne un nuage de pixels. **En 32×32**, le renard redevient lisible (voir ci-dessous). |

![Créature en 32×32](12-ai-art-creature-32.png)

## Conclusion : créature vs tileset

- **Tileset** : le pipeline donne des **sols simples utilisables** (herbe, terre) à partir d'une texture *seamless* réduite entière. Il ne sait pas faire les **structures** (mur, bordures, transitions entre sols) : il faudrait qu'elles soient dessinées à l'échelle d'une tile dès le départ, ce qu'un générateur ne fait pas. Cela confirme §9.2 (« difficile pour les tilesets »), avec une nuance : les sols seuls passent.
- **Créature** : le générateur donne un **bon design** (le renard à trois queues est réussi en grand), mais **16×16 est trop petit** pour qu'une réduction automatique le garde lisible. En 32×32, ça tient. Une retouche manuelle reste nécessaire dans les deux cas : nettoyer le contour, choisir les pixels des yeux.
- **Ce que l'IA ne donne pas** : une seule vue de face. Pas de dos pour le familier, pas de cycle de marche. Le sprite de test répète la même image dans les 16 cases de la grille.
- **Le script tient** : tout ce qui est automatisable (détourage, recadrage, palette, réduction) marche, et les tests passent. La limite vient de la **taille cible** et de la **cohérence entre images**, pas du nettoyage.

**Pour la décision de fin de Jalon 0** (§9.2) : l'IA est crédible pour les **créatures**, à condition d'accepter des sprites de combat plus grands que 16×16, ou une retouche manuelle importante. Pour les tiles, voir la comparaison avec le code ci-dessous.

## Tiles en code

Idée reprise de `pavement.js` (sofianedjerbi/megastructure-demo), qui pose des pavés en code avec un hasard à graine fixe pour qu'aucune pierre ne soit coupée. Le dépôt n'a **pas de licence** : aucun code n'est copié, seule l'idée est reprise.

- **Code** : [src/core/art/tiles.ts](../../src/core/art/tiles.ts) (fonctions pures, testées) et `bun run tiles:gen` ([scripts/gen-tiles.ts](../../scripts/gen-tiles.ts)). La commande écrit `public/assets/gen/tileset-code.png` et pose dans `outdoor.tmj` le carré décrit comme une donnée dans [data/maps/codePatch.ts](../../data/maps/codePatch.ts) (une lettre par case : herbe, chemin, mur). Les tests échouent si le PNG ou la carte ne correspondent plus au code.
- **Principe** : chaque matériau (herbe, terre, mur) est une texture de 64×64 qui se raccorde sur ses bords, découpée en 4×4 tiles. La cellule (x, y) de la carte prend la tile (x mod 4, y mod 4), donc le motif ne se répète que toutes les 4 tiles, et une pierre qui passe le bord d'une tile continue, entière, dans la suivante.
- **Mur** : des rangées de pierres de 8 px de haut, dont les largeurs (6 à 17 px) tombent juste sur 64 px. Chaque rangée est décalée, pour que les joints ne s'alignent pas. Chaque pierre a un haut éclairé, un bas ombré et des coins arrondis.
- **Raccords** : des tiles de bordure se posent sur la couche `deco`, une par combinaison de côtés touchant l'herbe, en 4 variantes qui alternent pour qu'un long bord ne se répète pas à chaque tile. L'herbe déborde de 1 à 3 px sur le chemin, avec une ligne de terre sombre. Une tile de chapeau se pose sur la rangée du haut du mur.
- **En jeu** : un carré de 8×6 tiles au sud de la route de départ, avec herbe, un chemin en L et un mur de 3×3 qui bloque.

![Tiles en code, chaque texture répétée 2×2](12-code-tiles.png)

| | IA + nettoyage | Code |
|---|---|---|
| Herbe, terre | Utilisables, un peu bruitées | Propres, lisibles, réglables (densité, couleurs) |
| Mur | Motif gris confus | **Net** : vraies pierres, aucune coupée |
| Raccords | Aucun | **Calculés** selon les voisins |
| Palette | Imposée après coup, avec des pertes | Native |
| Coût d'une variante | Une nouvelle image, au hasard | Une graine ou un paramètre |

**Verdict** : pour les tiles, **le code bat l'IA** sur tous les points, surtout les murs et les raccords. Décision écrite dans GAME_DESIGN.md §9.2 : sols et murs en code, IA pour les créatures.

**Limite** : les couleurs de la palette provisoire sont plus sombres que les tiles Ninja Adventure autour, donc le carré se voit. Ça se réglera avec la palette maîtresse.

## Limites du test

- Un seul générateur (Gemini), une seule image par asset, sans itérer sur les prompts.
- La palette est provisoire : le rendu changera avec la palette maîtresse.
- Les conditions d'usage commercial des images Gemini ne sont pas vérifiées. À faire avant toute publication, comme pour la musique (§9.3).
- Aobi emprunte les statistiques et l'attaque de Takoro. Seul le sprite est nouveau.

## Suite (#72)

Le carré de tiles en code et Aobi **restent sur la carte extérieure** jusqu'au Jalon 1, comme le prévoit GAME_DESIGN.md §9.2 (décision de #74). Ils seront remplacés asset par asset (#75) : le carré par un pack, Aobi par une créature dessinée en code (ADR 0011).
