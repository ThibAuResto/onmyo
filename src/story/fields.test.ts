import { describe, expect, it } from 'vitest';
import { FIELD_GATE, fieldsOpen, SPOTS, YEARS } from '../../data/story';

describe('the way to the rice fields (#295)', () => {
  it('stays shut all through year 1, and opens in year 2', () => {
    expect((YEARS[1] ?? []).some((step) => fieldsOpen(step.id))).toBe(false);
    expect((YEARS[2] ?? []).some((step) => fieldsOpen(step.id))).toBe(true);
    expect(fieldsOpen(null)).toBe(false);
  });

  it('says why at every step it is shut, and only then', () => {
    const [spot] = SPOTS.filter((s) => s.area === FIELD_GATE.area);
    const steps = Object.values(YEARS).flatMap((year) => (year ?? []).map((step) => step.id));
    for (const step of steps) expect(spot?.steps?.includes(step), step).toBe(!fieldsOpen(step));
  });
});
