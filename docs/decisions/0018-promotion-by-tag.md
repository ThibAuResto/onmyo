# ADR 0018 — Une version se promeut par tag, plus par branche

- **Date** : 2027-01-02
- **Statut** : accepté

## Contexte

L'ADR 0003 donnait une branche à chaque environnement : `intg`, `qlt`, `main`. Une promotion était une PR de l'une à l'autre, en merge commit. À une seule personne, `qlt` est toujours une copie d'`intg` : la branche n'apporte que des PR, des commits de fusion et un deuxième mode de fusion à ne pas confondre. Et rien ne nomme la version qu'on est en train d'essayer.

## Options

1. **Garder les branches.** Rien à changer, mais chaque promotion coûte une PR et deux passages de CI.
2. **Un tag poussé déclenche le déploiement.** Le plus courant. Mais n'importe quel tag `v*` posé sur n'importe quel commit partirait en prod, et un tag posé par un workflow n'en déclenche pas un autre (règle de GitHub pour `GITHUB_TOKEN`).
3. **Un bouton met en ligne, puis pose le tag.** Le tag est la trace d'une mise en ligne réussie, pas son déclencheur.
4. **semantic-release, release-please** : ils déduisent le numéro des commits et tiennent un journal des changements. Trop pour un jeu sans API publique, et ils publient à chaque fusion ou par une PR, ce qu'on veut justement éviter.

## Décision

**Option 3**, avec le workflow `Promote` :

- vers `qlt` : le dernier commit de `main`, si sa CI est verte, tagué `v0.7.0-rc.1`, puis `rc.2`… ;
- vers la prod : la dernière version essayée sur `qlt`, taguée `v0.7.0` sur le même commit ;
- avec un tag : cette version, pour y revenir.

Les fichiers mis en ligne sont ceux que la CI a construits et vérifiés. Ils sont attachés à la version (GitHub Releases), et la prod reçoit ceux de `qlt`, sans les reconstruire.

`scripts/next-version.ts` choisit le numéro : la version en cours d'essai, sinon la suivante (`0.7.0` → `0.8.0`), sinon celui qu'on tape.

## Conséquences

- Un tag poussé à la main ne met rien en ligne.
- Le commit promu doit être sur `main` : une version venue d'ailleurs est refusée.
- Un déploiement raté ne laisse pas de tag : on relance.
- L'adresse d'un site vient du nom donné à Cloudflare (`intg`, `qlt`, `main`), pas d'une branche git. Elle ne change pas, donc les sauvegardes des joueurs non plus.
- Les fichiers d'un commit de `main` sont gardés 30 jours. Au-delà, on relance sa CI avant de le promouvoir.
- Un numéro plus petit que celui à l'essai est refusé : pas de correctif `0.7.1` pendant que `0.8.0` est sur `qlt`.
- Les branches `qlt` et `main` d'avant ne servent plus : on les supprime, et `intg`, la seule qui reste, prend le nom de `main` (#625). Le site d'intégration garde le nom `intg`.
