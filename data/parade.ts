import type { StoryEnding } from '../src/core/combat/model';
import type { DialogueId } from './dialogues';

/** The night of the parade (docs/year-5.md, step 10). */
export const PARADE = {
  waitMs: 1300,
  /** The camera at the gate: how far below the player, in tiles, and how near. */
  watch: { y: 2.2, zoom: 1.4, ms: 1200 },
  mio: ['y5MioAlone', 'y5MioHands'],
  /** The road's lanterns, one after the other: how bright the courtyard's stay, each time. */
  lanterns: { levels: [0.75, 0.5, 0.25, 0.1], everyMs: 750, says: 'y5LanternsOut' },
  /** Eyes in the rain, past the gate: how many, over which tiles, how long they take to come. */
  eyes: {
    count: 130,
    area: { x: 8, y: 26.2, width: 26, height: 3.6 },
    ms: 3200,
    says: 'y5NoSound',
  },
  /** Year 4's own end, heard from here. */
  echo: {
    soothed: { says: 'y5EchoSoothed', shake: 0.0016, ms: 1500, sound: 'rumble' },
    repelled: { says: 'y5EchoRepelled', shake: 0, ms: 900, sound: 'taut' },
  },
  cries: 'y5MioKabai',
  /** The gate leans, that many times, a little more each time. */
  pushes: { times: 3, px: 3, everyMs: 900, shake: { shake: 0.002, ms: 350 } },
  holds: 'y5MioHolds',
  gives: 'y5GateOpens',
  /** What follows the player's choice, line by line, as they go. */
  goes: {
    soothed: ['y5PassBy', 'y5PassKnown', 'y5PassDoor'],
    repelled: ['y5BreakOn', 'y5BreakEyes', 'y5BreakBack'],
  },
  goesMs: 2600,
} as const satisfies {
  readonly echo: Readonly<
    Record<StoryEnding, { readonly says: DialogueId; [key: string]: unknown }>
  >;
  readonly goes: Readonly<Record<StoryEnding, readonly DialogueId[]>>;
  readonly [key: string]: unknown;
};
