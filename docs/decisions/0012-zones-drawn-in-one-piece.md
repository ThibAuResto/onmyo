# ADR 0012 — Une zone est un fond d'un seul tenant et des objets posés dessus
- **Date** : 2026-12-24
- **Statut** : accepté (#235)
- **Complète** l'ADR 0011 (art dessiné en code) et l'ADR 0010 (grille de 32)

## Contexte
Les cartes étaient peintes dans Tiled, case par case, avec un tileset répété. En 32×32, la répétition se voit, les bords de chemin sont droits, et un toit ou un arbre plus haut que sa case demande un calque « au-dessus » qui cache tout le monde de la même façon.

## Options
1. **Un nouveau tileset dans Tiled** : beaucoup de tuiles de bord à dessiner, et la grille reste visible.
2. **Un fond par zone et des objets triés en profondeur** : le fond se dessine en code depuis un plan lisible, sans rien répéter.

## Décision
**Option 2.**
- `data/maps/plans.ts` : pour chaque zone, une lettre par case (herbe, terre, dallage, mer…) et la liste des objets posés.
- `data/maps/props.ts` : la place au sol de chaque objet, et sa lumière.
- `src/core/art/scenery/` : le dessin des objets et du sol. `bun run scenery:gen` écrit un fond par zone (`ground-<zone>.png`) et un atlas commun (`scenery.png`, `data/maps/scenery.json`).
- `src/core/world/scenery.ts` : logique pure, le plan devient des cases bloquées, des objets avec leur profondeur, des lumières. La scène et les tests s'en servent tous les deux.
- **Tiled garde les points et les zones** : portes, arrivées, PNJ, créatures, histoire, cérémonie. Le fond y est affiché en image, pour se repérer.

## Conséquences
- On passe derrière un toit, un arbre ou un torii ; les herbes hautes cachent les pieds.
- Un objet déplacé dans le plan emporte ses collisions, sa lumière et ses fenêtres : plus rien à recaler à la main.
- Moins de lots pour le GPU que cinq tilesets mélangés dans un calque éclairé (voir ADR 0005) : tous les objets sont dans une seule image.
- Un fond pèse 70 à 180 Ko. Une très grande zone devra être coupée en morceaux (textures de 4096 px au plus sur les petites machines).
- Changer un sol demande de relancer `bun run scenery:gen` : un test compare les fichiers.
