import { describe, expect, it } from 'vitest';
import { TRACK_IDS, TRACKS } from '../../../data/music/tracks';
import {
  checkLoop,
  crossfadeGains,
  crossfadeProgress,
  nextVoiceSeek,
  shouldCrossfade,
  type MusicLoop,
} from './musicLoop';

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

describe('crossfadeProgress', () => {
  it('runs from 0 to 1 over one fade of the new voice', () => {
    expect(crossfadeProgress(8, 8, loop.fade)).toBe(0);
    expect(crossfadeProgress(9, 8, loop.fade)).toBe(0.5);
    expect(crossfadeProgress(10, 8, loop.fade)).toBe(1);
  });

  it('is clamped', () => {
    expect(crossfadeProgress(7, 8, loop.fade)).toBe(0);
    expect(crossfadeProgress(30, 8, loop.fade)).toBe(1);
  });
});

describe('crossfadeGains', () => {
  it('goes from the old voice to the new one', () => {
    expect(crossfadeGains(0)).toEqual({ fadeOut: 1, fadeIn: 0 });
    const end = crossfadeGains(1);
    expect(end.fadeOut).toBeCloseTo(0, 9);
    expect(end.fadeIn).toBe(1);
  });

  it('keeps the sum constant when both voices play the same samples', () => {
    for (const progress of [0, 0.25, 0.5, 1]) {
      const { fadeOut, fadeIn } = crossfadeGains(progress, true);
      expect(fadeOut + fadeIn).toBeCloseTo(1, 9);
    }
  });

  it('keeps the power constant halfway, where a linear fade dips', () => {
    for (const progress of [0.25, 0.5, 0.75]) {
      const { fadeOut, fadeIn } = crossfadeGains(progress);
      expect(fadeOut ** 2 + fadeIn ** 2).toBeCloseTo(1, 9);
    }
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

describe('the tracks (#77)', () => {
  it.each(TRACK_IDS)('%s: its loop fits its file, its volume is one', (id) => {
    const track = TRACKS[id];
    expect(() => checkLoop(track, track.duration)).not.toThrow();
    expect(track.volume).toBeGreaterThan(0);
    expect(track.volume).toBeLessThanOrEqual(1);
  });

  it('share no key', () => {
    expect(new Set(TRACK_IDS.map((id) => TRACKS[id].key)).size).toBe(TRACK_IDS.length);
  });
});
