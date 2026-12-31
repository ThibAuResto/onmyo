import { describe, expect, it } from 'vitest';
import {
  DAY_KEYFRAMES,
  HELD_KEYFRAMES,
  MOONLESS_KEYFRAMES,
  WINTER_SUN,
} from '../../../data/lighting';
import { DayClock, isPlainDay, lightAt, sunHour, type DayKeyframe } from './dayCycle';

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

describe('the short days of winter (#386)', () => {
  it('gets light later and dark sooner, and noon is still noon', () => {
    expect(sunHour(8, WINTER_SUN)).toBe(6.5);
    expect(sunHour(17, WINTER_SUN)).toBe(19);
    expect(lightAt(sunHour(12, WINTER_SUN), DAY_KEYFRAMES)).toEqual({
      ambient: 0xffffff,
      lanterns: 0,
    });
  });

  it('never goes back, from one midnight to the next', () => {
    let before = -1;
    for (let hour = 0; hour < 24; hour += 0.25) {
      const now = sunHour(hour, WINTER_SUN);
      expect(now).toBeGreaterThan(before);
      expect(now).toBeLessThan(24);
      before = now;
    }
  });
});

describe('a night without a moon (#496)', () => {
  it('is darker than the others, never black, and its days are the same', () => {
    const parts = (color: number): number[] => [color >> 16, (color >> 8) & 255, color & 255];
    const [night, moonless] = [DAY_KEYFRAMES, MOONLESS_KEYFRAMES].map((keys) =>
      parts(lightAt(0, keys).ambient),
    );
    for (const [i, part] of (moonless ?? []).entries()) {
      expect(part).toBeLessThan(night?.[i] ?? 0);
      expect(part).toBeGreaterThan(0x20);
    }
    expect(lightAt(12, MOONLESS_KEYFRAMES)).toEqual(lightAt(12, DAY_KEYFRAMES));
  });

  it('has cold days too in year 7: bluer than red, and one still reads by them (#546)', () => {
    for (const hour of [7, 12, 19]) {
      const { ambient } = lightAt(hour, HELD_KEYFRAMES);
      const [red, green, blue] = [ambient >> 16, (ambient >> 8) & 255, ambient & 255];
      expect(blue).toBeGreaterThanOrEqual(Math.min(red, 0xa0));
      expect(red - blue).toBeLessThan(0x10);
      expect(green).toBeGreaterThan(0x80);
    }
    expect(lightAt(0, HELD_KEYFRAMES)).toEqual(lightAt(0, MOONLESS_KEYFRAMES));
  });
});
