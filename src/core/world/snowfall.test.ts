import { describe, expect, it } from 'vitest';
import { SNOWFLAKES } from '../../../data/snow';
import { flakesAt } from './snowfall';

const VIEW = { x: 300, y: 120, width: 640, height: 360 };

describe('the first snow (#305)', () => {
  it('keeps every flake in the view, on whole pixels', () => {
    for (const ms of [0, 1234, 60_000])
      for (const { x, y } of flakesAt(SNOWFLAKES, ms, VIEW)) {
        expect([x, y].every(Number.isInteger)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(VIEW.x);
        expect(x).toBeLessThanOrEqual(VIEW.x + VIEW.width);
        expect(y).toBeGreaterThanOrEqual(VIEW.y);
        expect(y).toBeLessThanOrEqual(VIEW.y + VIEW.height);
      }
  });

  it('falls, and stays over the map when the view moves', () => {
    const [before] = flakesAt(SNOWFLAKES, 0, VIEW);
    const [after] = flakesAt(SNOWFLAKES, 100, VIEW);
    const [moved] = flakesAt(SNOWFLAKES, 0, { ...VIEW, x: VIEW.x + 1 });
    if (before === undefined || after === undefined || moved === undefined) throw new Error('none');
    expect((after.y - before.y + VIEW.height) % VIEW.height).toBeGreaterThan(0);
    expect((moved.x - before.x) % VIEW.width).toBe(0);
  });
});
