import { describe, expect, it } from 'vitest';
import {
  IDLE,
  idleRow,
  PACES,
  PERSON_POSES,
  PERSON_CYCLES,
  POSE,
  strideOf,
} from '../../../data/gait';

describe('how people move (#329)', () => {
  it.each(PACES)('goes through the rows of a %s in one turn', (pace) => {
    const strides = PERSON_CYCLES[pace].rows.map(strideOf);
    expect(strides[0]).toEqual({ pace, phase: 0 });
    expect(strides[4]?.phase).toBeCloseTo(Math.PI);
    expect(strides).not.toContain(null);
    expect(Math.max(...PERSON_CYCLES[pace].rows)).toBeLessThan(PERSON_POSES);
  });

  it('stands on the other rows', () => {
    for (const row of [POSE.stand, POSE.breath, POSE.blink]) expect(strideOf(row)).toBeNull();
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
