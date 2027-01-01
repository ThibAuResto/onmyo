import { TOMORROW } from './tomorrow';
import type { DialogueId } from './dialogues';

/** Behind the door (docs/year-7.md, step 11): she plays, then somebody reads her name. */
export const LAST_CALL = {
  npc: 'machiyoi',
  /** What the camera rises to, in tiles over her, and how long it takes. */
  look: { up: 2.5, ms: 1600 },
  /** Laid down, she is talked to: over the words. */
  down: 2.4,
  waitMs: 1100,
  silenceMs: 2200,
  plays: 'y7MachiyoiPlays',
  again: 'y7MachiyoiAgain',
  /** Her leap: how high, in px, and the ground as she comes down. */
  leap: { px: 70, ms: 420, ground: { shake: 0.008, ms: 700 } },
  after: ['y7MachiyoiLies', 'y7MachiyoiWho'],
  lies: TOMORROW.lies,
  /** Where the shiki lies down, between the two: the row, and its steps, in tiles per second. */
  between: { y: 11, speed: 2 },
  opens: 'y7ShikiBetween',
  name: 'y7FirstName',
  here: 'y7MachiyoiHere',
} as const satisfies {
  readonly after: readonly DialogueId[];
  readonly [key: string]: unknown;
};
