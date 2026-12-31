import type { UiRect } from './dialogueBand';

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** How far beside a box a finger still means it, in interface pixels. */
export const TAP_SLACK = 3;
/** A finger is no arrow: it means what it lands this near to, in CSS pixels, whatever the text size (#539). */
export const FINGER_SLACK = 11;

/**
 * The box a finger means: the one under it, else the nearest within `slack`.
 * A box not on screen is left undefined, to keep the others' places.
 */
export function boxAt(
  boxes: readonly (UiRect | undefined)[],
  { x, y }: Point,
  slack = TAP_SLACK,
): number | null {
  let found: number | null = null;
  let nearest = slack;
  boxes.forEach((box, i) => {
    if (box === undefined) return;
    const dx = Math.max(box.x - x, 0, x - box.x - box.width);
    const dy = Math.max(box.y - y, 0, y - box.y - box.height);
    const far = Math.hypot(dx, dy);
    if (far < nearest || (far === nearest && found === null)) {
      found = i;
      nearest = far;
    }
  });
  return found;
}

/** Which way a finger on a value's box steps it: its left half back, its right half on. */
export const stepAt = (box: UiRect, { x }: Point): 1 | -1 => (x < box.x + box.width / 2 ? -1 : 1);
