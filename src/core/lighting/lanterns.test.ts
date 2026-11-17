import { describe, expect, it } from 'vitest';
import { parseLanterns, parseTiledColor } from './lanterns';

const DEFAULTS = { radius: 48, color: 0xffcc88, intensity: 1.5 };

describe('parseLanterns', () => {
  it('reads a point at its pixel position, with the defaults', () => {
    expect(parseLanterns([{ name: 'a', point: true, x: 40, y: 24 }], DEFAULTS)).toEqual([
      { x: 40, y: 24, radius: 48, color: 0xffcc88, intensity: 1.5 },
    ]);
  });

  it('takes radius, colour and intensity from properties', () => {
    const [lantern] = parseLanterns(
      [
        {
          x: 0,
          y: 0,
          properties: [
            { name: 'radius', type: 'int', value: 64 },
            { name: 'color', type: 'color', value: '#ff336699' },
            { name: 'intensity', type: 'float', value: 2 },
          ],
        },
      ],
      DEFAULTS,
    );
    expect(lantern).toMatchObject({ radius: 64, color: 0x336699, intensity: 2 });
  });

  it('rejects an object without a position', () => {
    expect(() => parseLanterns([{ name: 'lost' }], DEFAULTS)).toThrow(/position/);
  });

  it('rejects a radius that is not positive', () => {
    const bad = { x: 0, y: 0, properties: [{ name: 'radius', type: 'int', value: 0 }] };
    expect(() => parseLanterns([bad], DEFAULTS)).toThrow(/radius/);
  });
});

describe('parseTiledColor', () => {
  it('reads #rrggbb', () => {
    expect(parseTiledColor('#336699')).toBe(0x336699);
  });

  it('drops the alpha of #aarrggbb', () => {
    expect(parseTiledColor('#80336699')).toBe(0x336699);
  });

  it('rejects anything else', () => {
    expect(() => parseTiledColor('orange')).toThrow();
  });
});
