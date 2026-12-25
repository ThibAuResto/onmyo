import { describe, expect, it } from 'vitest';
import { parseHideouts, parseWilds, wildAt } from './zone';

/** A wild creature point as Tiled exports it, on tile (tx, ty). */
function tiledWild(
  tx: number,
  ty: number,
  name: string,
  properties: Record<string, string> = { species: 'takoro' },
): unknown {
  return {
    id: 1,
    name,
    point: true,
    x: tx * 16 + 8,
    y: ty * 16 + 8,
    properties: Object.entries(properties).map(([n, value]) => ({
      name: n,
      type: 'string',
      value,
    })),
  };
}

describe('parseWilds', () => {
  it('reads where a wild creature stands, where it looks and its species', () => {
    const [wild] = parseWilds([tiledWild(3, 4, 'bamboo', { species: 'takoro', facing: 'up' })], 16);
    expect(wild).toEqual({
      name: 'bamboo',
      tile: { x: 3, y: 4 },
      facing: 'up',
      species: 'takoro',
      since: null,
    });
    const fled = tiledWild(3, 4, 'bamboo', { species: 'takoro', since: 'split' });
    expect(parseWilds([fled], 16)[0]?.since).toBe('split');
  });

  it('faces down by default', () => {
    expect(parseWilds([tiledWild(1, 1, 'a')], 16)[0]?.facing).toBe('down');
  });

  it('rejects a wild creature without a name or a species, or with a bad facing', () => {
    expect(() => parseWilds([tiledWild(1, 1, '')], 16)).toThrow(/no name/);
    expect(() => parseWilds([tiledWild(1, 1, 'a', {})], 16)).toThrow(/species/);
    expect(() => parseWilds([tiledWild(1, 1, 'a'), tiledWild(2, 2, 'a')], 16)).toThrow(/Two/);
    expect(() =>
      parseWilds([tiledWild(1, 1, 'a', { species: 'takoro', facing: 'north' })], 16),
    ).toThrow(/facing/);
  });

  it('finds the wild creature on a tile', () => {
    const wilds = parseWilds([tiledWild(3, 4, 'a')], 16);
    expect(wildAt(wilds, { x: 3, y: 4 })?.name).toBe('a');
    expect(wildAt(wilds, { x: 4, y: 4 })).toBeNull();
  });
});

/** A hideout point as Tiled exports it, on tile (tx, ty), for the wild creature `wild`. */
function tiledHideout(tx: number, ty: number, name: string, wild = 'a'): unknown {
  return tiledWild(tx, ty, name, wild === '' ? {} : { wild });
}

describe('parseHideouts', () => {
  it('reads where a wild creature may hide once it has fled, and whose hideout it is', () => {
    expect(parseHideouts([tiledHideout(5, 6, 'a-reeds')], 16)).toEqual([
      { name: 'a-reeds', tile: { x: 5, y: 6 }, wild: 'a' },
    ]);
  });

  it('rejects a hideout without a name or a wild creature, or named twice', () => {
    expect(() => parseHideouts([tiledHideout(1, 1, '')], 16)).toThrow(/no name/);
    expect(() => parseHideouts([tiledHideout(1, 1, 'h', '')], 16)).toThrow(/wild/);
    expect(() => parseHideouts([tiledHideout(1, 1, 'h'), tiledHideout(2, 2, 'h')], 16)).toThrow(
      /Two/,
    );
  });
});
