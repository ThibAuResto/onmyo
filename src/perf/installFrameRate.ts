import Phaser from 'phaser';
import { AUTO_FPS } from '../../data/performance';
import { AutoRate, type FrameRate } from '../core/perf/frameRate';
import { preferencesOf } from '../preferences/installPreferences';

const REGISTRY_KEY = 'frameRate';

/** The frame rate the player picked, applied to the game's loop (GAME_DESIGN.md §10.3). */
export class FrameRateControl {
  /** Watching the machine, while `auto` still tries the high limit. */
  private watch: AutoRate | null = null;

  constructor(private readonly game: Phaser.Game) {
    this.apply(preferencesOf(game).values.frameRate);
    game.events.on(Phaser.Core.Events.PRE_STEP, (time: number) => {
      if (this.watch?.tick(time) !== true) return;
      this.watch = null;
      this.limit(AUTO_FPS.to);
    });
    game.events.on(Phaser.Core.Events.VISIBLE, () => this.watch?.reset());
  }

  /** The limit now held; 0 is none. */
  get held(): number {
    return this.game.loop.fpsLimit;
  }

  /** Keeps the choice on the device, and holds it at once. */
  choose(frameRate: FrameRate): void {
    preferencesOf(this.game).set({ frameRate });
    this.apply(frameRate);
  }

  private apply(rate: FrameRate): void {
    this.watch = rate === 'auto' ? new AutoRate() : null;
    this.limit(rate === 'auto' ? AUTO_FPS.from : rate);
  }

  private limit(fps: number): void {
    if (fps !== this.game.loop.fpsLimit) this.game.loop.setFPSLimit(fps);
  }
}

/** Call after installFrameLimiter and installPreferences. */
export function installFrameRate(game: Phaser.Game): void {
  game.registry.set(REGISTRY_KEY, new FrameRateControl(game));
}

export function frameRateOf(owner: {
  readonly registry: Phaser.Data.DataManager;
}): FrameRateControl {
  const control: unknown = owner.registry.get(REGISTRY_KEY);
  if (!(control instanceof FrameRateControl)) {
    throw new Error('Frame rate missing: call installFrameRate(game) first');
  }
  return control;
}
