# ADR 0013 — Bruitages fabriqués à partir de matières
- **Date** : 2026-12-24
- **Statut** : accepté (remplace la partie jsfxr de l'[ADR 0007](0007-sfx-jsfxr-runtime.md))

## Contexte
Le jeu n'avait que quatre bruitages, au timbre de console rétro. L'utilisateur les trouve en dessous du reste (#253). La direction est la fantasy japonaise : bois, papier, taiko, koto. sfxr ne sait faire que des ondes simples et du bruit : ni corde, ni cloche, ni gravier.

## Options
1. **Garder jsfxr** et mieux le régler : le timbre reste celui d'une console.
2. **Banques de sons CC0** : réalistes, mais des fichiers à trier, à accorder entre eux, à créditer et à télécharger.
3. **Un petit synthé maison par matières**, rendu dans le navigateur : corps frappés (modes), bruit filtré, grains, corde pincée.

## Décision
**Option 3.** `src/core/audio/foley.ts` empile quatre sortes de couches (`struck`, `rub`, `grains`, `plucked`), avec un peu de pièce autour. Il est pur et déterministe. Les sons sont des données dans `data/audio/sfx.ts`. La dépendance jsfxr disparaît.

## Conséquences
- Toujours rien à télécharger. Les 62 versions se préparent une par une après le premier geste du joueur : environ 0,3 s de calcul en tout, 35 ms pour la plus longue (mesuré sous bun, sur un serveur).
- Chaque son demande un niveau en dB : le mixage se lit dans les données, et un test le mesure.
- Un son qui revient a plusieurs versions, qui diffèrent vraiment (grains, écarts de hauteur, talon et pointe).
- La façon de jouer de l'ADR 0007 ne change pas : variantes, écart minimum, voix maximales, limiteur.
- Un son se règle à l'oreille, dans les données : aucun outil externe comme sfxr.me.
