# Prompt — Lancement du Jalon 0 de `onmyo`

> Colle tout ce qui suit dans une nouvelle conversation Claude Code, ouverte dans le dossier `onmyo`.

---

Tu démarres le **Jalon 0** du projet `onmyo`, un RPG 2D en vue de dessus jouable dans le navigateur, dans l'esthétique Pokémon DS en version moderne.

## Contexte

- **Lis d'abord [GAME_DESIGN.md](../../GAME_DESIGN.md) en entier.** C'est la référence de toutes les décisions. Ne rediscute pas une décision qui y est déjà prise. Si quelque chose manque ou se contredit, demande-moi.
- **Le dépôt ne contient encore que la doc et l'outillage** (CLAUDE.md, docs/, skills `.claude/skills/`) : pas encore de code ni de `package.json`.
- **Qui je suis** : ingénieur logiciel, à l'aise en code, débutant complet en graphisme. Je travaille seul avec toi. Réponds-moi en **français**. Le code, les noms de fichiers et les commits sont en **anglais**.
- **Environnement** : le projet est dans **WSL (Ubuntu 20.04)**, sous `/home/thib/projects/onmyo`. Lance node, npm et git côté WSL. Vérifie d'abord la version de Node disponible.

## Objectif du Jalon 0

Il s'agit d'une **tranche technique**, pas de contenu. Le but est d'éliminer les risques (moteur, performance, ressenti du combat, pipeline d'art) avant d'investir dans le contenu. Les graphismes sont **provisoires**.

**Le jalon est terminé quand tout ceci fonctionne sur une URL GitHub Pages :**

1. **Carte** : un extérieur dessiné dans **Tiled** (export JSON), le **familier qui suit le joueur**, et l'entrée dans un bâtiment (transition de scène vers un intérieur).
2. **Dialogue** : un PNJ qui parle, avec **bascule FR/EN en direct**. Tous les textes sont dans des fichiers de traduction, jamais en dur dans le code.
3. **Éclairage** : un **cycle jour/nuit** et **5 à 10 lumières** (lanternes), **mesuré à 60 fps** sur un GPU intégré. Affiche un compteur de fps en mode debug.
4. **Combat au tour par tour** : le familier contre une créature sauvage.
   - **2 attaques**, chacune avec un **geste de timing** différent (appui au bon moment, maintenir puis relâcher, ou courte séquence de touches). Un geste réussi amplifie l'attaque.
   - **Un timing en défense**, qui réduit les dégâts.
   - **Les deux méthodes de capture**, *apprivoiser* (lumière) et *lier par sortilège* (ténèbres), lancées par le sorcier à son tour. Elles font bouger une **jauge de morale cachée** (visible en debug).
5. **Sauvegarde** : auto à chaque changement de zone et après chaque combat, **3 emplacements dans IndexedDB**, **export et import d'un fichier**. Recharger la page doit faire retrouver la partie.
6. **Input** : une **couche d'actions abstraite** (`confirm`, `cancel`, `up`, `down`, `left`, `right`, `menu`…). Aucune scène ne lit une touche directement. Clavier seulement pour l'instant, mais la manette et le tactile doivent pouvoir se brancher sans toucher aux scènes.
7. **Tests de production** :
   - **Pipeline IA d'art** : un script de nettoyage (réduction en 16×16 au plus proche voisin, réduction à une palette, détourage) appliqué à **une créature** et à **un petit morceau de tileset** (herbe, chemin, mur) générés par IA. Je fournirai les images sources, générées avec un outil gratuit. Intègre le résultat en jeu.
   - **Test musique** : compose **un thème chiptune court en code** (Web Audio API, ou MIDI/tracker joué dans le navigateur), dans un style japonisant (gammes pentatoniques, sonorités koto, shakuhachi, taiko). Je le comparerai à un thème que je générerai avec Gemini.
   - **Bruitages** : quelques sons générés de façon procédurale (style sfxr) pour le menu, une attaque réussie et la capture.

**Hors périmètre** : les vrais graphismes, l'histoire, les menus complets, la manette, le mobile, la répartition et les confréries, et plus d'une créature sauvage.

