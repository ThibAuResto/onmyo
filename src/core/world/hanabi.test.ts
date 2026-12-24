import { describe, expect, it } from 'vitest';
import { HANABI } from '../../../data/hanabi';
import { sparksAt } from './hanabi';

const { shell } = HANABI;
const life = shell.riseMs + shell.bloomMs;
const all = shell.rings.reduce((sum, count) => sum + count, 0);

describe('the fireworks of the party (#278)', () => {
  it('climb as one spark, up to where they burst', () => {
    const start = sparksAt(shell, 0, 0);
    expect(start).toEqual([{ x: 0, y: shell.climb, ring: 0 }]);
    const end = sparksAt(shell, shell.riseMs - 1, 0)[0];
    expect(Math.abs(end?.y ?? 99)).toBeLessThan(1);
  });

  it('open into every ring, never wider than their radius', () => {
    const open = sparksAt(shell, shell.riseMs + shell.bloomMs / 2, 1);
    expect(open).toHaveLength(all);
    for (const { x } of open) expect(Math.abs(x)).toBeLessThanOrEqual(shell.radius);
  });

  it('go out little by little, then leave nothing', () => {
    const late = sparksAt(shell, life - shell.bloomMs * 0.1, 0).length;
    expect(late).toBeGreaterThan(0);
    expect(late).toBeLessThan(all);
    expect(sparksAt(shell, life, 0)).toEqual([]);
    expect(sparksAt(shell, -1, 0)).toEqual([]);
  });
});
