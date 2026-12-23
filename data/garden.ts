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
} as const satisfies {
  zone: ZoneKey;
  keeper: string;
  area: string;
  shown: number;
  restMs: number;
  stepMs: number;
};
