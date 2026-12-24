import { describe, expect, it } from 'vitest';
import { FrameLimiter } from './FrameLimiter';

/** Browser frames at `hz` for `seconds`, each timestamp off by up to `jitter` ms. */
function frames(hz: number, seconds: number, jitter = 0, seed = 1): number[] {
  let state = seed;
  const random = (): number => (state = (state * 16807) % 2147483647) / 2147483647;
  const times = Array.from({ length: Math.round(hz * seconds) + 1 }, (_, i) => {
    return (i * 1000) / hz + (random() - 0.5) * 2 * jitter;
  });
  return times.slice(1).map((t, i) => t - (times[i] ?? 0));
}

/** Feeds every frame; returns the game steps per second and the game time they cover. */
function run(limiter: FrameLimiter, elapsed: readonly number[]) {
  const real = elapsed.reduce((a, b) => a + b, 0);
  let steps = 0;
  let gameTime = 0;
  for (const ms of elapsed) {
    const delta = limiter.frame(ms);
    if (delta === null) continue;
    steps++;
    gameTime += delta;
  }
  return { perSecond: (steps * 1000) / real, gameTime, real };
}

describe('FrameLimiter', () => {
  const screens = [60, 120, 144, 165, 240];
  const limits = [120, 60, 30];

  for (const hz of screens) {
    for (const limit of limits) {
      for (const jitter of [0, 0.5, 2]) {
        it(`holds ${limit} fps, or the screen's ${hz} if lower (jitter ${jitter} ms)`, () => {
          const { perSecond } = run(new FrameLimiter(limit), frames(hz, 20, jitter));
          expect(Math.abs(perSecond - Math.min(limit, hz))).toBeLessThanOrEqual(1);
        });

        it(`counts every ms of real time once at ${hz} Hz, limit ${limit} (jitter ${jitter} ms)`, () => {
          const { gameTime, real } = run(new FrameLimiter(limit), frames(hz, 20, jitter));
          // Only the frames after the last step are still pending.
          expect(real - gameTime).toBeGreaterThanOrEqual(-1e-6);
          expect(real - gameTime).toBeLessThan(1000 / limit);
        });
      }
    }
  }

  it('steps on two 120 Hz frames that fall a hair short of 1000/60 ms', () => {
    const limiter = new FrameLimiter(60);
    expect(limiter.frame(8.33)).toBeNull();
    expect(limiter.frame(8.33)).toBeCloseTo(16.66);
  });

  it('passes the game delta it is given, summed since the last step', () => {
    const limiter = new FrameLimiter(30);
    expect(limiter.frame(16.7, 16)).toBeNull();
    expect(limiter.frame(16.7, 17)).toBe(33);
  });

  it('does not burst after a long frame', () => {
    const limiter = new FrameLimiter(60);
    // 120 Hz, then a 100 ms hitch, then 120 Hz again.
    for (let i = 0; i < 10; i++) limiter.frame(1000 / 120);
    expect(limiter.frame(100)).not.toBeNull();
    // Back on the 60 fps rhythm: one step every two 120 Hz frames, no catch-up.
    const after = Array.from({ length: 6 }, () => limiter.frame(1000 / 120) !== null);
    expect(after.filter(Boolean)).toHaveLength(3);
  });

  it("hands out Phaser's smoothed time once, hitch included", () => {
    // Phaser's smoothing: the average of the last 10 deltas, history starting at 1000/60.
    const history = Array.from({ length: 10 }, () => 1000 / 60);
    const smooth = (ms: number): number => {
      history.shift();
      history.push(ms);
      return history.reduce((a, b) => a + b, 0) / history.length;
    };
    const limiter = new FrameLimiter(60);
    const elapsed = [...frames(120, 5), 100, ...frames(120, 5)];
    let smoothed = 0;
    let handedOut = 0;
    for (const ms of elapsed) {
      const delta = smooth(ms);
      smoothed += delta;
      handedOut += limiter.frame(ms, delta) ?? 0;
    }
    // Every smoothed ms handed out once; only the frames after the last step wait.
    expect(smoothed - handedOut).toBeGreaterThanOrEqual(-1e-6);
    expect(smoothed - handedOut).toBeLessThan(1000 / 60);
    // And the smoothed time stays within one history window of real time.
    const real = elapsed.reduce((a, b) => a + b, 0);
    expect(Math.abs(real - smoothed)).toBeLessThan(10 * 100);
  });

  it('keeps the game time not yet handed out when the limit changes', () => {
    const limiter = new FrameLimiter(30);
    expect(limiter.frame(10)).toBeNull();
    limiter.setLimit(60);
    expect(limiter.frame(10)).toBeNull();
    expect(limiter.frame(10)).toBe(30);
  });

  it('drops the carried phase on a restart, not the pending time', () => {
    const limiter = new FrameLimiter(60);
    expect(limiter.frame(10)).toBeNull();
    limiter.restart();
    // Without the restart, 10 + 6 ms would reach the interval and step.
    expect(limiter.frame(6)).toBeNull();
    expect(limiter.frame(12)).toBe(28);
  });

  it('rejects a limit that is not above 0', () => {
    expect(() => new FrameLimiter(0)).toThrow(RangeError);
    expect(() => new FrameLimiter(-30)).toThrow(RangeError);
  });
});
