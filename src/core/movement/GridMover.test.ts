import { describe, expect, it } from 'vitest';
import { GridMover } from './GridMover';
import type { Direction, TilePoint } from './Walker';

/** Open field with walls at the given tiles. */
const walls =
  (...blocked: [number, number][]) =>
  (x: number, y: number): boolean =>
    blocked.some(([bx, by]) => bx === x && by === y);

const open = walls();

function mover(isBlocked = open): GridMover {
  return new GridMover({ tileX: 5, tileY: 5, tilesPerSecond: 4, isBlocked });
}

describe('GridMover', () => {
  it('starts idle on its tile, facing down', () => {
    const m = mover();
    expect(m.position).toEqual({ x: 5, y: 5 });
    expect(m.tile).toEqual({ x: 5, y: 5 });
    expect(m.facing).toBe('down');
    expect(m.moving).toBe(false);
  });

  it('stays still without intent', () => {
    const m = mover();
    m.update(1, null);
    expect(m.position).toEqual({ x: 5, y: 5 });
    expect(m.moving).toBe(false);
  });

  it('moves at its speed, independent of frame length', () => {
    const m = mover();
    m.update(0.125, 'right'); // 4 tiles/s × 0.125 s = half a tile
    expect(m.position).toEqual({ x: 5.5, y: 5 });
    expect(m.moving).toBe(true);
    expect(m.facing).toBe('right');
  });

  it('finishes the tile even when the intent is released', () => {
    const m = mover();
    m.update(0.125, 'right');
    m.update(0.125, null);
    expect(m.position).toEqual({ x: 6, y: 5 });
    expect(m.moving).toBe(false);
  });

  it('cannot change direction in the middle of a tile', () => {
    const m = mover();
    m.update(0.125, 'right');
    m.update(0.0625, 'down');
    expect(m.position).toEqual({ x: 5.75, y: 5 });
    expect(m.facing).toBe('right');
  });

  it('keeps leftover distance across tiles while held, without stalling', () => {
    const m = mover();
    m.update(0.3, 'right'); // 1.2 tiles
    expect(m.position.x).toBeCloseTo(6.2);
    expect(m.moving).toBe(true);
  });

  it('turns at a tile boundary and spends the leftover in the new direction', () => {
    const m = mover();
    m.update(0.25, 'right'); // exactly one tile
    m.update(0.125, 'up');
    expect(m.position).toEqual({ x: 6, y: 4.5 });
    expect(m.facing).toBe('up');
  });

  it('gives the same position for one long frame or many short ones', () => {
    const big = mover();
    const small = mover();
    big.update(1.1, 'left');
    for (let i = 0; i < 110; i++) small.update(0.01, 'left');
    expect(small.position.x).toBeCloseTo(big.position.x);
    expect(small.position.y).toBeCloseTo(big.position.y);
  });

  it('turns to face a wall without moving into it', () => {
    const m = mover(walls([5, 4]));
    m.update(0.5, 'up');
    expect(m.position).toEqual({ x: 5, y: 5 });
    expect(m.facing).toBe('up');
    expect(m.moving).toBe(false);
  });

  it('stops exactly on the last free tile before a wall', () => {
    const m = mover(walls([8, 5]));
    m.update(2, 'right');
    expect(m.position).toEqual({ x: 7, y: 5 });
    expect(m.moving).toBe(false);
  });

  it.each<[Direction, number, number]>([
    ['up', 5, 4],
    ['down', 5, 6],
    ['left', 4, 5],
    ['right', 6, 5],
  ])('steps %s to (%i, %i)', (dir, x, y) => {
    const m = mover();
    m.update(0.25, dir);
    m.update(0, null);
    expect(m.tile).toEqual({ x, y });
  });

  it('reports each tile it leaves when a step starts, never when blocked', () => {
    const left: TilePoint[] = [];
    const m = new GridMover({
      tileX: 5,
      tileY: 5,
      tilesPerSecond: 4,
      isBlocked: walls([8, 5]),
      onStepStart: (from) => left.push(from),
    });
    m.update(0.1, 'right');
    expect(left).toEqual([{ x: 5, y: 5 }]);
    m.update(2, 'right'); // chains to (7, 5), then bumps the wall
    expect(left).toEqual([
      { x: 5, y: 5 },
      { x: 6, y: 5 },
    ]);
  });

  it('reports the tile it stands on until it reaches the next one', () => {
    const m = mover();
    m.update(0.2, 'down');
    expect(m.tile).toEqual({ x: 5, y: 5 });
    m.update(0.05, null);
    expect(m.tile).toEqual({ x: 5, y: 6 });
  });

  it('starts facing the given direction', () => {
    const m = new GridMover({
      tileX: 0,
      tileY: 0,
      tilesPerSecond: 4,
      isBlocked: open,
      facing: 'up',
    });
    expect(m.facing).toBe('up');
  });

  it('halts on a tile when told to, even with the intent held and distance left', () => {
    const arrived: TilePoint[] = [];
    const door = { x: 7, y: 5 };
    const m = new GridMover({
      tileX: 5,
      tileY: 5,
      tilesPerSecond: 4,
      isBlocked: open,
      onStepEnd: (tile) => {
        arrived.push(tile);
        return tile.x === door.x && tile.y === door.y;
      },
    });
    m.update(1, 'right'); // 4 tiles of budget, but the door is 2 tiles away
    expect(m.tile).toEqual(door);
    expect(m.moving).toBe(false);
    expect(arrived).toEqual([
      { x: 6, y: 5 },
      { x: 7, y: 5 },
    ]);
  });
});
