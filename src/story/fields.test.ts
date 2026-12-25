import { describe, expect, it } from 'vitest';
import { DECOR, FIELD_GATE, SPOTS, STORY } from '../../data/story';

const [gate] = DECOR.filter((d) => d.props === FIELD_GATE.props);
const [spot] = SPOTS.filter((s) => s.area === FIELD_GATE.area);

describe('the way to the rice fields (#295)', () => {
  it('stays shut all through year 1, and opens in year 2', () => {
    for (const { id } of STORY[1]?.steps ?? []) expect(gate?.steps, id).toContain(id);
    expect((STORY[2]?.steps ?? []).some(({ id }) => !gate?.steps.includes(id))).toBe(true);
  });

  it('says why at every step it is shut, and only then', () => {
    const years = Object.values(STORY).filter((year) => year !== undefined);
    const steps = years.flatMap((year) => year.steps.map((step) => step.id));
    const open = years.flatMap((year) => year.fieldsOpen);
    for (const step of steps) {
      expect(gate?.steps.includes(step), step).toBe(!open.includes(step));
      expect(spot?.steps?.includes(step), step).toBe(gate?.steps.includes(step));
    }
  });
});
