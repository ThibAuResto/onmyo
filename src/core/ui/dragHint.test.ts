import { describe, expect, it } from 'vitest';
import { dragHint } from './dragHint';

describe('the gesture that shows how to drag (#537)', () => {
  it('takes, carries all the way, lets go, and starts again', () => {
    expect(dragHint(0)).toEqual({ way: 0, alpha: 0 });
    expect(dragHint(850)).toEqual({ way: 0.5, alpha: 1 });
    expect(dragHint(1350)).toEqual({ way: 1, alpha: 1 });
    expect(dragHint(2000).alpha).toBe(0);
    expect(dragHint(2700)).toEqual(dragHint(0));
  });

  it('never goes back on its way', () => {
    for (let ms = 10; ms < 2700; ms += 10) {
      expect(dragHint(ms).way).toBeGreaterThanOrEqual(dragHint(ms - 10).way);
    }
  });
});
