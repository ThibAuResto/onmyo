/**
 * Pixel figures built from parts, for people and large sprites (#75): each part
 * is a set of shapes in one material, lit from the top left by its own edges
 * (a light rim, a shaded one), and drawn over the parts before it with a line
 * of its own colour between them. One ink outline closes the whole.
 */
import { createBitmap, type Bitmap, type Rgb } from './pixels';
import type { Ramp } from './sculpt';

export type Point = readonly [number, number];
/** True where the shape covers the point; pixels are tested at their centre. */
export type Shape = (x: number, y: number) => boolean;

export function oval(cx: number, cy: number, rx: number, ry: number, turn = 0): Shape {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = (dx * cos + dy * sin) / rx;
    const v = (dy * cos - dx * sin) / ry;
    return u * u + v * v <= 1;
  };
}

export function poly(...points: readonly Point[]): Shape {
  return (x, y) => {
    let within = false;
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length] ?? [ax, ay];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
    });
    return within;
  };
}

/** A tapered stroke: from `r1` thick (radius) at the first point to `r2` at the second. */
export function limb([ax, ay]: Point, r1: number, [bx, by]: Point, r2: number): Shape {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy || 1;
  return (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length));
    const r = r1 + (r2 - r1) * t;
    return (x - ax - dx * t) ** 2 + (y - ay - dy * t) ** 2 <= r * r;
  };
}

export const both = (...shapes: readonly Shape[]): Shape => {
  return (x, y) => shapes.every((shape) => shape(x, y));
};
export const not = (shape: Shape): Shape => {
  return (x, y) => !shape(x, y);
};
/** The shape and its mirror image across the vertical line at `axis`. */
export const twins = (axis: number, shape: Shape): Shape => {
  return (x, y) => shape(x, y) || shape(2 * axis - x, y);
};

/** How a part is lit: how many px its light rim and its shaded side take. */
export interface Lighting {
  readonly light?: number;
  readonly shade?: number;
  /** False leaves out the line over the parts behind. */
  readonly line?: boolean;
}

export class Figure {
  readonly image: Bitmap;

  constructor(
    readonly width: number,
    readonly height: number,
    private readonly ink: Rgb,
    /** Flips every x: the right-facing frames are the left ones seen in a mirror. */
    private readonly mirrored = false,
    /** Draws the shapes larger: the point (`x`, `y`) of the drawing lands at the top left. */
    private readonly close: { readonly zoom: number; readonly x: number; readonly y: number } = {
      zoom: 1,
      x: 0,
      y: 0,
    },
  ) {
    this.image = createBitmap(width, height);
  }

