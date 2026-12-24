# ADR 0007 — Bruitages synthétisés dans le navigateur avec jsfxr
- **Date** : 2026-11-18
- **Statut** : remplacé par [ADR 0013](0013-sfx-materials.md) pour la fabrication des sons ; la façon de les jouer reste

## Contexte
GAME_DESIGN.md §9.3 : les bruitages sont générés de façon procédurale, style sfxr. L'issue #14 pose les trois premiers sons (curseur de menu, attaque, capture). Le dépôt de référence megastructure-demo (CLAUDE.md, règle 9) synthétise ses sons hors ligne en Python, puis les livre en fichiers FLAC (environ 250). À la lecture, il ajoute des variantes, une hauteur un peu aléatoire, un écart minimum entre deux lectures, un nombre de voix maximal et un limiteur.

## Options
1. **Synthé maison** en Web Audio : tout le code de sfxr à réécrire et à régler.
2. **ZzFX** (MIT, environ 12 000 téléchargements par semaine) : très petit, mais crée un `AudioContext` dès l'import. Cela casse les tests sous Node et ajoute un second contexte à côté de celui de Phaser.
3. **jsfxr 1.4.1** (Unlicense, environ 4 000 téléchargements par semaine) : le portage de sfxr. Les sons se règlent sur sfxr.me, puis on colle le JSON dans les données. Le rendu donne des échantillons purs, testables sous Node.
4. **Comme megastructure, sons rendus hors ligne en fichiers** : rien à calculer en jeu, mais des fichiers à télécharger, une étape de build en plus, et des sons à régénérer à chaque réglage.

## Décision
**Option 3, jsfxr, rendu dans le navigateur**, avec la façon de jouer de megastructure, réécrite à notre manière :
- Réglages dans `data/audio/sfx.ts` : réglages sfxr, famille, nombre de variantes, variation de hauteur, écart minimum. Les règles communes (volumes par famille, voix maximales, limiteur) sont au même endroit.
- Logique pure testée dans `src/core/audio/` : `renderSfx`, `variantSettings`, `pickVariant`, `playbackRate`, `SfxGate`, `makeupCompensation`.
- `src/audio/playSfx.ts` fait le lien avec Phaser. Il rend toutes les variantes dans le cache audio dès que le navigateur débloque le son. Il pose aussi un limiteur sur la sortie de Phaser, suivi d'un gain qui annule le gain de compensation automatique du compresseur Web Audio.

## Conséquences
- Aucun fichier à télécharger pour les bruitages : quelques ms de calcul au premier geste du joueur.
- Le limiteur passe sur la sortie de Phaser : il couvre aussi la musique.
- Sans Web Audio (repli HTML5), le jeu tourne sans bruitage, comme sans musique.
- jsfxr n'a pas de types : `src/types/jsfxr.d.ts` décrit ce qu'on en utilise.
- Suites parquées dans #95 : timbres, sons de pas, curseur de combat irrégulier.
