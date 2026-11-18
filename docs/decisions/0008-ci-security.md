# ADR 0008 — Sécurité de la CI : Dependabot et Trivy, sans analyse qualité payante
- **Date** : 2026-11-18
- **Statut** : accepté

## Contexte
L'issue #80 : la CI n'a ni mise à jour automatique des dépendances, ni scan de sécurité, ni analyse de qualité. Le dépôt est **privé**. Sur un dépôt privé, GitHub fait payer l'onglet Security (import SARIF) et CodeQL : il faut l'offre GitHub Code Security. SonarCloud n'est gratuit que pour les dépôts publics.

## Options
1. **Rendre le dépôt public** : CodeQL, SARIF et SonarCloud deviennent gratuits. Mais le code et les données du jeu deviennent visibles de tous, alors que la question des skins payants n'est pas tranchée.
2. **Payer** GitHub Code Security ou SonarCloud : un coût mensuel pour un projet solo au Jalon 0.
3. **Rester privé, avec seulement les outils gratuits** : Dependabot (gratuit en privé) et Trivy, qui écrit son rapport dans le résumé du job au lieu de l'onglet Security. Pas d'analyse qualité en plus d'ESLint.

## Décision
**Option 3.**
- `.github/dependabot.yml` : écosystèmes `bun` et `github-actions`, une fois par semaine. Les PR visent `intg`, avec le label `chore` et des commits `chore(deps):`. Les mises à jour mineures et correctives sont groupées en une PR ; les majeures arrivent seules.
- `.github/workflows/security.yml` : `trivy fs` (failles connues + secrets), sur chaque PR, chaque push sur `intg`, chaque lundi et à la main. Le job échoue sur une faille HIGH ou CRITICAL qui a un correctif. L'action est épinglée par SHA de commit.

## Conséquences
- Les PR Dependabot passent par la CI et se mergent en squash comme les autres.
- Pas d'historique des alertes : un résultat de Trivy ne se lit que dans le résumé du run.
- Le check `trivy` n'est pas obligatoire dans les rulesets : un échec se voit, mais ne bloque pas le merge.
- Pas de CodeQL ni de Sonar : à revoir si le dépôt passe public ou si le projet accepte un coût.
