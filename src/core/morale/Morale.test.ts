import { describe, expect, it } from 'vitest';
import { Morale } from './Morale';

describe('Morale', () => {
  it('starts neutral', () => {
    expect(new Morale(100).value).toBe(0);
  });

  it('moves towards light or darkness', () => {
    const morale = new Morale(100);
    morale.shift(10);
    morale.shift(10);
    morale.shift(-5);
    expect(morale.value).toBe(15);
  });

  it('stays within its limit, either way', () => {
    const morale = new Morale(20);
    morale.shift(50);
    expect(morale.value).toBe(20);
    morale.shift(-100);
    expect(morale.value).toBe(-20);
  });

  it('can start from a saved value, clamped', () => {
    expect(new Morale(100, -30).value).toBe(-30);
    expect(new Morale(100, 500).value).toBe(100);
  });
});
