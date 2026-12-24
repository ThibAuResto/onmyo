import type { CaptureMethod } from '../src/core/combat/model';
import type { SpeciesId } from './combat/creatures';
import type { ZoneKey } from './maps/zones';

/**
 * The academy's walled garden (GAME_DESIGN.md §5.4, #219): the creatures out
 * of the team live there, and its keeper opens the team's screen.
 */
export const GARDEN = {
  zone: 'outdoor',
  /** The keeper, in the zone's `npcs` layer. */
  keeper: 'keeper',
  /** The garden's ground, inside its walls: an area of the `story` layer. */
  area: 'garden',
  /** Shown at once at most: the others are there all the same, on the screen. */
  shown: 8,
  /** Between two steps of a creature, and the length of one, in ms. */
  restMs: 1400,
  stepMs: 450,
  /** The students' own, seen there from year 2 on. */
  school: [
    { species: 'hayute', method: 'tame' },
    { species: 'iwabe', method: 'bind' },
    { species: 'hayute', method: 'bind' },
    { species: 'iwabe', method: 'tame' },
    { species: 'hayute', method: 'tame' },
  ],
  /** The one the care of year 2 is tried on: it trembles until then (data/lessons.ts). */
  patient: 'patient',
  /** How they tremble when they are uneasy: times, and ms for a side. */
  shivers: 7,
  shiverMs: 60,
} as const satisfies {
  zone: ZoneKey;
  keeper: string;
  patient: string;
  area: string;
  shown: number;
  restMs: number;
  stepMs: number;
  school: readonly { species: SpeciesId; method: CaptureMethod }[];
  shivers: number;
  shiverMs: number;
};
