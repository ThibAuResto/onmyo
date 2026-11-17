import Phaser from 'phaser';
import { FPS_LIMITS } from '../data/lighting';
import { MAX_LIGHTS } from './core/lighting/lanterns';
import { BattleScene } from './scenes/BattleScene';
import { DialogueScene } from './scenes/DialogueScene';
import { MusicScene } from './scenes/MusicScene';
import { SaveMenuScene } from './scenes/SaveMenuScene';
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
      maxLights: MAX_LIGHTS,
    },
    // Logic runs on delta time, so the limit changes smoothness, not speed.
    fps: { limit: FPS_LIMITS[0] ?? 0 },
    scale: {
      mode: Phaser.Scale.NONE,
      width: BASE_WIDTH,
      height: BASE_HEIGHT,
      zoom,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Scenes read actions from our input layer (src/input), never Phaser keys.
    input: { keyboard: false },
    // Later in the list draws on top: the dialogue box, the fight and the save menu over the world.
    // MusicScene draws nothing; it starts on its own and plays through every zone.
    scene: [WorldScene, DialogueScene, BattleScene, SaveMenuScene, MusicScene],
  };
}
