import { describe, expect, it } from 'vitest';
import { RAIN } from '../../../data/rain';
import { RAIN_STEPS } from '../../../data/story';
import { YEAR_1 } from '../../../data/year1';
import { YEAR_2 } from '../../../data/year2';
import { under } from '../lighting/dayCycle';
import { dropsAt, splashesAt } from './rainfall';

const VIEW = { x: 300, y: 120, width: 640, height: 360 };

describe('the rains of summer (#351)', () => {
  it('keeps every drop and every splash in the view, on whole pixels', () => {
    for (const ms of [0, 1234, 60_000])
      for (const { x, y } of [...dropsAt(RAIN, ms, VIEW), ...splashesAt(RAIN, ms, VIEW)]) {
        expect([x, y].every(Number.isInteger)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(VIEW.x);
        expect(x).toBeLessThanOrEqual(VIEW.x + VIEW.width);
        expect(y).toBeGreaterThanOrEqual(VIEW.y);
        expect(y).toBeLessThanOrEqual(VIEW.y + VIEW.height);
      }
  });

  it('stays over the map when the view moves', () => {
    const [before] = dropsAt(RAIN, 0, VIEW);
    const [moved] = dropsAt(RAIN, 0, { ...VIEW, x: VIEW.x + 1 });
    if (before === undefined || moved === undefined) throw new Error('none');
    expect((moved.x - before.x) % VIEW.width).toBe(0);
  });

  it('never falls in the first two years', () => {
    for (const { id } of [...YEAR_1, ...YEAR_2]) expect(RAIN_STEPS.has(id)).toBe(false);
  });

  it('dims the day by its share, and leaves it whole once it is over', () => {
    const day = { ambient: 0xffffff, lanterns: 0 };
    expect(under(RAIN.sky, day, 1).ambient).toBe(RAIN.sky);
    expect(under(RAIN.sky, day, 0)).toEqual(day);
  });
});
