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
  /**
   * The moon under the door, in px of the map: from the foot of its leaves (`sealedDoor`,
   * src/core/art/scenery/indoors.ts) over the two steps, then along the floor. Its width at the
   * sill and at its end, how far it runs, how slowly. A step catches it on its edge, little on
   * its face.
   */
  moon: {
    x: 304,
    y: 138,
    sill: 70,
    end: 112,
    long: 96,
    steps: { from: [138, 146], to: 160, edge: 2, onEdge: 1.3, onFace: 0.6 },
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

/** The end of year 6 (docs/year-6.md, step 13): they give way, then the door again, and the only answer. */
export const RANKS_PART = {
  /** How far each stood over the way, in px, and how long they take to clear it. */
  px: 64,
  /** Only those one sees, in px from the player. */
  within: 340,
  waitMs: 700,
  ms: 2200,
} as const;

export const ANSWER = {
  npc: 'ownShiki',
  /** Wide as a hand, this time. */
  moon: { ...TOMORROW.moon, sill: 76, end: 150, long: 118, alpha: 0.5, ms: 2600 },
  waitMs: 1500,
  /** It gets up with difficulty, and comes: tiles per second. */
  speed: 1.1,
  lifts: 'y6HeLifts',
  comes: 'y6HeComes',
  voice: 'y6YouCameBack',
  looks: 'y6HeLooks',
  /** Nothing, after the word is said; then the air's first notes, and the same word behind the door. */
  silenceMs: 2600,
  noteMs: 5200,
  repeats: 'y6SameVoice',
  word: 'y6Repeated',
  endMs: 3200,
} as const satisfies { readonly voice: DialogueId; readonly [key: string]: unknown };
