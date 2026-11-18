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

/**
 * Swaps Phaser 4.2.1's `TimeStep.stepLimitFPS` for one driven by our
 * `FrameLimiter` (#47, ADR 0006). Same bookkeeping as Phaser's, but the limit
 * holds within 1 fps and the game sees each millisecond once.
 *
 * Call right after `new Phaser.Game`: the loop binds `stepLimitFPS` when it
 * starts, and again on every `setFPSLimit`.
 */
export function installFrameLimiter(game: Phaser.Game): void {
  const loop = game.loop as Phaser.Core.TimeStep & LoopInternals;
  let limiter: FrameLimiter | null = null;
  let limit = 0;

  loop.stepLimitFPS = (time: number): void => {
    if (limiter === null || limit !== loop.fpsLimit) {
      limit = loop.fpsLimit;
      limiter = new FrameLimiter(limit);
    }
    loop.now = time;
    // Chrome sometimes gives a negative delta.
    const raw = Math.max(0, time - loop.lastTime);
    loop.rawDelta = raw;
    loop.time += raw;
    // Phaser's smoothing (spike guard) stays for the game's delta.
    const smoothed = loop.smoothStep ? loop.smoothDelta(raw) : raw;
    if (time >= loop.nextFpsUpdate) loop.updateFPS(time);
    loop.framesThisSecond++;

    const delta = limiter.frame(raw, smoothed);
    if (delta !== null) {
      loop.delta = delta;
      loop.callback(time, delta);
    }
    loop.lastTime = time;
    loop.frame++;
  };
}
