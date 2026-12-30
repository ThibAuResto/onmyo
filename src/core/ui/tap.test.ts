import { describe, expect, it } from 'vitest';
import { boxAt, stepAt } from './tap';

const box = (x: number, y: number) => ({ x, y, width: 20, height: 10 });

describe('a finger on a menu (#486)', () => {
  it('takes the box under it', () => {
    expect(boxAt([box(0, 0), box(0, 12)], { x: 5, y: 15 })).toBe(1);
  });

  it('takes the nearest when it lands between two', () => {
    expect(boxAt([box(0, 0), box(0, 14)], { x: 5, y: 11 })).toBe(0);
    expect(boxAt([box(0, 0), box(0, 14)], { x: 5, y: 13 })).toBe(1);
  });

  it('takes none too far, nor one that is not shown', () => {
    expect(boxAt([box(0, 0)], { x: 5, y: 14 })).toBeNull();
    expect(boxAt([undefined, box(40, 0)], { x: 5, y: 5 })).toBeNull();
    expect(boxAt([undefined, box(0, 0)], { x: 5, y: 5 })).toBe(1);
  });

  it('steps a value back on its left half, on on its right', () => {
    expect(stepAt(box(0, 0), { x: 4, y: 5 })).toBe(-1);
    expect(stepAt(box(0, 0), { x: 16, y: 5 })).toBe(1);
  });
});
