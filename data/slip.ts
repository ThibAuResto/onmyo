import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';

/**
 * To pass between the ranks (docs/year-6.md, step 3): their heads turn to what
 * moves, then away again. A step begun while they look, and the player is back
 * where they started: no fight, nothing lost. Yodomi slows the heads.
 */
export const SLIP = {
  zone: 'outdoor',
  step: 'y6Slip',
  /** The way between them, rectangles of the `story` layer, and whereabouts the spell is offered. */
  lanes: ['slip-lane-west', 'slip-lane-north'],
  near: 'slip-near',
  /** Seen, one starts again from the end one came in by. */
  back: { west: 'classroom-door', north: 'shrine-path' },
  /** They look away, they turn, they look: how long each lasts, in ms. */
  awayMs: 1150,
  turnMs: 520,
  watchMs: 1500,
  /** After each time seen they look away for longer, up to a point: shares of `awayMs`. */
  kinder: 0.2,
  kindest: 1,
  /** Yodomi: how much longer they look away and take to turn, how long it lasts, then its rest. */
  slowness: 2.4,
  slowMs: 7000,
  restMs: 2500,
  tint: 0x9fc6d6,
  says: 'y6SlipSeen',
} as const satisfies {
  readonly zone: ZoneKey;
  readonly step: StepId;
  readonly says: DialogueId;
  readonly [key: string]: unknown;
};
