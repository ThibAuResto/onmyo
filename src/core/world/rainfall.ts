import { hash } from '../art/noise';
import type { Rect } from '../art/pixels';
import { wrapInto } from './snowfall';

export interface Rainfall {
  readonly count: number;
  readonly lengths: readonly number[];
  readonly fall: readonly [slowest: number, fastest: number];
  readonly slant: number;
  readonly splashes: number;
  readonly splashMs: number;
}

export interface Drop {
  readonly x: number;
  readonly y: number;
  readonly length: number;
}

/** The drops in the view at that time, by their top. Like the snow, they fall over the map. */
export function dropsAt(rain: Rainfall, ms: number, view: Rect): Drop[] {
  const [slowest, fastest] = rain.fall;
  return Array.from({ length: rain.count }, (_, i) => {
    // The long ones are nearer: they fall faster.
    const near = i % rain.lengths.length;
    const speed = slowest + ((fastest - slowest) * near) / Math.max(1, rain.lengths.length - 1);
    const fallen = (ms / 1000) * speed;
    return {
      x: Math.round(wrapInto(hash(i, 1, 9) * view.width - fallen * rain.slant, view.x, view.width)),
      y: Math.round(wrapInto(hash(i, 2, 9) * view.height + fallen, view.y, view.height)),
      length: rain.lengths[near] ?? 1,
    };
  });
}

export interface Splash {
  readonly x: number;
  readonly y: number;
  /** From 0, as the drop lands, to 1. */
  readonly age: number;
}

/** Where drops have just landed: each in a new place every time. */
export function splashesAt(rain: Rainfall, ms: number, view: Rect): Splash[] {
  return Array.from({ length: rain.splashes }, (_, i) => {
    const since = ms / rain.splashMs + hash(i, 3, 9);
    const turn = Math.floor(since);
    return {
      x: Math.round(wrapInto(hash(i, turn, 10) * view.width, view.x, view.width)),
      y: Math.round(wrapInto(hash(i, turn, 11) * view.height, view.y, view.height)),
      age: since - turn,
    };
  });
}
