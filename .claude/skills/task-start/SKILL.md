---
name: task-start
description: Démarre le travail sur une issue GitHub d'onmyo — lit l'issue, crée la branche, propose un plan. Utiliser au début de chaque session de code, avec un numéro d'issue, ou sans pour choisir la prochaine.
disable-model-invocation: true
---

# /task-start [n°]

Toutes les commandes passent par WSL : `wsl.exe -d ubuntu-20.04 -- zsh -lic 'cd ~/projects/onmyo && …'`.

1. **Sans numéro** : liste les issues ouvertes du milestone en cours, dont le nom est dans CLAUDE.md (`gh issue list --milestone "<jalon en cours>" --state open`), en excluant `idea` et en signalant `needs-user`. Propose **la** suivante (ordre des numéros, dépendances) et attends la confirmation.
2. **Vérifie l'état** : `git status` propre, puis `git switch intg && git pull --prune` (on part toujours d'`intg`, jamais de `main` ni `qlt`). Supprime les branches locales dont la PR est mergée (`git branch -vv` les marque `[gone]`). Sinon, arrête-toi et dis ce qui traîne.
3. **Lis l'issue** (`gh issue view <n°> --comments`) et les sections de GAME_DESIGN.md / ADR qu'elle cite.
4. **Bloquants** : si l'issue est `needs-user` ou dépend d'une issue ouverte, dis-le et arrête-toi.
5. **Branche** : `git switch -c <type>/<n°>-<slug>` (type = feat, fix, chore, spike, docs ; `docs` pour une issue `design`).
6. **Issue `design`** : pas de plan de code. Lance `/grilling` sur la question de l'issue. Une fois la réponse tranchée, propose le texte à écrire dans GAME_DESIGN.md (section concernée), attends le feu vert, puis ouvre la PR qui modifie le doc et ferme l'issue (`Closes #n`). Saute les étapes 7 et 8.
7. **Plan** : fichiers touchés, étapes, tests prévus, comment on vérifiera dans le navigateur. Rappelle le périmètre : ce qui est **hors** de l'issue sera parqué avec `/idea`.
8. Attends le feu vert avant de coder.