## Contraintes techniques (rappel de GAME_DESIGN.md §10)

- **Pile** : **Phaser** en **TypeScript strict**, avec **Vite**, et **Tiled** pour les cartes. **Vérifie la version stable actuelle de Phaser** (3.x ou 4) avant d'installer, et dis-moi laquelle tu prends et pourquoi.
- **Pixel art** : tiles de **16×16**, rendu agrandi en nearest-neighbor, `pixelArt: true`, pas de flou ni de demi-pixels.
- **Performance** : 60 fps garantis, réglage de limite **30 / 60 / sans limite**, **logique indépendante du framerate** (pas de temps fixe ou delta time), premier chargement **de moins de 10 Mo**, textures en atlas, nombre de lumières dynamiques limité.
- **Architecture** : sépare les **données** (cartes, créatures, attaques, dialogues, traductions) du **moteur**, pour pouvoir ajouter des années et des régions plus tard sans réécrire le code. Les créatures et les attaques se définissent en données (JSON ou TS typé).
- **Types** : les 8 types sont définis dès maintenant en données, même si seuls 2 ou 3 servent au Jalon 0 : Feu, Eau, Forêt, Vent, Roche, Esprit, Lumière, Ténèbres. Chacun a un kanji (火 水 森 風 岩 霊 光 闇) et une couleur.
- **Tests** : mets en place des tests unitaires (Vitest) pour la logique pure : calcul des dégâts, jauge de morale, sérialisation de la sauvegarde, couche d'input.

## Graphismes provisoires

- Utilise le pack **Ninja Adventure** de Pixel-boy & AAA (itch.io, **CC0**, 16×16).
- **Ne le télécharge pas toi-même** : dis-moi quand il te le faut, je le téléchargerai et le placerai dans le dossier que tu m'indiqueras.
- **Règle de licence absolue** : les sprites d'un pack ne servent **jamais** d'entrée à une IA générative. Seuls notre palette et des descriptions textuelles peuvent servir.

## Garde-fous de propriété intellectuelle

Rien qui vienne de Harry Potter ni de Pokémon : pas de noms, de sprites, de formules, de créatures ni de sons de ces licences. Les noms provisoires du Jalon 0 doivent être neutres ou inventés. Le tableau complet est dans GAME_DESIGN.md §2.

## Façon de travailler

1. **Suis [docs/WORKFLOW.md](../WORKFLOW.md) et [CLAUDE.md](../../CLAUDE.md).** Le Jalon 0 est déjà découpé en issues GitHub (milestone « Jalon 0 »), dans l'ordre : socle → déploiement Pages → input → carte Tiled → familier → transition → i18n et dialogue → éclairage → combat → capture et morale → sauvegarde → tests de production → bilan.
2. **Une session = une issue** : `/task-start <n°>` pour commencer, `/task-ship` pour finir. Si le découpage te paraît mauvais, propose de le modifier plutôt que de le contourner.
3. **Git** : le dépôt GitHub existe déjà. Une branche et une PR par issue ; je relis et je merge.
4. **Après chaque étape**, montre-moi le résultat en lançant le jeu dans le navigateur, et vérifie toi-même en console qu'il n'y a pas d'erreur.
5. **Mets à jour GAME_DESIGN.md** si une décision change en cours de route (avec mon accord). En fin de jalon, ajoute-y les conclusions des tests de production.
6. Complète la section « Commandes » de `CLAUDE.md` dès que le socle existe (lancer, tester, builder).

## Livrables de fin de jalon

- Le jeu jouable sur GitHub Pages, avec les 7 points ci-dessus validés.
- Un court **bilan** dans GAME_DESIGN.md :
  - les fps mesurés ;
  - le poids du premier chargement ;
  - le ressenti du combat ;
  - la qualité du pipeline IA (créature contre tileset) ;
  - le résultat du test musique.
- Une **recommandation pour l'art définitif** : tout en IA, IA plus packs gratuits, ou petit achat ciblé (5 € maximum, et seulement si rien d'autre ne marche).
