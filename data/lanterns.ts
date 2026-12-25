import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/**
 * The lanterns on the water (docs/year-3.md, step 11): they leave, stop with no
 * wind, then come back and line up before the academy's hill. Where they float
 * is in tiles of the port, past the end of the pier.
 */
export const LANTERNS_OUT = {
  paper: P.gold[0],
  /** Its light through the paper, and round it on the water. */
  heart: P.white,
  glow: P.autumn[3],
  wood: P.wood[0],
  line: P.ink,
  /** The eye goes out over the water, so that no word hides them: the row at its middle, and how fast. */
  eye: { y: 22.6, ms: 1600 },
  /** Set down one after the other, in ms; the player's, Mio's and Ren's come first. */
  everyMs: 260,
  fadeMs: 500,
  /** Where each is set down, and how far the stream takes it. */
  sent: [
    { from: { x: 14.6, y: 20.55 }, to: { x: 14.8, y: 22.9 } },
    { from: { x: 16.3, y: 20.65 }, to: { x: 16.9, y: 21.7 }, tilts: true },
    { from: { x: 13.2, y: 20.65 }, to: { x: 12.6, y: 23.3 } },
    { from: { x: 11.8, y: 20.85 }, to: { x: 10.4, y: 22.4 } },
    { from: { x: 17.6, y: 20.95 }, to: { x: 19.2, y: 22.8 } },
    { from: { x: 10.6, y: 20.65 }, to: { x: 8.2, y: 23.1 } },
    { from: { x: 19.0, y: 20.75 }, to: { x: 21.4, y: 22.1 } },
    { from: { x: 9.2, y: 20.95 }, to: { x: 6.2, y: 22.0 } },
    { from: { x: 20.4, y: 20.85 }, to: { x: 23.3, y: 23.2 } },
    { from: { x: 12.5, y: 21.35 }, to: { x: 11.6, y: 23.5 } },
    { from: { x: 17.0, y: 21.35 }, to: { x: 18.0, y: 23.4 } },
  ],
  driftMs: 5200,
  /** They lie still, and nobody speaks. */
  stillMs: 1100,
  /** Back, in a row, so far apart. */
  row: { y: 21.1, apart: 1.35 },
  backMs: 4200,
  /** Then they pulse as one: how much, and one breath of the shiki. */
  pulse: 0.45,
  breathMs: 2400,
  says: {
    set: 'y3LanternsSet',
    tilts: 'y3MioTilts',
    ren: 'y3RenSets',
    stop: 'y3LanternsStop',
    turn: 'y3LanternsTurn',
  },
} as const satisfies {
  readonly says: Readonly<Record<string, DialogueId>>;
  [key: string]: unknown;
};

/** The shiki falls asleep against the player, and dreams. */
export const SHIKI_DREAMS = {
  /** Where it lies from the player, in px, on the side of the pier's middle, in tiles. */
  at: { x: 17, y: 3 },
  middle: 15,
  nestlesMs: 700,
  /** It stirs: by how much, how often, and how long. */
  stirPx: 1,
  stirEveryMs: 900,
  lastsMs: 2600,
  says: { stays: 'y3HoshiStays', sleeps: 'y3ShikiSleeps', dreams: 'y3ShikiDreams' },
} as const satisfies {
  readonly says: Readonly<Record<string, DialogueId>>;
  [key: string]: unknown;
};
