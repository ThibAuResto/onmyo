import { describe, expect, it } from 'vitest';
import { Wheel } from './Wheel';

describe('the wheel (#534)', () => {
  it('turns a notch into lines, once', () => {
    const wheel = new Wheel();
    wheel.turn(100, 0);
    expect(wheel.take()).toBe(2);
    expect(wheel.take()).toBe(0);
    wheel.turn(-3, 1);
    expect(wheel.take()).toBe(-1);
  });

  it('adds up the small moves of a trackpad, and turns back at once', () => {
    const wheel = new Wheel();
    for (let i = 0; i < 9; i++) wheel.turn(5, 0);
    expect(wheel.take()).toBe(0);
    wheel.turn(5, 0);
    expect(wheel.take()).toBe(1);
    wheel.turn(45, 0);
    wheel.turn(-50, 0);
    expect(wheel.take()).toBe(-1);
  });
});
