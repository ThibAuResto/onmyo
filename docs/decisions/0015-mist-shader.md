# ADR 0015 — La brume est un shader à nous

- **Date** : 2026-12-25
- **Statut** : accepté

## Contexte

L'année 3 se joue dans une brume qui couvre une zone, s'ouvre autour du joueur, s'arrête à une ligne et se referme d'un coup (docs/year-3.md). Le budget de lumières (GAME_DESIGN.md §10.3) ne doit pas bouger, et la brume doit rester du pixel art : des tons plats, des bords déchirés, des pixels entiers.

## Options

1. **Des images de brume empilées** (`mistBank`, année 2) : simple, mais un trou qui suit le joueur demande un masque redessiné à chaque image.
2. **Un `Graphics` ou une texture redessinée par le processeur** : des dizaines de milliers de pixels par image, trop cher.
3. **Un filtre Phaser ou une lib de brouillard** : aucun ne donne des tons plats alignés sur les pixels du monde.
4. **Un `Shader` de Phaser** (`this.add.shader`) : un seul rectangle, tout se calcule sur la carte graphique.

## Décision

Option 4 : `src/scenes/MistSky.ts`, un seul fragment shader, réglé par `data/mist.ts` (zone, étapes, densité, rayon clair, ligne d'arrêt). Il prend la couleur de l'heure, comme le reste du monde.

## Conséquences

- La brume ne compte pas dans le budget de lumières.
- Sans WebGL (rendu Canvas), il n'y a pas de brume : l'histoire se joue quand même, les textes disent ce qu'on ne voit pas.
- C'est le seul GLSL du projet : un autre effet plein écran passe d'abord par les filtres de Phaser.
