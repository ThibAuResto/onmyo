/**
 * Small creatures drawn in code (#220): soft shapes lit from the top left,
 * each painted with a ramp of flat colours, then one ink outline round the
 * whole. No sprite of any pack goes in: only shapes and our palette.
 */
import { createBitmap, parseHex, type Bitmap, type Rgb } from './pixels';

/** Colours of a material, darkest first. */
export type Ramp = readonly Rgb[];
export const ramp = (...hexes: string[]): Ramp => hexes.map(parseHex);

/** Where the light comes from: up, left, and towards the viewer. */
const LIGHT = { x: -0.45, y: -0.7, z: 0.55 };

export class Sculpt {
  readonly image: Bitmap;

  constructor(
    readonly size: number,
    private readonly ink: Rgb,
    /** Flips every x: the right-facing frames are the left ones seen in a mirror. */
    private readonly mirrored = false,
  ) {
    this.image = createBitmap(size, size);
  }

  private set(x: number, y: number, [r, g, b]: Rgb, alpha = 255): void {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
    const at = this.mirrored ? this.size - 1 - x : x;
    this.image.data.set([r, g, b, alpha], (y * this.size + at) * 4);
  }

  private opaque(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return false;
    return (this.image.data[(y * this.size + x) * 4 + 3] ?? 0) > 0;
  }

  /** A ball, squashed to `rx` by `ry` and turned by `turn` radians, shaded as a round thing. */
  ball(cx: number, cy: number, rx: number, ry: number, colors: Ramp, turn = 0): this {
    const reach = Math.ceil(Math.max(rx, ry)) + 1;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    for (let y = Math.floor(cy - reach); y <= cy + reach; y++) {
      for (let x = Math.floor(cx - reach); x <= cx + reach; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const u = (dx * cos + dy * sin) / rx;
        const v = (dy * cos - dx * sin) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        // The normal, turned back to the screen.
        const nx = u * cos - v * sin;
        const ny = u * sin + v * cos;
        const lit = nx * LIGHT.x + ny * LIGHT.y + Math.sqrt(1 - d) * LIGHT.z;
        this.set(x, y, shade(colors, lit));
      }
    }
    return this;
  }

  /** A polygon filled with one colour. Points in pixels. */
  shape(points: readonly (readonly [number, number])[], color: Rgb): this {
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        if (inside(points, x + 0.5, y + 0.5)) this.set(x, y, color);
      }
    }
    return this;
  }

  /** Pixels one by one, for what is too small for a shape: eyes, claws, marks. */
  dots(color: Rgb, ...points: readonly (readonly [number, number])[]): this {
    for (const [x, y] of points) this.set(Math.round(x), Math.round(y), color);
    return this;
  }

  /** The ink line round what is drawn so far. What comes after has none: flames, mist. */
  outline(): this {
    const edge: [number, number][] = [];
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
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
    for (const [x, y] of edge) this.image.data.set([...this.ink, 255], (y * this.size + x) * 4);
    return this;
  }
}

/** The ramp's colour for a light from -1 (away) to 1 (full on). */
function shade(colors: Ramp, lit: number): Rgb {
  const at = Math.floor(((lit + 0.55) / 1.5) * colors.length);
  const color = colors[Math.max(0, Math.min(colors.length - 1, at))];
  if (color === undefined) throw new Error('A ramp has colours');
  return color;
}

function inside(points: readonly (readonly [number, number])[], x: number, y: number): boolean {
  let within = false;
  points.forEach(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length] ?? [ax, ay];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within;
  });
  return within;
}
