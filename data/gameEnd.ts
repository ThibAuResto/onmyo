import type { DuelId } from './duels';
import type { ZoneKey } from './maps/zones';
import { YEAR_7_BEATS } from './year7Beats';

/** The two ways the story ends (docs/year-7.md, step 12). */
export const GAME_END_IDS = ['freed', 'stayed'] as const;
export type GameEndId = (typeof GAME_END_IDS)[number];

type Beat = (typeof YEAR_7_BEATS)[number];

/** The beat a save keeps of each, for good: the title shows the last one seen. */
export const ENDS_SEEN = {
  freed: 'y7SeenFreed',
  stayed: 'y7SeenStayed',
} as const satisfies Readonly<Record<GameEndId, Beat>>;

const from: Beat = 'y7EveOver';

/**
 * Over, the game is taken up again on the evening before (docs/year-7.md): only
 * what came after is to be lived once more. Nothing else of it is lost.
 */
export const THE_EVE = {
  undone: YEAR_7_BEATS.slice(YEAR_7_BEATS.indexOf(from)).filter(
    (beat) => !Object.values<Beat>(ENDS_SEEN).includes(beat),
  ),
  duels: ['senseiYear7', 'rivalYear7'] as readonly DuelId[],
  arrival: { zone: 'village', spawn: 'fire' } as { zone: ZoneKey; spawn: string },
  hour: 20,
} as const;

/** What is read on black: the two pages of the seven years come between. */
export const LAST_PAGES = {
  before: ['exam.interlude.year7.end'],
  after: ['exam.interlude.year7.thanks', 'exam.interlude.year7.eve'],
} as const;
