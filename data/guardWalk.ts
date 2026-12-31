import type { TapGesture } from '../src/core/combat/model';
import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';
import type { Tremor } from './tremors';

/** What comes down on whoever walks: stones, snow, or the sand that has just burst open. */
export type Falling = 'stones' | 'snow' | 'sand';

/** One place of the road where the ground gives way. */
export interface Fall {
  readonly what: Falling;
  readonly tremor: Tremor;
  /** When the ring closes on the group, and how long it is awaited, in ms. */
  readonly closesMs: number;
  /** What is said once everyone has stepped back, if not the usual. */
  readonly back?: DialogueId;
}

/**
 * To walk under Kabai (docs/year-4.md, step 5): a ring closes on the group, and one
 * press as it meets the circle stops what falls. Missed, everyone steps back,
 * nobody is hurt, and it is there to try again.
 */
export const GUARD_WALK = {
  /** How far off the press may be, in ms: wider after each miss, up to a point. */
  toleranceMs: 260,
  kinderMs: 70,
  kindestMs: 400,
  /** A press sooner than this share of the way in is not counted: the one that shut the dialogue, doubled. */
  deaf: 0.6,
  /** After the ring has closed, how long before it is too late, in ms. */
  lateMs: 420,
  /** Round the group: room on each side of it, in px, no wider than one sees, how flat the circle lies, and how far apart its beads are. */
  circle: { room: 26, least: 44, most: 150, height: 40, gap: 11 },
  /** How much wider than the circle the ring starts. */
  opens: 1.9,
  /** While a press would count: the circle fills, and its beads grow. */
  now: { fill: 0.35, grown: 2 },
  /** A miss: so many tiles back, walking backwards. */
  back: { tiles: 3, ms: 1100 },
  /** What falls: how many, from how high in px, over how long. */
  pieces: { count: 26, from: 230, ms: 620, spreadMs: 520, slideMs: 420 },
  tones: {
    stones: [P.stone[0], P.stone[1], P.stone[2]],
    snow: [P.snow[1], P.snow[2], P.snow[3]],
    sand: [P.earth[1], P.earth[2], P.earth[3]],
  },
  bead: P.gold[1],
  /** The circle that waits: gold, for white is lost among the snowflakes. */
  waiting: P.gold[0],
  /** The ring that comes in, to tell from the circle that waits. */
  closing: P.vermilion[2],
  held: P.gold[0],
  ink: P.ink,
  says: { back: 'y4StepBack' },
} as const satisfies { says: Readonly<Record<string, DialogueId>>; [key: string]: unknown };

export const FALLS = {
  first: { what: 'stones', tremor: { shake: 0.003, ms: 2200 }, closesMs: 2100 },
  second: { what: 'snow', tremor: { shake: 0.004, ms: 2000 }, closesMs: 1800 },
  third: { what: 'stones', tremor: { shake: 0.006, ms: 2400 }, closesMs: 1500 },
  // The exam (step 11): off the roofs, with hardly a tremor.
  dormitory: { what: 'snow', tremor: { shake: 0.0015, ms: 1600 }, closesMs: 1650 },
  // The bottom of the sea opens (docs/year-6.md, step 12): what lay on it goes up, and comes down.
  seabed: { what: 'sand', tremor: { shake: 0.004, ms: 2200 }, closesMs: 1700, back: 'y6SandBack' },
  greatHall: { what: 'snow', tremor: { shake: 0.002, ms: 1500 }, closesMs: 1300 },
} as const satisfies Record<string, Fall>;

/** The gesture of a fall, once missed so many times. */
export function guardGesture(fall: Fall, misses: number): TapGesture {
  const { toleranceMs, kinderMs, kindestMs, lateMs, deaf } = GUARD_WALK;
  return {
    kind: 'tap',
    targetMs: fall.closesMs,
    toleranceMs: Math.min(kindestMs, toleranceMs + misses * kinderMs),
    fromMs: fall.closesMs * deaf,
    durationMs: fall.closesMs + lateMs,
  };
}

/** The echo of the first year, in the woods at night: who warns, or nobody (docs/year-4.md, step 5). */
export const ECHO = {
  tremor: { shake: 0.006, ms: 2600 },
  /** Where the snow comes down, in tiles, and how much of it. */
  slide: { x: 14, y: 17, width: 10, height: 4, clumps: 170, ms: 1100, edge: P.indigo[3] },
  says: {
    cry: 'y4EchoCry',
    warned: 'y4EchoWarned',
    stop: 'y4EchoStop',
    under: 'y4EchoUnder',
  },
} as const satisfies {
  tremor: Tremor;
  says: Readonly<Record<string, DialogueId>>;
  [key: string]: unknown;
};
