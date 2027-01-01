import type { DialogueId } from './dialogues';
import type { DuelId } from './duels';

/** Sensei Hoshi, in the great hall, on the last morning (docs/year-7.md, step 9). */
export const HOSHI = {
  npc: 'sensei',
  duel: 'senseiYear7',
  /** The door he nods at: how far up from him the camera looks, in tiles. */
  door: { up: 2.4, panMs: 1400 },
  doorSays: ['y7HoshiDoor', 'y7YouSaidTomorrow', 'y7HoshiNoHurry'],
  /** The oldest: its prop, and the tile beside it where he goes, then sits. */
  oldest: 'oldIwabe',
  /** How far below it the camera looks: everyone of the scene, above the dialogue. */
  watch: 2.6,
  beside: { x: 10, y: 5 },
  seated: 'senseiSeated',
  speed: 1.6,
  waitMs: 1300,
  /** After « I brushed it this morning », and once it all comes back: no word, no music. */
  silenceMs: 2600,
  calls: ['y7CallsFifth', 'y7FifthStill'],
  again: 'y7CallsAgain',
  cold: ['y7FifthCold', 'y7HisHands'],
  brushed: 'y7Brushed',
  sleeve: ['y7HisSleeve', 'y7NeverLied', 'y7TakesItOff'],
  sits: 'y7FortyYears',
  /** The one he unties first: where it stands. */
  nearest: 'hall-nearest',
  unties: 'y7FirstKnot',
} as const satisfies {
  readonly duel: DuelId;
  readonly doorSays: readonly DialogueId[];
  readonly calls: readonly DialogueId[];
  readonly again: DialogueId;
  readonly cold: readonly DialogueId[];
  readonly brushed: DialogueId;
  readonly sleeve: readonly DialogueId[];
  readonly sits: DialogueId;
  readonly unties: DialogueId;
  readonly [key: string]: unknown;
};
