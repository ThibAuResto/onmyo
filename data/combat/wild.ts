import type { WildRules } from '../../src/core/world/wildState';

/**
 * Provisional tuning (#115). A wild creature at 0 HP flees with a tenth of its
 * HP and heals 2 HP a minute of play: back to full in about 10 minutes for a
 * rank 1 creature.
 */
export const WILD_RULES: WildRules = { fledHpShare: 0.1, recoverHpPerMinute: 2 };

/**
 * The hint a hurt creature gives where it hides (#115): it rustles now and
 * then, like a shaking bush, and leaves tracks on the tiles around it.
 */
export const WILD_HINT = {
  /** Time between two rustles, ms. */
  rustleEveryMs: 1500,
  /** One rustle: a few quick shakes aside and back, ms per step, and how far, in world pixels. */
  shakeMs: 100,
  shakes: 3,
  shakePx: 2,
  /** Tracks drawn around its tile: offsets in tiles, from the creature. */
  tracks: [
    { x: -1, y: 0 },
    { x: -2, y: 0 },
    { x: 0, y: 1 },
  ],
  /** The prints on each of those tiles, `pawSize` world pixels square, from the tile's corner: two paws. */
  pawSize: 4,
  paws: [
    { x: 6, y: 20 },
    { x: 12, y: 18 },
    { x: 20, y: 8 },
    { x: 26, y: 6 },
  ],
  /** The darkest ink of the palette (data/palette.ts): seen on grass and on earth. */
  trackColor: 0x181425,
  trackAlpha: 0.8,
} as const;
