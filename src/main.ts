import Phaser from 'phaser';
import { BASE_HEIGHT, BASE_WIDTH, createGameConfig } from './config';
import { isDebug } from './core/debug';
import { integerZoom } from './core/scale';
import { installI18n } from './i18n/installI18n';
import { installInput } from './input/installInput';
import { installDayClock } from './lighting/installDayClock';
import { installProgress, Progress } from './progress/installProgress';
import { installSave, openSaves } from './save/installSave';
import { DEBUG_SCENE, DebugScene } from './scenes/DebugScene';

const currentZoom = (): number =>
  integerZoom(window.innerWidth, window.innerHeight, BASE_WIDTH, BASE_HEIGHT);

// The saved game is read before the world starts, so it starts where the player left.
const saves = await openSaves();
const progress = saves.loaded === null ? new Progress() : Progress.restore(saves.loaded);

const game = new Phaser.Game(createGameConfig(currentZoom()));
installInput(game);
// After the input: the language toggle reads this frame's actions.
installI18n(game);
installDayClock(game);
installProgress(game, progress);
installSave(game, saves, progress);
// Added last, so drawn over every other scene.
if (isDebug(window.location.search)) game.scene.add(DEBUG_SCENE, DebugScene, true);

window.addEventListener('resize', () => {
  const zoom = currentZoom();
  if (zoom !== game.scale.zoom) {
    game.scale.setZoom(zoom);
  }
});
