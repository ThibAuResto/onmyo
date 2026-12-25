import type { DialogueId } from './dialogues';

/** The first snow (docs/year-2.md, step 12): how it falls, and what the guardian does. */
export const SNOWFLAKES = {
  /** How many over the view, how wide each may be in px, and how fast it falls, in px per second. */
  count: 90,
  sizes: [1, 2, 2, 3],
  fall: [22, 46],
  /** How far each swings aside, in px, and in how long. */
  sway: 9,
  swayMs: 3200,
  alpha: 0.9,
  /** The last ones thin out in that long. */
  endMs: 3000,
} as const;

/** The guardian of the rival's house: long to raise his head, and his breath on the snow. */
export const GREETING = {
  speed: 3,
  /** Before he turns round. */
  silenceMs: 2600,
  /** He looks at Ren, then at the player. */
  lookMs: 1500,
  /** The three rounds, before him: from his tile, in px. */
  melts: [
    { x: -26, y: 40 },
    { x: 0, y: 44 },
    { x: 26, y: 40 },
  ],
  meltMs: 900,
  says: { asks: 'y2RenFire', looks: 'y2GuardianLooks', breath: 'y2GuardianBreath' },
} as const satisfies { says: Readonly<Record<string, DialogueId>>; [key: string]: unknown };
