/**
 * The buttons over the game on a touch screen (#486): sizes in CSS pixels, so
 * a thumb finds them the same on every phone. ADR 0017.
 */
export const TOUCH = {
  /** The four ways: each a button this large, round a centre where a thumb does nothing. */
  way: 46,
  dead: 12,
  /** How high they stand, in share of the screen: the thumb that goes down keeps off its edge. */
  raised: 0.14,
  /** A turn takes that much more on the other axis: a thumb sliding between two buttons does not flicker. */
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
