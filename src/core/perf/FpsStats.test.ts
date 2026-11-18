import { describe, expect, it } from 'vitest';
import { FpsStats } from './FpsStats';
import { FrameLimiter } from './FrameLimiter';

/** Ticks at 0, then after each of `gaps` (ms), as frames that long would. */
function frames(stats: FpsStats, ...gaps: number[]): void {
  let now = 0;
  stats.tick(now);
  for (const gap of gaps) {
    now += gap;
    stats.tick(now);
  }
}

describe('FpsStats', () => {
  it('reports nothing before the first frame', () => {
    const stats = new FpsStats(1000);
    expect(stats.average).toBe(0);
    expect(stats.min).toBe(0);
  });

  it('records nothing on the first tick: no gap to measure yet', () => {
    const stats = new FpsStats(1000);
    stats.tick(5000);
    expect(stats.average).toBe(0);
    expect(stats.min).toBe(0);
  });

  it('averages frames over the time they took', () => {
    const stats = new FpsStats(1000);
    frames(stats, ...Array<number>(10).fill(20));
    expect(stats.average).toBeCloseTo(50);
  });

  it('takes the slowest frame as the minimum', () => {
    const stats = new FpsStats(1000);
    frames(stats, 10, 40, 10);
    expect(stats.min).toBeCloseTo(25);
    expect(stats.average).toBeCloseTo(50);
  });

  it('keeps a hitch between normal frames', () => {
    const stats = new FpsStats(1000);
    frames(stats, 16, 100, 16);
    expect(stats.min).toBeCloseTo(10);
  });

  it('forgets frames older than its window', () => {
    const stats = new FpsStats(100);
    // A slow frame, then 100 ms of fast ones push it out.
    frames(stats, 50, ...Array<number>(10).fill(10));
    expect(stats.min).toBeCloseTo(100);
    expect(stats.average).toBeCloseTo(100);
  });

  it('starts over on reset, previous frame included', () => {
    const stats = new FpsStats(1000);
    frames(stats, 100);
    stats.reset();
    stats.tick(10_000); // a hidden tab: this gap must not count
    expect(stats.min).toBe(0);
    stats.tick(10_010);
    expect(stats.min).toBeCloseTo(100);
  });

  it('measures the game steps, not the browser frames a limit skips', () => {
    // 144 Hz screen, limit 120: the limiter skips some browser frames. A
    // per-browser-frame delta (Phaser's rawDelta) would read 144 (#67).
    const screenFrameMs = 1000 / 144;
    const limiter = new FrameLimiter(120);
    const stats = new FpsStats(1000);
    for (let i = 1; i <= 288; i++) {
      if (limiter.frame(screenFrameMs) !== null) stats.tick(i * screenFrameMs);
    }
    expect(stats.average).toBeGreaterThan(118);
    expect(stats.average).toBeLessThan(122);
  });
});
