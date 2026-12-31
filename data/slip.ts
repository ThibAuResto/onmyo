import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import type { StepId } from './story';

/**
 * To pass between the ranks (docs/year-6.md, step 3): their heads turn to what
 * moves, then away again. A step begun while they look, and the player is back
 * where they started: no fight, nothing lost. Yodomi slows the heads.
 */
export const SLIP = {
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
} as const;

/** Where one passes between them. */
export interface SlipWay {
  readonly zone: ZoneKey;
  readonly step: StepId;
  /** The way between them, rectangles of the `story` layer, and whereabouts the spell is offered. */
  readonly lanes: readonly string[];
  readonly near: string;
  /** Seen, one starts again from the end one came in by; from the first, if one came another way. */
  readonly back: readonly [string, ...string[]];
  /** Said the first time. */
  readonly says: DialogueId;
}
export const SLIP_WAYS: readonly SlipWay[] = [
  {
    zone: 'outdoor',
    step: 'y6Slip',
    lanes: ['slip-lane-west', 'slip-lane-north'],
    near: 'slip-near',
    back: ['classroom-door', 'shrine-path'],
    says: 'y6SlipSeen',
  },
  // The last rank, at the bottom of the sea, with the whole school behind (step 12).
  {
    zone: 'seabed',
    step: 'y6Crossing',
    lanes: ['last-rank-lane'],
    near: 'last-rank-near',
    back: ['port'],
    says: 'y6LastRankSeen',
  },
];
