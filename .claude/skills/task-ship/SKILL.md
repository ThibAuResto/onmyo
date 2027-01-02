---
name: task-ship
description: Termine l'issue en cours d'onmyo — vérifie (tests, typecheck, build, navigateur), met à jour la doc, commit, push et ouvre la PR qui ferme l'issue.
disable-model-invocation: true
---

# /task-ship

Toutes les commandes passent par WSL : `wsl.exe -d ubuntu-20.04 -- zsh -lic 'cd ~/projects/onmyo && …'`.

1. **Critères** : relis l'issue (numéro dans le nom de la branche). Pour chaque critère d'acceptation, dis s'il est rempli et comment tu l'as vérifié. Un critère non rempli → on s'arrête et on en parle.
2. **Vérifs** (dès qu'elles existent dans `package.json`) : `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build`. Rapporte la taille de `dist/` (budget : premier chargement < 10 Mo).
3. **Navigateur** : lance le jeu, vérifie la fonctionnalité et l'absence d'erreur console. Capture d'écran si c'est visuel.
4. **Doc** : si une décision a changé, GAME_DESIGN.md ou un ADR est mis à jour dans cette PR. Si une commande a changé, CLAUDE.md aussi.
5. **Idées croisées en route** : vérifie qu'elles ont bien été parquées avec `/idea`.
6. **Commit** (conventionnel, anglais) et `git push -u origin <branche>`.
7. **PR** : `gh pr create --base main` en français, corps = résumé, critères cochés, comment tester, `Closes #<n°>`.
8. Donne le lien de la PR. **Ne merge pas** : c'est l'utilisateur qui relit et merge (squash vers `main`). Les promotions vers `qlt` et la prod (workflow `Promote`) sont son déclenchement manuel.
9. **Proposer `/ship`** : termine en proposant à l'utilisateur de taper `/ship`. Cette commande intégrée relit la PR, corrige les vrais problèmes et la surveille (CI, conflits, commentaires) jusqu'au merge, sans jamais merger. Elle retrouve la PR déjà ouverte. Ne la lance pas toi-même : elle ne démarre que si l'utilisateur la tape. Toute PR qui touche au code passe d’abord par `/code-review`, `/simplify` et `/security-review`, corrections comprises.
