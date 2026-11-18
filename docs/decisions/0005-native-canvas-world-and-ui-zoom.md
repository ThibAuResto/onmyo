# ADR 0005 — Canvas natif : le monde et l'interface ont chacun leur zoom
- **Date** : 2026-11-17
- **Statut** : accepté
- **Remplace** la ligne « résolution de base » de l'ADR 0002 (le reste de 0002 tient)

## Contexte
ADR 0002 : tout est dessiné dans un canvas de **320×180**, agrandi d'un zoom entier par le CSS. En 4K, le zoom vaut ×12 : un pixel du jeu fait 12×12 pixels d'écran, et le texte (police pixel de 9 px) ne peut pas être plus fin. Issue #76 : texte illisible en 4K.

Décision prise sur l'issue (2026-11-17) : **séparer le monde et l'interface**. Le monde reste en pixel art zoomé, l'interface est rendue plus finement. L'interface est pensée dans un repère **1920×1080**, avec une vraie police pixel lisible.

## Options
1. **Un seul canvas à la taille réelle de l'écran**, avec deux caméras : celle du monde en zoom entier, celle de l'interface avec son propre zoom entier, plus faible.
2. **Garder le canvas 320×180 pour le monde** et poser l'interface par-dessus (second canvas ou HTML). Le monde coûte toujours aussi peu, mais il faut deux rendus, deux systèmes de mise en page, et l'interface HTML ne lit plus nos actions de la même façon.
3. **Monter la base à 640×360** (#75). Le texte reste en gros pixels, et c'est lié au changement d'art du Jalon 1.

## Décision
**Option 1.**
- **Canvas** : un pixel de canvas par pixel de l'écran, `devicePixelRatio` compris (4K à 150 % : 3840×2160, pas 2560×1440). `Scale.NONE`, zoom CSS = 1 / devicePixelRatio, recalculé au redimensionnement.
- **Monde** : cadrage inchangé, **320×180 pixels du monde**, au plus grand zoom entier, centré (bandes autour). Les sprites sont posés sur des pixels entiers du monde : pas de demi-pixels, même à ×12.
- **Interface** : repère **640×360 pixels d'interface** (= 1920×1080 à ×3). Zoom entier le plus **proche** (pas le plus bas), au moins 1, dans le même cadre que le monde. L'interface est donc deux fois plus fine que le monde : ×3 en 1080p, ×6 en 4K, ×2 en 1366×768.
- **Police** : m5x7 (Daniel Linssen) remplace la police Ninja Adventure, plus lisible pour le FR et l'EN. Elle est dessinée pour **16 px** (un pixel de police = un pixel d'interface), donc toujours affichée à un multiple entier, donc nette. Son espace est assez large : on ne triple plus les espaces. Elle n'a pas de kanji : ceux des badges de type viennent d'une police système en 10 px, en attendant de les dessiner (#56).
- Calcul pur dans `src/core/scale.ts` (`screenLayout`, `canvasSize`), testé. Les scènes passent par `src/scenes/screen.ts` (`fitWorldCamera`, `fitUiCamera`, `onScreenResize`).
- **Combat** : deux caméras dans la scène, l'arène (fond, créatures) sous celle du monde, le reste sous celle de l'interface.

## Conséquences
- **Coût GPU** : le monde est rendu à la taille de l'écran (8 Mpx en 4K) au lieu de 57 600 pixels. Mesuré sans souci en 4K de nuit avec les lanternes, sur la machine de dev uniquement, pas sur un GPU intégré. Si la mesure §8 le demande, on ajoutera un plafond de qualité (ex. canvas limité à 1080p).
- Toute mise en page d'interface se fait en pixels d'interface, ancrée sur la taille réelle (`layout.ui`), pas sur 320×180. Elle se replace au redimensionnement.
- Changer encore de police ne touche que `FONT` et `TEXT_STYLE` (`src/scenes/pixelText.ts`), plus les pas de ligne s'ils changent : le canvas est déjà natif.
- m5x7 est libre d'usage, crédit apprécié : à citer dans les crédits du jeu (`public/assets/fonts/CREDITS.md`).
- La base 640×360 de #75 (grille de 32) reste à faire au Jalon 1 : elle ne change que `BASE` dans `src/scenes/screen.ts`.

## Mesures (#83, 2026-11-18)
Les 50 fps de l'iPhone 15 Pro ne venaient **pas** du canvas natif, mais du limiteur de fps de Phaser. Il comptait deux fois le temps qu'il reportait d'une image à l'autre, et l'overlay sous-estimait les fps. Corrigé par l'ADR 0006 (#47).

| Machine | Avant #47 | Après #47 |
|---|---|---|
| iPhone 15 Pro, Safari (plafonné à 60), de jour | 50 de moyenne, 40 au min | 60 de moyenne, 50 au min une fois stable (30 juste après le chargement) |
| iPhone 15 Pro, de nuit, lanternes | – | 60 de moyenne, 50 au min |
| RTX (dev), temps par image, GPU forcé à finir | – | 1,0 à 1,2 ms en 320×180 ; 1,3 à 1,5 ms en 2556×1179 ; 1,4 ms en 4K, de jour comme de nuit |

- **Décision inchangée** : pas de plafond de canvas ni de rendu du monde en 320×180. Le canvas natif coûte environ 0,3 ms sur la machine de dev.
- Le **min** est encore calculé sur le delta lissé de Phaser (#67) : les à-coups réels peuvent être plus forts. À 60 Hz, une image en retard dure 33 ms, d'où le min de 30 juste après le chargement.
- **Limite** : aucun GPU intégré mesuré (l'Intel UHD 770 du PC de dev est désactivé). À refaire dès qu'une machine est disponible.
