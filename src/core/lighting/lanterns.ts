/**
 * Lights a zone may hold. Phaser lights at most `render.maxLights` per camera
 * (default 10) and the budget (GAME_DESIGN.md §10.3) caps them on screen.
 */
export const MAX_LIGHTS = 10;

/** A light placed on the map, in pixels. */
export interface Lantern {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  /** 0xRRGGBB */
  readonly color: number;
  /** Brightness at full night; the day cycle scales it down by day. */
  readonly intensity: number;
}

export type LanternLook = Pick<Lantern, 'radius' | 'color' | 'intensity'>;

interface TiledObject {
  name?: unknown;
  x?: unknown;
  y?: unknown;
  properties?: unknown;
}

/**
 * Lanterns from a Tiled object layer: points, with optional `radius` (int),
 * `color` (color) and `intensity` (float) properties over the defaults.
 */
export function parseLanterns(objects: readonly unknown[], defaults: LanternLook): Lantern[] {
  return objects.map((raw, i) => {
    const object = raw as TiledObject;
    const label = typeof object.name === 'string' && object.name !== '' ? object.name : `#${i}`;
    if (typeof object.x !== 'number' || typeof object.y !== 'number') {
      throw new Error(`Lantern ${label} has no position`);
    }
    const radius = numberProperty(object, 'radius') ?? defaults.radius;
    if (!(radius > 0)) throw new Error(`Lantern ${label} has radius ${radius}, not above 0`);
    const color = property(object, 'color');
    return {
      x: object.x,
      y: object.y,
      radius,
      color: typeof color === 'string' ? parseTiledColor(color) : defaults.color,
      intensity: numberProperty(object, 'intensity') ?? defaults.intensity,
    };
  });
}

/** A Tiled colour, `#rrggbb` or `#aarrggbb`, as 0xRRGGBB (alpha dropped). */
export function parseTiledColor(value: string): number {
  const rgb = /^#(?:[0-9a-f]{2})?([0-9a-f]{6})$/i.exec(value)?.[1];
  if (rgb === undefined) throw new Error(`"${value}" is not a #rrggbb or #aarrggbb colour`);
  return parseInt(rgb, 16);
}

function numberProperty(object: TiledObject, name: string): number | null {
  const value = property(object, name);
  return typeof value === 'number' ? value : null;
}

/** A custom property's value, as Tiled exports them: `[{ name, type, value }]`. */
function property(object: TiledObject, name: string): unknown {
  if (!Array.isArray(object.properties)) return undefined;
  const found: unknown = object.properties.find(
    (p: unknown) => (p as { name?: unknown }).name === name,
  );
  return (found as { value?: unknown } | undefined)?.value;
}
