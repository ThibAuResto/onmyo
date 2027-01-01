import Phaser from 'phaser';
import { DARK } from '../data/ui/washi';
import { FPS_LIMITS } from '../data/performance';
import { MAX_LIGHTS } from './core/lighting/lanterns';
import type { Size } from './core/scale';
import { BattleScene } from './scenes/BattleScene';
import { DialogueScene } from './scenes/DialogueScene';
import { FragmentsScene } from './scenes/FragmentsScene';
import { InterludeScene } from './scenes/InterludeScene';
import { MusicScene } from './scenes/MusicScene';
import { PromptScene } from './scenes/PromptScene';
import { SideMenuScene } from './scenes/SideMenuScene';
import { BookScene } from './scenes/BookScene';
import { SettingsScene } from './scenes/SettingsScene';
import { PostsScene } from './scenes/PostsScene';
import { TeamScene } from './scenes/TeamScene';
import { NotebooksScene } from './scenes/NotebooksScene';
import { TitleScene } from './scenes/TitleScene';
import { TypesScene } from './scenes/TypesScene';
import { WorldScene } from './scenes/WorldScene';

/**
 * The canvas has one pixel per device pixel (`canvas`), shown at `zoom` = 1 / devicePixelRatio
 * so it fills the window in CSS pixels. Scenes zoom the world and the interface
 * themselves (ADR 0005, `src/scenes/screen.ts`).
 */
export function createGameConfig(canvas: Size, zoom: number): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: `rgb(${DARK.join(', ')})`,
    render: {
      // Nearest-neighbour sampling, no antialias, rounded pixels.
      pixelArt: true,
      maxLights: MAX_LIGHTS,
    },
    // Logic runs on delta time, so the limit changes smoothness, not speed.
    fps: { limit: FPS_LIMITS[0] ?? 0 },
    scale: {
      mode: Phaser.Scale.NONE,
      width: canvas.width,
      height: canvas.height,
      zoom,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    // Scenes read actions from our input layer (src/input), never Phaser keys.
    input: { keyboard: false },
    // Later in the list draws on top: the key help, the dialogue box, the fight, the menu,
    // the settings and the year's time skip over the world.
    // MusicScene draws nothing; it starts on its own and plays through every zone.
    // The first one starts the game: the title.
    scene: [
      TitleScene,
      NotebooksScene,
      WorldScene,
      PromptScene,
      FragmentsScene,
      DialogueScene,
      BattleScene,
      SideMenuScene,
      BookScene,
      SettingsScene,
      TeamScene,
      PostsScene,
      TypesScene,
      InterludeScene,
      MusicScene,
    ],
  };
}
