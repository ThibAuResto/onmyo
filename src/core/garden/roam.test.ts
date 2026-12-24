import { describe, expect, it } from 'vitest';
import { roam } from './roam';

const anywhere = (): boolean => true;

describe('the creatures of the walled garden (GAME_DESIGN.md §5.4)', () => {
  /** The same draws every time. */
  const draws = (): (() => number) => {
    let seed = 7;
    return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  };
  const player = { x: 4, y: 3 };
  const stroll = (method: 'tame' | 'bind', start: { x: number; y: number }) => {
    const random = draws();
    let tile = start;
    return Array.from(
      { length: 60 },
      () => (tile = roam(tile, method, player, anywhere, random) ?? tile),
    );
  };
  const distance = (t: { x: number; y: number }): number =>
    Math.abs(t.x - player.x) + Math.abs(t.y - player.y);
  const places = (tiles: { x: number; y: number }[]): number =>
    new Set(tiles.map((t) => `${t.x},${t.y}`)).size;

  it('a tamed one comes to the player, then strolls around them (#313)', () => {
    const settled = stroll('tame', { x: -3, y: 0 }).slice(12);
    expect(Math.max(...settled.map(distance))).toBeLessThanOrEqual(3);
    expect(places(settled)).toBeGreaterThan(4);
  });

  it('a bound one strolls too, but never close (#313)', () => {
    const settled = stroll('bind', { x: 4, y: 4 }).slice(4);
    expect(Math.min(...settled.map(distance))).toBeGreaterThanOrEqual(3);
    expect(places(settled)).toBeGreaterThan(4);
  });

  it('steps aside when the player walks onto it', () => {
    for (const method of ['tame', 'bind'] as const) {
      const here = { x: 3, y: 3 };
      expect(roam(here, method, here, anywhere, () => 0)).toEqual({ x: 3, y: 2 });
    }
  });

  it('a bound one goes away, and stays put in a corner', () => {
    expect(roam({ x: 3, y: 3 }, 'bind', { x: 3, y: 4 }, anywhere, () => 0)).toEqual({ x: 3, y: 2 });
    expect(
      roam(
        { x: 0, y: 0 },
        'bind',
        { x: 1, y: 1 },
        (t) => t.x + t.y > 0 && t.x >= 0 && t.y >= 0,
        () => 0,
      ),
    ).toBeNull();
  });

  it('wanders or rests with nobody around, never on a taken tile', () => {
    expect(roam({ x: 3, y: 3 }, 'tame', null, anywhere, () => 0.1)).toBeNull();
    expect(roam({ x: 3, y: 3 }, 'tame', null, anywhere, () => 0.9)).toEqual({ x: 4, y: 3 });
    expect(
      roam(
        { x: 3, y: 3 },
        'bind',
        null,
        () => false,
        () => 0.9,
      ),
    ).toBeNull();
  });
});
