export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A moon disc of radius `r`, cut by another one: its offset and radius are shares of `r`. */
export interface CrescentCut {
  readonly cutX: number;
  readonly cutY: number;
  readonly cutRadius: number;
}

/**
 * The outline of a crescent moon centred on (x, y): along the moon's edge,
 * then back along the cut. Drawn as one shape, it never leaves its disc (#268).
 */
export function crescent(
  { x, y }: Point,
  r: number,
  { cutX, cutY, cutRadius }: CrescentCut,
  steps = 32,
): Point[] {
  const away = Math.hypot(cutX, cutY);
  const towards = Math.atan2(cutY, cutX);
  // Half the angle each arc spans on the side of the other disc, where both meet.
  const outer = Math.acos((away ** 2 + 1 - cutRadius ** 2) / (2 * away));
  const inner = Math.acos((away ** 2 + cutRadius ** 2 - 1) / (2 * away * cutRadius));
  const arc = (centre: Point, radius: number, from: number, to: number): Point[] =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = from + ((to - from) * i) / steps;
      return {
        x: centre.x + radius * Math.cos(angle),
        y: centre.y + radius * Math.sin(angle),
      };
    });
  const cut = { x: x + r * cutX, y: y + r * cutY };
  const back = towards + Math.PI;
  return [
    ...arc({ x, y }, r, towards + outer, towards + 2 * Math.PI - outer),
    // Without its two ends, which are the tips already there.
    ...arc(cut, r * cutRadius, back + inner, back - inner).slice(1, -1),
  ];
}
