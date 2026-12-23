import { describe, expect, it } from 'vitest';
import { haloAround, parseGlows, tileLayersUnder } from './glows';

describe('haloAround', () => {
  const pane = [{ x: 10, y: 10, width: 2, height: 1 }];

  it('rings the pane pixel by pixel, nearest ring first', () => {
    const halo = haloAround(pane, 1);
    const at = (x: number, y: number) => halo.find((p) => p.x === x && p.y === y)?.ring;
    expect(at(9, 10)).toBe(1); // left
    expect(at(12, 10)).toBe(1); // right
    expect(at(10, 9)).toBe(1); // above
    expect(at(11, 11)).toBe(1); // below
    expect(at(10, 10)).toBeUndefined(); // the pane itself
    expect(at(9, 9)).toBeUndefined(); // corners stay round
  });

  it('adds farther rings outward, never twice on one pixel', () => {
    const halo = haloAround(pane, 2);
    expect(halo.find((p) => p.x === 8 && p.y === 10)?.ring).toBe(2);
    expect(halo.find((p) => p.x === 9 && p.y === 9)?.ring).toBe(2);
    const keys = halo.map((p) => `${p.x},${p.y}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('treats touching rectangles as one pane', () => {
    const stepped = [
      { x: 1, y: 0, width: 1, height: 1 },
      { x: 0, y: 1, width: 2, height: 1 },
    ];
    const halo = haloAround(stepped, 1);
    expect(halo.some((p) => p.x === 1 && p.y === 1)).toBe(false);
    expect(halo.find((p) => p.x === 0 && p.y === 0)?.ring).toBe(1);
  });
});

describe('parseGlows', () => {
  it('reads each rectangle in pixels', () => {
    const glows = parseGlows([{ name: 'window', x: 295, y: 100, width: 6, height: 7 }]);
    expect(glows).toEqual([{ x: 295, y: 100, width: 6, height: 7 }]);
  });

  it('rejects an object without a size', () => {
    expect(() => parseGlows([{ name: 'flat', x: 0, y: 0, width: 0, height: 4 }])).toThrow(/flat/);
  });

  it('rejects an object without a position', () => {
    expect(() => parseGlows([{ width: 2, height: 2 }])).toThrow(/#0/);
  });
});

describe('tileLayersUnder', () => {
  const tiles = (name: string) => ({ type: 'tilelayer', name });
  const objects = (name: string) => ({ type: 'objectgroup', name });

  it('counts the tile layers below the glows, not the ones above them (#68)', () => {
    const layers = [tiles('ground'), tiles('deco'), objects('windows'), tiles('canopy')];
    expect(tileLayersUnder(layers, 'windows')).toBe(2);
  });

  it('skips the other object layers', () => {
    const layers = [tiles('ground'), objects('doors'), tiles('deco'), objects('windows')];
    expect(tileLayersUnder(layers, 'windows')).toBe(2);
  });

  it('counts every tile layer when the map has no glows', () => {
    expect(tileLayersUnder([tiles('ground'), objects('doors'), tiles('deco')], 'windows')).toBe(2);
  });
});
