# ADR 0017 — Les boutons tactiles sont dans la page, pas dans le canvas

- **Date** : 2026-12-29
- **Statut** : accepté

## Contexte

Le jeu se joue au clavier. Sur téléphone, il faut des boutons à l'écran (#486). Les scènes ne lisent que des actions (GAME_DESIGN.md §10.2) : une source de plus suffit, sans toucher aux scènes.

## Options

1. **Des boutons dessinés dans Phaser** : ils vivraient dans le cadre 16:9 du jeu, donc sur le texte, et suivraient son zoom par paliers au lieu de la taille du pouce.
2. **Une lib de joystick** (nipplejs) : elle ne fait que le joystick, en analogique. On avance de case en case dans quatre directions : un joystick promettrait plus que le jeu ne fait (retour de l'essai sur téléphone, #486).
3. **Des éléments HTML par-dessus le canvas**, lus par une source tactile (`src/input/TouchSource.ts`).

## Décision

**Option 3.** Un téléphone est plus large que 16:9 : les boutons tombent surtout dans les bandes noires. Leurs tailles sont en pixels CSS (`data/ui/touch.ts`), donc les mêmes pour le pouce sur tous les écrans. Chaque bouton suit son propre doigt, et ses appuis sont datés par l'événement, comme les touches : les gestes de combat gardent leur précision.

## Conséquences

- L'interface reste dessinée dans Phaser (ADR 0009) ; seuls ces boutons sont en HTML.
- Ils viennent d'emblée sur un appareil tactile, ou au premier toucher, et partent à la première touche du clavier. Un téléphone ou une tablette utilisé en dernier avec un clavier démarre sans eux (#615) : un navigateur ne dit pas si un clavier est branché, on retient donc le dernier usage. L'aide nomme les boutons ou les touches selon le cas (`controlNameOf`).
- Sur un écran plus étroit que 16:9 (tablette), ils passent sur le bord du jeu : ils sont à demi transparents.
- Un doigt sur le canvas est lu à part (`src/input/installTaps.ts`) : chaque écran demande quel cadre il vise (`src/scenes/taps.ts`), y met son curseur et confirme.
- Un clic de souris passe par la même porte (#534) ; ce que la souris a en plus (survol, clic droit, molette) est lu dans `src/input/installMouse.ts`.
- La page ne laisse passer aucun geste du navigateur : ni sélection, ni « copier, coller », ni zoom.
- Toucher le décor reste à faire.
