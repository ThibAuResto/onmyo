import Phaser from 'phaser';
import { BASE_HEIGHT, BASE_WIDTH, createGameConfig } from './config';
import { integerZoom } from './core/scale';

const currentZoom = (): number =>
  integerZoom(window.innerWidth, window.innerHeight, BASE_WIDTH, BASE_HEIGHT);

const game = new Phaser.Game(createGameConfig(currentZoom()));

window.addEventListener('resize', () => {
  const zoom = currentZoom();
  if (zoom !== game.scale.zoom) {
    game.scale.setZoom(zoom);
  }
});
