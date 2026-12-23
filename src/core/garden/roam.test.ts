import { describe, expect, it } from 'vitest';
import { roam } from './roam';

const anywhere = (): boolean => true;

describe('the creatures of the walled garden (GAME_DESIGN.md §5.4)', () => {
  it('a tamed one comes to the player, and stays beside them', () => {
    let tile = { x: 0, y: 0 };
    for (let i = 0; i < 20; i++) {
      tile = roam(tile, 'tame', { x: 4, y: 3 }, anywhere, () => 0.5) ?? tile;
    }
    expect(Math.abs(tile.x - 4) + Math.abs(tile.y - 3)).toBe(1);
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
