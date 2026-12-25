import { describe, expect, it } from 'vitest';
import {
  CREATURE_POSES,
  CREATURE_REST,
  CREATURE_RISE,
  IDLE,
  idleRow,
  PACES,
  PERSON_CYCLES,
  PERSON_POSES,
  POSE,
  restRow,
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

describe('a creature at rest (#333)', () => {
  it('breathes in and out through its rows, in one breath', () => {
    const { first, breaths } = CREATURE_REST;
    const from = IDLE.breathMs;
    const rows = Array.from({ length: breaths }, (_, i) =>
      restRow(from + ((i + 0.5) / breaths) * IDLE.breathMs),
    );
    expect(rows).toEqual(Array.from({ length: breaths }, (_, i) => first + i));
  });

  it('blinks as its body is down, so that only its eyes move', () => {
    const { first, blink, blinkAtMs } = CREATURE_REST;
    expect(restRow(blinkAtMs - 1)).toBe(first);
    expect(restRow(blinkAtMs)).toBe(blink);
    expect(restRow(blinkAtMs + IDLE.blinkMs)).toBe(first);
    expect(CREATURE_RISE[blink]).toBe(CREATURE_RISE[first]);
  });

  it('says how high its body is in every row of its sheet', () => {
    expect(CREATURE_RISE).toHaveLength(CREATURE_POSES);
    expect(CREATURE_REST.first + CREATURE_REST.breaths).toBe(CREATURE_REST.blink);
  });
});
