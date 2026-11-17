import Phaser from 'phaser';
import { BASE_HEIGHT, BASE_WIDTH, createGameConfig } from './config';
import { isDebug } from './core/debug';
import { integerZoom } from './core/scale';
import { installI18n } from './i18n/installI18n';
import { installInput } from './input/installInput';
import { installDayClock } from './lighting/installDayClock';
import { installProgress } from './progress/installProgress';
import { DEBUG_SCENE, DebugScene } from './scenes/DebugScene';

const currentZoom = (): number =>
  integerZoom(window.innerWidth, window.innerHeight, BASE_WIDTH, BASE_HEIGHT);

const game = new Phaser.Game(createGameConfig(currentZoom()));
installInput(game);
// After the input: the language toggle reads this frame's actions.
installI18n(game);
installDayClock(game);
installProgress(game);
// Added last, so drawn over every other scene.
if (isDebug(window.location.search)) game.scene.add(DEBUG_SCENE, DebugScene, true);

window.addEventListener('resize', () => {
  const zoom = currentZoom();
  if (zoom !== game.scale.zoom) {
    game.scale.setZoom(zoom);
  }
});
