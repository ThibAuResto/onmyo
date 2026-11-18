import { describe, expect, it } from 'vitest';
import { SfxGate } from './SfxGate';

describe('SfxGate', () => {
  it('lets a sound play again only once its gap has passed', () => {
    const gate = new SfxGate(8);
    expect(gate.tryStart('hit', 1000, 100)).toBe(true);
    expect(gate.tryStart('hit', 1099, 100)).toBe(false);
    expect(gate.tryStart('hit', 1100, 100)).toBe(true);
  });

  it('keeps each sound to its own gap', () => {
    const gate = new SfxGate(8);
    expect(gate.tryStart('hit', 1000, 100)).toBe(true);
    expect(gate.tryStart('menuMove', 1010, 100)).toBe(true);
  });

  it('drops a new sound while all voices play, until one ends', () => {
    const gate = new SfxGate(2);
    expect(gate.tryStart('a', 0, 0)).toBe(true);
    expect(gate.tryStart('b', 0, 0)).toBe(true);
    expect(gate.tryStart('c', 0, 0)).toBe(false);
    gate.ended();
    expect(gate.tryStart('c', 0, 0)).toBe(true);
  });

  it('does not count a dropped sound as played', () => {
    const gate = new SfxGate(1);
    gate.tryStart('a', 0, 0);
    expect(gate.tryStart('b', 50, 100)).toBe(false);
    gate.ended();
    // b never played: its gap does not hold it back.
    expect(gate.tryStart('b', 60, 100)).toBe(true);
  });
});
