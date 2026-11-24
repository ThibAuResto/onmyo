import { describe, expect, it } from 'vitest';
import { arrival, doorAt, inArea, parseDoors, parseMarks, parseSpawns } from './zone';

/** A door rectangle as Tiled exports it, from tile (tx, ty), `wide` tiles wide. */
function tiledDoor(tx: number, ty: number, to: string, spawn: string, wide = 1): unknown {
  return {
    id: 1,
    name: 'door',
    x: tx * 16,
    y: ty * 16,
    width: wide * 16,
    height: 16,
    properties: [
      { name: 'to', type: 'string', value: to },
      { name: 'spawn', type: 'string', value: spawn },
    ],
  };
}

describe('parseDoors', () => {
  it('reads each door tile and where it leads', () => {
    const doors = parseDoors([tiledDoor(19, 6, 'house', 'entrance')], 16);
    expect(doorAt(doors, { x: 19, y: 6 })).toMatchObject({ to: 'house', spawn: 'entrance' });
  });

  it('makes every tile under a wide door a door', () => {
    const doors = parseDoors([tiledDoor(2, 3, 'hall', 'in', 2)], 16);
    expect(doorAt(doors, { x: 2, y: 3 })?.to).toBe('hall');
    expect(doorAt(doors, { x: 3, y: 3 })?.to).toBe('hall');
    expect(doorAt(doors, { x: 4, y: 3 })).toBeNull();
  });

  it('places a door drawn as a tile object by its bottom edge, as Tiled does', () => {
    const door = { ...(tiledDoor(2, 4, 'hall', 'in') as object), gid: 12 };
    const doors = parseDoors([door], 16);
    expect(doorAt(doors, { x: 2, y: 3 })?.to).toBe('hall');
    expect(doorAt(doors, { x: 2, y: 4 })).toBeNull();
  });
});

describe('parseSpawns', () => {
  const point = (name: string, x: number, y: number, properties?: unknown): unknown => ({
    name,
    point: true,
    x,
    y,
    ...(properties === undefined ? {} : { properties }),
  });

  it('reads each named point as a tile, facing down by default', () => {
    const spawns = parseSpawns([point('player', 328, 232)], 16);
    expect(spawns.get('player')).toEqual({ tile: { x: 20, y: 14 }, facing: 'down' });
  });

  it('reads the facing property', () => {
    const facing = [{ name: 'facing', type: 'string', value: 'up' }];
    const spawns = parseSpawns([point('entrance', 152, 152, facing)], 16);
    expect(spawns.get('entrance')?.facing).toBe('up');
  });

  it('rejects two spawn points with the same name', () => {
    expect(() => parseSpawns([point('house-door', 0, 0), point('house-door', 32, 0)], 16)).toThrow(
      /house-door/,
    );
  });

  it('rejects a spawn point without a name', () => {
    expect(() => parseSpawns([point('', 0, 0)], 16)).toThrow(/name/);
  });

  it('rejects a facing that is not a direction', () => {
    const facing = [{ name: 'facing', type: 'string', value: 'north' }];
    expect(() => parseSpawns([point('entrance', 0, 0, facing)], 16)).toThrow(/facing/);
  });
});

describe('arrival', () => {
  const nothing = (): boolean => false;

  it('puts the player on the spawn and the shiki one tile behind', () => {
    const placed = arrival({ tile: { x: 19, y: 7 }, facing: 'down' }, nothing);
    expect(placed).toEqual({ player: { x: 19, y: 7 }, shiki: { x: 19, y: 6 } });
  });

  it('puts the shiki under the player when the tile behind is blocked', () => {
    const wallBehind = (x: number, y: number): boolean => x === 7 && y === 5;
    const placed = arrival({ tile: { x: 8, y: 5 }, facing: 'right' }, wallBehind);
    expect(placed.shiki).toEqual({ x: 8, y: 5 });
  });
});

describe('doorAt', () => {
  const doors = parseDoors(
    [tiledDoor(19, 6, 'house', 'entrance'), tiledDoor(2, 3, 'cave', 'in')],
    16,
  );

  it('finds the door on a tile', () => {
    expect(doorAt(doors, { x: 2, y: 3 })?.to).toBe('cave');
  });

  it('finds nothing on a plain tile', () => {
    expect(doorAt(doors, { x: 19, y: 7 })).toBeNull();
  });
});

describe('parseMarks', () => {
  const marks = parseMarks(
    [
      { name: 'paper', x: 40, y: 72, width: 0, height: 0 },
      { name: 'act', x: 32, y: 48, width: 48, height: 16 },
    ],
    16,
  );

  it('reads a point as its tile, a rectangle as every tile under it', () => {
    expect(marks.get('paper')).toEqual({ x: 2, y: 4, width: 1, height: 1 });
    expect(marks.get('act')).toEqual({ x: 2, y: 3, width: 3, height: 1 });
  });

  it('refuses a mark without a name, or two of the same name', () => {
    expect(() => parseMarks([{ x: 0, y: 0 }], 16)).toThrow();
    expect(() =>
      parseMarks(
        [
          { name: 'a', x: 0, y: 0 },
          { name: 'a', x: 16, y: 0 },
        ],
        16,
      ),
    ).toThrow();
  });
});

describe('inArea', () => {
  const area = { x: 2, y: 3, width: 3, height: 1 };

  it('holds the tiles of the area, and only those', () => {
    expect(inArea(area, { x: 2, y: 3 })).toBe(true);
    expect(inArea(area, { x: 4, y: 3 })).toBe(true);
    expect(inArea(area, { x: 5, y: 3 })).toBe(false);
    expect(inArea(area, { x: 3, y: 4 })).toBe(false);
  });
});
