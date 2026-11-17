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
});
