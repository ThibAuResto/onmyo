import type { DriftDef, FIREFLIES } from '../../../data/air';
import { hash } from '../art/noise';
import type { Rect } from '../art/pixels';
import { wrapInto } from './snowfall';

export interface Drifting {
  readonly x: number;
  readonly y: number;
  /** Which of its drawings and of its colours. */
  readonly turn: number;
  readonly color: number;
}

/** What drifts in the view at that time: over the map, so whoever walks goes by it. */
export function driftAt(def: DriftDef, ms: number, view: Rect): Drifting[] {
  const [slowest, fastest] = def.fall;
  return Array.from({ length: def.count }, (_, i) => {
    const speed = slowest + (fastest - slowest) * hash(i, 4, 7);
    const phase = ms / def.swayMs + hash(i, 3, 7);
    const swing = Math.sin(phase * 2 * Math.PI);
    const x = hash(i, 1, 7) * view.width + swing * def.sway + (ms / 1000) * def.wind;
    // It hangs at each end of its swing, and drops in between.
    const drop = Math.sin(phase * 4 * Math.PI) * def.sway * 0.25;
    const y = hash(i, 2, 7) * view.height + (ms / 1000) * speed + drop;
    return {
      x: Math.round(wrapInto(x, view.x, view.width)),
      y: Math.round(wrapInto(y, view.y, view.height)),
      turn: Math.floor(ms / def.turnMs + hash(i, 5, 7) * 16) % def.turns.length,
      color: i % def.colors.length,
    };
  });
}

export interface Firefly {
  readonly x: number;
  readonly y: number;
  /** From 0, dark, to 1. */
  readonly glow: number;
}

/** The fireflies lit in the view at that time, each wandering round its own spot of the map. */
export function firefliesAt(def: typeof FIREFLIES, ms: number, view: Rect): Firefly[] {
  return Array.from({ length: def.count }, (_, i) => {
    const turn = (ms / def.roamMs) * 2 * Math.PI;
    const x = hash(i, 1, 9) * view.width + Math.sin(turn + hash(i, 3, 9) * 7) * def.roam;
    const y = hash(i, 2, 9) * view.height + Math.sin(turn * 2 + hash(i, 4, 9) * 7) * def.roam * 0.4;
    return {
      x: Math.round(wrapInto(x, view.x, view.width)),
      y: Math.round(wrapInto(y, view.y, view.height)),
      glow: pulse((ms / def.everyMs + hash(i, 5, 9)) % 1),
    };
  }).filter(({ glow }) => glow > 0);
}

/** Up in a flash, held, then slowly out, and dark for half of the time. */
function pulse(t: number): number {
  if (t < 0.05) return t / 0.05;
  if (t < 0.15) return 1;
  return Math.max(0, 1 - (t - 0.15) / 0.35);
}

/** Pixels of one colour in a row of a drawing. */
export interface Run {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly letter: string;
}

/** A drawing in as few rectangles as its rows allow. */
export const runsOf = (art: readonly string[]): Run[] =>
  art.flatMap((row, y) =>
    [...row.matchAll(/([^.])\1*/g)].map(({ index: x, 0: run, 1: letter = '' }) => ({
      x,
      y,
      width: run.length,
      letter,
    })),
  );
