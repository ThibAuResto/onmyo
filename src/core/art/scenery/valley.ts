/** What stands in the cherry valley (docs/year-5.md, steps 3 and 8), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, oval, poly } from '../figure';
import { parseHex, type Bitmap } from '../pixels';
import { PAPER, TIMBER, VERMILION } from './stones';

const INK = parseHex(P.ink);

/** An ofuda, a red sign on it: its top middle. */
export function ofuda(f: Figure, x: number, y: number, long = 17): void {
  f.part(PAPER, [poly([x - 4, y], [x + 4, y], [x + 4, y + long], [x - 4, y + long])], {
    light: 1,
    shade: 1,
  });
  f.part(VERMILION, [oval(x, y + 5, 2, 2), limb([x, y + 8], 0.9, [x, y + long - 3], 0.9)], {
    light: 0,
    shade: 0,
    line: false,
  });
}

/** A rope across the way, between two posts: ofuda hang from it, very clean, a knot in the middle. */
export function ofudaRope(): Bitmap {
  const f = new Figure(96, 54, INK);
  for (const x of [6, 90])
    f.part(TIMBER, [limb([x, 6], 3.2, [x, 52], 3.6)], { light: 1, shade: 2 });
  const sag = (x: number): number => 15 + 7 * (1 - ((x - 48) / 42) ** 2);
  for (const x of [22, 35, 61, 74]) ofuda(f, x, Math.round(sag(x)) + 1);
  for (let x = 6; x < 90; x += 6)
    f.part(PAPER, [limb([x, sag(x)], 2.4, [x + 6, sag(x + 6)], 2.4)], { light: 1, shade: 1 });
  // The knot, its two loops and its two ends.
  f.part(PAPER, [limb([46, 25], 1.6, [40, 40], 1.2), limb([50, 25], 1.6, [56, 40], 1.2)], {
    light: 1,
    shade: 1,
  });
  f.part(PAPER, [oval(41, 21, 5, 4), oval(55, 21, 5, 4)], { light: 1, shade: 1 });
  f.part(PAPER, [oval(48, 22, 4, 4)], { light: 1, shade: 2 });
  return f.outline().image;
}
