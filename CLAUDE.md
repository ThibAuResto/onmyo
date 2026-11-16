# onmyo — instructions pour Claude

RPG 2D jouable dans le navigateur (Phaser + TypeScript + Vite + Tiled).
- **Le quoi** : [GAME_DESIGN.md](GAME_DESIGN.md), la référence produit. Ne rediscute pas une décision qui y est prise.
- **Le comment** : [docs/WORKFLOW.md](docs/WORKFLOW.md), la méthode de travail.
- **Le pourquoi technique** : [docs/decisions/](docs/decisions/), les ADR.
- **Le quoi faire maintenant** : les issues GitHub du milestone en cours (`gh issue list --milestone "Jalon 0"`).

## Langue
- Réponds en **français**. Issues et PR en français.
- Code, noms de fichiers, branches et messages de commit en **anglais**.

## Environnement
- Le projet vit dans **WSL Ubuntu 20.04** : `/home/thib/projects/onmyo`. Node (v24) passe par nvm (chargé par .bashrc) et gh est dans ~/.local/bin (chargé par .profile) : il faut un shell login + interactif.
- **Toute commande node/npm/git/gh passe par WSL** :
  `wsl -d ubuntu-20.04 -- bash -lic "cd ~/projects/onmyo && <commande>"`
  Jamais de npm ou de git côté Windows sur ce dossier.
- Commandes du projet : *(à compléter par l'issue « socle »)* `npm run dev`, `npm test`, `npm run typecheck`, `npm run build`.

## Règles de travail (anti-dispersion)
1. **Une session = une issue.** Sans issue, on en crée une avant de coder (`/task-start`).
2. **Hors périmètre = `/idea`.** Toute idée, amélioration ou bug hors de l'issue en cours devient une issue `idea` ou `bug`. On ne l'implémente pas dans la foulée, même si c'est « rapide ».
3. **Plan avant code** pour toute issue de plus d'un fichier : propose le plan, attends le feu vert.
4. **Git** : branche `<type>/<n°>-<slug>` (ex. `feat/3-tiled-map`), commits conventionnels (`feat:`, `fix:`, `chore:`, `test:`, `docs:`), une PR par issue avec `Closes #n`, squash merge.
5. **Terminé** = critères de l'issue cochés + tests, typecheck et build verts + jeu lancé dans le navigateur sans erreur console (`/task-ship`).
6. **Une décision change** → demande d'abord, puis mets à jour GAME_DESIGN.md (produit) ou ajoute un ADR (technique) dans la même PR.
7. **Doc de librairie** : vérifie l'API Phaser (et autres libs) via Context7 plutôt que de mémoire.

## Règles du projet (non négociables)
- **Propriété intellectuelle** : rien de Harry Potter ni de Pokémon (noms, sprites, formules, créatures, sons). Voir GAME_DESIGN.md §2.
- **Licences d'art** : les sprites d'un pack ne servent **jamais** d'entrée à une IA générative. Seuls notre palette et des descriptions textuelles. Ne télécharge aucun pack : demande à l'utilisateur.
- **Données séparées du moteur** : créatures, attaques, types, cartes, dialogues et années sont des données (JSON ou TS typé), pas du code.
- **i18n** : aucun texte joueur en dur dans le code. FR et EN, bascule en direct.
- **Input** : les scènes ne lisent que des actions (`confirm`, `cancel`, `up`…), jamais une touche.
- **Performance** : 60 fps sur GPU intégré, logique indépendante du framerate (delta time), premier chargement < 10 Mo, atlas, lumières dynamiques limitées.
- **Pixel art** : tiles 16×16, `pixelArt: true`, nearest-neighbor, pas de demi-pixels.
- **TypeScript strict**, tests Vitest pour la logique pure (dégâts, morale, sauvegarde, input).