  private set(x: number, y: number, [r, g, b]: Rgb): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const at = this.mirrored ? this.width - 1 - x : x;
    this.image.data.set([r, g, b, 255], (y * this.width + at) * 4);
  }

  opaque(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    const at = this.mirrored ? this.width - 1 - x : x;
    return (this.image.data[(y * this.width + at) * 4 + 3] ?? 0) > 0;
  }

  /** Does a shape cover this pixel of the image? */
  private covered(shapes: readonly Shape[], x: number, y: number): boolean {
    const { zoom, x: left, y: top } = this.close;
    return shapes.some((s) => s((x + 0.5) / zoom + left, (y + 0.5) / zoom + top));
  }

  /**
   * Draws a part. `colors` goes darkest first: the line over what is behind,
   * the shaded side, the body, the light rim (the last one, if there are only three).
   */
  part(colors: Ramp, shapes: readonly Shape[], lighting: Lighting = {}): this {
    const { light = 1, shade = 2, line = true } = lighting;
    // Each pixel is asked once, its neighbours read the answer: shapes cost far more than a lookup.
    const { width, height } = this;
    const mask = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) mask[y * width + x] = this.covered(shapes, x, y) ? 1 : 0;
    }
    // Past the frame, a shape goes on as it is at the edge.
    const covers = (x: number, y: number): boolean => {
      const inX = Math.max(0, Math.min(width - 1, x));
      const inY = Math.max(0, Math.min(height - 1, y));
      return mask[inY * width + inX] === 1;
    };
    const [dark, shaded, body, bright] = tones(colors);
    const lines: Point[] = [];
    const fill: [number, number, Rgb][] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (covers(x, y)) {
          const lit =
            light > 0 &&
            (!covers(x - light, y - light) || !covers(x, y - light)) &&
            covers(x + 2, y);
          const dim = shade > 0 && (!covers(x + shade, y + shade) || !covers(x + shade, y));
          fill.push([x, y, dim ? shaded : lit ? bright : body]);
        } else if (
          line &&
          this.opaque(x, y) &&
          (covers(x - 1, y) || covers(x + 1, y) || covers(x, y - 1) || covers(x, y + 1))
        ) {
          lines.push([x, y]);
        }
      }
    }
    for (const [x, y] of lines) this.set(x, y, dark);
    for (const [x, y, color] of fill) this.set(x, y, color);
    return this;
  }

  /**
   * A round part, shaded as a ball lit from the top left: `colors` as for
   * `part`, in bands from the shaded side to the light. For bodies and heads
   * too large for a rim of light to round them.
   */
  orb(colors: Ramp, cx: number, cy: number, rx: number, ry: number, turn = 0): this {
    const shape = oval(cx, cy, rx, ry, turn);
    this.part(colors, [shape], { light: 0, shade: 0 });
    const [, shaded, body, bright] = tones(colors);
    const lit = oval(cx - rx * 0.16, cy - ry * 0.2, rx * 0.86, ry * 0.82, turn);
    const high = oval(cx - rx * 0.36, cy - ry * 0.44, rx * 0.46, ry * 0.36, turn);
    this.tint(shaded, both(shape, not(lit)));
    this.tint(body, both(shape, lit, not(high)));
    return this.tint(bright, both(shape, high));
  }

  /** One flat colour over what is already drawn: shadows, patterns, marks. */
  tint(color: Rgb, ...shapes: readonly Shape[]): this {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.opaque(x, y) && this.covered(shapes, x, y)) this.set(x, y, color);
      }
    }
    return this;
  }

  /** Asks `color` for every pixel; null leaves it as it is. For textures: tiles, leaves, grain. */
  fill(color: (x: number, y: number) => Rgb | null): this {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const rgb = color(x, y);
        if (rgb !== null) this.set(x, y, rgb);
      }
    }
    return this;
  }

  /** Pixels one by one: eyes, buttons, stitches. */
  dots(color: Rgb, ...points: readonly Point[]): this {
    const { zoom, x: left, y: top } = this.close;
    for (const [x, y] of points) {
      this.set(Math.round((x - left) * zoom), Math.round((y - top) * zoom), color);
    }
    return this;
  }

  /** A small drawing, one letter a pixel; a space or a letter without a colour is left alone. */
  stamp(
    x: number,
    y: number,
    rows: readonly string[],
    colors: Readonly<Record<string, Rgb>>,
  ): this {
    rows.forEach((row, j) => {
      [...row].forEach((letter, i) => {
        const color = colors[letter];
        if (color !== undefined) this.set(Math.round(x) + i, Math.round(y) + j, color);
      });
    });
    return this;
  }

  /** The ink line round everything drawn so far. What comes after has none: flames, mist. */
  outline(ink: Rgb = this.ink): this {
    const edge: Point[] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.opaque(x, y)) continue;
        if (
          this.opaque(x - 1, y) ||
          this.opaque(x + 1, y) ||
          this.opaque(x, y - 1) ||
          this.opaque(x, y + 1)
        ) {
          edge.push([x, y]);
        }
      }
    }
    for (const [x, y] of edge) this.set(x, y, ink);
    return this;
  }
}

function tones(colors: Ramp): readonly [Rgb, Rgb, Rgb, Rgb] {
  const [dark, shaded, body, bright = body] = colors;
  if (dark === undefined || shaded === undefined || body === undefined || bright === undefined) {
    throw new Error('A part takes at least three colours: line, shade, body');
  }
  return [dark, shaded, body, bright];
}

/** The same drawing, smaller, its feet where they were: the top of the screen is near. */
export function shrunk(f: Figure, by: number) {
  const [cx, foot] = [64, 122];
  const small =
    (shape: Shape): Shape =>
    (x, y) =>
      shape(cx + (x - cx) / by, foot + (y - foot) / by);
  return {
    part: (colors: Ramp, shapes: readonly Shape[], lighting?: Lighting) =>
      f.part(colors, shapes.map(small), lighting),
    orb: (colors: Ramp, x: number, y: number, rx: number, ry: number, turn?: number) =>
      f.orb(colors, cx + (x - cx) * by, foot + (y - foot) * by, rx * by, ry * by, turn),
    tint: (color: Rgb, ...shapes: readonly Shape[]) => f.tint(color, ...shapes.map(small)),
    outline: () => f.outline(),
  };
}
