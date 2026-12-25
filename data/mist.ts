import type { DialogueId } from './dialogues';
import type { ZoneKey } from './maps/zones';
import { ART_PALETTE as P } from './palette';
import type { StepId } from './story';

/** The mist of year 3 (docs/year-3.md), over a zone during some steps. */
export interface MistDef {
  readonly zone: ZoneKey;
  readonly steps: readonly StepId[];
  /** How much it hides where it lies, from 0 to 1. */
  readonly density: number;
  /** How far one sees round the player, in tiles. */
  readonly clear: number;
  /** It lies only south of this row of tiles; everywhere without it. */
  readonly below?: number;
  /** Without Akari, once learned, nobody walks in it. */
  readonly holds?: true;
}

/** Out of the woods, the eye goes down to the beach: how fast, in ms, and how long it stays before a word. */
export const SEA_OPENS = {
  to: { x: 21, y: 19 },
  ms: 2600,
  stayMs: 700,
  backMs: 1300,
  says: 'y3SeaSeen',
} as const satisfies { says: DialogueId; [key: string]: unknown };

/** How it is drawn (src/scenes/MistSky.ts): flat tones, torn edges, whole pixels. */
export const MIST = {
  pale: P.snow[2],
  shade: P.snow[1],
  /** How far it drifts, in px per second. */
  drift: 7,
  /** How many tones it takes from clear to thick. */
  tones: 7,
} as const;
