import { ART_PALETTE as P } from './palette';

/** The two rings of a gesture on the map (src/scenes/acts/rings.ts), in px round whoever it is cast on. */
export const RINGS = {
  rx: 46,
  ry: 38,
  down: 4,
  /** How large the red ring starts, in times the yellow one: it closes on a press, and opens as one holds. */
  from: { tap: 2.3, hold: 0.25 },
  /** How large the beads are drawn, then while letting go, or pressing, would count. */
  grown: { waiting: 1, now: 2 },
  fill: 0.3,
} as const;

/** A rope one ties: it closes as long as the key is held, and no time is counted (docs/year-7.md, steps 6 and 12). */
export const ROPE = {
  def: { kind: 'hold', minMs: 2600, maxMs: 3600000, timeoutMs: 3600000 },
  prompt: 'prompt.tie',
  /** How wide it starts, in times the knot. */
  from: 3.4,
  rx: 20,
  ry: 13,
  strands: 2,
  tone: P.straw[3],
  tiedMs: 700,
} as const;
