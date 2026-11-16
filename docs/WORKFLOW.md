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

- Voir où on en est : `gh issue list --milestone "Jalon 0"`, ou l'onglet Milestones du dépôt.

## 3. La boucle d'une session

```
/task-start <n°>   → lit l'issue, crée la branche, propose un plan
   (tu valides)
   code + tests     → toute idée hors périmètre → /idea (parquée, pas faite)
/task-ship         → tests, typecheck, build, vérif navigateur, commit, PR « Closes #n »
   (tu relis la PR, tu merges)
/clear             → session suivante, contexte propre
```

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
| **Context7** (MCP, déjà installé) | doc à jour de Phaser, Vite, Vitest, Tiled. Phaser a changé de version majeure récemment : ne pas coder de mémoire. |
| **Navigateur intégré** / **Playwright** (déjà installés) | lancer le jeu, capture d'écran, lire la console, mesurer les fps. |
| **Skills du projet** (`.claude/skills/`) | `/task-start`, `/task-ship`, `/idea`. |
| **mattpocock-skills** (déjà installés) | `/grilling` pour les questions de design, `/tdd` pour la logique pure (dégâts, morale, sauvegarde). |
| **`gh`** | issues, PR, milestones, déploiement. |

Écartés pour l'instant : **Notion** (double source de vérité, voir ADR 0001) et **Graphify** (utile sur une grosse base de code inconnue ; ici le code est neuf et CLAUDE.md + une architecture claire suffisent — à reconsidérer au-delà de ~20 000 lignes).
