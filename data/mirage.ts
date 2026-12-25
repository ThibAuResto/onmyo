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
  /** Where each is from the leader, in px. */
  haulers: [
    { sheet: 'keeper', x: 0, y: 0 },
    { sheet: 'guardianAobi', x: 46, y: -10 },
    { sheet: 'student', x: 84, y: 8 },
    { sheet: 'guardianTakoro', x: 126, y: -8 },
    { sheet: 'caretaker', x: 166, y: 6 },
    { sheet: 'guardianKawaro', x: 208, y: -4 },
  ],
  /** The stone, a drawing of the scenery's atlas. */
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

/** The second: the hill of the academy with nothing on it, and those who turn their backs to it. */
export const BARE_HILL = {
  /** Its tone, farther than the people; its height, its half width and how round it is, in px. */
  hill: { tone: P.sea[2], height: 88, half: 210, round: 78 },
  /** Villagers before it, in px from the same point; they leave one after the other. */
  watchers: [
    { sheet: 'caretaker', x: -62, y: 26 },
    { sheet: 'student', x: -34, y: 36 },
    { sheet: 'keeper', x: -4, y: 28 },
    { sheet: 'priest', x: 30, y: 38 },
    { sheet: 'student', x: 60, y: 27 },
  ],
  /** Over the player, in px. */
  above: 62,
  /** How long they look; then each turns, that long after the last, and goes, in px per second. */
  looksMs: 3600,
  nextMs: 650,
  speed: 22,
  walksPx: 40,
  stepMs: 190,
  says: 'y3MirageHill',
} as const satisfies {
  watchers: readonly { sheet: SheetKey; x: number; y: number }[];
  says: DialogueId;
  [key: string]: unknown;
};

/** The steps behind the group, if the wolf was trusted: how many, how far apart. */
export const HEAVY_STEPS = { count: 7, everyMs: 620 } as const;
