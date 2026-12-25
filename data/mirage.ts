import type { SheetKey } from './characters';
import type { DialogueId } from './dialogues';
import { ART_PALETTE as P } from './palette';

/**
 * The mirages (docs/year-3.md, step 4): the island of old, mute, in the mist.
 * Shapes of one tone, with no face: nobody is to be known there.
 */
export const MIRAGE = {
  shape: P.sea[1],
  alpha: 0.72,
  /** How far the mist closes round it, and how fast it comes and goes, in ms. */
  whole: 0.8,
  closeMs: 1400,
  fadeMs: 1100,
} as const;

/** The first: three people and three beasts pull a stone towards the hill. */
export const STONE_HAULED = {
  /** From the leader: where each is, in px, and how high their steps carry them. */
  haulers: [
    { sheet: 'keeper', x: 0, y: 0 },
    { sheet: 'guardianAobi', x: 46, y: -10 },
    { sheet: 'student', x: 84, y: 8 },
    { sheet: 'guardianTakoro', x: 126, y: -8 },
    { sheet: 'caretaker', x: 166, y: 6 },
    { sheet: 'guardianKawaro', x: 208, y: -4 },
  ],
  /** The stone, a drawing of the scenery's atlas, and how many times larger. */
  stone: { frame: 'cliff', x: 330, y: 26 },
  /** The ropes, from the stone to those who pull. */
  rope: { from: 268, y: -6 },
  /** Over the player, in px; from the right of the view to the left, in px per second. */
  above: 92,
  from: 110,
  to: -470,
  speed: 46,
  stepMs: 190,
  says: 'y3MirageStone',
} as const satisfies {
  haulers: readonly { sheet: SheetKey; x: number; y: number }[];
  says: DialogueId;
  [key: string]: unknown;
};

/** The steps behind the group, if the wolf was trusted: how many, how far apart. */
export const HEAVY_STEPS = { count: 7, everyMs: 620 } as const;
