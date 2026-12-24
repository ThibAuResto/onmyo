# ADR 0006 — Notre limiteur de fps à la place de celui de Phaser
- **Date** : 2026-11-18
- **Statut** : accepté

## Contexte
GAME_DESIGN.md §10.3 : réglage **120 / 60 / 30 / sans limite**, 120 par défaut, et **même résultat de jeu à toutes ces cadences**. Issue #47 : avec une limite, Phaser 4.2.1 (`TimeStep.stepLimitFPS`) a deux défauts.

1. **Seuil strict** : il ne fait un pas que si le temps cumulé atteint 1000/limite. Deux images à 120 Hz durent 16,66 ms, un poil sous 16,67 : il attend parfois une 3e image (57 fps au lieu de 60 sur un Mac 120 Hz).
2. **Temps compté deux fois** : il passe au jeu le delta cumulé, puis garde `delta %= 1000/limite` comme retenue, que le pas suivant recompte. Le jeu reçoit plus de temps qu'il n'en passe.

Mesuré (#83) dans Chrome, écran haute fréquence, horloge du jour comparée à `performance.now()` :
- limite 60 : 60 vraies images, l'overlay affiche 53,4, le jeu va **×1,12** trop vite ;
- limite 30 : 30 images, overlay 28,2, ×1,06.

Rejoué avec le vrai `stepLimitFPS` sur une horloge factice, l'écart va jusqu'à ×1,45 selon l'écran.

## Options
1. **Contourner dans la config** (`limite + 1`, `forceSetTimeOut`). Le seuil devient moins strict, mais le temps est toujours compté deux fois.
2. **Lib de boucle à cadence fixe** (`@internet/raf`, `fixed-framerate-loop`, `fps-throttler`). Elles sont peu utilisées, et elles remplacent toute la boucle de Phaser au lieu de corriger un pas.
3. **Notre limiteur, branché à la place de `stepLimitFPS`**.

## Décision
**Option 3.**
- **Logique pure, testée** : `src/core/perf/FrameLimiter.ts`. Un pas est fait quand le temps réel cumulé atteint l'intervalle, moins **1 ms** de marge. La phase est gardée (retenue ou petite avance), donc un écran 144 ou 165 Hz tient 120 en moyenne. Une image en retard d'un intervalle entier ou plus repart à zéro, sans rafale de rattrapage.
- **Temps compté une fois** : chaque pas reçoit la somme des deltas (lissés par Phaser) depuis le pas d'avant, et rien d'autre.
- **Branchement** : `src/perf/installFrameLimiter.ts` remplace `game.loop.stepLimitFPS` juste après `new Phaser.Game`, puis rappelle `setFPSLimit` au cas où la boucle tournerait déjà. Il enveloppe aussi `resetDelta` : quand la boucle redémarre (onglet de nouveau visible), le limiteur oublie sa phase mais garde le temps de jeu pas encore donné. Un changement de limite garde aussi ce temps. Il refuse de s'installer si Phaser n'a plus ces méthodes.
- Le lissage de Phaser ne change pas. `actualFps` compte désormais les pas du jeu, pas les images de l'écran.
- `FPS_LIMITS = [120, 60, 30, 0]` dans `data/performance.ts`, 120 par défaut.

## Conséquences
- Tests : écrans de 60, 120, 144, 165 et 240 Hz, avec 0 à 2 ms de bruit dans les horloges. La cadence tient à ±1 de min(limite, Hz), et le jeu reçoit exactement le temps réel.
- Mesure après correctif (même Chrome) : 120 → 120,0 ; 60 → 60,0 ; 30 → 30,0. Overlay identique, horloge ×1,000.
- On dépend d'un détail interne de Phaser : le nom `stepLimitFPS` et les champs de `TimeStep`. **À revérifier à chaque mise à jour de Phaser**, et à retirer si Phaser corrige son limiteur. Un test fige la version (`4.3.0`) : il échoue au prochain changement de version pour forcer cette vérification.
- Pas d'écran 60 Hz pour la mesure sur la machine de dev : ce cas est couvert par les tests, et reste à mesurer sur un vrai écran 60 Hz.

## Revu pour Phaser 4.3.0 (2026-12-24)
Phaser 4.3 corrige le défaut 2 (temps compté deux fois). Le défaut 1 reste : son seuil est toujours strict, donc un écran 120 Hz limité à 60 peut encore attendre une 3e image. **On garde notre limiteur.** `stepLimitFPS`, `resetDelta` et les champs qu'il utilise n'ont pas changé ; les nouveaux champs `_limitDelta` et `_stepDelta` ne servent qu'à la méthode remplacée.
