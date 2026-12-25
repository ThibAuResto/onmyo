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

/** The third, the great one: a door on the bare hill, a stone pushed before it, then the school on top. */
export const FIRST_STONE = {
  hill: { tone: P.sea[2], height: 46, half: 236, round: 150 },
  /** The door, standing: its posts, its lintel and its two leaves, in px from the middle of its foot. */
  door: [
    { x: -24, y: -66, width: 5, height: 66 },
    { x: 19, y: -66, width: 5, height: 66 },
    { x: -31, y: -72, width: 62, height: 6 },
    { x: -27, y: -61, width: 54, height: 3 },
    { x: -18, y: -57, width: 17, height: 57 },
    { x: 1, y: -57, width: 17, height: 57 },
  ],
  /** The stone, larger than the door: half its width by row, from the top. */
  stone: { height: 78, half: 40, from: 118, speed: 13 },
  /** Five push, in px from the middle of the stone's foot; the sixth stands apart, from the door's. */
  pushing: [
    { sheet: 'caretaker', x: 56, y: -6 },
    { sheet: 'guardianAobi', x: 82, y: 3 },
    { sheet: 'student', x: 108, y: -5 },
    { sheet: 'guardianTakoro', x: 136, y: 3 },
    { sheet: 'guardianKawaro', x: 166, y: -4 },
  ],
  apart: { sheet: 'keeper', x: -112, y: 6 },
  stepMs: 210,
  /** The school, drawings of the scenery's atlas, each rising in its turn. */
  school: [
    { frame: 'greatHall', x: 0, y: 22 },
    { frame: 'dormitory', x: -168, y: 34 },
    { frame: 'classrooms', x: 168, y: 34 },
  ],
  riseMs: 2600,
  nextMs: 900,
  /** The middle of the door's foot, under the player, in px. */
  under: 52,
  looksMs: 2200,
  says: { door: 'y3MirageDoor', six: 'y3MirageSix', school: 'y3MirageSchool' },
} as const satisfies {
  pushing: readonly { sheet: SheetKey; x: number; y: number }[];
  apart: { sheet: SheetKey; x: number; y: number };
  says: Record<string, DialogueId>;
  [key: string]: unknown;
};

/** A knock under the sand: how strong the ground shakes, how long, and how far the mist closes. */
export const HILL_STARTS = {
  shake: 0.004,
  ms: 420,
  puff: 0.55,
  puffMs: 500,
  clearMs: 1800,
} as const;
