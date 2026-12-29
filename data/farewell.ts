import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';
import type { HouseId } from './houses';

/**
 * Ren's guardian answers, then goes out (docs/year-5.md, step 5). In tiles, px
 * from the guardian's tile, and ms.
 */
export const FAREWELL = {
  /** The camera leaves the player for him, that far under him. */
  camera: { y: 42, zoom: 2, ms: 1800 },
  silenceMs: 1600,
  /** Petals lie before him: six points in a ring, one after another, a dip of the head each. */
  petals: { y: 40, count: 150, rx: 40, ry: 15 },
  ring: { rx: 21, ry: 8, dot: { width: 5, height: 3 }, everyMs: 640, dip: 2, dipMs: 170 },
  /** The one he stays on, by its place in the ring: how long, without wiping it out. */
  held: { index: 4, dip: 3, ms: 3200 },
  /** His young goes round the petals to Ren. */
  young: { speed: 1.6 },
  /** Each goes in the same number of drawings, at its own pace. */
  ways: {
    ardemont: { sheet: 'guardianAobiLast', everyMs: 1250, sound: 'lightOut', says: 'y5GoesFox' },
    sagemer: { sheet: 'guardianKawaroLast', everyMs: 900, sound: null, says: 'y5GoesKappa' },
    sylvegarde: { sheet: 'guardianTakoroLast', everyMs: 700, sound: null, says: 'y5GoesBamboo' },
  },
  /** The water of his bowl, drop by drop, into the young one's. */
  pour: { drops: 16, everyMs: 90, ms: 620, from: { x: 0, y: -26 }, to: { x: 0, y: -12 }, arc: 16 },
  /** The lanterns falter, and not all of them come back. */
  lanterns: { low: 0.15, back: 0.6, ms: 1500 },
  /** Under the floor, far below: everyone hears it. */
  crack: { shake: 0.004, ms: 700, waitMs: 1500 },
  /** Ren's coat, over him. */
  coat: { y: 12, speed: 1.6 },
  says: {
    opens: 'y5OpensEyes',
    asks: 'y5RenAsksAgain',
    draws: 'y5SixDrawn',
    six: 'y5RenSix',
    held: 'y5HeldPoint',
    young: 'y5YoungPushed',
    dark: 'y5HouseDark',
    cracks: 'y5DoorCracks',
    heard: 'y5PriestHears',
    coat: 'y5Coat',
  },
} as const satisfies {
  readonly ways: Readonly<
    Record<
      HouseId,
      {
        readonly sheet: SheetKey;
        readonly everyMs: number;
        readonly sound: 'lightOut' | null;
        readonly says: DialogueId;
      }
    >
  >;
  readonly says: Readonly<Record<string, DialogueId>>;
  readonly [key: string]: unknown;
};
