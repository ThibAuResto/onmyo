import type { DialogueId } from './dialogues';

/** The truth read out before the whole school (docs/year-5.md, step 7). */
export const CHALK = {
  /** Nobody says a word, then he does. */
  silenceMs: 1500,
  steps: 1.6,
  beforeRen: ['y5DirectorOwns', 'y5DirectorEach', 'y5DirectorTime'],
  /** From one side of the hall, then the other. */
  voices: ['y5VoiceShut', 'y5VoiceOpen', 'y5VoiceShutBack', 'y5VoiceOpenBack'],
  /** Ren, from the way in: he says it and goes. */
  ren: { in: { x: 9, y: 12 }, says: 'y5RenNoSide', waitMs: 900, watch: 66 },
  last: 'y5HallEmpties',
} as const satisfies {
  ren: { says: DialogueId; [key: string]: unknown };
  last: DialogueId;
  [key: string]: unknown;
};
