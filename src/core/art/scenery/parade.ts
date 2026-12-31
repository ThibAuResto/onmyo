/** What the night of the parade puts up and leaves behind (docs/year-5.md, step 10). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, oval, poly } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { PAPER, TIMBER } from './stones';
import { ofuda } from './valley';

const INK = parseHex(P.ink);
const PLANK = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
const TILES = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
const STRAW = ramp(P.lines.washi, P.earth[0], P.washi[2], P.washi[1]);

const box = (x0: number, y0: number, x1: number, y1: number) =>
  poly([x0, y0], [x1, y0], [x1, y1], [x0, y1]);

/** The school's gate, shut, whatever was at hand nailed across it. */
export function barredGate(): Bitmap {
  const f = new Figure(128, 92, INK);
  for (const x of [30, 64, 98])
    f.part(PLANK, [box(x - 17, 30, x + 17, 90)], { light: 1, shade: 1 });
  for (let x = 21; x < 112; x += 9) f.tint(parseHex(P.lines.wood), box(x, 32, x + 1, 90));
  for (const x of [9, 119]) f.part(TIMBER, [box(x - 6, 16, x + 6, 91)], { light: 1, shade: 3 });
  f.part(TILES, [poly([0, 18], [10, 4], [118, 4], [128, 18], [122, 22], [6, 22])], {
    light: 2,
    shade: 3,
  });
  for (let x = 12; x < 120; x += 8) f.tint(INK, limb([x, 6], 0.6, [x - 2, 21], 0.6));
  // Two tables, a bench: from the great hall.
  f.part(TIMBER, [limb([14, 76], 4, [112, 48], 4)], { light: 1, shade: 2 });
  f.part(TIMBER, [limb([14, 46], 4, [112, 72], 4)], { light: 1, shade: 2 });
  for (const x of [40, 64, 88]) ofuda(f, x, 34);
  return f.outline().image;
}

/** The same once it gave: nothing broken in anger, only pushed over. */
export function fallenGate(): Bitmap {
  const f = new Figure(128, 92, INK);
  f.part(PLANK, [poly([14, 78], [52, 70], [58, 82], [18, 91])], { light: 1, shade: 2 });
  f.part(PLANK, [poly([76, 74], [110, 80], [104, 91], [70, 86])], { light: 1, shade: 2 });
  f.part(TIMBER, [limb([24, 84], 2.6, [66, 88], 2.6)], { light: 1, shade: 1 });
  f.part(TIMBER, [limb([9, 90], 6, [13, 22], 5)], { light: 1, shade: 3 });
  f.part(TIMBER, [limb([119, 90], 6, [115, 30], 5)], { light: 1, shade: 3 });
  f.part(TILES, [poly([2, 22], [12, 8], [48, 14], [44, 28], [8, 26])], { light: 2, shade: 3 });
  f.part(TILES, [poly([96, 32], [100, 18], [126, 24], [124, 38])], { light: 2, shade: 3 });
  f.part(PAPER, [poly([60, 78], [68, 76], [70, 80], [62, 82])], { light: 0, shade: 1 });
  return f.outline().image;
}

/** The floor of the great hall, open: boards broken off round a hole with no bottom. */
export function brokenFloor(): Bitmap {
  const f = new Figure(96, 44, INK);
  f.part(
    [INK, INK, parseHex(P.indigo[0])],
    [poly([6, 24], [18, 12], [40, 14], [56, 8], [82, 13], [92, 25], [78, 36], [50, 34], [28, 40])],
    { light: 0, shade: 0 },
  );
  // The boards point down into it.
  for (const [x, y, dx, dy] of [
    [8, 20, 16, 6],
    [22, 9, 7, 14],
    [44, 8, -3, 13],
    [66, 6, 4, 13],
    [90, 18, -15, 6],
    [80, 38, -8, -11],
    [52, 38, 2, -12],
    [26, 42, 6, -12],
  ] as const)
    f.part(TIMBER, [limb([x, y], 3.6, [x + dx, y + dy], 2.2)], { light: 1, shade: 1 });
  return f.image;
}

