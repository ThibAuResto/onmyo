import { describe, expect, it } from 'vitest';
import { pathLength, pointAlong } from './path';

// An L-shaped walk: 32 px right, then 16 px down.
const L = [
  { x: 0, y: 0 },
  { x: 32, y: 0 },
  { x: 32, y: 16 },
];

describe('pathLength', () => {
  it('adds up the legs', () => {
    expect(pathLength(L)).toBe(48);
  });

  it('counts a diagonal leg as tiles across plus tiles down, like a grid walker', () => {
    expect(
      pathLength([
        { x: 0, y: 0 },
        { x: 16, y: 16 },
      ]),
    ).toBe(32);
  });

  it('is 0 for a single point or none', () => {
    expect(pathLength([{ x: 3, y: 4 }])).toBe(0);
    expect(pathLength([])).toBe(0);
  });
});

describe('pointAlong', () => {
  it('starts on the first point, on the first leg', () => {
    expect(pointAlong(L, 0)).toEqual({ x: 0, y: 0, leg: 0 });
  });

  it('walks along a leg in proportion', () => {
    expect(pointAlong(L, 8)).toEqual({ x: 8, y: 0, leg: 0 });
  });

  it('turns the corner onto the next leg', () => {
    expect(pointAlong(L, 40)).toEqual({ x: 32, y: 8, leg: 1 });
  });

  it('stops on the last point past the end', () => {
    expect(pointAlong(L, 99)).toEqual({ x: 32, y: 16, leg: 1 });
  });

  it('skips legs of no length', () => {
    const still = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 10 },
    ];
    expect(pointAlong(still, 5)).toEqual({ x: 0, y: 5, leg: 1 });
  });

  // The same distance gives the same point: the walk depends on time, not frames.
  it('depends only on the distance, whatever the steps taken to reach it', () => {
    const fine = Array.from({ length: 48 }, (_, i) => pointAlong(L, i + 1)).at(-1);
    expect(fine).toEqual(pointAlong(L, 48));
  });
});
