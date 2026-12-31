import type { TilePoint } from '../src/core/movement/Walker';
import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';
import type { HouseId } from './houses';
import { TOMORROW } from './tomorrow';

/** The last guardian, the player's own (docs/year-6.md, step 10). In tiles, px and ms. */
export const KEEPER = {
  waitMs: 1300,
  /** What he has become, by house. */
  roused: {
    ardemont: { sheet: 'guardianAobiRoused', says: 'y6RousedFox' },
    sagemer: { sheet: 'guardianKawaroRoused', says: 'y6RousedKappa' },
    sylvegarde: { sheet: 'guardianTakoroRoused', says: 'y6RousedBamboo' },
  },
  /** Over the wall, without running: from that far down the courtyard. */
  ranks: { look: { x: 19, y: 13 }, panMs: 1400, from: 3, ms: 5200, back: 22, backMs: 900 },
  /** Down from the shrine, past everyone, to the door of the great hall. */
  comes: {
    torii: { x: 35, y: 7 },
    from: { x: 35, y: 6 },
    down: [{ x: 35, y: 9 }] as readonly TilePoint[],
    across: [
      { x: 9, y: 9 },
      { x: 9, y: 8 },
    ] as readonly TilePoint[],
    speed: 4.2,
    step: { everyMs: 480, shake: 0.0016, ms: 130 },
  },
  says: {
    ranks: 'y6RanksCross',
    door: 'y6RenTheDoor',
    rises: 'y6HeRises',
    past: 'y6PastHisYoung',
    stands: 'y6NobodyNear',
    ren: 'y6RenStillHas',
  },
  /** At dawn, his young goes to him. */
  young: { speed: 1.4, closer: 8, lies: TOMORROW.lies },
  /** Let go, he lies on his back: the drawings of a last evening (data/farewell.ts), laid down. */
  rests: {
    ardemont: 'guardianAobiRest',
    sagemer: 'guardianKawaroRest',
    sylvegarde: 'guardianTakoroRest',
  },
  /** Let go: he dies free, in the grass, and what he held up comes down. */
  untied: {
    beside: { x: 7, y: 8 },
    says: ['y6InTheGrass', 'y6HisYoungLies'],
    went: 'y6DiedFree',
    crack: { shake: 0.006, ms: 1400 },
    falls: 'y6HallOpens',
    last: 'y6CarriesAll',
  },
  /** Bound again: he stands, and looks. */
  tied: {
    beside: { x: 11, y: 8 },
    says: ['y6StandsStrong'],
    nudge: { px: 5, ms: 260, times: 3 },
    pushes: 'y6PushesHisPaw',
    ranks: 'y6RanksStop',
    last: 'y6BreathesBetter',
  },
} as const satisfies {
  readonly roused: Readonly<
    Record<HouseId, { readonly sheet: SheetKey; readonly says: DialogueId }>
  >;
  readonly rests: Readonly<Record<HouseId, SheetKey>>;
  readonly says: Readonly<Record<string, DialogueId>>;
  readonly [key: string]: unknown;
};
