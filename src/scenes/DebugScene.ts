import Phaser from 'phaser';
import { DEBUG_TIME_SPEEDS } from '../../data/lighting';
import { FPS_LIMITS } from '../../data/performance';
import { nextInCycle } from '../core/cycle';
import type { ActionReader } from '../core/input/actions';
import type { DayClock } from '../core/lighting/dayCycle';
import { FpsStats } from '../core/perf/FpsStats';
import { actionsOf } from '../input/installInput';
import { dayClockOf } from '../lighting/installDayClock';
import { progressOf } from '../progress/installProgress';
import { DEBUG_SCENE } from './keys';
import { LINE_SPACING, loadFont, TEXT_STYLE } from './pixelText';
import { fitUiCamera, onScreenResize } from './screen';

/** The fps figures cover this much recent time (ms). */
const FPS_WINDOW_MS = 5000;
/** How often the overlay text is rewritten (ms): often enough to read, not every frame. */
const REFRESH_MS = 250;

/**
 * Developer overlay, only with `?debug` in the URL: fps (average and slowest
 * frame), time of day, the fps limit, and the hidden morale with the bond count. `debugTime` fast-forwards the day,
 * `debugFps` steps the limit 120 → 60 → 30 → none.
 * Its text is for developers, not players: it is not translated.
 */
export class DebugScene extends Phaser.Scene {
  private actions!: ActionReader;
  private clock!: DayClock;
  private stats = new FpsStats(FPS_WINDOW_MS);
  private text!: Phaser.GameObjects.Text;
  /** Browser timestamp of the last overlay rewrite: same real clock as the stats. */
  private refreshedAt = -Infinity;

  constructor() {
    super(DEBUG_SCENE);
  }

  preload(): void {
    // Same font as the dialogue box.
    loadFont(this);
  }

  create(): void {
    this.actions = actionsOf(this);
    this.clock = dayClockOf(this);
    // Top-right corner, lines packed: the battle HUD fills the top-left.
    this.text = this.add
      .text(0, 1, '', {
        ...TEXT_STYLE,
        color: '#ffffff',
        backgroundColor: '#000000a0',
        padding: { x: 2, y: 1 },
      })
      .setLineSpacing(LINE_SPACING)
      .setOrigin(1, 0);
    onScreenResize(this, (layout) => {
      fitUiCamera(this.cameras.main, layout);
      this.text.setX(Math.floor(layout.ui.width) - 2);
    });
    // The loop pauses while the tab is hidden: that gap is not a slow frame.
    const restartStats = (): void => this.stats.reset();
    this.game.events.on(Phaser.Core.Events.VISIBLE, restartStats);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.game.events.off(Phaser.Core.Events.VISIBLE, restartStats),
    );
    this.refresh();
  }

  override update(time: number): void {
    // Real time between steps, not `delta`: Phaser smooths it and hides hitches (#67).
    this.stats.tick(time);
    if (this.actions.justPressed('debugTime')) {
      this.clock.speed = nextInCycle(DEBUG_TIME_SPEEDS, this.clock.speed);
    }
    if (this.actions.justPressed('debugFps')) {
      const loop = this.game.loop;
      loop.setFPSLimit(nextInCycle(FPS_LIMITS, loop.fpsLimit));
      this.stats.reset();
    }
    if (time - this.refreshedAt >= REFRESH_MS) {
      this.refreshedAt = time;
      this.refresh();
    }
  }

  private refresh(): void {
    const limit = this.game.loop.fpsLimit;
    const hour = this.clock.hour;
    const hh = String(Math.floor(hour)).padStart(2, '0');
    const mm = String(Math.floor((hour % 1) * 60)).padStart(2, '0');
    const progress = progressOf(this);
    this.text.setText([
      `fps ${this.stats.average.toFixed(0)}  min ${this.stats.min.toFixed(0)}`,
      `limit ${limit > 0 ? limit : 'none'} [F]`,
      `${hh}:${mm}  x${this.clock.speed} [T]`,
      `morale ${progress.morale.value}  bonds ${progress.bonds.length}`,
      `spells ${progress.spells.join(',') || 'none'}`,
    ]);
  }
}
