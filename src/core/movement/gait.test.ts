import { describe, expect, it } from 'vitest';
import { IDLE, idleRow, PERSON_POSES, PERSON_WALK, POSE, walkPhase } from '../../../data/gait';

describe('how people move (#329)', () => {
  it('walks through its rows in one turn, and stands on the others', () => {
    const phases = PERSON_WALK.rows.map(walkPhase);
    expect(phases[0]).toBe(0);
    expect(phases[4]).toBeCloseTo(Math.PI);
    expect(phases).not.toContain(null);
    for (const row of [POSE.stand, POSE.breath, POSE.blink]) {
      expect(walkPhase(row)).toBeNull();
      expect(row).toBeLessThan(PERSON_POSES);
    }
  });

  it('breathes in, breathes out, and blinks now and then', () => {
    expect(idleRow(0)).toBe(POSE.stand);
    expect(idleRow(IDLE.breathMs / 2)).toBe(POSE.breath);
    expect(idleRow(IDLE.blinkAtMs)).toBe(POSE.blink);
    expect(idleRow(IDLE.blinkAtMs + IDLE.blinkMs)).toBe(POSE.stand);
    expect(idleRow(IDLE.blinkAtMs + IDLE.blinkEveryMs)).toBe(POSE.blink);
  });

  it('never blinks on a breath out: the head would jump', () => {
    for (let ms = 1; ms < IDLE.blinkEveryMs * 3; ms++)
      if (idleRow(ms) === POSE.blink) {
        expect(idleRow(ms - 1)).not.toBe(POSE.breath);
        expect(idleRow(ms + 1)).not.toBe(POSE.breath);
      }
  });
});
