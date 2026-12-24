# ADR 0009 — Interface dessinée dans Phaser, polices vectorielles en sous-ensemble
- **Date** : 2026-11-19
- **Statut** : accepté. Essai concluant sur le dialogue (#133, 2026-11-19)
- **Remplace** la ligne « Police » de l'ADR 0005 (m5x7, kanji en police système) ; le reste de 0005 tient

## Contexte
GAME_DESIGN.md §9.1 (#131, #130) : l'interface quitte la police pixel m5x7 et la boîte Ninja Adventure. Elle devient du papier washi posé sur le monde, avec deux polices vectorielles : Shippori Mincho (titres) et Zen Maru Gothic (texte, chiffres). Les panneaux sont des rectangles : fond crème, liseré, filet intérieur, ombre courte. Ni flou ni transparence.

ADR 0005 : le canvas est natif, l'interface a sa propre caméra, avec un zoom entier sur un repère de 640×360. Les scènes ne lisent que des actions.

Deux questions : avec quoi dessiner les écrans, et comment charger les polices sans dépasser le budget de 10 Mo (§10.3). Les kanji des badges de type sont hors du sous-ensemble latin.

## Options
1. **Phaser seul** (Text, Graphics). API vérifiée pour Phaser 4.2.1 :
   - `this.load.font(key, url, 'woff2', descriptors)` charge une police par l'API FontFace ;
   - l'option `resolution` d'un Text (ou `setResolution`) le rend net à haute densité.
   - Les panneaux sont quelques rectangles. La mise en page se fait à la main, en pixels d'interface, comme aujourd'hui.
2. **rexUI** (`phaser4-rex-plugins` 4.2.0, environ 18 000 téléchargements par semaine, maintenu : dernier commit le 2026-11-04) : des sizers pour la mise en page. C'est une grosse dépendance pour trois écrans de rectangles.
3. **HTML/CSS par-dessus le canvas** : flexbox, retour à la ligne natif. Le dépôt de référence megastructure-demo fait ainsi (`js/menu.js`, un menu piloté au clavier). En contrepartie :
   - il faut garder deux couches en phase ;
   - la barre de geste du combat suit l'horloge des touches du canvas ;
   - ADR 0005 a déjà écarté une interface hors canvas.
   Son seul vrai atout pour nous, le flou d'arrière-plan, n'est plus demandé par la DA.

## Décision
**Option 1, Phaser seul, à l'essai.**
- **Panneau de papier** : un composant réutilisable (fond, liseré, filet, ombre, sceau), dessiné avec Graphics. Il lit l'accent de l'année en cours. Les valeurs viennent des données, pas du code.
- **Texte** : des objets Text avec une `resolution` égale au zoom de l'interface, recalculée au redimensionnement (`onScreenResize`). Tailles et pas de ligne dans `src/scenes/pixelText.ts`, qui sera renommé si besoin.
- **Polices** : un sous-ensemble woff2 par police et par graisse, servi depuis `public/assets/fonts/` et chargé par `this.load.font`.
  - Il contient le latin de base et le latin-1 (français, anglais), plus les kanji affichés par l'interface : les 8 kanji des types.
  - *Amendé (#170)* : il contient aussi `œ Œ … ‘ ’ “ ”`, la typographie française hors latin-1 (« cœur »). Cela fait environ 1 Ko de plus par police.
  - Un script `bun run fonts:subset` produit ces fichiers avec fonttools (`pyftsubset`). Il lit les kanji dans `data/combat/types.ts`.
  - Les fichiers sources (Google Fonts, OFL) restent hors git, comme `assets-src/`.
  - Les crédits OFL vont dans `public/assets/fonts/CREDITS.md`.

## Critères de repli
L'essai porte sur le **premier écran codé** (le dialogue). On passe à l'option 3 par un nouvel ADR si l'un de ces points ne tient pas :
- l'utilisateur, en jeu, trouve le rendu moins bon que les maquettes ;
- texte flou ou baveux à ×2, ×3 ou ×6 (1366×768, 1080p, 4K) ;
- retour à la ligne FR/EN trop coûteux à tenir à la main ;
- 60 fps non tenus avec l'interface affichée.

## Conséquences
- Pas de nouvelle dépendance d'exécution. fonttools (Python, déjà présent dans WSL avec Pillow) sert seulement à produire les fichiers ; il n'est pas dans le jeu. Les fichiers produits sont versionnés : le build et la CI n'en ont pas besoin.
- Les kanji ne vont que dans le sous-ensemble de Shippori Mincho (le badge les écrit en Mincho).
- Avant de livrer un sous-ensemble, vérifier qu'aucune des deux polices n'a de « Reserved Font Name » (OFL) qui interdirait de garder le nom sur un fichier modifié.
- #56 (kanji des badges en pixel art) : fermé par #133. Les badges écrivent leurs kanji en Shippori Mincho.
- La mise en page reste à la main : les écrans s'appuient sur des petites fonctions pures testées (positions, grille, coupe des lignes) dans `src/core/`.
- À mesurer dans l'issue des polices : le poids réel des fichiers, et les chiffres à largeur fixe de Zen Maru Gothic (sinon, `font-feature-settings` ou un chiffre à largeur fixe dessiné à part).
- Ajouter un kanji à l'interface demande de relancer `fonts:subset`. Le script échoue si un kanji des données manque dans le sous-ensemble.
- m5x7 n'est plus utilisée par l'interface une fois les écrans migrés. Le panneau de debug peut la garder.

## Mesures du premier écran (#133, 2026-11-19)
- **Poids** : 45 Ko pour les trois sous-ensembles woff2 (Zen Maru Gothic 500 et 700 : 9,6 Ko chacun ; Shippori Mincho 700 avec les 8 kanji : 25,3 Ko). Négligeable devant le budget de 10 Mo.
- **Licences** : aucune des deux OFL ne déclare de « Reserved Font Name ». Les noms d'origine restent sur les fichiers modifiés.
- **Chiffres** : Zen Maru Gothic n'a que des chiffres proportionnels, et pas de fonction `tnum` (un canvas ne sait de toute façon pas l'activer). `fonts:subset` donne donc à chaque chiffre la largeur du plus large, centré (`scripts/font-tabular-digits.py`).
- **Coupe des lignes** : `src/core/text/textLayout.ts` la calcule à partir des largeurs de glyphe que `fonts:subset` écrit dans `data/fonts/metrics.json`. Le jeu et le test « rien ne déborde » coupent donc de la même façon, sans canvas. Le crénage est ignoré, et sur un texte crénelé la mesure dépasse le rendu de quelques pixels (198,4 px contre 194 pour « 0123456789 PV 24/40… »). Dans les cas vus, elle n'était jamais plus courte, sauf d'une fraction de pixel due à l'arrondi de Phaser. Un test vérifie que les sous-ensembles versionnés couvrent tous les textes et les kanji.
- **Netteté** : `resolution` est égale au zoom de l'interface (×2 en 960×540 et 1366×768, ×3 en 1080p, ×6 en 4K), recalculée au redimensionnement, et les textes sont posés sur des pixels entiers. Les captures prises sont réduites, donc la netteté réelle reste à juger sur un vrai écran (verdict ci-dessous).
- **Fps** : 60 images par seconde tenues en 1080p avec le dialogue affiché (écran à 60 Hz). En 4K, pendant la frappe, la scène du dialogue coûte 0,25 ms par image en moyenne, 1,4 ms au pire, contre 0,02 ms une fois la ligne entière.
- **Maquette** : l'écran suit la maquette de #130 (artifact « Menus washi d'onmyo », dessinée à ×2), et les valeurs de `data/ui/washi.ts` en sont la moitié. Seul l'espacement des lettres de l'onglet du nom (0,04 em) n'est pas repris, pour garder une mesure exacte.
- **Verdict** (2026-11-19) : l'utilisateur a vu le dialogue en jeu et garde Phaser seul. Aucun critère de repli n'est atteint, on ne passe pas en HTML/CSS. Le combat (#134) et la sauvegarde (#135) suivent la même voie.
