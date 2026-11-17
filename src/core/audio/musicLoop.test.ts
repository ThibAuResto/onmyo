import { describe, expect, it } from 'vitest';
import { THEME_MUSIC } from '../../../data/music/tracks';
import { checkLoop, reentrySeek, shouldCrossfade, type MusicLoop } from './musicLoop';

const loop: MusicLoop = { loopStart: 10, loopEnd: 50, fade: 2 };

describe('shouldCrossfade', () => {
  it('waits until the fade before the loop end', () => {
    expect(shouldCrossfade(0, loop)).toBe(false);
    expect(shouldCrossfade(47.9, loop)).toBe(false);
  });

  it('fires once the fade starts', () => {
    expect(shouldCrossfade(48, loop)).toBe(true);
    expect(shouldCrossfade(55, loop)).toBe(true);
  });
});

describe('reentrySeek', () => {
  it('starts the next voice one fade before the loop start, so both line up at the cut', () => {
    // The old voice reaches loopEnd when the new one reaches loopStart.
    // Old voice at 48 → 50, new voice at 8 → 10: both hit the cut after one fade.
    expect(reentrySeek(loop)).toBe(8);
  });
});

describe('checkLoop', () => {
  it('accepts a sound loop', () => {
    expect(() => checkLoop(loop, 60)).not.toThrow();
  });

  it('refuses a loop start before the fade', () => {
    expect(() => checkLoop({ ...loop, loopStart: 1 }, 60)).toThrow(/loopStart/);
  });

  it('refuses a loop shorter than two fades', () => {
    expect(() => checkLoop({ ...loop, loopEnd: 13 }, 60)).toThrow(/too short/);
  });

  it('refuses a loop end past the sound', () => {
    expect(() => checkLoop(loop, 49)).toThrow(/loopEnd/);
  });
});

describe('THEME_MUSIC', () => {
  it('has a sound loop for its 62.8 s file', () => {
    expect(() => checkLoop(THEME_MUSIC, 62.8)).not.toThrow();
  });
});
