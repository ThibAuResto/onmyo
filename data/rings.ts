/** The two rings of a gesture on the map (src/scenes/acts/rings.ts), in px round whoever it is cast on. */
export const RINGS = {
  rx: 46,
  ry: 38,
  down: 4,
  /** How large the red ring starts, in times the yellow one: it closes on a press, and opens as one holds. */
  from: { tap: 2.3, hold: 0.25 },
  /** How large the beads are drawn, then while letting go, or pressing, would count. */
  grown: { waiting: 1, now: 2 },
  fill: 0.3,
} as const;
