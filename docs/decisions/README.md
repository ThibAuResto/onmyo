# Décisions techniques (ADR)

Une décision technique structurante = un fichier `NNNN-titre-court.md`, jamais réécrit. Si elle est remplacée, on écrit un nouvel ADR et on passe l'ancien en « remplacé par NNNN ».

Les décisions **produit** (gameplay, univers, art) vont dans [GAME_DESIGN.md](../../GAME_DESIGN.md), pas ici.

Modèle :

```markdown
# ADR NNNN — Titre
- **Date** : AAAA-MM-JJ
- **Statut** : proposé | accepté | remplacé par NNNN
## Contexte
## Options
## Décision
## Conséquences
```

| N° | Décision |
|---|---|
| [0001](0001-work-tracking-on-github.md) | Suivi du travail dans GitHub, pas dans Notion |
| [0002](0002-phaser-version-and-tooling.md) | Phaser 4, bun, TS 6, Vitest, ESLint, Prettier ; base 320×180 en zoom entier (affichage remplacé par 0005) |
| [0003](0003-hosting-cloudflare-pages.md) | Hébergement Cloudflare Pages (une URL par environnement), déployé par GitHub Actions |
| [0004](0004-i18n-i18next.md) | Traductions avec i18next, derrière un `Translator` à nous |
| [0005](0005-native-canvas-world-and-ui-zoom.md) | Canvas natif : le monde et l'interface ont chacun leur zoom (remplace la base 320×180 de 0002 ; police remplacée par 0009) |
| [0006](0006-own-frame-limiter.md) | Notre limiteur de fps (`FrameLimiter`) à la place de celui de Phaser |
| [0007](0007-sfx-jsfxr-runtime.md) | Bruitages synthétisés dans le navigateur avec jsfxr, joués comme dans megastructure |
| [0008](0008-ci-security.md) | Sécurité de la CI : Dependabot et Trivy (dépôt privé, sans SARIF ni CodeQL) |
| [0009](0009-ui-drawn-in-phaser.md) | Interface dessinée dans Phaser (Text, Graphics), polices en sous-ensemble woff2 ; à l'essai, repli HTML/CSS |
| [0010](0010-grid-32.md) | Grille de 32 px, base 640×360 ; anciens assets agrandis ×2, zoom du monde par demi-pas en attendant l'art final |
| [0011](0011-art-drawn-in-code.md) | Tout l'art est dessiné en code, depuis des descriptions et la palette : ni graphiste, ni pack |
| [0012](0012-zones-drawn-in-one-piece.md) | Une zone = un fond dessiné d’un seul tenant depuis un plan, et des objets triés en profondeur ; Tiled garde les points et les zones |
| [0013](0013-sfx-materials.md) | Bruitages fabriqués en code à partir de matières, sans jsfxr |
| [0014](0014-effects-from-pixelfx.md) | Effets d’attaque et feux dessinés avec pixelfx (MIT), dans notre palette, livrés en images |
| [0015](0015-mist-shader.md) | La brume de l’année 3 est un shader à nous, réglé par des données ; rien sans WebGL |
| [0016](0016-crowds-in-one-image.md) | Les foules de l’année 5 : des images simples prises dans une seule planche, affichées dans la vue |
| [0017](0017-touch-buttons-in-the-page.md) | Boutons tactiles en HTML par-dessus le canvas, dans les bandes noires ; une source d’actions de plus |
| [0018](0018-promotion-by-tag.md) | Une version se promeut par tag, avec un bouton, et garde ses fichiers ; plus de branches `qlt` et `main` |
