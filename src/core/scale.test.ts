import { describe, expect, it } from 'vitest';
import { integerZoom } from './scale';

describe('integerZoom', () => {
  it('fills a 1080p screen exactly at x6', () => {
    expect(integerZoom(1920, 1080, 320, 180)).toBe(6);
  });

  it('rounds down to stay whole and inside the viewport', () => {
    expect(integerZoom(1366, 768, 320, 180)).toBe(4);
  });

  it('is limited by the tighter axis', () => {
    expect(integerZoom(1920, 400, 320, 180)).toBe(2);
  });

  it('never goes below 1', () => {
    expect(integerZoom(200, 100, 320, 180)).toBe(1);
  });

  it('rejects an empty base resolution', () => {
    expect(() => integerZoom(800, 600, 0, 180)).toThrow(RangeError);
  });
});
