import { describe, expect, it } from 'vitest';
import { Follower } from './Follower';
import { GridMover } from './GridMover';
import { frameTiles, type Direction } from './Walker';

/** Open field with walls at the given tiles. */
const walls =
  (...blocked: [number, number][]) =>
  (x: number, y: number): boolean =>
    blocked.some(([bx, by]) => bx === x && by === y);

/** A leader on (5, 5) and a follower right below it, wired like the scene. */
function pair(isBlocked = walls()) {
  const follower = new Follower({ tileX: 5, tileY: 6 });
  const leader = new GridMover({
    tileX: 5,
    tileY: 5,
    isBlocked,
    onStepStart: (from) => follower.follow(from),
  });
  const frame = (tiles: number, intent: Direction | null): void => {
    leader.update(tiles, intent);
    follower.update(tiles);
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

  it('keeps one tile behind through changes of pace in the middle of a step (#332)', () => {
    const { leader, follower, frame } = pair();
    let y = 5;
    for (const tiles of [0.4, 0.7, 0.2, 0.7]) {
      frame(tiles, 'up');
      y -= tiles;
      expect(leader.position.y).toBeCloseTo(y);
      expect(follower.position.y).toBeCloseTo(y + 1);
    }
  });

  it('never walks a whole tile in one frame, however late (#332)', () => {
    expect(frameTiles(500, 0.5)).toBe(0.25);
    for (const speed of [4, 7]) expect(frameTiles(2000, speed)).toBeLessThan(1);
  });

  it('steps onto the tile the leader just left', () => {
    const { follower, frame } = pair();
    frame(1, 'right'); // leader (5,5) → (6,5)
    expect(follower.tile).toEqual({ x: 5, y: 5 });
    expect(follower.moving).toBe(false);
  });

  it('moves in step with the leader, one tile behind', () => {
    const { leader, follower, frame } = pair();
    frame(0.5, 'up');
    expect(leader.position).toEqual({ x: 5, y: 4.5 });
    expect(follower.position).toEqual({ x: 5, y: 5.5 });
  });

  it('stays still when the leader bumps a wall', () => {
    const { leader, follower, frame } = pair(walls([6, 5]));
    frame(2, 'right');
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
      frame(0.2, 'right');
      record();
    }
    for (let i = 0; i < 20; i++) {
      frame(0.2, 'up');
      record();
    }
    expect(visited.slice(0, 4)).toEqual(['5,6', '5,5', '6,5', '7,5']);
  });

  it('faces the direction of its own step, not the leader’s', () => {
    const { leader, follower, frame } = pair();
    frame(1, 'right'); // follower goes up into (5, 5)
    frame(0.5, 'down'); // leader turns down, follower now goes right
    expect(leader.facing).toBe('down');
    expect(follower.facing).toBe('right');
  });

  it('gets left behind by as many tiles as its gap, and never catches up', () => {
    const leader = new GridMover({
      tileX: 5,
      tileY: 5,
      isBlocked: () => false,
      onStepStart: (from) => follower.follow(from),
    });
    const follower: Follower = new Follower({ tileX: 5, tileY: 6, gap: 1 });
    leader.update(1, 'up');
    follower.update(1);
    expect(follower.tile).toEqual({ x: 5, y: 6 });
    for (let i = 0; i < 3; i++) {
      leader.update(1, 'up');
      follower.update(1);
    }
    expect(leader.tile).toEqual({ x: 5, y: 1 });
    expect(follower.tile).toEqual({ x: 5, y: 3 });
  });

  it('keeps its facing once it stops', () => {
    const { follower, frame } = pair();
    frame(1, 'right');
    frame(4, null);
    expect(follower.facing).toBe('up');
  });

  it('stays one tile behind after one long frame', () => {
    const { leader, follower, frame } = pair();
    frame(4.4, 'left');
    expect(leader.position.x).toBeCloseTo(0.6);
    expect(follower.position.x).toBeCloseTo(1.6);
    expect(follower.position.y).toBeCloseTo(5);
  });

  it('gives the same result for one long frame or many short ones', () => {
    const big = pair();
    const small = pair();
    big.frame(2.4, 'right');
    big.frame(2.4, 'down');
    for (let i = 0; i < 60; i++) small.frame(0.04, 'right');
    for (let i = 0; i < 60; i++) small.frame(0.04, 'down');
    expect(small.follower.position.x).toBeCloseTo(big.follower.position.x);
    expect(small.follower.position.y).toBeCloseTo(big.follower.position.y);
  });

  it('swaps places when the leader walks back onto it', () => {
    const { leader, follower, frame } = pair();
    frame(1, 'down'); // leader (5,5) → (5,6), follower (5,6) → (5,5)
    expect(leader.tile).toEqual({ x: 5, y: 6 });
    expect(follower.tile).toEqual({ x: 5, y: 5 });
  });

  it('ignores a target equal to its own tile', () => {
    const f = new Follower({ tileX: 3, tileY: 3 });
    f.follow({ x: 3, y: 3 });
    f.update(4);
    expect(f.tile).toEqual({ x: 3, y: 3 });
    expect(f.moving).toBe(false);
  });

  it('jumps straight to a target that is not next to it', () => {
    const f = new Follower({ tileX: 0, tileY: 0 });
    f.follow({ x: 4, y: 2 });
    f.update(0.04);
    expect(f.tile).toEqual({ x: 4, y: 2 });
    expect(f.moving).toBe(false);
  });

  it('walks back to its trail when it is close, and says each tile it leaves', () => {
    const left: { x: number; y: number }[] = [];
    const follower = new Follower({
      tileX: 5,
      tileY: 5,
      walksBack: 3,
      onStepStart: (from) => left.push(from),
    });
    follower.follow({ x: 4, y: 4 });
    follower.update(0.4);
    expect(follower.moving).toBe(true);
    expect(follower.tile).toEqual({ x: 5, y: 5 });
    follower.update(4);
    expect(follower.tile).toEqual({ x: 4, y: 4 });
    expect(left).toEqual([
      { x: 5, y: 5 },
      { x: 5, y: 4 },
    ]);
    follower.follow({ x: 20, y: 4 });
    follower.update(0.04);
    expect(follower.tile).toEqual({ x: 20, y: 4 });
  });

  it('starts facing the given direction', () => {
    const f = new Follower({ tileX: 0, tileY: 0, facing: 'left' });
    expect(f.facing).toBe('left');
  });
});

describe('place (#391)', () => {
  it('steps back with its leader, and follows on from there', () => {
    const follower = new Follower({ tileX: 5, tileY: 1, facing: 'left' });
    follower.place({ x: 8, y: 1 });
    expect(follower.tile).toEqual({ x: 8, y: 1 });
    expect(follower.facing).toBe('left');
    follower.follow({ x: 7, y: 1 });
    follower.update(0.5);
    // Never in the middle of a step.
    follower.place({ x: 0, y: 0 });
    follower.update(0.5);
    expect(follower.tile).toEqual({ x: 7, y: 1 });
  });
});
