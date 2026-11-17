import { describe, expect, it } from 'vitest';
import { parseWilds, wildAt } from './zone';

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
    expect(wild).toEqual({ name: 'bamboo', tile: { x: 3, y: 4 }, facing: 'up', species: 'takoro' });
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
