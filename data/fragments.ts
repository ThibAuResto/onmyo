import type { DialogueId } from './dialogues';

/** What the player found of the secret, one a year (docs/year-5.md, « Les cinq vérités »). */
export type FragmentId = 'parchment' | 'stone' | 'drawings' | 'eye' | 'register';

/** One line of the true sentence: the fragment that tells it, then what it proves. */
export interface TruthDef {
  readonly fragment: FragmentId;
  /** Its texts are `fragments.<id>.ask` and `.line`; `off` is Yuki reading the wrong one aloud. */
  readonly off: DialogueId;
  /** What it proves, among three; `answer` is the right one, from 0. */
  readonly proves: DialogueId;
  readonly answer: number;
  readonly provesOff: DialogueId;
  readonly proved: DialogueId;
}

export const FRAGMENTS = {
  /** On the table, in the order they were found. */
  hand: ['parchment', 'stone', 'drawings', 'eye', 'register'],
  /** The story, in the order it happened. */
  truth: [
    {
      fragment: 'stone',
      off: 'y5OffStone',
      proves: 'y5ProvesStone',
      answer: 1,
      provesOff: 'y5NotStone',
      proved: 'y5ProvedStone',
    },
    {
      fragment: 'eye',
      off: 'y5OffEye',
      proves: 'y5ProvesEye',
      answer: 2,
      provesOff: 'y5NotEye',
      proved: 'y5ProvedEye',
    },
    {
      fragment: 'drawings',
      off: 'y5OffDrawings',
      proves: 'y5ProvesDrawings',
      answer: 0,
      provesOff: 'y5NotDrawings',
      proved: 'y5ProvedDrawings',
    },
    {
      fragment: 'parchment',
      off: 'y5OffParchment',
      proves: 'y5ProvesParchment',
      answer: 1,
      provesOff: 'y5NotParchment',
      proved: 'y5ProvedParchment',
    },
    {
      fragment: 'register',
      off: 'y5OffRegister',
      proves: 'y5ProvesRegister',
      answer: 2,
      provesOff: 'y5NotRegister',
      proved: 'y5ProvedRegister',
    },
  ],
  /** Kiku puts the council's book on the table. */
  book: ['y5KikuKey', 'y5BookLines', 'y5BookTired', 'y5BookLast', 'y5BookYuki'],
  /** The beats that gave the first four: Yuki had copied whatever an older save lacks. */
  found: ['fragment', 'y2StoneRead', 'y3FirstStone', 'y4EyeSeen'],
  copied: 'y5YukiCopied',
  /** Once the five are down, what they come to. */
  says: ['y5WholeRead', 'y5TheYoung', 'y5KikuSigned', 'y5YoursToo', 'y5NotChosen'],
  /** How long a line stays under the eyes before the next question. */
  lineMs: 1500,
} as const;

/** The table over the map: art px are drawn `k` interface px wide. */
export const FRAGMENTS_TABLE = {
  /** A sheet, in art px; `k` by the width of the interface, the widest first. */
  card: { width: 56, height: 36 },
  scales: [
    { from: 600, k: 2 },
    { from: 440, k: 1.5 },
    { from: 0, k: 1 },
  ],
  gap: { x: 4, y: 8 },
  top: 12,
  /** Between the slots and the hand: what Yuki holds the pen over. */
  page: { height: 46, compact: 48, padX: 14, maxWidth: 520 },
  text: { font: 'text', size: 12, lineHeight: 16 },
  name: { font: 'title', size: 12 },
  whole: { size: 12, lineHeight: 18, padX: 18, padY: 14, gap: 8, maxWidth: 560 },
  /** At the largest text size. */
  wholeCompact: { size: 10.5, lineHeight: 13, padX: 10, padY: 6, gap: 3, maxWidth: 560 },
  /** The one under the cursor stands higher. */
  lift: 4,
  veil: 0.75,
  /** The frame of a place whose turn has not come. */
  emptyAlpha: 0.3,
} as const;
