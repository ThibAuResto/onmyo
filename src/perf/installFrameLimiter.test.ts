import type Phaser from 'phaser';
import { describe, expect, it, vi } from 'vitest';
import pkg from '../../package.json';
import { installFrameLimiter, type PatchableLoop } from './installFrameLimiter';

/** The few TimeStep members the patch uses, with Phaser's behaviour where it matters. */
function fakeLoop(fpsLimit: number) {
  const loop = {
    fpsLimit,
    now: 0,
    lastTime: 0,
    rawDelta: 0,
    delta: 0,
    time: 0,
    frame: 0,
    framesThisSecond: 0,
    nextFpsUpdate: Infinity,
    smoothStep: false,
    smoothDelta: (ms: number) => ms,
    updateFPS: vi.fn(),
    callback: vi.fn(),
    stepLimitFPS: vi.fn(),
    resetDelta: vi.fn(),
    setFPSLimit: vi.fn(),
  } satisfies PatchableLoop;
  installFrameLimiter({ loop: loop as unknown as Phaser.Core.TimeStep });
  return loop;
}

describe('installFrameLimiter', () => {
  it('steps the game at the limit with the real time, frame by frame', () => {
    const loop = fakeLoop(60);
    for (let i = 1; i <= 120; i++) loop.stepLimitFPS((i * 1000) / 120);

    expect(loop.callback).toHaveBeenCalledTimes(60);
    const gameTime = loop.callback.mock.calls.reduce((sum, [, delta]) => sum + delta, 0);
    expect(gameTime).toBeCloseTo(1000);
    expect(loop.lastTime).toBe(1000);
    expect(loop.time).toBeCloseTo(1000);
    expect(loop.frame).toBe(120);
    // Counted on steps: the game's rate, not the screen's.
    expect(loop.framesThisSecond).toBe(60);
  });

  it('rebinds its step in case the loop already runs', () => {
    const loop = fakeLoop(120);
    expect(loop.setFPSLimit).toHaveBeenCalledWith(120);
  });

  it("still runs Phaser's resetDelta when the loop restarts", () => {
    const loop = fakeLoop(60);
    const phaserReset = vi.fn();
    loop.resetDelta = phaserReset;
    installFrameLimiter({ loop: loop as unknown as Phaser.Core.TimeStep });
    loop.resetDelta();
    expect(phaserReset).toHaveBeenCalledOnce();
  });

  it('refuses a loop without the methods it replaces', () => {
    const loop = { ...fakeLoop(60), stepLimitFPS: undefined };
    expect(() => installFrameLimiter({ loop: loop as unknown as Phaser.Core.TimeStep })).toThrow(
      /ADR 0006/,
    );
  });

  it('is pinned to the Phaser version it was checked against', () => {
    // A Phaser update must re-check TimeStep against ADR 0006 before bumping this.
    expect(pkg.dependencies.phaser).toBe('4.3.0');
  });
});
