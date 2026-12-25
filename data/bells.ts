import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/**
 * The last night of the year (docs/year-4.md, step 12): a hundred and eight strokes,
 * the last one the player's, then one nobody gave. In tiles, px and ms.
 */
export const BELLS = {
  /** Where whoever strikes stands, by the end of the log, and how fast they get there. */
  striker: { x: 23, y: 12 },
  speed: 3.4,
  /** Each comes from their place, strikes, and goes back. */
  turns: [
    { npc: 'mio', says: 'y4BellMio' },
    { npc: 'nao', says: 'y4BellNao' },
    { npc: 'toki', says: 'y4BellToki' },
    { npc: 'rival', says: 'y4BellRen' },
  ],
  /** The log: how far it is drawn back, then how far it goes in, and how long each way. */
  log: { back: 12, backMs: 520, hit: 7, hitMs: 130, restMs: 900 },
  /** How long the bell is left to ring before a word. */
  ringMs: 1100,
  lastMs: 2300,
  /** Its sound, seen: rings on the snow, from under it. */
  waves: {
    x: 20.5,
    y: 13,
    tone: P.gold[0],
    each: 3,
    everyMs: 260,
    reach: 150,
    flat: 0.42,
    ms: 1500,
  },
  /** The one press that is awaited as long as it takes. */
  press: { kind: 'tap', targetMs: 300_000, toleranceMs: 300_000, durationMs: 600_000 },
  /** Nobody speaks: the music goes out, and it stays so. */
  hushMs: 2600,
  silenceMs: 1700,
  /** The hundred and ninth: the ground hardly moves, the rings are wide, slow, and cold. */
  below: { shake: 0.0022, ms: 2400, tone: P.indigo[3], reach: 330, waveMs: 3200, waitMs: 2600 },
  /** The shiki goes a little way towards the great hall, then the eye goes there. */
  shiki: { steps: 1, speed: 1.2 },
  door: { x: 11.5, y: 8, ms: 2600 },
  says: {
    ready: 'y4BellReady',
    last: 'y4BellLast',
    wishes: ['y4NewYear', 'y4NewYearRen', 'y4NewYearFire'],
    counted: 'y4BellStill',
    below: 'y4BellBelow',
    awake: 'y4ShikiAwake',
    looks: 'y4ShikiLooks',
  },
} as const satisfies {
  readonly turns: readonly { readonly npc: string; readonly says: DialogueId }[];
  readonly says: Readonly<Record<string, DialogueId | readonly DialogueId[]>>;
  [key: string]: unknown;
};
