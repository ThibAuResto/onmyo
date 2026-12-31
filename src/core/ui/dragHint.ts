/** How long each part of the gesture shown to the player takes, in ms (#537). */
const TAKE = 350;
const CARRY = 1000;
const LET_GO = 450;
const REST = 900;

/** The gesture that shows a creature can be dragged: how far it is, 0 to 1, and how strong it shows. */
export function dragHint(ms: number): { readonly way: number; readonly alpha: number } {
  const at = ms % (TAKE + CARRY + LET_GO + REST);
  if (at < TAKE) return { way: 0, alpha: at / TAKE };
  const carried = (at - TAKE) / CARRY;
  // Slow at both ends, like a hand.
  if (carried < 1) return { way: carried * carried * (3 - 2 * carried), alpha: 1 };
  return { way: 1, alpha: Math.max(0, 1 - (at - TAKE - CARRY) / LET_GO) };
}
