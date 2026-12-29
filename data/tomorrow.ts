import type { SheetKey } from './characters';
import type { CrowdKind } from './crowds';
import type { DialogueId } from './dialogues';
import type { HouseId } from './houses';
import { ART_PALETTE as P } from './palette';

/** The end of year 5 (docs/year-5.md, steps 12 and 13). In tiles, px and ms. */
export const LOST = {
  area: 'lost-one',
  kind: 'tsuzumo',
  startled: 'y5LostStartled',
  lets: 'y5SmallLets',
  /** Startled, it shakes. */
  tremble: { px: 1, everyMs: 60, times: 14 },
  waitMs: 1400,
  says: ['y5LostFree', 'y5KikuLeads'],
  joinMs: 900,
} as const satisfies {
  readonly kind: CrowdKind;
  readonly says: readonly DialogueId[];
  readonly [key: string]: unknown;
};

/** Before its burrow. It does not know it. */
export const NOT_HOME = {
  speed: 1.6,
  /** Down the free column, to the mouth, then beside it. */
  column: 4,
  mouth: { x: 3, y: 20 },
  sits: { x: 2, y: 20 },
  tomo: { x: 3, y: 20 },
  /** Where the camera looks, in tiles: them, over the dialogue. */
  look: { x: 6, y: 22.6, ms: 2200 },
  looksMs: 1100,
  waitMs: 1700,
  says: {
    there: 'y5BurrowThere',
    not: 'y5BurrowNot',
    tomo: 'y5TomoTomorrow',
    nobody: 'y5NoApplause',
  },
} as const;

/** Kiku counts out loud, and stops. */
export const COUNT = {
  waitMs: 1500,
  /** Longer and longer before the next one. */
  counts: ['y5CountOne', 'y5CountTen', 'y5CountLast'],
  stopMs: 3200,
  after: ['y5CountStops', 'y5CountSora', 'y5CountNao'],
} as const satisfies { readonly counts: readonly DialogueId[]; readonly [key: string]: unknown };

/** The sealed door: the shiki lies down against it. */
export const TOMORROW = {
  lies: { ardemont: 'aobiLies', sagemer: 'kawaroLies', sylvegarde: 'takoroLies' },
  /** Where it lies: one side of the player or the other, never behind them. */
  row: 5,
  sides: [9, 10],
  speed: 1.3,
  hushMs: 1800,
  waitMs: 1500,
  /** Called twice, as long as the player takes. */
  press: { kind: 'tap', targetMs: 300_000, toleranceMs: 300_000, durationMs: 600_000 },
  calls: ['y5CallOnce', 'y5CallTwice'],
  sees: 'y5LikeGuardians',
  /** The moon under the door: its width at the sill and at its end, how far it runs, how slowly. */
  moon: {
    x: 9.5,
    y: 5,
    sill: 60,
    end: 104,
    long: 74,
    tone: P.snow[1],
    alpha: 0.36,
    ms: 5200,
  },
  noMoon: 'y5NoMoon',
  /** The air stops before its last note (data/music/scores.ts, `door`): the word comes with it. */
  noteMs: 14_400,
  word: 'y5Tomorrow',
  endMs: 3800,
} as const satisfies {
  readonly lies: Readonly<Record<HouseId, SheetKey>>;
  readonly calls: readonly DialogueId[];
  readonly [key: string]: unknown;
};
