import { describe, expect, it } from 'vitest';
import { nextInCycle } from './cycle';

describe('nextInCycle', () => {
  it('gives the value after the current one', () => {
    expect(nextInCycle([60, 30, 0], 60)).toBe(30);
  });

  it('wraps from the last value to the first', () => {
    expect(nextInCycle([60, 30, 0], 0)).toBe(60);
  });

  it('starts from the first value when the current one is not listed', () => {
    expect(nextInCycle([60, 30, 0], 144)).toBe(60);
  });
});
