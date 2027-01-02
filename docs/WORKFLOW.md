# Méthode de travail — onmyo

Le but : qu'à tout moment, n'importe quelle session Claude (ou toi, après 3 semaines de pause) sache **quoi faire, pourquoi, et quand c'est fini**, sans relire l'historique.

## 1. Trois niveaux, un seul endroit chacun

| Niveau | Question | Où ça vit | Change… |
|---|---|---|---|
| **Vision** | Quel jeu fait-on ? | [GAME_DESIGN.md](../GAME_DESIGN.md) | rarement, avec accord explicite |
| **Décisions techniques** | Pourquoi ce choix ? | [docs/decisions/](decisions/) (ADR) | une fois par décision, jamais réécrit |
| **Plan** | Qu'est-ce qui reste à faire ? | **GitHub** : milestones + issues | en continu |
| **Exécution** | Qu'est-ce que je fais là, maintenant ? | une session Claude = une issue = une branche = une PR | chaque session |
| **Règles pour Claude** | Comment Claude doit travailler | [CLAUDE.md](../CLAUDE.md) | quand une règle manque |

Règle d'or : **une information n'existe qu'à un seul endroit**. Pas de Notion, pas de TODO dans un fichier Markdown, pas de liste dans une conversation. (Pourquoi : [ADR 0001](decisions/0001-work-tracking-on-github.md).)

## 2. Le plan sur GitHub