/** A wing of the dormitory, come down: its roof on the ground, its paper doors under it. */
export function fallenWing(): Bitmap {
  const f = new Figure(118, 84, INK);
  // What is left standing at the back.
  for (const [x, top] of [
    [14, 26],
    [46, 10],
    [80, 20],
    [106, 38],
  ] as const)
    f.part(TIMBER, [limb([x, 78], 3.4, [x + 3, top], 3)], { light: 1, shade: 2 });
  f.part(TIMBER, [limb([16, 32], 2.6, [82, 24], 2.6)], { light: 1, shade: 1 });
  // A paper door, torn, still in its frame.
  f.part(PAPER, [poly([50, 30], [72, 26], [76, 60], [54, 62])], { light: 1, shade: 2 });
  for (const t of [0.33, 0.66])
    f.tint(
      parseHex(P.wood[1]),
      limb([50 + 4 * t, 30 + 32 * t], 0.8, [72 + 4 * t, 26 + 34 * t], 0.8),
    );
  f.tint(INK, poly([58, 36], [67, 33], [64, 47], [60, 45]));
  // The roof, in two pieces, sagging over all of it.
  f.part(TILES, [poly([0, 78], [18, 46], [58, 56], [64, 82], [6, 83])], { light: 2, shade: 5 });
  f.part(TILES, [poly([56, 82], [70, 54], [104, 52], [117, 80], [108, 83])], {
    light: 2,
    shade: 5,
  });
  for (let i = 0; i < 6; i++) {
    f.tint(INK, limb([18 + i * 7, 50 + i * 1.4], 0.6, [8 + i * 9, 80], 0.6));
    f.tint(INK, limb([72 + i * 6, 56], 0.6, [64 + i * 9, 80], 0.6));
  }
  // A quilt somebody did not take.
  f.part(
    ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[3]),
    [poly([44, 72], [66, 68], [74, 82], [48, 83])],
    { light: 1, shade: 2 },
  );
  for (let i = 0; i < 9; i++)
    f.part(TILES, [oval(8 + hash(i, 1, 461) * 102, 80 + hash(i, 2, 461) * 2, 3, 1.8)], {
      light: 1,
      shade: 0,
    });
  return f.outline().image;
}

/** Those who lay down against the barrier, under straw mats someone fetched. */
export function strawMats(): Bitmap {
  const f = new Figure(94, 34, INK);
  for (const [x, wide, high] of [
    [16, 14, 12],
    [47, 17, 17],
    [79, 13, 10],
  ] as const) {
    f.part(
      STRAW,
      [
        poly(
          [x - wide, 32],
          [x - wide + 3, 32 - high * 0.7],
          [x - 3, 32 - high],
          [x + 5, 32 - high * 0.9],
          [x + wide - 2, 32 - high * 0.5],
          [x + wide, 32],
        ),
      ],
      { light: 1, shade: 2 },
    );
    for (let i = -wide + 5; i < wide - 2; i += 4)
      f.tint(parseHex(P.earth[1]), limb([x + i, 31], 0.5, [x + i + 1, 34 - high * 0.75], 0.5));
  }
  // A paw, a tail: small ones.
  f.part(ramp(P.ink, P.earth[0], P.earth[1], P.earth[3]), [oval(63, 30, 4, 2.4)], { shade: 1 });
  f.part(ramp(P.ink, P.stone[1], P.stone[2], P.stone[3]), [oval(28, 30, 4, 2)], { shade: 1 });
  return f.outline().image;
}

/** A burrow under a mound of earth, its mouth worn smooth: somebody lived there for years. */
export function burrow(): Bitmap {
  const f = new Figure(76, 48, INK);
  const earth = ramp(P.lines.wood, P.earth[0], P.earth[1], P.earth[2]);
  const moss = ramp(P.ink, P.green[1], P.green[2], P.green[3]);
  f.part(earth, [poly([2, 47], [8, 26], [24, 12], [48, 9], [66, 24], [74, 47])], {
    light: 2,
    shade: 6,
  });
  f.part(
    moss,
    [poly([7, 28], [23, 10], [48, 6], [67, 23], [56, 22], [44, 17], [28, 18], [16, 28])],
    {
      light: 2,
      shade: 3,
    },
  );
  // The mouth, and the path to it.
  f.tint(INK, both(oval(39, 40, 13, 15), box(20, 20, 60, 47)));
  f.part(ramp(P.earth[0], P.earth[2], P.earth[3]), [oval(39, 46, 16, 2.6)], { light: 1, shade: 0 });
  // Roots over it, acorns put by.
  f.part(TIMBER, [limb([26, 22], 1.6, [22, 38], 1.1)], { light: 1, shade: 1 });
  f.part(TIMBER, [limb([52, 21], 1.7, [56, 36], 1.1)], { light: 1, shade: 1 });
  for (const [x, y] of [
    [60, 43],
    [64, 45],
    [62, 40],
  ] as const)
    f.part(ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]), [oval(x, y, 2.4, 2.6)], {
      light: 1,
      shade: 1,
    });
  return f.outline().image;
}
