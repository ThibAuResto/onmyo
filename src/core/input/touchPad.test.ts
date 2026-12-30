import { describe, expect, it } from 'vitest';
import { TOUCH } from '../../../data/ui/touch';
import { padWay } from './touchPad';

describe('the four ways under a thumb (#486)', () => {
  it('does nothing at their centre', () => {
    expect(padWay(0, 0, null)).toBeNull();
    expect(padWay(TOUCH.dead - 1, 0, 'right')).toBeNull();
  });

  it.each([
    [-20, 3, 'left'],
    [20, -3, 'right'],
    [3, -20, 'up'],
    [-3, 20, 'down'],
  ] as const)('%i, %i goes %s', (dx, dy, way) => {
    expect(padWay(dx, dy, null)).toBe(way);
  });

  it('keeps its way between two buttons, until the turn is clear', () => {
    expect(padWay(30, 32, 'right')).toBe('right');
    expect(padWay(32, 30, 'down')).toBe('down');
    expect(padWay(30, 45, 'right')).toBe('down');
  });
});
