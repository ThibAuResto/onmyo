import { describe, expect, it } from 'vitest';
import { DECOR, FIELD_GATE, SPOTS, YEARS } from '../../data/story';
import { FIELDS_OPEN } from '../../data/year2';

const [gate] = DECOR.filter((d) => d.props === FIELD_GATE.props);
const [spot] = SPOTS.filter((s) => s.area === FIELD_GATE.area);

describe('the way to the rice fields (#295)', () => {
  it('stays shut all through year 1, and opens in year 2', () => {
    for (const { id } of YEARS[1] ?? []) expect(gate?.steps, id).toContain(id);
    expect((YEARS[2] ?? []).some(({ id }) => !gate?.steps.includes(id))).toBe(true);
  });

  it('says why at every step it is shut, and only then', () => {
    const steps = Object.values(YEARS).flatMap((year) => (year ?? []).map((step) => step.id));
    for (const step of steps) {
      expect(gate?.steps.includes(step), step).toBe(!FIELDS_OPEN.includes(step));
      expect(spot?.steps?.includes(step), step).toBe(gate?.steps.includes(step));
    }
  });
});
