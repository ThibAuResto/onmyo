/** A patch of the art that shines by itself at night (a lit window pane), in pixels. */
export interface Glow {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** One pixel of the faint light around a glow; ring 1 touches the pane. */
export interface HaloPixel {
  readonly x: number;
  readonly y: number;
  readonly ring: number;
}

/**
 * The pixels within `rings` of the glows, each tagged with its distance
 * (rounded up), so the halo fades ring by ring and its corners stay round.
 * Touching rectangles count as one pane: no halo inside it.
 */
export function haloAround(glows: readonly Glow[], rings: number): HaloPixel[] {
  const pane = new Set<string>();
  const panePixels: { x: number; y: number }[] = [];
  for (const g of glows) {
    for (let y = g.y; y < g.y + g.height; y++) {
      for (let x = g.x; x < g.x + g.width; x++) {
        if (pane.has(`${x},${y}`)) continue;
        pane.add(`${x},${y}`);
        panePixels.push({ x, y });
      }
    }
  }

  const halo = new Map<string, HaloPixel>();
  for (const p of panePixels) {
    for (let dy = -rings; dy <= rings; dy++) {
      for (let dx = -rings; dx <= rings; dx++) {
        const x = p.x + dx;
        const y = p.y + dy;
        const key = `${x},${y}`;
        if (pane.has(key)) continue;
        const ring = Math.ceil(Math.hypot(dx, dy));
        if (ring > rings) continue;
        const known = halo.get(key);
        if (known === undefined || ring < known.ring) halo.set(key, { x, y, ring });
      }
    }
  }
  return [...halo.values()];
}

interface TiledObject {
  name?: unknown;
  x?: unknown;
  y?: unknown;
  width?: unknown;
  height?: unknown;
}

/**
 * Glows from a Tiled object layer: rectangles snapped to the art's pixels.
 * A pane with stepped corners is several rectangles. No light spills out:
 * only these pixels shine.
 */
export function parseGlows(objects: readonly unknown[]): Glow[] {
  return objects.map((raw, i) => {
    const object = raw as TiledObject;
    const label = typeof object.name === 'string' && object.name !== '' ? object.name : `#${i}`;
    const { x, y, width, height } = object;
    if (typeof x !== 'number' || typeof y !== 'number') {
      throw new Error(`Glow ${label} has no position`);
    }
    if (typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) {
      throw new Error(`Glow ${label} needs a width and a height above 0`);
    }
    return { x, y, width, height };
  });
}

/**
 * How many tile layers lie under the object layer `name`, in Tiled's order.
 * The glows draw there: a tile layer above theirs in Tiled hides them (#68).
 * Without that object layer, all of them.
 */
export function tileLayersUnder(layers: readonly unknown[], name: string): number {
  let under = 0;
  for (const raw of layers) {
    const layer = raw as { type?: unknown; name?: unknown };
    if (layer.type === 'objectgroup' && layer.name === name) return under;
    if (layer.type === 'tilelayer') under += 1;
  }
  return under;
}
