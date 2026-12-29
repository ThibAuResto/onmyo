/**
 * The buttons over the game on a touch screen (#486): sizes in CSS pixels, so
 * a thumb finds them the same on every phone. ADR 0017.
 */
export const TOUCH = {
  /** The cross: a thumb this far from its centre walks, further than `run` runs. */
  pad: { size: 128, dead: 12, run: 50 },
  /** A turn takes that much more on the other axis: a thumb on the diagonal does not flicker. */
  turn: 1.25,
  confirm: 68,
  cancel: 56,
  small: 46,
  /** To the edges of the screen, and between two buttons. */
  margin: 10,
  gap: 12,
  /** At rest, then pressed. */
  alpha: 0.62,
  pressedAlpha: 0.95,
} as const;
