import { describe, expect, it } from 'vitest';
import { DRIFTS, FIREFLIES } from '../../../data/air';
import { driftAt, firefliesAt, runsOf } from './air';

const VIEW = { x: 300, y: 120, width: 640, height: 360 };
const inView = ({ x, y }: { x: number; y: number }): boolean =>
  x >= VIEW.x && x <= VIEW.x + VIEW.width && y >= VIEW.y && y <= VIEW.y + VIEW.height;

describe('the air of the maps (#326)', () => {
  it.each(Object.entries(DRIFTS))(
    '%s: keeps what drifts in the view, on whole pixels',
    (_, def) => {
      for (const ms of [0, 1234, 3_600_000])
        for (const one of driftAt(def, ms, VIEW)) {
          expect(inView(one)).toBe(true);
          expect([one.x, one.y].every(Number.isInteger)).toBe(true);
          expect(def.turns[one.turn]).toBeDefined();
          expect(def.colors[one.color]).toBeDefined();
        }
    },
  );

  it.each(Object.entries(DRIFTS))('%s: knows the colour of every letter drawn', (_, def) => {
    for (const colors of def.colors)
      for (const letter of new Set(def.turns.flat().join('').replaceAll('.', '')))
        expect(colors[letter]).toMatch(/^#/);
  });

  it('stays over the map when the view moves', () => {
    const def = DRIFTS.spring;
    if (def === undefined) throw new Error('no petals');
    const [before] = driftAt(def, 500, VIEW);
    const [after] = driftAt(def, 500, { ...VIEW, x: VIEW.x + 1 });
    expect(((after?.x ?? 0) - (before?.x ?? 1)) % VIEW.width).toBe(0);
  });

  it('lights only some of the fireflies at a time', () => {
    for (const ms of [0, 999, 20_000]) {
      const lit = firefliesAt(FIREFLIES, ms, VIEW);
      expect(lit.length).toBeGreaterThan(0);
      expect(lit.length).toBeLessThan(FIREFLIES.count);
      expect(lit.every((fly) => inView(fly) && fly.glow <= 1)).toBe(true);
    }
  });
});

it('draws in as few rectangles as the rows allow', () => {
  expect(runsOf(['.aab', 'c..c'])).toEqual([
    { x: 1, y: 0, width: 2, letter: 'a' },
    { x: 3, y: 0, width: 1, letter: 'b' },
    { x: 0, y: 1, width: 1, letter: 'c' },
    { x: 3, y: 1, width: 1, letter: 'c' },
  ]);
});
