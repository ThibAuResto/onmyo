import { describe, expect, it } from 'vitest';
import { Follower } from './Follower';
import { GridMover } from './GridMover';
import type { Direction } from './Walker';

/** Open field with walls at the given tiles. */
const walls =
  (...blocked: [number, number][]) =>
  (x: number, y: number): boolean =>
    blocked.some(([bx, by]) => bx === x && by === y);

const SPEED = 4;

/** A leader on (5, 5) and a follower right below it, wired like the scene. */
function pair(isBlocked = walls()) {
  const follower = new Follower({ tileX: 5, tileY: 6, tilesPerSecond: SPEED });
  const leader = new GridMover({
    tileX: 5,
    tileY: 5,
    tilesPerSecond: SPEED,
    isBlocked,
    onStepStart: (from) => follower.follow(from),
  });
  const frame = (seconds: number, intent: Direction | null): void => {
    leader.update(seconds, intent);
    follower.update(seconds);
  };
  return { leader, follower, frame };
}

describe('Follower', () => {
  it('starts idle on its tile, facing down', () => {
    const { follower } = pair();
    expect(follower.tile).toEqual({ x: 5, y: 6 });
    expect(follower.position).toEqual({ x: 5, y: 6 });
    expect(follower.facing).toBe('down');
    expect(follower.moving).toBe(false);
  });

  it('steps onto the tile the leader just left', () => {
    const { follower, frame } = pair();
    frame(0.25, 'right'); // leader (5,5) → (6,5)
    expect(follower.tile).toEqual({ x: 5, y: 5 });
    expect(follower.moving).toBe(false);
  });

  it('moves in step with the leader, one tile behind', () => {
    const { leader, follower, frame } = pair();
    frame(0.125, 'up');
    expect(leader.position).toEqual({ x: 5, y: 4.5 });
    expect(follower.position).toEqual({ x: 5, y: 5.5 });
  });

  it('stays still when the leader bumps a wall', () => {
    const { leader, follower, frame } = pair(walls([6, 5]));
    frame(0.5, 'right');
    expect(leader.facing).toBe('right');
    expect(follower.tile).toEqual({ x: 5, y: 6 });
    expect(follower.moving).toBe(false);
  });

  it('only walks tiles the leader walked, so never through a wall', () => {
    // Leader goes right then up around a wall at (5, 4); the follower,
    // starting below, must go through (5, 5) and (6, 5), not cut a corner.
    const { follower, frame } = pair(walls([5, 4]));
    const visited: string[] = [];
    const record = (): void => {
      const t = follower.tile;
      if (visited.at(-1) !== `${t.x},${t.y}`) visited.push(`${t.x},${t.y}`);
    };
    record();
    for (let i = 0; i < 10; i++) {
      frame(0.05, 'right');
      record();
    }
    for (let i = 0; i < 20; i++) {
      frame(0.05, 'up');
      record();
    }
    expect(visited.slice(0, 4)).toEqual(['5,6', '5,5', '6,5', '7,5']);
  });

  it('faces the direction of its own step, not the leader’s', () => {
    const { leader, follower, frame } = pair();
    frame(0.25, 'right'); // follower goes up into (5, 5)
    frame(0.125, 'down'); // leader turns down, follower now goes right
    expect(leader.facing).toBe('down');
    expect(follower.facing).toBe('right');
  });

  it('keeps its facing once it stops', () => {
    const { follower, frame } = pair();
    frame(0.25, 'right');
    frame(1, null);
    expect(follower.facing).toBe('up');
  });

  it('stays one tile behind after one long frame', () => {
    const { leader, follower, frame } = pair();
    frame(1.1, 'left'); // 4.4 tiles
    expect(leader.position.x).toBeCloseTo(0.6);
    expect(follower.position.x).toBeCloseTo(1.6);
    expect(follower.position.y).toBeCloseTo(5);
  });

  it('gives the same result for one long frame or many short ones', () => {
    const big = pair();
    const small = pair();
    big.frame(0.6, 'right');
    big.frame(0.6, 'down');
    for (let i = 0; i < 60; i++) small.frame(0.01, 'right');
    for (let i = 0; i < 60; i++) small.frame(0.01, 'down');
    expect(small.follower.position.x).toBeCloseTo(big.follower.position.x);
    expect(small.follower.position.y).toBeCloseTo(big.follower.position.y);
  });

  it('swaps places when the leader walks back onto it', () => {
    const { leader, follower, frame } = pair();
    frame(0.25, 'down'); // leader (5,5) → (5,6), follower (5,6) → (5,5)
    expect(leader.tile).toEqual({ x: 5, y: 6 });
    expect(follower.tile).toEqual({ x: 5, y: 5 });
  });

  it('ignores a target equal to its own tile', () => {
    const f = new Follower({ tileX: 3, tileY: 3, tilesPerSecond: SPEED });
    f.follow({ x: 3, y: 3 });
    f.update(1);
    expect(f.tile).toEqual({ x: 3, y: 3 });
    expect(f.moving).toBe(false);
  });

  it('jumps straight to a target that is not next to it', () => {
    const f = new Follower({ tileX: 0, tileY: 0, tilesPerSecond: SPEED });
    f.follow({ x: 4, y: 2 });
    f.update(0.01);
    expect(f.tile).toEqual({ x: 4, y: 2 });
    expect(f.moving).toBe(false);
  });

  it('walks back to its trail when it is close, and says each tile it leaves', () => {
    const left: { x: number; y: number }[] = [];
    const follower = new Follower({
      tileX: 5,
      tileY: 5,
      tilesPerSecond: 4,
      walksBack: 3,
      onStepStart: (from) => left.push(from),
    });
    follower.follow({ x: 4, y: 4 });
    follower.update(0.1);
    expect(follower.moving).toBe(true);
    expect(follower.tile).toEqual({ x: 5, y: 5 });
    follower.update(1);
    expect(follower.tile).toEqual({ x: 4, y: 4 });
    expect(left).toEqual([
      { x: 5, y: 5 },
      { x: 5, y: 4 },
    ]);
    follower.follow({ x: 20, y: 4 });
    follower.update(0.01);
    expect(follower.tile).toEqual({ x: 20, y: 4 });
  });

  it('starts facing the given direction', () => {
    const f = new Follower({ tileX: 0, tileY: 0, tilesPerSecond: SPEED, facing: 'left' });
    expect(f.facing).toBe('left');
  });
});
