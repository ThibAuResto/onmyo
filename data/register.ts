import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/** The first roll of the school, the book Yuki left behind (docs/year-7.md, step 4): columns of ink, read from the right. */
export const REGISTER = {
  paper: P.washi[0],
  worn: P.washi[1],
  edge: P.washi[2],
  cover: P.indigo[1],
  ink: P.ink,
  /** Three grown-ups wrote it, each their own black. */
  hands: [P.ink, P.stone[0], P.wood[0]],
  /** Of the whole book, open. */
  width: 300,
  height: 176,
  /** Columns on a page: a name each. */
  columns: 9,
  /** The first is hers, and marked every morning. */
  hers: { mornings: 3, everyMs: 900 },
  /** A year goes by: pages turned, faster and faster. */
  turns: { count: 7, ms: 260, fasterBy: 0.82 },
  strikeMs: 700,
  opensMs: 520,
  closesMs: 420,
  veil: 0.55,
  says: {
    hands: 'y7RegisterHands',
    first: 'y7RegisterFirst',
    absent: 'y7RegisterAbsent',
    doorstep: 'y7RegisterDoor',
    struck: 'y7RegisterStruck',
    name: 'y7RegisterName',
    ren: 'y7RegisterRen',
  },
} as const satisfies { says: Record<string, DialogueId>; [key: string]: unknown };
