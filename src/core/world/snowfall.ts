import { hash } from '../art/noise';
import type { Rect } from '../art/pixels';

/** Snow over a view: how many flakes, their size, their fall and their sway, in px and ms. */
export interface Snowfall {
  readonly count: number;
  readonly sizes: readonly number[];
  readonly fall: readonly [slowest: number, fastest: number];
  readonly sway: number;
  readonly swayMs: number;
}

export interface Flake {
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

/** Brings a place on the map back into the view, by its other edge. */
export const wrapInto = (at: number, from: number, length: number): number =>
  from + ((((at - from) % length) + length) % length);

/**
 * The flakes in the view at that time. They fall over the map, not over the
 * screen: whoever walks goes by them. One out of an edge is back by the other.
 */
export function flakesAt(snow: Snowfall, ms: number, view: Rect): Flake[] {
  const [slowest, fastest] = snow.fall;
  return Array.from({ length: snow.count }, (_, i) => {
    const size = snow.sizes[i % snow.sizes.length] ?? 1;
    // The big ones are nearer: they fall faster.
    const near = i % snow.sizes.length;
    const speed = slowest + ((fastest - slowest) * near) / Math.max(1, snow.sizes.length - 1);
    const swing = Math.sin((ms / snow.swayMs + hash(i, 3, 5)) * 2 * Math.PI) * snow.sway;
    const x = hash(i, 1, 5) * view.width + swing;
    const y = hash(i, 2, 5) * view.height + (ms / 1000) * speed;
    return {
      x: Math.round(wrapInto(x, view.x, view.width)),
      y: Math.round(wrapInto(y, view.y, view.height)),
      size,
    };
  });
}
