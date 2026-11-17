import { describe, expect, it } from 'vitest';
import { THEME_MUSIC } from '../../../data/music/tracks';
import { checkLoop, nextVoiceSeek, shouldCrossfade, type MusicLoop } from './musicLoop';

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

describe('nextVoiceSeek', () => {
  it('starts the next voice one fade before the loop start, so both line up at the cut', () => {
    // Old voice at 48 → 50, new voice at 8 → 10: both hit the cut after one fade.
    expect(nextVoiceSeek(48, loop)).toBe(8);
  });

  it('keeps the voices in phase when the crossfade fires late', () => {
    // One frame late at 30 fps: the new voice starts 33 ms further too.
    expect(nextVoiceSeek(48.033, loop)).toBeCloseTo(8.033, 6);
  });

  it('stays in phase after a long stall', () => {
    // Past the loop end: the same moment, one period earlier.
    expect(nextVoiceSeek(55, loop)).toBe(15);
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
