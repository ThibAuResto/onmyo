# Polices

- **zen-maru-gothic-500.woff2**, **zen-maru-gothic-700.woff2** : Zen Maru Gothic (Medium, Bold), © 2021 The Zen Maru Gothic Project Authors, https://github.com/googlefonts/zen-marugothic. Licence SIL Open Font License 1.1 : [OFL-zen-maru-gothic.txt](OFL-zen-maru-gothic.txt). Texte et chiffres de l'interface.
- **shippori-mincho-700.woff2** : Shippori Mincho (Bold), © 2021 The Shippori Mincho Project Authors, https://github.com/fontdasu/ShipporiMincho. Licence SIL Open Font License 1.1 : [OFL-shippori-mincho.txt](OFL-shippori-mincho.txt). Titres, noms et kanji des types.

  Les trois fichiers sont des **versions modifiées** : sous-ensembles produits par `bun run fonts:subset` (ADR 0009) depuis les fichiers de Google Fonts (dépôt google/fonts, téléchargés le 2026-11-19). Seuls le latin de base, le latin-1 et, pour Shippori Mincho, les 8 kanji des types sont gardés. Les chiffres de Zen Maru Gothic ont tous la largeur du plus large. Aucune des deux licences ne déclare de « Reserved Font Name » : les noms d'origine restent.

- **m5x7.ttf** : police pixel de Daniel Linssen, https://managore.itch.io/m5x7 (téléchargée le 2026-11-17). Utilisée par les écrans pas encore passés au washi (combat, sauvegarde, debug), à 16 px (un pixel de police par pixel d'interface).
  Licence (page itch.io) : « free to use but attribution appreciated ». Gratuite, usage libre, crédit apprécié : le citer dans les crédits du jeu (« a font by Daniel Linssen »).
