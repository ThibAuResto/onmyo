# ADR 0016 — Les foules tiennent dans une seule image

- **Date** : 2026-12-29
- **Statut** : accepté

## Contexte

L'année 5 montre des centaines de créatures à la fois : debout en rangs au val muet, au pas la nuit de la parade (docs/year-5.md). Le joueur marche au milieu d'elles : elles doivent passer devant ou derrière lui, et prendre la lumière des lanternes. Les personnages du monde, eux, ont chacun leur planche, leur souffle et leurs animations.

## Mesures

Une image du jeu calculée à la main dans Chromium, rendu logiciel, vue de 640×360. Ce qui compte est l'écart entre les lignes, pas la valeur : la carte graphique n'est pas mesurée.

| Scène | Calcul par image (médiane) | Dessins par image |
|---|---|---|
| Cour de l'année 4, sans foule | 1,6 ms | 11 |
| Cour de l'année 5 sous la pluie, la nuit, sans foule | 1,9 ms | 50 |
| 400 images, une planche par espèce | 2,4 ms | 397 |
| 400 images prises dans une seule planche | 2,8 ms | 57 |
| `SpriteGPULayer`, 400 images | 3,5 ms | 35 |
| **Retenu** : 667 en rangs dans la cour, 214 à l'écran | 2,2 ms | 65 |
| **Retenu** : 600 au pas dans la cour, 257 à l'écran | 2,5 ms | 70 |

Éclairée, une image change de texture à chaque espèce : c'est le nombre de dessins qui explose, pas le calcul.

## Options

1. **Des sprites comme les autres** : un dessin par créature dès qu'il fait nuit.
2. **Un `SpriteGPULayer`** : un seul dessin, mais un seul rang de profondeur. Le joueur serait devant toute la foule, ou derrière.
3. **Des images simples, toutes prises dans une seule planche**, et affichées seulement là où regarde la caméra.

## Décision

Option 3. `bun run creatures:gen` dessine `public/assets/gen/crowd.png` (`src/core/art/crowd.ts`, 35 ko) : douze espèces, quatre directions, le pas, et la même avec un ofuda sous les pétales ou la mousse. `src/scenes/CrowdSight.ts` les pose, d'après `data/crowds.ts` et le `crowds` de chaque année.

## Conséquences

- La planche ne se charge que dans une zone qui a une foule cette année-là : rien de plus au premier chargement.
- Une foule ne respire pas, ne parle pas et ne se combat pas. Une créature qui doit faire plus redevient un personnage, posé à sa place.
- Une nouvelle espèce dans les foules : une ligne dans `CROWD_KINDS`, puis `bun run creatures:gen`.
- Le vrai coût sur un GPU intégré reste à vérifier sur une machine (#119).
