import type { SfxId } from './audio/sfx';
import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';
import { LAST_CALL } from './lastCall';

/** One thing heard from under the door: somebody goes by, and the light is of another season. */
export interface Heard {
  readonly says: DialogueId;
  /** What the line of light is, from then on. */
  readonly light?: string;
  /** Somebody goes by first, or comes and sits against the door, or gets up. */
  readonly step?: 'by' | 'sits' | 'leaves';
  readonly sound?: SfxId;
  /** The bowl is there from then on. */
  readonly bowl?: true;
  readonly silenceMs?: number;
}

/** The years after, seen from behind the door (docs/year-7.md, step 13). In tiles, px and ms. */
export const WITHIN = {
  her: 'machiyoi',
  lies: LAST_CALL.lies,
  /** What the eye rests on: the line of light, and those two, over the words. */
  eye: { x: 12.5, y: 6.6 },
  /** The line of light: its middle, how wide, and what it throws on the grass. */
  slit: { x: 12.5, y: 5.34, half: 35, high: 4, falls: 46, spreads: 26, alpha: 0.3 },
  /** Whoever goes by: how wide their shadow is, how fast, and where one sits. */
  shadow: { tone: P.ink, half: 7, seatedHalf: 11, seatedX: 8, byMs: 1900 },
  /** The light goes down, and comes back another colour. */
  turnMs: 900,
  waitMs: 900,
  bowl: { x: 13.6, y: 6.5, rim: P.ink, clay: P.vermilion[0], lid: P.vermilion[1] },
  years: [
    { says: 'y7FromWithin', light: P.gold[1] },
    { says: 'y7SchoolAbove', step: 'by' },
    { says: 'y7BowlUnderLid', step: 'by', bowl: true },
    { says: 'y7SmallVoice', light: P.snow[2], silenceMs: 600 },
    { says: 'y7BellAndRain', sound: 'bell', step: 'by', light: P.blossom[2] },
    { says: 'y7GrownVoice', light: P.meadow[3], silenceMs: 600 },
    { says: 'y7ReadAloud', sound: 'page' },
    { says: 'y7SoraHums', step: 'by', light: P.gold[1] },
    { says: 'y7RenComesDown', step: 'sits' },
    { says: 'y7RenTalks' },
    { says: 'y7RenTomorrow', silenceMs: 500 },
    { says: 'y7NextDay', step: 'leaves', light: P.gold[1] },
  ] as readonly Heard[],
  silenceMs: 2600,
  /** The last words of the game are the player's. */
  asks: 'y7AnyoneThere',
} as const;
