# Revue 0001 : PR d'avant #39

Issue #120, novembre 2026. Fin du Jalon 0, avant le Jalon 1. La revue de #15 (GAME_DESIGN.md §11) laissait de côté les PR d'avant #39.

## Périmètre

On a relu le code tel qu'il est aujourd'hui sur `intg`, pas les diffs d'origine. Méthode : `/code-review` niveau high, en trois lots.

| Lot | PR d'origine | Fichiers |
|---|---|---|
| Input | #35 | `src/core/input/`, `src/input/`, `data/input/keyboard.json` |
| Déplacement et carte | #36, #37 | `src/core/movement/`, `src/scenes/WorldScene.ts` (déplacement, familier, interaction), `scripts/import-ninja.ts` |
| Socle et CI | #31, #32, #33 | `src/main.ts`, `src/config.ts`, `src/core/scale.ts`, `vite.config.ts`, `eslint.config.js`, `.github/workflows/` |

Hors périmètre :
- `BootScene.ts`, supprimé depuis.
- Les docs et les skills.
- Les parties de `WorldScene` revues avec #43 (PNJ et dialogue, voir #65 et #69).

## Constats

| Issue | Type | Constat |
|---|---|---|
| #122 | bug | Ctrl/Cmd/Alt + une touche mappée déclenche l'action et bloque le raccourci du navigateur (Ctrl+F, Ctrl+L). Une touche encore tenue au retour du focus est perdue. |
| #123 | bug | Confirmer + menu dans la même frame ouvrent deux fenêtres. Un PNJ et une créature sur la même case lancent dialogue et combat ensemble. |
| #124 | bug | Le canevas n'est pas recalculé quand `devicePixelRatio` change sans `resize` (changement d'écran). |
| #125 | chore | Nettoyages input, déplacement et import. Surtout `Follower`, qui recopie `GridMover` : à régler avant #75 (grille 32×32). |
| #126 | chore | Lint sans types (pas de `no-floating-promises`), typecheck lancé deux fois en CI, budget de poids qui mesure tout `dist/`. |
| #50 (commentaire) | note | Les touches sont liées par position physique : sur AZERTY, `KeyM` est la touche marquée « , ». Le tutoriel des touches doit en tenir compte. |

## Vérifié, rien à signaler

- `ActionState` : un appui plus court qu'une frame est gardé, une action tenue par deux touches reste enfoncée, et les arêtes sont datées par l'heure de l'événement.
- Même horloge partout : `event.timeStamp`, `performance.now()` et le `time` de Phaser viennent tous de `performance.now()`.
- `GridMover` : un pas commencé finit toujours sur une case, et le reste de distance enchaîne le pas suivant sans dérive.
- `Follower` : il ne marche que sur les cases du joueur, et il se téléporte quand la case visée n'est pas voisine.
- `openSaves` : si IndexedDB ne répond pas, on passe en mémoire, et le `await` de premier niveau ne bloque jamais le démarrage.
- `promote.yml` : il n'ouvre la PR qu'une fois, et le check exigé est déjà vert sur le commit de tête.
