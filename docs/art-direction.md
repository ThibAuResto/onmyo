# Planche de direction artistique

> Décidée le 2026-11-19 (#131). La décision fait foi dans [GAME_DESIGN.md §9.1](../GAME_DESIGN.md#91-visuel). Cette planche la traduit pour les dessins en code (ADR 0011).
> Aucune image n'est copiée ici : les références sont décrites, à regarder à la source.

## En une phrase
Un merveilleux chaud, façon Ghibli, qui s'assombrit avec les années. La lune et le papier font l'identité, l'étoile de Seimei fait le pouvoir.

## Références

| Référence | Ce qu'on prend | Ce qu'on ne prend pas |
|---|---|---|
| *Le Voyage de Chihiro* (Ghibli, 2001) | Les esprits, les lanternes, un merveilleux qui peut inquiéter | Les personnages, les lieux précis |
| *Ōkami* (Clover Studio, 2006) | Les motifs à l'encre, la magie au pinceau | Le cel-shading 3D, les personnages |
| Estampes de **Kawase Hasui** (shin-hanga, 1920–1950) | Nuits bleues, neige, lanternes chaudes : la palette de nuit | — |
| *Sea of Stars* (Sabotage, 2023) | Pixel art moderne, éclairage dynamique, interface propre | Le style de ses personnages |
| *Harry Potter*, **trope seulement** | Vie d'internat, grande salle chaleureuse, confréries | Tout le visuel : château, blasons, couleurs de maison, noms (§2) |
| Pokémon HG/SS | La lisibilité : contours nets, couleurs franches | Tout le reste (§2) |

## Motifs

| Motif | Rôle | Où |
|---|---|---|
| **Lune** (Tsukikage) | Identité | Décor (ciel, reflets, vitraux), écran titre, sceau d'interface |
| **Papier** : ofuda, shikigami | Identité | Interface (fond washi, dialogue en bande d'ofuda), effets (ofuda qui volent) |
| **Étoile de Seimei**, yin-yang | Pouvoir, **magie seulement** | Cercles de sort, effets de capture. Jamais en décor ni en interface |

## Palette maîtresse (base à ajuster)

![Palette maîtresse](art-direction-palette.svg)

32 couleurs de base, complétées par les peaux, les cheveux et quelques tissus des personnages (`data/palette.ts`, #233).

| Famille | Couleurs |
|---|---|
| **Indigo nuit** | `#1b1f3b` `#2a3160` `#3d4a8a` `#6474b8` |
| **Vermillon** | `#8c1c13` `#c23b22` `#e2553a` `#f08a5d` |
| **Crème washi** | `#f4ead5` `#e6d6b3` `#c9b48a` |
| **Or de lune** | `#f6d77a` `#e0b04a` `#a87a2c` |
| Encre, blanc | `#121018` `#fbf8f0` |
| Vert mousse | `#1f3a2b` `#2f5a3a` `#4f8a4b` `#8cbf5f` `#c4e08a` |
| Gris pierre | `#2b2b30` `#4a4a52` `#75757f` `#a8a8b0` |
| Bois, terre | `#3b2418` `#6b4226` `#9c6b3f` `#c99a64` |
| Eau, ciel | `#2d6f8e` `#5fa8c8` `#a9dcec` |

- **Jour/nuit** : par la lumière seulement, pas de seconde palette. Toute lumière a une source visible.
- **Les années** : un filtre de couleur global par année. Année 1 chaude et vive. Année 7 froide et éteinte, avec un vermillon qui tire vers le sang. On ne redessine rien.

## Effets de magie
Encre et papier : traits de pinceau, ofuda qui volent, étoile de Seimei tracée au sol. Une lueur légère accompagne l'effet, et elle compte comme une source de lumière.

Le sorcier lance ses sorts au **pinceau et à l'ofuda**, jamais à la baguette ([spells.md](spells.md), #22).

## Typographie

| Usage | Police | Licence |
|---|---|---|
| Titres | **Shippori Mincho** (serif japonaise, pinceau fin) | OFL, Google Fonts |
| Texte, chiffres | **Zen Maru Gothic** (arrondie ; chiffres rendus à largeur fixe par `fonts:subset`, ADR 0009) | OFL, Google Fonts |

Vectorielles, sous-ensemble latin (FR et EN), plus les kanji des types dans Shippori Mincho (ADR 0009).

## Interface : papier posé sur le monde

| Élément | Règle | Valeur |
|---|---|---|
| Fond | Papier washi | `#f4ead5` |
| Liseré | Trait d'encre fin | `#121018` |
| Ombre | Courte et douce | encre à environ 40 % |
| Coins | Droits, un petit sceau | accent de l'année |
| Dialogue | Bande d'ofuda | — |

L'interface ne s'assombrit pas avec les années. Seul l'accent change :

| Moment | Accent |
|---|---|
| Année 1 | Vermillon `#c23b22` |
| Année 7 | Rouge sombre `#8c1c13` |
| Fin lumière | Or de lune `#f6d77a` |
| Fin ténèbres | Indigo noir `#1b1f3b` |

Le détail des écrans (dialogue, combat, sauvegarde) et le rendu des badges de type sont décidés dans [GAME_DESIGN.md §9.1](../GAME_DESIGN.md#91-visuel), « Interface : les écrans » (#130).
