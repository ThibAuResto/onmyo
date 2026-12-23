import { describe, expect, it } from 'vitest';
import { isVolume, stepVolume, VOLUME, volumeGain } from './volume';

describe('stepVolume', () => {
  it('goes by steps, from silent to full, and stops at both ends', () => {
    expect(stepVolume(50, 1)).toBe(60);
    expect(stepVolume(50, -1)).toBe(40);
    expect(stepVolume(0, -1)).toBe(0);
    expect(stepVolume(VOLUME.max, 1)).toBe(VOLUME.max);
  });

  it('only lands on valid volumes', () => {
    for (let v = 0, i = 0; i <= 12; i++, v = stepVolume(v, 1)) expect(isVolume(v)).toBe(true);
  });
});

describe('volumeGain', () => {
  it('is silent at 0 and leaves the mix as it is at 100', () => {
    expect(volumeGain(0)).toBe(0);
    expect(volumeGain(100)).toBe(1);
  });

  it('rises all the way', () => {
    for (let v = 0; v < VOLUME.max; v += VOLUME.step) {
      expect(volumeGain(v + VOLUME.step)).toBeGreaterThan(volumeGain(v));
    }
  });
});

describe('isVolume', () => {
  it.each([-10, 110, 55, 0.5, NaN, '50', null, undefined])('refuses %s', (value) => {
    expect(isVolume(value)).toBe(false);
  });
});
