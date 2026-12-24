# Table des types

> Décidée le 2026-11-20 (#21). Résumé dans [GAME_DESIGN.md §5.2](../GAME_DESIGN.md). Les données vivent dans `data/combat/types.ts` (`TYPE_CHART`) et `data/combat/creatures.ts` (`COMBAT_RULES`), et les règles ci-dessous sont testées dans `src/core/combat/typeChart.test.ts`.

## L'idée : deux cercles

Les 8 types forment **deux cercles**. Entre les deux cercles, tout est **neutre**.

- **Le cercle de la nature** : 火 Feu, 水 Eau, 森 Forêt, 風 Vent, 岩 Roche. Il se dessine en **pentagramme**, l'étoile à cinq branches de l'onmyōdō (le sceau d'Abe no Seimei). Chaque paire a un vainqueur. Chaque type en bat 2 et perd contre 2.
- **Le cercle de l'âme** : 霊 Esprit, 光 Lumière, 闇 Ténèbres. Il tourne en **cycle**, d'après le mythe d'Ama-no-Iwato (*Kojiki*, 712). Chaque type en bat 1 et perd contre 1.

Pourquoi deux cercles : la table tient en une image, chaque type a autant de forces que de faiblesses dans son cercle, et l'équité entre les shiki en découle (voir plus bas).

## Les liens

« A > B » : une attaque de type A est **efficace** contre une créature de type B, et une attaque de type B est **peu efficace** contre une créature de type A.

### Cercle de la nature

Le tour du pentagone, puis les pointes de l'étoile :

```
Tour :    Feu > Forêt > Vent > Roche > Eau > Feu
Étoile :  Feu > Roche > Forêt > Eau > Vent > Feu
```

| Lien | Pour s'en souvenir |
|---|---|
| Feu > Forêt | Le feu dévore le bois. *Triangle des espèces de confrérie, déjà décidé (§4.1).* |
| Forêt > Eau | Les racines boivent l'eau. *Triangle.* |
| Eau > Feu | L'eau éteint le feu. C'est aussi le gogyō (水剋火). *Triangle.* |
| Roche > Eau | La terre endigue l'eau : le gogyō (土剋水). |
| Roche > Forêt | Rien ne pousse sur la pierre nue. |
| Feu > Roche | Le feu fait éclater la pierre. |
| Vent > Feu | Le vent souffle la flamme, comme la mèche qu'on éteint après chaque conte d'un *hyakumonogatari*. |
| Vent > Roche | Le vent use la pierre. |
| Forêt > Vent | La forêt brise le vent : les *bōfūrin* (防風林), forêts plantées contre le vent au Japon. |
| Eau > Vent | La pluie couche le vent. |

Le triangle des confréries ne suit pas le gogyō : pour le gogyō, le bois nourrit le feu au lieu de le perdre, et c'est le bois qui domine la terre. On garde le triangle tel quel (§5.2) : la table est inspirée du folklore, elle n'en est pas une copie. La colonne de droite donne des **moyens de retenir**, pas des sources : seuls le gogyō, les *bōfūrin* et le *hyakumonogatari* sont des faits.

### Cercle de l'âme

```
Ténèbres > Lumière > Esprit > Ténèbres
```

| Lien | Le mythe d'Iwato |
|---|---|
| Ténèbres > Lumière | Amaterasu se cache dans la grotte : le noir tombe sur le monde. |
| Esprit > Ténèbres | Les kami dansent devant la grotte et ramènent le jour. |
| Lumière > Esprit | La lumière purifie (*harae*). |

Conséquence voulue : une créature liée qui bascule en Ténèbres (§6) est forte contre la légendaire, qui est Lumière. C'est le geste des fondateurs, qui l'ont liée.

### La table complète

Ligne = type de l'attaque, colonne = type de la créature touchée. ▲ efficace, ▽ peu efficace, · neutre.

| | Feu | Eau | Forêt | Vent | Roche | Esprit | Lumière | Ténèbres |
|---|---|---|---|---|---|---|---|---|
| **Feu** | · | ▽ | ▲ | ▽ | ▲ | · | · | · |
| **Eau** | ▲ | · | ▽ | ▲ | ▽ | · | · | · |
| **Forêt** | ▽ | ▲ | · | ▲ | ▽ | · | · | · |
| **Vent** | ▲ | ▽ | ▽ | · | ▲ | · | · | · |
| **Roche** | ▽ | ▲ | ▲ | ▽ | · | · | · | · |
| **Esprit** | · | · | · | · | · | · | ▽ | ▲ |
| **Lumière** | · | · | · | · | · | ▲ | · | ▽ |
| **Ténèbres** | · | · | · | · | · | ▽ | ▲ | · |

## Les multiplicateurs

- **Efficace : ×1,5.** Autant qu'un geste réussi (§7) : le type et l'adresse pèsent pareil.
- **Peu efficace : ×⅔**, l'inverse exact : un coup efficace et un coup peu efficace s'annulent.
- **Neutre : ×1.**
- **Pas d'immunité** (jamais ×0), pas de résistance au même type, pas de lien à sens unique. Le modèle ne connaît qu'une relation, « A bat B », et son inverse.

## L'équité entre les shiki

**Règle** : aucun type de shiki (Feu, Eau, Forêt) n'a d'avantage sur un autre face à ce que rencontre l'année 1, à savoir Hayute (Vent), Iwabe (Roche) et le yōkai égaré (Ténèbres) ([`bestiary.md`](bestiary.md)).

| Shiki | Contre Vent | Contre Roche | Contre Ténèbres |
|---|---|---|---|
| Feu | ▽ | ▲ | · |
| Eau | ▲ | ▽ | · |
| Forêt | ▲ | ▽ | · |

Chaque shiki bat une des deux sauvages, perd contre l'autre, et reste neutre contre le yōkai égaré. La règle ne compte que le type des espèces : les attaques et leurs stats sont fixées dans #114 (table du [bestiaire](bestiary.md)), et un test vérifie que chaque shiki bat les deux sauvages de rang 1.

## Ce qu'on évite (§2)

Rien de la table de Pokémon : ni ses 18 types, ni ses relations, ni ses immunités. Les liens de Roche et de Vent ne reprennent aucun lien de Roche ou de Vol, plusieurs vont même en sens inverse. Pour l'âme, les Ténèbres battent la Lumière et l'Esprit bat les Ténèbres, à l'inverse des liens Fée/Ténèbres/Spectre. Seul le triangle Feu/Eau/Forêt rappelle le genre, et il était déjà décidé.

## Plus tard

- Montrer la table au joueur, par exemple dans un cours d'année 1 qui dessine le pentagramme : #149.
- Les combos de types (V2, §7).
