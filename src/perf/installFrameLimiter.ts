import type Phaser from 'phaser';
import { FrameLimiter } from '../core/perf/FrameLimiter';

/** TimeStep fields that Phaser's typings leave out. */
interface LoopInternals {
  time: number;
  frame: number;
  framesThisSecond: number;
  nextFpsUpdate: number;
  callback: (time: number, delta: number) => void;
}

/** The part of Phaser's `TimeStep` this module reads and replaces. */
export type PatchableLoop = Pick<
  Phaser.Core.TimeStep,
  | 'fpsLimit'
  | 'now'
  | 'lastTime'
  | 'rawDelta'
  | 'delta'
  | 'smoothStep'
  | 'smoothDelta'
  | 'updateFPS'
  | 'stepLimitFPS'
  | 'resetDelta'
  | 'setFPSLimit'
> &
  LoopInternals;

/**
 * Swaps Phaser 4.3.0's `TimeStep.stepLimitFPS` for one driven by our
 * `FrameLimiter` (#47, ADR 0006). Same bookkeeping as Phaser's, but the limit
 * holds within 1 fps on screens whose frames fall a hair short of it.
 *
 * Call right after `new Phaser.Game`. Throws if Phaser no longer has the
 * methods it replaces: after a Phaser update, check ADR 0006 again.
 */
export function installFrameLimiter(game: { readonly loop: Phaser.Core.TimeStep }): void {
  const loop = game.loop as unknown as PatchableLoop;
  if (typeof loop.stepLimitFPS !== 'function' || typeof loop.resetDelta !== 'function') {
    throw new Error('Phaser TimeStep changed: stepLimitFPS or resetDelta missing (ADR 0006)');
  }
  let limiter: FrameLimiter | null = null;
  let limit = 0;

  // Phaser resets its clock when the loop restarts (tab shown again, limit changed).
  const resetDelta = loop.resetDelta.bind(loop);
  loop.resetDelta = (): void => {
    resetDelta();
    limiter?.restart();
  };

  loop.stepLimitFPS = (time: number): void => {
    if (limiter === null) limiter = new FrameLimiter(loop.fpsLimit);
    else if (limit !== loop.fpsLimit) limiter.setLimit(loop.fpsLimit);
    limit = loop.fpsLimit;
    loop.now = time;
    // Chrome sometimes gives a negative delta.
    const raw = Math.max(0, time - loop.lastTime);
    loop.rawDelta = raw;
    loop.time += raw;
    // Phaser's smoothing (spike guard) stays for the game's delta.
    const smoothed = loop.smoothStep ? loop.smoothDelta(raw) : raw;
    if (time >= loop.nextFpsUpdate) loop.updateFPS(time);

    const delta = limiter.frame(raw, smoothed);
    if (delta !== null) {
      // Counted on steps only, so `actualFps` is the game's rate, not the screen's.
      loop.framesThisSecond++;
      loop.delta = delta;
      loop.callback(time, delta);
    }
    loop.lastTime = time;
    loop.frame++;
  };

  // If the loop already runs, it bound Phaser's step: rebind ours.
  loop.setFPSLimit(loop.fpsLimit);
}
