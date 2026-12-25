/**
 * Akari (docs/spells.md): a stroke of light drawn with the brush, which floats by
 * the player until it is put out. It takes the light of the hand lantern (the
 * two never burn apart), so it costs none of the budget (GAME_DESIGN.md §10.3).
 */
export const LIGHT = {
  color: 0xffd58a,
  /** The light on the ground, in px, and how strong at night. */
  radius: 176,
  intensity: 1.4,
  /** The glow drawn on the ground, seen by day too: its rounds, from the widest, and how strong each is. */
  glow: [
    { radius: 92, alpha: 0.05 },
    { radius: 68, alpha: 0.06 },
    { radius: 42, alpha: 0.07 },
  ],
  /** How far the mist draws back from the player, in tiles. */
  clears: 3.4,
  /** From out to lit, and back. */
  ms: 520,
  /** The stroke floats by the shoulder: from the player's tile, in px; it bobs. */
  at: { x: 17, y: -30 },
  bob: { px: 2, ms: 2600 },
} as const;
