import { describe, expect, it } from 'vitest';
import { makeupCompensation } from './limiter';

describe('makeupCompensation', () => {
  it("undoes the compressor's own makeup gain, so quiet sound keeps its level", () => {
    // Web Audio spec, hard knee: a 0 dBFS input comes out at -6 + 6 / 12 = -5.5 dB,
    // so the node adds 0.6 × 5.5 = 3.3 dB to everything. Undo: -3.3 dB, a gain of 0.684.
    expect(makeupCompensation(-6, 12)).toBeCloseTo(0.684, 3);
  });

  it('changes nothing when the compressor does nothing', () => {
    expect(makeupCompensation(0, 12)).toBe(1);
    expect(makeupCompensation(-6, 1)).toBe(1);
  });
});
