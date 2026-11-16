import Phaser from 'phaser';
import { BASE_HEIGHT, BASE_WIDTH, createGameConfig } from './config';
import { integerZoom } from './core/scale';
import { installInput } from './input/installInput';

const currentZoom = (): number =>
  integerZoom(window.innerWidth, window.innerHeight, BASE_WIDTH, BASE_HEIGHT);

const game = new Phaser.Game(createGameConfig(currentZoom()));
installInput(game);

window.addEventListener('resize', () => {
  const zoom = currentZoom();
  if (zoom !== game.scale.zoom) {
    game.scale.setZoom(zoom);
  }
});
