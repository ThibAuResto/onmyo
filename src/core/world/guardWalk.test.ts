import { describe, expect, it } from 'vitest';
import { FALLS, GUARD_WALK, guardGesture } from '../../../data/guardWalk';
import { GestureRun } from '../combat/GestureRun';

describe('the falls of the road (#391)', () => {
  it('ask for the press as the ring meets the circle, kinder after each miss', () => {
    for (const fall of Object.values(FALLS)) {
      const at = (press: number, misses = 0): string | null =>
        new GestureRun(guardGesture(fall, misses)).update(press, [{ kind: 'press', atMs: press }]);
      expect(at(fall.closesMs)).toBe('success');
      expect(at(fall.closesMs - GUARD_WALK.toleranceMs - 10)).toBe('miss');
      expect(at(fall.closesMs - GUARD_WALK.toleranceMs - 10, 1)).toBe('success');
      const kindest = guardGesture(fall, 99);
      expect(kindest.kind === 'tap' && kindest.toleranceMs).toBe(GUARD_WALK.kindestMs);
      // The whole window is played before it is too late.
      expect(GUARD_WALK.kindestMs).toBeLessThan(GUARD_WALK.lateMs);
    }
  });
});
