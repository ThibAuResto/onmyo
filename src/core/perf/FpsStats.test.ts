import { describe, expect, it } from 'vitest';
import { FpsStats } from './FpsStats';

describe('FpsStats', () => {
  it('reports nothing before the first frame', () => {
    const stats = new FpsStats(1000);
    expect(stats.average).toBe(0);
    expect(stats.min).toBe(0);
  });

  it('averages frames over the time they took', () => {
    const stats = new FpsStats(1000);
    for (let i = 0; i < 10; i++) stats.record(20);
    expect(stats.average).toBeCloseTo(50);
  });

  it('takes the slowest frame as the minimum', () => {
    const stats = new FpsStats(1000);
    stats.record(10);
    stats.record(40);
    stats.record(10);
    expect(stats.min).toBeCloseTo(25);
    expect(stats.average).toBeCloseTo(50);
  });

  it('forgets frames older than its window', () => {
    const stats = new FpsStats(100);
    stats.record(50); // slow frame, then 100 ms of fast ones push it out
    for (let i = 0; i < 10; i++) stats.record(10);
    expect(stats.min).toBeCloseTo(100);
    expect(stats.average).toBeCloseTo(100);
  });

  it('starts over on reset', () => {
    const stats = new FpsStats(1000);
    stats.record(100);
    stats.reset();
    stats.record(10);
    expect(stats.min).toBeCloseTo(100);
  });

  describe('tick', () => {
    it('records nothing on the first frame: no gap to measure yet', () => {
      const stats = new FpsStats(1000);
      stats.tick(5000);
      expect(stats.average).toBe(0);
      expect(stats.min).toBe(0);
    });

    it('records the real gap between two frames', () => {
      const stats = new FpsStats(1000);
      stats.tick(0);
      stats.tick(16);
      stats.tick(116); // a 100 ms hitch
      stats.tick(132);
      expect(stats.min).toBeCloseTo(10);
    });

    it('measures the steps the game takes, however the browser frames fall', () => {
      // Screen faster than the limit: the game steps every 13.9 ms.
      const stats = new FpsStats(1000);
      for (let i = 0; i <= 20; i++) stats.tick(i * 13.9);
      expect(stats.average).toBeCloseTo(1000 / 13.9);
      expect(stats.min).toBeCloseTo(1000 / 13.9);
    });

    it('forgets the previous frame on reset', () => {
      const stats = new FpsStats(1000);
      stats.tick(0);
      stats.reset();
      stats.tick(10_000); // a hidden tab: this gap must not count
      expect(stats.min).toBe(0);
      stats.tick(10_020);
      expect(stats.min).toBeCloseTo(50);
    });
  });
});
