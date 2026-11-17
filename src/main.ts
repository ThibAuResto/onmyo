import Phaser from 'phaser';
import { BASE_HEIGHT, BASE_WIDTH, createGameConfig } from './config';
import { integerZoom } from './core/scale';
import { installI18n } from './i18n/installI18n';
import { installInput } from './input/installInput';

const currentZoom = (): number =>
  integerZoom(window.innerWidth, window.innerHeight, BASE_WIDTH, BASE_HEIGHT);

const game = new Phaser.Game(createGameConfig(currentZoom()));
installInput(game);
// After the input: the language toggle reads this frame's actions.
installI18n(game);

window.addEventListener('resize', () => {
  const zoom = currentZoom();
  if (zoom !== game.scale.zoom) {
    game.scale.setZoom(zoom);
  }
});
