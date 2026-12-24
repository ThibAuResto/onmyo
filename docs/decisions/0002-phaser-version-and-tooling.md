# ADR 0002 — Phaser 4, bun et outillage du socle
- **Date** : 2026-11-16
- **Statut** : accepté

## Contexte
GAME_DESIGN.md §10.1 fixe Phaser + TypeScript + Vite, mais laisse la version de Phaser à vérifier à l'installation. Au 2026-11-16, npm propose :
- `phaser@3.90.0` (mai 2025), dernière de la branche 3 ;
- `phaser@4.2.1` (juillet 2026), `latest`, stable depuis la 4.0.0 d'avril 2026.

Besoins du Jalon 0 qui pèsent : pixel art net, cartes Tiled, **lumières dynamiques** (§10.3, issue #8), TypeScript strict.

## Options
1. **Phaser 3.90** : très documentée, beaucoup d'exemples en ligne. Mais branche en fin de vie, et les lumières passent par un pipeline (`setPipeline('Light2D')`).
2. **Phaser 4.2** : branche active. Lumières par `setLighting(true)` sur sprites et couches de tilemap, lumières avec un `z` explicite. Guide pixel art officiel (`render.pixelArt`). Docs v4 disponibles dans Context7 (`/phaserjs/phaser/v4.2.1`). Moins d'exemples tiers, et `roundPixels` vaut `false` par défaut (couvert par `pixelArt: true`).

## Décision
- **Phaser 4.2.1**, version exacte épinglée.
- **bun** comme gestionnaire de paquets et lanceur de scripts (demande de l'utilisateur), **Vite** reste le bundler et le serveur de dev.
- **TypeScript 6.0** (`~6.0`), pas 7 : typescript-eslint 8 exige `typescript <6.1`.
- **Vitest** pour la logique pure, **ESLint** (flat config, `typescript-eslint` strict) et **Prettier**.
- Résolution de base **320×180**, affichée en **zoom entier** (le plus grand qui tient dans la fenêtre, au moins 1), recalculé au redimensionnement.

## Conséquences
- Toute API Phaser se vérifie dans Context7 sur la doc **v4**, pas dans les exemples v3 du web. *Amendé (#169)* : les skills Phaser officiels de `.claude/skills/` passent avant Context7.
- Monter en TypeScript 7 attendra un typescript-eslint compatible.
- Arborescence : `src/` = moteur (scènes, logique pure dans `src/core/`), `data/` = données du jeu, `public/assets/` = assets traités.
