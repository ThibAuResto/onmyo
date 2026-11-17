/**
 * Pure pixel operations for the AI art pipeline (GAME_DESIGN.md §9.2, spike #12):
 * background removal, crop, 16×16 reduction, palette mapping.
 * Images are RGBA, row-major, 4 bytes per pixel. No I/O here: scripts/ reads and writes the PNGs.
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

function distance2(data: Uint8ClampedArray, at: number, rgb: Rgb): number {
  const dr = (data[at] ?? 0) - rgb[0];
  const dg = (data[at + 1] ?? 0) - rgb[1];
  const db = (data[at + 2] ?? 0) - rgb[2];
  return dr * dr + dg * dg + db * db;
}

/**
 * The background color: per channel, the median of the border pixels. A logo in a corner
 * or a subject touching one edge does not move it.
 */
export function borderColor(image: Bitmap): Rgb {
  const { width, height, data } = image;
  const channels: [number[], number[], number[]] = [[], [], []];
  const add = (x: number, y: number): void => {
    const at = (y * width + x) * 4;
    for (let c = 0; c < 3; c++) channels[c as 0 | 1 | 2].push(data[at + c] ?? 0);
  };
  for (let x = 0; x < width; x++) {
    add(x, 0);
    if (height > 1) add(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    add(0, y);
    if (width > 1) add(width - 1, y);
  }
  const median = (values: number[]): number =>
    values.sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
  return [median(channels[0]), median(channels[1]), median(channels[2])];
}

/**
 * Makes the background transparent: a flood fill from every border pixel close to the
 * background color (`borderColor`). Only pixels connected to the border go, so white inside
 * the subject (eyes, highlights, mist) stays. `tolerance` is a distance in RGB units.
 */
export function removeBackground(image: Bitmap, tolerance: number): Bitmap {
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const key = borderColor(image);
  const limit = tolerance * tolerance;
  const seen = new Uint8Array(width * height);
  const stack: number[] = [];
  const push = (x: number, y: number): void => {
    const i = y * width + x;
    if (seen[i]) return;
    seen[i] = 1;
    if (distance2(data, i * 4, key) <= limit) stack.push(i);
  };
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }
  for (let i = stack.pop(); i !== undefined; i = stack.pop()) {
    data.fill(0, i * 4, i * 4 + 4);
    const x = i % width;
    const y = (i - x) / width;
    if (x > 0) push(x - 1, y);
    if (x < width - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < height - 1) push(x, y + 1);
  }
  return { width, height, data };
}

/** Smallest rectangle holding every non-transparent pixel, or null if there is none. */
export function opaqueBounds(image: Bitmap): Rect | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if ((image.data[(y * image.width + x) * 4 + 3] ?? 0) === 0) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/** The square around `rect`, centered on it horizontally and resting on its bottom edge. */
export function squareAround(rect: Rect): Rect {
  const side = Math.max(rect.width, rect.height);
  return {
    x: rect.x - Math.floor((side - rect.width) / 2),
    y: rect.y + rect.height - side,
    width: side,
    height: side,
  };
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

/** Copies `rect` out of `image`; parts outside the image come out transparent. */
export function crop(image: Bitmap, rect: Rect): Bitmap {
  const out = createBitmap(rect.width, rect.height);
  for (let y = 0; y < rect.height; y++) {
    const sy = rect.y + y;
    if (sy < 0 || sy >= image.height) continue;
    for (let x = 0; x < rect.width; x++) {
      const sx = rect.x + x;
      if (sx < 0 || sx >= image.width) continue;
      const from = (sy * image.width + sx) * 4;
      out.data.set(image.data.subarray(from, from + 4), (y * rect.width + x) * 4);
    }
  }
  return out;
}

/** Nearest-neighbor resize: each output pixel takes the source pixel under its center. */
export function resizeNearest(image: Bitmap, width: number, height: number): Bitmap {
  const out = createBitmap(width, height);
  for (let y = 0; y < height; y++) {
    const sy = Math.floor(((y + 0.5) * image.height) / height);
    for (let x = 0; x < width; x++) {
      const sx = Math.floor(((x + 0.5) * image.width) / width);
      const from = (sy * image.width + sx) * 4;
      out.data.set(image.data.subarray(from, from + 4), (y * width + x) * 4);
    }
  }
  return out;
}

/**
 * Downscale by majority: each output pixel takes the most common color of its source
 * block (transparent counts as a color). Meant to run after `toPalette`, when the colors
 * are few; on raw AI output almost every pixel differs and it falls back to the first one.
 */
export function resizeMajority(image: Bitmap, width: number, height: number): Bitmap {
  const out = createBitmap(width, height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor((y * image.height) / height);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * image.height) / height));
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor((x * image.width) / width);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * image.width) / width));
      const counts = new Map<number, number>();
      let best = 0;
      let bestCount = 0;
      for (let sy = y0; sy < y1; sy++) {
        for (let sx = x0; sx < x1; sx++) {
          const at = (sy * image.width + sx) * 4;
          const alpha = image.data[at + 3] ?? 0;
          // One key per color; every transparent pixel shares key -1.
          const color =
            alpha === 0
              ? -1
              : ((image.data[at] ?? 0) << 16) |
                ((image.data[at + 1] ?? 0) << 8) |
                (image.data[at + 2] ?? 0);
          const count = (counts.get(color) ?? 0) + 1;
          counts.set(color, count);
          if (count > bestCount) {
            best = color;
            bestCount = count;
          }
        }
      }
      if (best === -1) continue;
      const to = (y * width + x) * 4;
      out.data[to] = (best >> 16) & 0xff;
      out.data[to + 1] = (best >> 8) & 0xff;
      out.data[to + 2] = best & 0xff;
      out.data[to + 3] = 255;
    }
  }
  return out;
}

/**
 * Maps every pixel to its closest palette color, and alpha to fully on or off
 * (pixel art has no half-transparent pixels).
 */
export function toPalette(image: Bitmap, palette: readonly Rgb[]): Bitmap {
  if (palette.length === 0) throw new Error('Empty palette');
  const data = new Uint8ClampedArray(image.data);
  for (let at = 0; at < data.length; at += 4) {
    if ((data[at + 3] ?? 0) < 128) {
      data.fill(0, at, at + 4);
      continue;
    }
    let best = palette[0] as Rgb;
    let bestDistance = Infinity;
    for (const color of palette) {
      const d = distance2(data, at, color);
      if (d < bestDistance) {
        best = color;
        bestDistance = d;
      }
    }
    data.set([best[0], best[1], best[2], 255], at);
  }
  return { width: image.width, height: image.height, data };
}

/** Number of distinct opaque colors: how close an image already is to a palette. */
export function countColors(image: Bitmap): number {
  const colors = new Set<number>();
  for (let at = 0; at < image.data.length; at += 4) {
    if ((image.data[at + 3] ?? 0) === 0) continue;
    colors.add(
      ((image.data[at] ?? 0) << 16) | ((image.data[at + 1] ?? 0) << 8) | (image.data[at + 2] ?? 0),
    );
  }
  return colors.size;
}
