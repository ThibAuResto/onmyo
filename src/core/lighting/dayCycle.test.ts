import { describe, expect, it } from 'vitest';
import { DayClock, isPlainDay, lightAt, type DayKeyframe } from './dayCycle';

const KEYS: readonly DayKeyframe[] = [
  { hour: 6, ambient: 0x000000, lanterns: 1 },
  { hour: 12, ambient: 0xffffff, lanterns: 0 },
  { hour: 18, ambient: 0x804020, lanterns: 0.5 },
];

describe('DayClock', () => {
  it('starts at the given hour', () => {
    expect(new DayClock({ dayLengthSeconds: 240, startHour: 9 }).hour).toBe(9);
  });

  it('jumps to a set hour, within the day', () => {
    const clock = new DayClock({ dayLengthSeconds: 240, startHour: 21 });
    clock.set(7);
    expect(clock.hour).toBe(7);
    expect(() => clock.set(24)).toThrow();
  });

  it('turns one game hour per 1/24 of the day length', () => {
    const clock = new DayClock({ dayLengthSeconds: 240, startHour: 9 });
    clock.update(10);
    expect(clock.hour).toBeCloseTo(10);
  });

  it('runs faster with a speed factor', () => {
    const clock = new DayClock({ dayLengthSeconds: 240, startHour: 0 });
    clock.speed = 60;
    clock.update(1);
    expect(clock.hour).toBeCloseTo(6);
  });

  it('wraps past midnight', () => {
    const clock = new DayClock({ dayLengthSeconds: 240, startHour: 23 });
    clock.update(20);
    expect(clock.hour).toBeCloseTo(1);
  });

  it('rejects a start hour outside the day', () => {
    expect(() => new DayClock({ dayLengthSeconds: 240, startHour: 24 })).toThrow();
  });
});

describe('lightAt', () => {
  it('gives a keyframe exactly on its hour', () => {
    expect(lightAt(12, KEYS)).toEqual({ ambient: 0xffffff, lanterns: 0 });
  });

  it('blends each colour channel between two keyframes', () => {
    expect(lightAt(9, KEYS)).toEqual({ ambient: 0x808080, lanterns: 0.5 });
  });

  it('blends across midnight, from the last keyframe to the first', () => {
    // 18h → 6h next day is 12 hours; midnight is half way.
    expect(lightAt(0, KEYS)).toEqual({ ambient: 0x402010, lanterns: 0.75 });
  });

  it('holds a single keyframe all day', () => {
    expect(lightAt(3, [{ hour: 10, ambient: 0x123456, lanterns: 0.2 }])).toEqual({
      ambient: 0x123456,
      lanterns: 0.2,
    });
  });

  it('needs no light worked out in broad daylight, and only then (#280)', () => {
    expect(isPlainDay(lightAt(12, KEYS))).toBe(true);
    expect(isPlainDay(lightAt(12.5, KEYS))).toBe(false);
    expect(isPlainDay({ ambient: 0xffffff, lanterns: 0.1 })).toBe(false);
  });

  it('needs at least one keyframe', () => {
    expect(() => lightAt(3, [])).toThrow();
  });
});
