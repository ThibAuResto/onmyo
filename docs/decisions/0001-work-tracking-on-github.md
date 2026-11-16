# ADR 0001 — Suivi du travail dans GitHub, pas dans Notion

- **Date** : 2026-11-16
- **Statut** : accepté

## Contexte
Projet solo, développé presque entièrement avec Claude Code, sur plusieurs mois (7 années de jeu à terme). Le risque principal n'est pas technique : c'est la dispersion (idées implémentées au fil de l'eau, plan qui vit dans des conversations perdues, docs qui divergent).

## Options
1. **Notion** pour le plan et les docs, GitHub pour le code.
2. **Tout dans GitHub** : docs en Markdown dans le dépôt, plan en milestones + issues.

## Décision
Option 2.

## Conséquences
- ✅ Une seule source de vérité, versionnée avec le code. Une PR peut modifier le code, le doc et fermer l'issue d'un coup.
- ✅ Claude y accède nativement (`gh`, lecture des fichiers), sans connecteur à authentifier ni synchronisation.
- ✅ Les issues sont liées aux commits et aux PR : on retrouve pourquoi chaque ligne existe.
- ❌ Moins agréable que Notion pour les notes libres (moodboards, recherches visuelles). Si le besoin apparaît, Notion pourra servir de **carnet d'inspiration** uniquement, jamais pour le plan ni les décisions.
- Un tableau GitHub Projects pourra s'ajouter plus tard (`gh auth refresh -s project`), en simple vue sur les mêmes issues.