- **Milestones** = les jalons de GAME_DESIGN.md §11 (`Jalon 0`, `Jalon 1`) + `Plus tard` (tout ce qui n'est pas pour le jalon en cours).
- **Issues** : une issue = un livrable **jouable ou testable**, faisable en 1 à 3 sessions. Plus gros → on découpe.
- **Labels**

  | Label | Sens |
  |---|---|
  | `feat` / `bug` / `chore` | nature du travail de code |
  | `spike` | expérience à durée limitée, le livrable est une conclusion |
  | `design` | question de game design à trancher (pas de code) |
  | `idea` | idée parquée, **non triée** : on n'y touche pas avant le tri |
  | `needs-user` | bloqué tant que tu n'as pas fourni quelque chose (assets, choix…) |

- Voir où on en est : `gh issue list --milestone "<jalon en cours>"` (son nom est dans CLAUDE.md), ou l'onglet Milestones du dépôt.

## 3. La boucle d'une session

```
/task-start <n°>   → part de main à jour, lit l'issue, crée la branche, propose un plan
   (tu valides)
   code + tests     → toute idée hors périmètre → /idea (parquée, pas faite)
/task-ship         → tests, typecheck, build, vérif navigateur, commit, PR vers main « Closes #n »
/ship              → relit la PR, corrige, surveille CI et commentaires jusqu'au merge (ne merge pas)
   (tu relis la PR, tu merges en squash)
/clear             → session suivante, contexte propre
```

### Branches et versions

```
feat/3-tiled-map ──squash──▶ main ──Promote──▶ v0.7.0-rc.1 ──Promote──▶ v0.7.0
   (une par issue)          intégration            qlt                    prod
```

| Environnement | Ce qui y est | Comment on y entre |
|---|---|---|
| intégration | la branche `main`, **branche par défaut** (les `Closes #n` ferment l'issue ici) | PR d'issue, squash |
| qualité | une version à essayer en conditions réelles, `v0.7.0-rc.1` | bouton **Promote**, à la main |
| prod | la version publiée, `v0.7.0` | bouton **Promote**, à la main |

- `main` est protégée par un ruleset GitHub, **sans exception (admin compris)** : ni push direct, ni force-push, ni suppression. On n'y entre que par une PR, en **squash**.
- Les branches d'issue sont **supprimées automatiquement** sur GitHub au merge. En local : `git switch main && git pull --prune && git branch -D <branche>`.

### Promouvoir (ADR 0018)

Onglet **Actions → Promote → Run workflow**, puis la cible :

| Cible | Tag laissé vide | Avec un tag |
|---|---|---|
| `qlt` | le dernier commit de `main`, si sa CI est verte → `v0.7.0-rc.1`, puis `rc.2`… | revient à cette version |
| `prod` | la dernière version essayée sur `qlt` → `v0.7.0`, les mêmes fichiers | `v0.6.0` : y revient ; `v0.7.0-rc.1` : sort celle-là plutôt que la dernière |

- Le numéro avance tout seul : après `v0.7.0` vient `v0.8.0-rc.1`. Pour un autre, le taper dans le champ du numéro, en passant sur `qlt`.
- En ligne de commande : `gh workflow run promote.yml -f target=qlt`.
- Le tag est posé **après** la mise en ligne. En poser un à la main ne met rien en ligne.
- Chaque version garde ses fichiers dans l'onglet **Releases**.

### CI et déploiement (ADR 0003)

Workflow `.github/workflows/ci.yml` :
- **`check`** sur chaque PR et chaque push vers `main` : install, typecheck, lint, test, build. Le résumé du run donne deux poids : `dist/` en entier, sans limite, et le **premier chargement** (page, code, polices, titre, port, musique), qui fait échouer le check au-delà de 10 Mo (GAME_DESIGN.md §10.3, #349). Il se mesure aussi en local : `bunx vite build && bun scripts/first-load.ts`. Les listes viennent de `src/story/files.ts`, que lisent aussi les scènes. Un nouveau dessin de personnage ou de créature se range dans son année (`SHEET_YEARS`, `data/characters.ts`) : il ne se charge pas avant. Promote refuse un commit dont la CI n'est pas verte.
- **`deploy`** sur push seulement (donc à chaque merge), après `check` : envoi de `dist/` (et de `functions/`, sauf pour la prod) sur Cloudflare Pages, projet `onmyo`. Promote passe par le même `.github/workflows/deploy.yml`.

| Environnement | Nom pour Cloudflare | URL |
|---|---|---|
| intégration | `intg` | https://intg.onmyo-cms.pages.dev |
| qualité | `qlt` | https://qlt.onmyo-cms.pages.dev |
| prod | `main` | https://onmyo-cms.pages.dev |

`intg` et `qlt` demandent un **mot de passe** (#34, `functions/_middleware.ts` ; tout fichier de ce dossier devient une route, son test est donc dans `scripts/`), sans nom d'utilisateur à respecter. Il est rangé dans Cloudflare, jamais dans le dépôt : projet `onmyo` → *Settings → Variables and Secrets*, environnement **Preview**, secret `PREVIEW_PASSWORD`. Un nouveau mot de passe ne vaut qu'à partir du déploiement suivant. Sans mot de passe réglé, le site reste fermé ; et le déploiement échoue si le site s'ouvre sans rien demander.

Réglages faits une fois, à la main :
- Cloudflare : projet Pages `onmyo` en *Direct Upload*, branche de production `main`, sous-domaine `onmyo-cms.pages.dev` (`onmyo.pages.dev` était pris). Token d'API limité au compte perso, avec la permission « Cloudflare Pages: Edit ».
- Cloudflare, *Settings → Runtime → Fail open / closed* : **Fail closed**. Sinon, une fois les 100 000 requêtes gratuites du jour passées, Cloudflare servirait `intg` et `qlt` sans demander le mot de passe.
- GitHub, *Settings → Secrets and variables → Actions* : `CLOUDFLARE_API_TOKEN` et `CLOUDFLARE_ACCOUNT_ID`.
- GitHub, *Settings → Rules → Rulesets* : un ruleset de **tags** sur `v*`, avec « Restrict updates » et « Restrict deletions » : un tag ne change plus de commit. Ne pas cocher « Restrict creations », Promote ne pourrait plus en poser.

- **Une issue par session.** Quand l'issue est mergée, on repart d'un contexte vide (`/clear` ou nouvelle session). Le contexte utile est dans le dépôt, pas dans la conversation.
- **Plan mode** (Shift+Tab) pour les issues structurantes (combat, sauvegarde, architecture des données).
- **Sessions en parallèle** : seulement pour des issues **sans fichier commun** (ex. le thème musical pendant le combat), chacune dans son worktree.

## 4. Les rituels (courts)

- **Début de jalon** : on découpe le jalon en issues, avec critères d'acceptation. C'est le seul moment où on planifie en gros.
- **Tri des idées** (~ chaque semaine, 10 min) : `gh issue list --label idea`. Chaque idée → jalon en cours (rare), `Plus tard`, ou fermée.
- **Fin de jalon** : bilan dans GAME_DESIGN.md, décisions reportées tranchées, ADR si besoin, puis découpage du jalon suivant.

## 5. Questions de game design (§12)

Elles sont en issues `design` dans le milestone `Jalon 1`. Pour en trancher une : session dédiée, skill `/grilling` pour se faire challenger, et la réponse est écrite **dans GAME_DESIGN.md** (l'issue est fermée par la PR qui modifie le doc).

## 6. Outils Claude retenus

| Outil | Usage |
|---|---|
| **Skills Phaser officiels** (`.claude/skills/`, Phaser 4.2.1) | à lire **avant Context7** pour l'API Phaser : `scenes`, `tilemaps`, `input-keyboard-mouse-touch`, `cameras`, `loading-assets`, `sprites-and-images`, `animations`, `tweens`, `text-and-bitmaptext`, `audio-and-sound`, `v4-new-features`. |
| **Skills de métier** (`.claude/skills/`) | `game-feel`, `save-systems`, `dialogue-systems`, `game-ui-ux`, `level-design` : des conseils, GAME_DESIGN.md reste la référence. `vitest` pour les tests. Sources, licences et écarts au projet : [`.claude/skills/SOURCES.md`](../.claude/skills/SOURCES.md). |
| **Context7** (MCP, déjà installé) | doc à jour de Vite, Tiled, et des sujets Phaser qu'aucun skill ne couvre. Ne pas coder de mémoire. |
| **Navigateur intégré** / **Playwright** (déjà installés) | lancer le jeu, capture d'écran, lire la console, mesurer les fps. |
| **Skills du projet** (`.claude/skills/`) | `/task-start`, `/task-ship`, `/idea`. |
| **mattpocock-skills** (déjà installés) | `/grilling` pour les questions de design, `/tdd` pour la logique pure (dégâts, morale, sauvegarde). |
| **`gh`** | issues, PR, milestones, déploiement. |

Écartés pour l'instant : **Notion** (double source de vérité, voir ADR 0001) et **Graphify** (utile sur une grosse base de code inconnue ; ici le code est neuf et CLAUDE.md + une architecture claire suffisent — à reconsidérer au-delà de ~20 000 lignes).
