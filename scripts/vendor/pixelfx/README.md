# pixelfx (extrait)

Copie partielle de [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx), commit `5294518ce7c72e48b6100a744596e0acf57f2826`, licence MIT ([LICENSE](LICENSE), [NOTICE](NOTICE.md)).

- On ne garde que le moteur (`src/core/`) et les effets utilisés par `data/effects.ts`.
- **Aucun fichier copié n'est modifié.** Un seul est à nous : `src/core/index.d.ts`, les types de ce qu'on appelle.
- Rien d'ici n'entre dans le jeu : `bun run effects:gen` s'en sert pour écrire des PNG (ADR 0014).
