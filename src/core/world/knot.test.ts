import { describe, expect, it } from 'vitest';
import type { Direction } from '../movement/Walker';
import { Knot } from './knot';

/** The same numbers, over and over. */
const cycle = (...numbers: number[]) => {
  let i = 0;
  return () => numbers[i++ % numbers.length] ?? 0;
};
const other = (side: Direction | undefined): Direction => (side === 'up' ? 'down' : 'up');

describe('Hodoki (#452)', () => {
  it('comes loose loop after loop, then opens', () => {
    const knot = new Knot(4, cycle(0.1, 0.9, 0.5));
    expect(knot.sides).toHaveLength(4);
    expect(knot.sides.map((side) => knot.pull(side))).toEqual([
      'loosens',
      'loosens',
      'loosens',
      'opens',
    ]);
    expect(knot.open).toBe(true);
  });

  it('tightens when pulled the wrong way, and may be tried again without end', () => {
    const knot = new Knot(4, cycle(0.3, 0.7, 0.1, 0.99, 0.5));
    for (let i = 0; i < 20; i++) {
      const [first, second] = knot.sides;
      expect(knot.pull(first ?? 'up')).toBe('loosens');
      expect(knot.pull(other(second))).toBe('tightens');
      expect([knot.done, knot.open]).toEqual([0, false]);
    }
    for (const side of [...knot.sides]) knot.pull(side);
    expect(knot.open).toBe(true);
  });

  it('keeps what it has let go, for the last one of the game (#559)', () => {
    const knot = new Knot(6, cycle(0.3, 0.7, 0.1, 0.99, 0.5), true);
    const [first, second] = knot.sides;
    knot.pull(first ?? 'up');
    expect(knot.pull(other(second))).toBe('tightens');
    expect(knot.done).toBe(1);
    expect(knot.sides).toHaveLength(6);
    while (!knot.open) expect(knot.pull(knot.sides[knot.done] ?? 'up')).not.toBe('tightens');
  });

  it('never asks for the same side twice in a row, whatever the draw', () => {
    for (const draw of [0, 0.25, 0.5, 0.75, 1]) {
      const { sides } = new Knot(6, () => draw);
      expect(sides.every((side, i) => side !== sides[i - 1])).toBe(true);
    }
  });
});
