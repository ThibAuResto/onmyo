import { describe, expect, it } from 'vitest';
import { SPIKE_PALETTE } from '../../../data/palette';
import { type Bitmap, parseHex } from './pixels';
import {
  ART_SCALE,
  buildTileset,
  COLLIDING,
  COLORS,
  COURSE,
  courseWidths,
  dice,
  edgeMask,
  fringeTile,
  grassTexture,
  LANTERN_WINDOW,
  lanternTile,
  LAYOUT,
  pathTexture,
  periodIndex,
  placePatch,
  SIDE,
  TILE,
  TILE_COUNT,
  TILESET_ROWS,
  wallTexture,
} from './tiles';

const palette = new Set(SPIKE_PALETTE.map((hex) => parseHex(hex).join(',')));

function opaqueColors(image: Bitmap): Set<string> {
  const out = new Set<string>();
  for (let at = 0; at < image.data.length; at += 4) {
    if (image.data[at + 3] === 0) continue;
    out.add([...image.data.subarray(at, at + 3)].join(','));
  }
  return out;
}

function alphaAt(image: Bitmap, x: number, y: number): number {
  return image.data[(y * image.width + x) * 4 + 3] ?? 0;
}

describe('dice', () => {
  it('is the same for the same seed and stays in range', () => {
    const a = dice(7);
    const b = dice(7);
    const rolls = Array.from({ length: 50 }, () => a(10));
    expect(rolls).toEqual(Array.from({ length: 50 }, () => b(10)));
    expect(rolls.every((r) => r >= 0 && r < 10)).toBe(true);
  });
});

describe('textures', () => {
  it.each([
    ['grass', grassTexture],
    ['path', pathTexture],
    ['wall', wallTexture],
  ])('%s is 4×4 tiles, fully opaque, in palette colors only, and deterministic', (_, make) => {
    const image = make();
    expect([image.width, image.height]).toEqual([64, 64]);
    for (let at = 3; at < image.data.length; at += 4) expect(image.data[at]).toBe(255);
    for (const color of opaqueColors(image)) expect(palette.has(color), color).toBe(true);
    expect(make().data).toEqual(image.data);
  });

  it('a different seed gives a different texture', () => {
    expect(grassTexture(1).data).not.toEqual(grassTexture(99).data);
  });
});

describe('courseWidths', () => {
  it('closes each course exactly, with no stone too narrow or too wide', () => {
    for (let seed = 0; seed < 200; seed++) {
      const widths = courseWidths(64, dice(seed));
      expect(widths.reduce((a, b) => a + b, 0)).toBe(64);
      for (const w of widths) {
        expect(w).toBeGreaterThanOrEqual(6);
        expect(w).toBeLessThan(18);
      }
    }
  });

  it('courses are a whole number per tile', () => {
    expect(TILE % COURSE).toBe(0);
  });
});

describe('periodIndex', () => {
  it('repeats every 4 tiles each way, negatives included', () => {
    expect(periodIndex(0, 0)).toBe(0);
    expect(periodIndex(3, 0)).toBe(3);
    expect(periodIndex(1, 2)).toBe(9);
    expect(periodIndex(5, 6)).toBe(periodIndex(1, 2));
    expect(periodIndex(-1, -1)).toBe(15);
  });
});

describe('edgeMask', () => {
  const path = new Set(['1,1', '2,1', '1,2']);
  const isPath = (x: number, y: number): boolean => path.has(`${x},${y}`);

  it('flags the sides that touch something other than path', () => {
    expect(edgeMask(isPath, 1, 1)).toBe(SIDE.north | SIDE.west);
    expect(edgeMask(isPath, 2, 1)).toBe(SIDE.north | SIDE.east | SIDE.south);
  });

  it('is 0 in the middle of a path', () => {
    expect(edgeMask(() => true, 5, 5)).toBe(0);
  });
});

