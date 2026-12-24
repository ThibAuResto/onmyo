import { describe, expect, it } from 'vitest';
import { FPS_LIMITS } from '../../../data/performance';
import { AutoRate, FRAME_RATES, isFrameRate } from './frameRate';

/** Plays 10 s of frames, each lasting what `gap` gives; true if the limit fell. */
function falls(gap: (frame: number) => number, auto = new AutoRate()): boolean {
  let now = 0;
  for (let i = 0; now < 10_000; i++) {
    if (auto.tick(now)) return true;
    now += gap(i);
  }
  return false;
}

describe('the frame rate choices', () => {
  it('offers every limit, 120 first, then automatic', () => {
    expect(FRAME_RATES).toEqual([...FPS_LIMITS, 'auto']);
    expect(FRAME_RATES[0]).toBe(120);
    for (const rate of FRAME_RATES) expect(isFrameRate(rate)).toBe(true);
    for (const other of [90, '60', null, undefined]) expect(isFrameRate(other)).toBe(false);
  });
});

describe('AutoRate', () => {
  it('keeps a machine that holds 120', () => {
    expect(falls(() => 1000 / 120)).toBe(false);
    // One hitch now and then is no reason.
    expect(falls((i) => (i % 100 === 0 ? 40 : 1000 / 120))).toBe(false);
  });

  it('falls when a 120 Hz screen often waits for the machine', () => {
    expect(falls((i) => (i % 3 === 0 ? 1000 / 60 : 1000 / 120))).toBe(true);
  });

  it.each([60, 75, 100])('keeps a steady %d Hz screen', (hz) => {
    expect(falls((i) => 1000 / hz + (i % 2 === 0 ? 0.3 : -0.3))).toBe(false);
  });

  it('keeps 120 held on a 144 Hz screen, whose frames are uneven', () => {
    expect(falls((i) => (i % 6 === 0 ? 2000 / 144 : 1000 / 144))).toBe(false);
  });

  it('does not count a hidden tab as slow frames', () => {
    const auto = new AutoRate();
    auto.tick(0);
    auto.reset();
    expect(auto.tick(60_000)).toBe(false);
    expect(falls(() => 1000 / 120, auto)).toBe(false);
  });
});
