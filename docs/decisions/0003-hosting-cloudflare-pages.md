# ADR 0003 — Hébergement sur Cloudflare Pages, déployé par GitHub Actions
- **Date** : 2026-11-16
- **Statut** : accepté, amendé par [l'ADR 0018](0018-promotion-by-tag.md) : `qlt` et la prod se mettent à jour par tag, plus par branche

## Contexte
GAME_DESIGN.md §10.1 prévoyait GitHub Pages. Le workflow Git (docs/WORKFLOW.md) a trois environnements : `intg` (intégration), `qlt` (qualité), `main` (prod). Chacun doit avoir son URL, et chaque étape du jeu doit être testable en ligne.

Contraintes :
- dépôt **privé** ;
- un site **statique** (build Vite dans `dist/`) ;
- **gratuit** ;
- ne déployer qu'un code dont la CI est verte.

## Options
1. **GitHub Pages** : un seul site par dépôt, donc pas trois environnements. Un dépôt privé exige GitHub Pro.
2. **Cloudflare Pages, intégration Git native** : aucun secret à gérer, une URL par branche. Mais Cloudflare build et déploie de son côté, sans attendre notre CI, et par défaut toutes les branches.
3. **Cloudflare Pages, déployé par GitHub Actions** (`wrangler pages deploy`) : une URL par branche, gratuit avec un dépôt privé. On déploie le `dist/` que la CI vient de construire et de vérifier. Il faut un token d'API Cloudflare en secret GitHub.
4. Netlify, Vercel : même logique que l'option 3, sans avantage ici ; les offres gratuites sont plus limitées en usage commercial.

## Décision
**Option 3.** Un seul workflow `.github/workflows/ci.yml` :
- job `check` sur chaque PR et chaque push vers `intg`, `qlt`, `main` : install, typecheck, lint, test, build, poids de `dist/` (échec au-delà de 10 Mo) ;
- job `deploy` sur push seulement, après `check` : `wrangler pages deploy dist --branch=<branche>`.

Projet Cloudflare Pages `onmyo` en **Direct Upload**, branche de production `main`. `intg` et `qlt` sont des déploiements de preview, servis par l'alias de branche (`<branche>.<projet>.pages.dev`).

Le check `check` tourne aussi sur les pushes : une PR de promotion `intg → qlt` a pour tête le dernier commit d'`intg`, déjà vérifié. Le check obligatoire du ruleset est donc satisfait même si la PR est ouverte par un workflow (le `GITHUB_TOKEN` ne déclenche pas d'autres workflows).

## Conséquences
- Secrets GitHub nécessaires : `CLOUDFLARE_API_TOKEN` (permission « Cloudflare Pages: Edit ») et `CLOUDFLARE_ACCOUNT_ID`.
- Les URLs de preview `intg` et `qlt` demandent un mot de passe (2026-12-25, #34) : une Pages Function devant chaque fichier, `functions/_middleware.ts`, et un secret `PREVIEW_PASSWORD` dans l'environnement Preview de Cloudflare. Cloudflare Access ferait mieux (un compte par personne), mais son offre gratuite exige un moyen de paiement. Les déploiements d'avant ce jour gardent chacun leur adresse, sans mot de passe, tant qu'on ne les supprime pas.
- La prod est déployée sans cette fonction : elle reste publique, et ses fichiers ne comptent pas dans les 100 000 requêtes par jour de l'offre gratuite. Sur `intg` et `qlt`, chaque fichier demandé en compte une.
- `vite.config.ts` garde `base: './'`, qui marche à n'importe quelle URL.
- Passer à itch.io plus tard ne change rien à la CI : on y enverra le même `dist/`.
