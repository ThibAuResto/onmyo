# ADR 0011 — L'art est dessiné en code
- **Date** : 2026-12-24
- **Statut** : accepté (décision de l'utilisateur : pas de graphiste, Claude fait les assets)
- **Remplace** le partage graphiste et packs de #74 (GAME_DESIGN.md §9.2)

## Contexte
Le jeu devait recevoir l'art d'un graphiste et des packs achetés. Il n'y aura pas de graphiste. Les créatures (#220), les décors de combat et une partie des tuiles sont déjà dessinés en code.

## Options
1. **Acheter des packs** : rapide, mais aucun ne couvre l'académie, les styles se mélangent, et plusieurs interdisent l'usage avec une IA.
2. **Images générées puis réduites** : essayé au spike #12, les tuiles ne tiennent pas.
3. **Dessiner en code** : des formes, une palette, un script qui écrit les PNG.

## Décision
**Option 3**, avec trois outils purs dans `src/core/art/` :
- `figure.ts` : des formes vectorielles posées sur la grille, éclairées par leurs bords, cernées d'encre. Pour les personnages et les grands sprites.
- `sculpt.ts` : des boules ombrées, pour les petites créatures.
- `pixels.ts` : copie, découpe et redimensionnement.

Les personnages ont des cadres de **64×64**, ancrés au sol (`standingOrigin`) : une case de large, une case et demie de haut. Leur apparence est une donnée (`data/people.ts`).

## Conséquences
- Changer une couleur ou une coiffure se fait dans les données, puis `bun run people:gen`.
- Les PNG sont commités, et un test compare chacun à ce que le code dessine.
- Tout l'art est à nous, sous la licence du dépôt.
- La qualité dépend de la relecture à l'œil : chaque lot se regarde dans le jeu, de jour, de nuit et à l'intérieur.
