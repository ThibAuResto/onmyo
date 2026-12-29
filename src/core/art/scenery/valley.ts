/** What stands in the cherry valley (docs/year-5.md, steps 3 and 8), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, oval, poly } from '../figure';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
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

/** Ren's coat, spread over what is under it, a few brown petals on it. */
export function renCoat(): Bitmap {
  const f = new Figure(52, 26, INK);
  const cloth = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
  // The body of it, then a sleeve on each side.
  f.part(cloth, [poly([12, 6], [40, 5], [46, 22], [38, 24], [26, 22], [14, 24], [6, 22])], {
    light: 2,
    shade: 3,
  });
  f.part(cloth, [poly([12, 7], [16, 12], [8, 23], [1, 20])], { light: 1, shade: 2 });
  f.part(cloth, [poly([40, 6], [37, 12], [44, 23], [51, 19])], { light: 1, shade: 2 });
  // Its collar, white, open.
  f.part(PAPER, [limb([20, 5], 1.4, [26, 15], 1.2), limb([32, 5], 1.4, [26, 15], 1.2)], {
    light: 1,
    shade: 1,
  });
  f.outline();
  const petal = parseHex(P.withered[3]);
  return f.dots(petal, [10, 14], [11, 14], [33, 17], [34, 17], [42, 13], [19, 20], [20, 20]).image;
}

/** A line of chalk on the floor of the great hall, drawn in one go by a hand that shook. */
export function chalkLine(): Bitmap {
  const f = new Figure(16, 7 * 32, INK);
  const [white, dust] = [parseHex(P.washi[0]), parseHex(P.washi[2])];
  for (let y = 2; y < f.image.height - 2; y++) {
    const x = Math.round(8 + 1.6 * Math.sin(y / 23) + 0.8 * Math.sin(y / 7));
    // The chalk skips where the boards meet, and breaks once.
    if (y % 32 === 0 || (y > 118 && y < 122)) continue;
    f.dots(white, [x, y], [x + 1, y]);
    if (y % 3 !== 0) f.dots(white, [x + 2, y]);
    if (y % 5 === 0) f.dots(dust, [x - 1, y], [x + 4, y]);
    if (y % 11 === 0) f.dots(dust, [x - 3, y]);
  }
  // Where it broke, a crumb of it stayed.
  return f.dots(white, [4, 121], [5, 121], [5, 122], [12, 119]).image;
}

/** A bamboo rake, held upright, its teeth in the air. */
export function rake(): Bitmap {
  const f = new Figure(22, 60, INK);
  f.part(TIMBER, [limb([11, 14], 1.3, [11, 57], 1.3)], { light: 1, shade: 1 });
  for (const x of [3, 7, 11, 15, 19])
    f.part(TIMBER, [limb([11, 14], 0.9, [x, 4], 0.9)], { light: 1, shade: 0 });
  return f.outline().image;
}
