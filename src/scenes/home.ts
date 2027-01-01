import Phaser from 'phaser';
import { START_HOUR } from '../../data/lighting';
import { DARK, TITLE } from '../../data/ui/washi';
import { hushMusic } from '../audio/music';
import { dayClockOf } from '../lighting/installDayClock';
import { progressOf } from '../progress/installProgress';
import { DEBUG_SCENE, MUSIC_SCENE, TITLE_SCENE, WORLD_SCENE } from './keys';

/** They run from the first screen to the last. */
const STAYS: ReadonlySet<string> = new Set([MUSIC_SCENE, DEBUG_SCENE]);

/**
 * Draws the dark over this scene and all those under it (#595); resolves once
 * nothing shows. `silent`, the music dies out too: the page is about to reload.
 */
export function goDark(scene: Phaser.Scene, { silent = false } = {}): Promise<void> {
  const camera = scene.cameras.main;
  return new Promise((resolve) => {
    camera.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => resolve());
    camera.fade(
      TITLE.fadeMs,
      ...DARK,
      true,
      (_camera: Phaser.Cameras.Scene2D.Camera, progress: number) => {
        if (silent) hushMusic(scene, 1 - progress);
      },
    );
  });
}

/** The page reloads, once nothing shows nor sounds. Never resolves: nobody moves meanwhile. */
export async function reloadInTheDark(
  scene: Phaser.Scene,
  reload = (): void => window.location.reload(),
): Promise<never> {
  await goDark(scene, { silent: true });
  reload();
  return new Promise(() => undefined);
}

/**
 * From the dark, the title comes up in this same page: no blank, and the music
 * goes on. Only for a game just saved: « Continue » takes it up as it is, as a
 * page that loads it would.
 */
export function openTitle(scene: Phaser.Scene): void {
  progressOf(scene).lit = false;
  dayClockOf(scene).set(START_HOUR);
  // The world first, then whatever lay over it.
  const { manager } = scene.scene;
  for (const key of [WORLD_SCENE, ...manager.scenes.map((other) => other.scene.key)]) {
    if (key === scene.scene.key || STAYS.has(key)) continue;
    if (manager.isActive(key) || manager.isPaused(key) || manager.isSleeping(key)) {
      scene.scene.stop(key);
    }
  }
  scene.scene.start(TITLE_SCENE);
}
