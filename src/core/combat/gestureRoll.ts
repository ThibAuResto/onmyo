import { CARRY_GRACE_MS } from './GestureRun';
import type { GestureDef, GestureVariance, HoldGesture, TapGesture } from './model';

/** What makes a gesture change: its attack's variance, the tempo of the species playing it. */
export interface GestureTune {
  readonly variance?: GestureVariance | undefined;
  /** 1 is normal; above runs the bar faster. */
  readonly tempo?: number | undefined;
  /** Everything that many times slower, the zone as much wider (Yodomi): easier, unlike a tempo. */
  readonly slowness?: number | undefined;
}

/** If the bounds cross (a bar too short for its zone), the low one wins. */
const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

/**
 * The gesture to play this time (#116): the bar runs faster or slower, the
 * zone sits earlier or later, within the attack's variance. Drawn once, when
 * the gesture begins; `GestureRun` then judges it on the real clock, so the
 * same draw judges the same at any frame rate. `random` returns [0, 1).
 * A hold's bar runs `holdBarSpan` times its longest hold, before the speed.
 *
 * The tolerance of a tap and the width of a hold's window stay in ms: a
 * faster bar feels different, not harder.
 */
export function rollGesture(
  base: GestureDef,
  tune: GestureTune,
  random: () => number,
  holdBarSpan: number,
): GestureDef {
  const variance = tune.variance ?? { position: 0, speed: 0 };
  // Each draw in [-1, 1): the speed first, then the place of the zone.
  const speed = (tune.tempo ?? 1) * (1 + variance.speed * (2 * random() - 1));
  const place = variance.position * (2 * random() - 1);
  const rolled =
    base.kind === 'tap' ? rollTap(base, speed, place) : rollHold(base, speed, place, holdBarSpan);
  const { slowness = 1 } = tune;
  return slowness === 1 ? rolled : stretched(rolled, slowness);
}

/** The same gesture, `by` times longer, all of it. */
function stretched(def: GestureDef, by: number): GestureDef {
  const long = (ms: number): number => Math.round(ms * by);
  return def.kind === 'tap'
    ? {
        ...def,
        durationMs: long(def.durationMs),
        targetMs: long(def.targetMs),
        toleranceMs: long(def.toleranceMs),
      }
    : {
        ...def,
        minMs: long(def.minMs),
        maxMs: long(def.maxMs),
        timeoutMs: long(def.timeoutMs),
        ...(def.barMs === undefined ? {} : { barMs: long(def.barMs) }),
      };
}

function rollTap(base: TapGesture, speed: number, place: number): TapGesture {
  const durationMs = Math.round(base.durationMs / speed);
  const { toleranceMs } = base;
  const target = base.targetMs / speed + place * durationMs;
  return {
    kind: 'tap',
    durationMs,
    targetMs: Math.round(clamp(target, toleranceMs, durationMs - toleranceMs)),
    toleranceMs,
  };
}

function rollHold(base: HoldGesture, speed: number, place: number, span: number): HoldGesture {
  const barMs = Math.round((base.maxMs * span) / speed);
  const width = base.maxMs - base.minMs;
  const from = (base.minMs + base.maxMs) / 2 / speed - width / 2 + place * barMs;
  // Longer than the quick tap that picked the attack, and inside the bar.
  const minMs = Math.round(clamp(from, CARRY_GRACE_MS, barMs - width));
  return { kind: 'hold', minMs, maxMs: minMs + width, timeoutMs: base.timeoutMs, barMs };
}
