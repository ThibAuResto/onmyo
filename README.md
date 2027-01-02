# onmyo

RPG 2D en vue de dessus, jouable dans le navigateur : un élève de l'Académie Tsukikage capture, élève et fait combattre des créatures du folklore pendant ses 7 années de scolarité.

- Game design : [GAME_DESIGN.md](GAME_DESIGN.md)
- Méthode de travail : [docs/WORKFLOW.md](docs/WORKFLOW.md)
- Avancement : [milestones](../../milestones)

## Jouer en ligne

| Environnement | URL |
|---|---|
| prod | https://onmyo-cms.pages.dev |
| qualité (`qlt`) | https://qlt.onmyo-cms.pages.dev |
| intégration (`intg`) | https://intg.onmyo-cms.pages.dev |

`qlt` et `intg` demandent un mot de passe. Déployé par GitHub Actions sur Cloudflare Pages : `intg` à chaque merge sur `main`, `qlt` et la prod par tag avec le bouton Promote ([ADR 0003](docs/decisions/0003-hosting-cloudflare-pages.md), détails dans [docs/WORKFLOW.md](docs/WORKFLOW.md#ci-et-déploiement-adr-0003)).

Statut : **Jalon 0** (tranche technique) en préparation.

## Licence
Le projet est sous licence [MIT](LICENSE). Les éléments repris d'autres auteurs gardent leur propre licence :
- **Polices** (`public/assets/fonts/`) : SIL Open Font License 1.1, ou usage libre avec crédit ; voir [CREDITS.md](public/assets/fonts/CREDITS.md).
- **Skills tiers** (`.claude/skills/`) : MIT ou Apache-2.0, voir [SOURCES.md](.claude/skills/SOURCES.md).
