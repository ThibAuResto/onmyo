import type { TilePoint } from '../src/core/movement/Walker';
import type { DialogueId } from './dialogues';

/** The third night, at the gate (docs/year-6.md, step 8): Sora, then what Sensei Hoshi offers. */
export const OFFER = {
  waitMs: 1500,
  /** The camera, between the player and whoever comes up the lane. */
  look: { x: 22, y: 24.2, ms: 1400 },
  sora: {
    from: { x: 21, y: 29 },
    way: [28, 27, 26, 25, 24].map((y): TilePoint => ({ x: 21, y })),
    speed: 1.4,
    /** Where her ofuda is, in px from her feet. */
    knot: { x: 9, y: -16 },
    comes: 'y6SoraThere',
    says: ['y6SoraCalm'],
    /** Called or not, she stays where she is. */
    calls: 'y6SoraCalled',
    answers: ['y6SoraGoodEvening', 'y6SoraLooks'],
    holds: 'y6SoraKnot',
  },
  hoshi: {
    from: { x: 22, y: 29 },
    way: [28, 27, 26, 25, 24].map((y): TilePoint => ({ x: 22, y })),
    speed: 1.3,
    comes: ['y6HoshiAshamed', 'y6HoshiThreeTimes'],
    sits: 'y6HoshiHand',
    offers: 'y6HoshiOffers',
    replies: ['y6HoshiNo', 'y6HoshiNothing'],
    last: 'y6HoshiThink',
  },
  /** The ranks step back, out of courtesy: so many px, all together. */
  back: { px: 32, ms: 1600, says: 'y6RanksBack' },
} as const satisfies {
  readonly sora: { readonly answers: readonly DialogueId[]; readonly [key: string]: unknown };
  readonly hoshi: { readonly replies: readonly DialogueId[]; readonly [key: string]: unknown };
  readonly [key: string]: unknown;
};
