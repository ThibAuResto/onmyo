import { ACCENTS, WASHI_COLORS } from '../ui/washi';

/**
 * What the capture spells look like (GAME_DESIGN.md §9.1): ink and paper. The
 * moments follow the spells' sounds (data/audio/sfx.ts), so both land together.
 */
export const SPELL_EFFECT = {
  /** The whole effect, in ms, and the last part of it, where all fades. */
  durationMs: 1300,
  fadeMs: 350,
  /**
   * Seimei's star, upright behind the creature: its reach, in world px. Flat on
   * the ground, the creature and the player's card would hide it.
   */
  star: { reach: 62 },
  /** Taming: the brush traces the star, light rises from it. */
  tame: { traceMs: 520, motes: 22, moteRise: 60 },
  /** Binding: the papers fly, then land at once; those that slip off tear. */
  bind: {
    flyMs: 235,
    /** Papers thrown: one, more once the gesture lands. */
    papers: { missed: 1, landed: 3 },
    /** Where they stick, from the creature's middle. */
    spots: [
      [0, -6],
      [-27, 12],
      [27, 10],
    ],
    scraps: 9,
  },
  /** Care: a slow ring, and leaves of light that settle. */
  heal: { traceMs: 700, leaves: 30, fall: 62 },
  /** The guard: papers stand in an arc, `reach` px away, over `spread` radians. */
  shield: {
    papers: { missed: 3, landed: 5 },
    everyMs: 70,
    riseMs: 220,
    rise: 26,
    reach: 66,
    spread: 2.1,
    /** What stays while it stands. */
    beads: 21,
  },
  /** Still water: flat rings that open slower and slower under the foe, then stay. */
  slow: { rings: [0.5, 0.85, 1.2], everyMs: 260, openMs: 900, flat: 0.34, foot: 44 },
  paper: { width: 13, height: 25 },
  colors: {
    ink: WASHI_COLORS.ink,
    paper: WASHI_COLORS.white,
    shade: WASHI_COLORS.rail,
    light: ACCENTS.light,
    gold: WASHI_COLORS.gold,
    seal: ACCENTS.firstYear,
    leaf: 0x8fc46a,
    water: 0x7fb4c9,
  },
} as const;
