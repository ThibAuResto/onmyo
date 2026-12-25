import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/** Yuki's drawings, laid out by the hearth the morning after (docs/year-3.md, step 8): ink on paper. */
export const PAPERS = {
  paper: P.washi[0],
  edge: P.washi[2],
  ink: P.ink,
  width: 168,
  height: 120,
  /** The middle of each sheet, in px from the middle of the screen. */
  at: [
    { x: -186, y: -72 },
    { x: 0, y: -80 },
    { x: 186, y: -70 },
  ],
  /** They slide in from below. */
  slide: { px: 26, ms: 520, nextMs: 700 },
  /** The last strokes, over the third sheet: one roof, then the others. */
  strokeMs: 650,
  /** How dark the room gets behind them. */
  veil: 0.45,
  says: {
    laid: 'y3YukiLays',
    copy: 'y3YukiCopy',
    stone: 'y3YukiTrue',
    school: 'y3YukiBack',
  },
} as const satisfies { says: Record<string, DialogueId>; [key: string]: unknown };
