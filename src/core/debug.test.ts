import { describe, expect, it } from 'vitest';
import { isDebug } from './debug';

describe('isDebug', () => {
  it('is on with ?debug in the URL', () => {
    expect(isDebug('?debug')).toBe(true);
    expect(isDebug('?lang=fr&debug=1')).toBe(true);
  });

  it('is off otherwise', () => {
    expect(isDebug('')).toBe(false);
    expect(isDebug('?debugger')).toBe(false);
  });
});
