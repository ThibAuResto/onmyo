/**
 * Bitmaps for the code-drawn art (ADR 0011): RGBA, row-major, 4 bytes per pixel.
 * No I/O here: scripts/ writes the PNGs.
 */

export interface Bitmap {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Rgb = readonly [number, number, number];

export function createBitmap(width: number, height: number): Bitmap {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new RangeError(`Bad bitmap size ${width}×${height}`);
  }
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}

/** Parses `#rrggbb` (or `rrggbb`). */
export function parseHex(hex: string): Rgb {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match?.[1]) throw new Error(`Bad color "${hex}"`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

/**
 * Copies `from` (or the part of it in `rect`) into `into` at (x, y), in place.
 * Pixels that would land outside `into` are dropped.
 */
export function blit(into: Bitmap, from: Bitmap, x: number, y: number, rect?: Rect): void {
  const { x: sx, y: sy, width, height } = rect ?? { x: 0, y: 0, ...from };
  for (let row = 0; row < height; row++) {
    const ty = y + row;
    if (ty < 0 || ty >= into.height) continue;
    const x0 = Math.max(0, -x);
    const x1 = Math.min(width, into.width - x);
    if (x1 <= x0) continue;
    const at = ((sy + row) * from.width + sx + x0) * 4;
    into.data.set(from.data.subarray(at, at + (x1 - x0) * 4), (ty * into.width + x + x0) * 4);
  }
}
