import Phaser from 'phaser';
import { WorldScene } from './scenes/WorldScene';

/** Base resolution in game pixels (16:9, 20×11.25 tiles of 16 px). */
export const BASE_WIDTH = 320;
export const BASE_HEIGHT = 180;

export function createGameConfig(zoom: number): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#1a1423',
    render: {
      // Nearest-neighbour sampling, no antialias, rounded pixels.
      pixelArt: true,
    },
    scale: {
      mode: Phaser.Scale.NONE,
      width: BASE_WIDTH,
      height: BASE_HEIGHT,
      zoom,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Scenes read actions from our input layer (src/input), never Phaser keys.
    input: { keyboard: false },
    scene: [WorldScene],
  };
}
