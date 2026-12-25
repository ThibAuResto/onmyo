/** The bell of the new year (docs/year-4.md, step 12), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, oval, poly } from '../figure';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { snowed } from './snow';
import { ROCK, TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
/** Bronze gone green. */
const BRONZE = ramp(P.cedar[0], P.cedar[1], P.water[0], P.water[1]);
const TILES = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
const ROPE = ramp(P.lines.washi, P.washi[2], P.washi[1], P.washi[0]);

/** A frame of two thick posts under a little roof, and the bell between them. */
export function newYearBell(): Bitmap {
  const f = new Figure(112, 118, INK);
  f.part(ROCK, [poly([8, 109], [27, 109], [29, 117], [6, 117])], { light: 1, shade: 1 });
  f.part(ROCK, [poly([85, 109], [104, 109], [106, 117], [83, 117])], { light: 1, shade: 1 });
  f.part(TIMBER, [limb([20, 28], 4, [17, 111], 5)], { light: 1, shade: 3 });
  f.part(TIMBER, [limb([92, 28], 4, [95, 111], 5)], { light: 1, shade: 3 });
  f.part(TIMBER, [poly([10, 32], [102, 32], [102, 40], [10, 40])], { light: 2, shade: 3 });
  // What it hangs from, then the bell: shoulders, a long skirt, a thick lip.
  f.part(ROPE, [limb([56, 38], 2.6, [56, 48], 2.6)], { light: 1, shade: 1 });
  f.part(BRONZE, [oval(56, 49, 5, 5)], { light: 1, shade: 1 });
  f.part(
    BRONZE,
    [
      poly(
        [42, 55],
        [47, 51],
        [65, 51],
        [70, 55],
        [73, 68],
        [75, 96],
        [77, 102],
        [35, 102],
        [37, 96],
        [39, 68],
      ),
    ],
    { light: 4, shade: 7 },
  );
  // Bands cast in it, rows of studs, and the plate the log meets.
  for (const [y, half] of [
    [60, 15],
    [74, 17],
    [94, 19],
  ] as const)
    f.tint(
      c(P.cedar[0]),
      poly([56 - half, y], [56 + half, y], [56 + half, y + 1.4], [56 - half, y + 1.4]),
    );
  for (const x of [46, 51, 56, 61, 66])
    for (const y of [64, 69]) f.tint(c(P.water[2]), oval(x, y, 1.2, 1.2));
  f.tint(c(P.gold[2]), oval(68, 84, 5, 5));
  f.tint(c(P.gold[1]), oval(68, 84, 3.2, 3.2));
  f.part(BRONZE, [poly([34, 99], [78, 99], [79, 105], [33, 105])], { light: 2, shade: 2 });
  // The roof, its eaves lifted at the ends.
  f.part(
    TILES,
    [poly([24, 6], [88, 6], [104, 26], [110, 25], [106, 33], [6, 33], [2, 25], [8, 26])],
    {
      light: 3,
      shade: 5,
    },
  );
  for (let x = 14; x < 104; x += 8)
    f.tint(c(P.indigo[0]), limb([56 + (x - 56) * 0.66, 10], 0.6, [x, 31], 0.6));
  f.part(TILES, [poly([20, 3], [92, 3], [90, 9], [22, 9])], { light: 2, shade: 2 });
  return snowed({ image: f.outline().image, panes: [] }, 6).image;
}

/** The log that strikes it, hung by two ropes, and the end one pulls. */
export function bellLog(): Bitmap {
  const f = new Figure(64, 76, INK);
  f.part(ROPE, [limb([16, 0], 1, [16, 40], 1), limb([42, 0], 1, [42, 40], 1)], {
    light: 1,
    shade: 0,
  });
  f.part(TIMBER, [poly([3, 36], [52, 36], [52, 47], [3, 47])], { light: 3, shade: 4 });
  f.part(ramp(P.wood[1], P.wood[2], P.wood[3]), [oval(4, 41.5, 3, 5.6)], { light: 1, shade: 1 });
  for (const x of [16, 42])
    f.part(ROPE, [poly([x - 3, 35], [x + 3, 35], [x + 3, 48], [x - 3, 48])], {
      light: 1,
      shade: 1,
    });
  f.part(ROPE, [limb([50, 45], 1.2, [57, 66], 1.2), oval(57, 67, 2.6, 3)], { light: 1, shade: 1 });
  return f.outline().image;
}
