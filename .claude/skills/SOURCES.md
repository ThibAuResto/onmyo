# Skills tiers : sources et licences

Skills copiés tels quels depuis leur dépôt d'origine (issue #169). **Aucun fichier n'est modifié** : pour les mettre à jour, on les retélécharge au nouveau commit et on met à jour ce tableau. Les textes de licence sont dans [`LICENSES/`](LICENSES/).

Chaque skill a été lu en entier avant d'être commité. Il n'y a que du Markdown, sans aucun script.

| Skills | Dépôt | Chemin d'origine | Commit | Licence |
|---|---|---|---|---|
| `tilemaps`, `scenes`, `input-keyboard-mouse-touch`, `cameras`, `loading-assets`, `sprites-and-images`, `animations`, `tweens`, `text-and-bitmaptext`, `audio-and-sound`, `v4-new-features` | [phaserjs/phaser](https://github.com/phaserjs/phaser) | `skills/<nom>/` | `02d8931b626d9764c133cbb3fbf99966c03c757c` (`master`, `package.json` en 4.2.1). Les fichiers sont identiques au tag `v4.2.1`. | MIT ([texte](LICENSES/phaser-MIT.txt)) |
| `game-feel`, `save-systems`, `dialogue-systems`, `game-ui-ux`, `level-design` | [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | `skills/disciplines/<nom>/` | `c6ca6c41c839b68319ffc08430b99ab768debc32` | Apache-2.0 ([texte](LICENSES/awesome-gamedev-agent-skills-Apache-2.0.txt), [NOTICE](LICENSES/awesome-gamedev-agent-skills-NOTICE.txt)) |
| `vitest` | [antfu/skills](https://github.com/antfu/skills) | `skills/vitest/` | `4a6bb39e7b45e26402eb215393c51ccf5df1ca4c` (écrit d'après Vitest 5.1.0-beta.1, voir `vitest/GENERATION.md`) | MIT ([texte](LICENSES/antfu-skills-MIT.txt)) |
| `pixelfx` | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) | `skills/pixelfx/` | `5294518ce7c72e48b6100a744596e0acf57f2826` (0.3.1) | MIT ([texte](LICENSES/pixelfx-MIT.txt), [NOTICE](LICENSES/pixelfx-NOTICE.txt)) |

## Écartés à la lecture

- **`rpg`** (gamedev-skills) : sa table de formules propose la courbe d'XP d'un jeu Pokémon comme défaut. Or CLAUDE.md interdit les formules Pokémon (GAME_DESIGN.md §2).

## Ce que le projet impose aux skills

Ces skills sont des conseils généraux. Quand ils divergent du projet, **le projet prime** :

- **Input** : les exemples Phaser lisent les touches dans la scène (`createCursorKeys`, `addKey`). Chez nous, seule la couche d'input le fait, et les scènes ne lisent que des actions (GAME_DESIGN.md §10.2).
- **i18n** : les exemples écrivent du texte en dur (`'Score: 0'`). Chez nous, tout texte joueur passe par l'i18n (§10.4).
- **bun** : les commandes `npm i -D …` du skill `vitest` deviennent `bun add -d …`.
- **Interface** (`game-ui-ux`) : le repère est 640×360 en zoom entier (ADR 0005), pas 1920×1080. Les tailles de texte sont fixées dans GAME_DESIGN.md §9.1.
- **Sauvegarde** (`save-systems`) : 3 emplacements dans IndexedDB, avec sauvegarde auto dans l'emplacement en cours (§10.5). Pas de fichiers `.bak` ni d'emplacement dédié à l'autosave. Le versionnage et les migrations restent valables.
- **Effets** (`pixelfx`) : le skill travaille dans une copie du dépôt, à cloner **à côté** du projet, au commit du tableau. Chez nous, on ne copie que les effets utilisés dans `scripts/vendor/pixelfx/`, sans les modifier, et on passe par `data/effects.ts` et `bun run effects:gen` (ADR 0014) : nos couleurs, nos motifs (fantasy japonaise), jamais son JavaScript dans le jeu. **On ignore sa partie 5** (« Publish it on Patch ») : ni installation de `pch`, ni publication. Sa police Patch Pixel n'est pas sous licence MIT : on ne la copie pas.
- **Exemples Godot ou Unity** (gamedev-skills) : on n'en garde que l'idée, et on l'écrit en TypeScript avec Phaser.

## Liens morts

Les skills Phaser renvoient à des skills voisins non installés (`game-setup-and-config`, `events-system`, `filters-and-postfx`, `game-object-components`, `physics-arcade`, `v3-to-v4-migration`). Pour ces sujets, on passe par Context7.
