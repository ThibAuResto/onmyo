import Phaser from 'phaser';
import { createGameConfig } from './config';
import { isDebug } from './core/debug';
import { watchPixelRatio } from './core/pixelRatio';
import { canvasSize, type Size } from './core/scale';
import { installI18n } from './i18n/installI18n';
import { installInput } from './input/installInput';
import { installMouse } from './input/installMouse';
import { installPointer } from './input/installPointer';
import { installTaps } from './input/installTaps';
import { installTouch } from './input/installTouch';
import { installFrameLimiter } from './perf/installFrameLimiter';
import { installFrameRate } from './perf/installFrameRate';
import { installDayClock } from './lighting/installDayClock';
import { installSfx } from './audio/playSfx';
import { installPreferences } from './preferences/installPreferences';
import { installProgress, Progress } from './progress/installProgress';
import { installSave, openSaves } from './save/installSave';
import { TRIAL_KEY, trialIn, trialSaves } from './save/trial';
import { DebugScene } from './scenes/DebugScene';
import { DEBUG_SCENE } from './scenes/keys';

/** The window in device pixels: the canvas draws every one of them (ADR 0005). */
const currentCanvas = (): Size =>
  canvasSize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
const cssZoom = (): number => 1 / window.devicePixelRatio;

// The saved game is read before the world starts, so it starts where the player left.
// A trial (src/save/trial.ts) never sees the player's games: it lives in this page only.
const trial = trialIn(window.location.search);
const { saves, volatile } =
  trial !== null ? { saves: await trialSaves(trial), volatile: true } : await openSaves();
const progress = saves.loaded === null ? new Progress() : Progress.restore(saves.loaded);

const game = new Phaser.Game(createGameConfig(currentCanvas(), cssZoom()));
// Before the loop starts: it binds its fps-limited step then.
installFrameLimiter(game);
installInput(game);
installPreferences(game);
installFrameRate(game);
// After the preferences, which keep the language chosen.
installI18n(game);
installDayClock(game);
installSfx(game);
installProgress(game, progress);
installTouch(game);
// Phaser makes its canvas once it is ready.
game.events.once(Phaser.Core.Events.READY, () => installTaps(game));
game.events.once(Phaser.Core.Events.READY, () => installPointer(game));
game.events.once(Phaser.Core.Events.READY, () => installMouse(game));
// Hurt wild creatures heal with play time, in every zone (#115), at any frame rate.
game.events.on(Phaser.Core.Events.PRE_STEP, (_time: number, delta: number) => {
  progress.wilds.update(delta / 1000);
});
if (trial !== null) game.registry.set(TRIAL_KEY, trial);
installSave(game, saves, progress, { volatile });
// Added last, so drawn over every other scene.
if (isDebug(window.location.search)) game.scene.add(DEBUG_SCENE, DebugScene, true);

// Scenes refit their cameras on the Scale Manager's RESIZE event (src/scenes/screen.ts).
const refit = (): void => {
  const { width, height } = currentCanvas();
  const zoom = cssZoom();
  if (zoom !== game.scale.zoom) game.scale.setZoom(zoom);
  if (width !== game.scale.width || height !== game.scale.height) game.scale.resize(width, height);
};
window.addEventListener('resize', refit);
// A move to a screen at another scale may change the ratio with no resize.
watchPixelRatio(
  (query) => window.matchMedia(query),
  () => window.devicePixelRatio,
  refit,
);
