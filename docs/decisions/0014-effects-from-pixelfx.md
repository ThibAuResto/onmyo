# ADR 0014 — Effets dessinés avec pixelfx, livrés en images
- **Date** : 2026-12-25
- **Statut** : accepté

## Contexte
En combat, une attaque ne faisait que secouer sa cible. Les feux des cartes étaient immobiles (#326). L'utilisateur a proposé [pixelfx](https://github.com/patch-gg/pixelfx) : 244 effets de pixel art écrits en JavaScript, sans dépendance, sous licence MIT, avec un skill qui explique la méthode.

L'ADR 0011 interdit les packs : on ne copie pas de sprites. Ici, ce sont des dessins **en code**, qu'on recolore et qu'on assemble.

## Options
1. **Jouer pixelfx dans le navigateur** : aucun fichier image, mais une simulation de particules à 120 Hz et une texture à renvoyer au GPU à chaque image, plus du JavaScript tiers dans le jeu.
2. **Dessiner les images d'avance** avec un script, comme le reste de l'art : rien de plus à calculer en jeu, 0,4 Mo.
3. **Tout écrire nous-mêmes** : des semaines pour arriver au même point.

## Décision
**Option 2** pour les effets brefs et les feux.
- `scripts/vendor/pixelfx/` : le moteur et les seuls effets utilisés, **non modifiés**, avec leur licence. Rien de ce dossier n'entre dans le jeu.
- `data/effects.ts` : une recette par effet (quels effets de pixelfx, où, quand, à quelle vitesse).
- **Nos couleurs seulement** : chaque pixel va à la couleur la plus proche de la recette, prise dans `data/palette.ts`. La lueur se réduit à deux transparences franches.
- `bun run effects:gen` écrit `public/assets/gen/effects/` et `data/effectSheets.json`. Un combat ne charge que les effets de ses créatures.

Ce qui couvre toute la carte (pétales, feuilles, lucioles) est écrit chez nous, comme la neige (`src/core/world/air.ts`) : en images, dix secondes de plein écran pèseraient trop.

## Conséquences
- Une nouvelle attaque demande une recette : TypeScript le réclame, et un test vérifie que l'image est à jour, que le coup tombe dans la pause du geste et que l'effet s'éteint.
- bun et Node n'arrondissent pas les sinus pareil : le test tolère un pixel sur dix mille.
- Pour un effet de pixelfx pas encore copié : le prendre au même commit, sans le modifier.
- On choisit des motifs qui vont au Japon fantastique. On laisse les armes à feu, la science-fiction et la magie de fantasy occidentale.