describe('fringeTile', () => {
  it('covers only the sides of its mask', () => {
    const north = fringeTile(SIDE.north);
    expect(alphaAt(north, 8, 0)).toBe(255);
    expect(alphaAt(north, 8, 15)).toBe(0);
    expect(alphaAt(north, 0, 8)).toBe(0);
    expect(alphaAt(north, 8, 8)).toBe(0);
  });

  it('every side reaches at most 4 px in', () => {
    const all = fringeTile(15);
    for (let y = 4; y < 12; y++) for (let x = 4; x < 12; x++) expect(alphaAt(all, x, y)).toBe(0);
  });

  it('uses palette colors only', () => {
    for (const color of opaqueColors(fringeTile(15))) expect(palette.has(color)).toBe(true);
  });
});

describe('buildTileset', () => {
  it('is 4 tiles wide, with every slot of the layout filled', () => {
    const sheet = buildTileset();
    const size = TILE * ART_SCALE;
    expect([sheet.width, sheet.height]).toEqual([4 * size, TILESET_ROWS * size]);
    const slotOpaque = (index: number): boolean => {
      const x0 = (index % 4) * size;
      const y0 = Math.floor(index / 4) * size;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) if (alphaAt(sheet, x0 + x, y0 + y)) return true;
      }
      return false;
    };
    for (let i = 0; i < TILE_COUNT; i++) expect(slotOpaque(i), `slot ${i}`).toBe(true);
    expect(LAYOUT.boat + 6).toBe(TILE_COUNT);
  });
});

describe('fringe variants', () => {
  it('differ, so a long path edge does not repeat every tile', () => {
    expect(fringeTile(SIDE.west, 0).data).not.toEqual(fringeTile(SIDE.west, 1).data);
  });
});

describe('placePatch', () => {
  const patch = {
    x: 10,
    y: 20,
    rows: ['gpw', 'gpw'],
    openings: [{ x: 11, y: 19 }],
  };
  const at = (x: number, y: number) => placePatch(patch).find((c) => c.x === x && c.y === y);

  it('takes each texture by its place in the period', () => {
    expect(at(10, 20)?.ground).toBe(LAYOUT.grass + periodIndex(10, 20));
    expect(at(12, 21)?.ground).toBe(LAYOUT.wall + periodIndex(12, 21));
  });

  it('puts fringes on path sides touching grass, not on openings', () => {
    // (11, 20): grass west, wall east, opening north, path south.
    const mask = SIDE.east | SIDE.west;
    const variant = (11 + 20) % 4;
    expect(at(11, 20)?.deco).toBe(LAYOUT.fringe + (mask - 1) * 4 + variant);
  });

  it('caps the top row of a wall only', () => {
    expect(at(12, 20)?.deco).toBe(LAYOUT.wallCap);
    expect(at(12, 21)?.deco).toBeNull();
    expect(at(10, 20)?.deco).toBeNull();
  });

  it('rejects an unknown letter', () => {
    expect(() => placePatch({ ...patch, rows: ['gx'] })).toThrow(/unknown ground/);
  });
});

describe('lanternTile', () => {
  const lantern = lanternTile();
  const size = TILE * ART_SCALE;
  const rgbAt = (x: number, y: number): number[] => [
    ...lantern.data.slice((y * size + x) * 4, (y * size + x) * 4 + 3),
  ];

  it('is one tile of the game, transparent around the stone so it stands on any ground', () => {
    expect([lantern.width, lantern.height]).toEqual([size, size]);
    expect(alphaAt(lantern, 0, 0)).toBe(0);
    expect(alphaAt(lantern, 16, 31)).toBe(255);
  });

  it('has its lit paper inside LANTERN_WINDOW, the area that glows at night', () => {
    const { x, y, width, height } = LANTERN_WINDOW;
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const lit = rgbAt(x + dx, y + dy);
        expect([[...COLORS.lanternLight], [...COLORS.flame]], `${x + dx},${y + dy}`).toContainEqual(
          lit,
        );
      }
    }
  });

  it('uses palette colors only', () => {
    for (const color of opaqueColors(lantern)) expect(palette.has(color)).toBe(true);
  });

  it('blocks the way, like the wall', () => {
    expect(COLLIDING).toContain(LAYOUT.lantern);
  });
});
