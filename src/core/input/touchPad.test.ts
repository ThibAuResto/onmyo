import { describe, expect, it } from 'vitest';
import { TOUCH } from '../../../data/ui/touch';
import { NO_PUSH, padPush } from './touchPad';

const { dead, run } = TOUCH.pad;

describe('the cross under a thumb (#486)', () => {
  it('does nothing at its centre', () => {
    expect(padPush(0, 0, null)).toEqual(NO_PUSH);
    expect(padPush(dead - 1, 0, 'right')).toEqual(NO_PUSH);
  });

  it.each([
    [-20, 3, 'left'],
    [20, -3, 'right'],
    [3, -20, 'up'],
    [-3, 20, 'down'],
  ] as const)('%i, %i goes %s', (dx, dy, way) => {
    expect(padPush(dx, dy, null)).toEqual({ way, run: false });
  });

  it('runs once the thumb is pushed all the way', () => {
    expect(padPush(run - 1, 0, null).run).toBe(false);
    expect(padPush(run, 0, null)).toEqual({ way: 'right', run: true });
  });

  it('keeps its way near the diagonal, until the turn is clear', () => {
    expect(padPush(30, 32, 'right').way).toBe('right');
    expect(padPush(32, 30, 'down').way).toBe('down');
    expect(padPush(30, 45, 'right').way).toBe('down');
  });
});
