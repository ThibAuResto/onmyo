# onmyo

RPG 2D en vue de dessus, jouable dans le navigateur : un élève de l'Académie Tsukikage capture, élève et fait combattre des créatures du folklore pendant ses 7 années de scolarité.

- Game design : [GAME_DESIGN.md](GAME_DESIGN.md)
- Méthode de travail : [docs/WORKFLOW.md](docs/WORKFLOW.md)
- Avancement : [milestones](../../milestones)

## Jouer en ligne

| Environnement | URL |
|---|---|
| prod (`main`) | https://onmyo-cms.pages.dev |
| qualité (`qlt`) | https://qlt.onmyo-cms.pages.dev |
| intégration (`intg`) | https://intg.onmyo-cms.pages.dev |

Déployé par GitHub Actions sur Cloudflare Pages à chaque merge ([ADR 0003](docs/decisions/0003-hosting-cloudflare-pages.md), détails dans [docs/WORKFLOW.md](docs/WORKFLOW.md#ci-et-déploiement-adr-0003)).

Statut : **Jalon 0** (tranche technique) en préparation.

## Licence
Le projet est sous licence [MIT](LICENSE). Les éléments repris d'autres auteurs gardent leur propre licence :
- **Polices** (`public/assets/fonts/`) : SIL Open Font License 1.1, ou usage libre avec crédit ; voir [CREDITS.md](public/assets/fonts/CREDITS.md).
- **Ninja Adventure** (`public/assets/ninja/`), de Pixel-boy & AAA : CC0, voir [LICENSE.txt](public/assets/ninja/LICENSE.txt).
- **Skills tiers** (`.claude/skills/`) : MIT ou Apache-2.0, voir [SOURCES.md](.claude/skills/SOURCES.md).
