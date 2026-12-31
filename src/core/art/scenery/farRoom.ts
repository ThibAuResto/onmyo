/** What is left in the house across the water (docs/year-6.md, step 11). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { PAPER, TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
/** Wood nobody has oiled for a lifetime. */
const GREY = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);

const box = (x: number, y: number, w: number, h: number) =>
  poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);

/** The window: across the bottom of the sea, the hill, its torii, and the school with its lights on. */
export function farWindow(): Bitmap {
  const f = new Figure(96, 60, INK);
  f.part(GREY, [box(2, 2, 92, 54)], { light: 1, shade: 2 });
  const view = box(8, 8, 80, 41);
  f.tint(c(P.indigo[1]), view);
  f.tint(c(P.indigo[2]), both(view, box(8, 24, 80, 25)));
  f.tint(c(P.plum[1]), both(view, box(8, 31, 80, 18)));
  // The hill, then what stands on it.
  f.tint(c(P.indigo[0]), both(view, oval(50, 48, 34, 17)));
  f.tint(c(P.ink), both(view, box(8, 45, 80, 4)));
  const roof = (x: number, y: number, w: number): void => {
    f.tint(INK, both(view, poly([x - w, y], [x - w / 2, y - 5], [x + w / 2, y - 5], [x + w, y])));
    f.tint(INK, both(view, box(x - w + 3, y, 2 * w - 6, 5)));
    for (let at = x - w + 5; at < x + w - 4; at += 4) f.tint(c(P.gold[0]), box(at, y + 1, 2, 2));
  };
  roof(38, 35, 9);
  roof(54, 32, 11);
  roof(69, 36, 7);
  // The torii, on the right, as from everywhere.
  f.tint(
    c(P.vermilion[1]),
    limb([78, 31], 0.8, [87, 31], 0.8),
    limb([80, 31], 0.7, [80, 39], 0.7),
    limb([85, 31], 0.7, [85, 39], 0.7),
  );
  for (const [x, y] of [
    [16, 13],
    [27, 18],
    [44, 12],
    [63, 16],
    [79, 13],
  ] as const)
    f.dots(c(P.washi[1]), [x, y]);
  // The bars, and the sill his elbows have worn.
  f.part(GREY, [box(46.5, 8, 3, 41)], { light: 0, shade: 1 });
  f.part(TIMBER, [box(0, 49, 96, 7)], { light: 1, shade: 2 });
  f.tint(c(P.wood[3]), oval(30, 50.4, 9, 1.4), oval(66, 50.4, 9, 1.4));
  return f.image;
}

/** A low table with one bowl on it, and one worn cushion, that faces the window. */
export function loneTable(): Bitmap {
  const f = new Figure(64, 46, INK);
  f.part(GREY, [box(3, 6, 58, 18)], { light: 2, shade: 1 });
  f.part(TIMBER, [box(3, 23, 58, 5), box(7, 27, 5, 7), box(52, 27, 5, 7)], { light: 1, shade: 1 });
  for (const y of [11, 17]) f.tint(c(P.wood[0]), limb([8, y], 0.5, [56, y], 0.5));
  f.part(PAPER, [both(oval(32, 15, 7, 5.4), not(box(20, 4, 24, 8)))], { light: 1, shade: 2 });
  f.tint(c(P.washi[2]), oval(32, 12, 6, 2));
  f.part(ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]), [box(22, 33, 20, 11)], {
    light: 1,
    shade: 2,
  });
  return f.outline().image;
}

/** Hundreds of strokes in chalk, by fives, under the table and past it: one an evening. */
export function eveningTally(): Bitmap {
  const f = new Figure(128, 60, INK);
  const chalk = [c(P.washi[1]), c(P.washi[2]), c(P.stone[3])];
  for (let row = 0; row < 5; row++) {
    for (let k = 0; k < 9; k++) {
      // Thinner at the ends: he began before the window.
      if (hash(k, row, 640) < Math.abs(k - 4) * 0.13) continue;
      const x = 4 + k * 13 + Math.round(hash(k, row, 641) * 3);
      const y = 3 + row * 11 + Math.round(hash(k, row, 642) * 2);
      const color = chalk[Math.floor(hash(k, row, 643) * 3)] ?? INK;
      const strokes = [
        ...[0, 3, 6].map((at) => limb([x + at, y], 0.6, [x + at - 0.6, y + 6], 0.6)),
        limb([x - 2, y + 5], 0.6, [x + 8, y + 1], 0.6),
      ];
      f.fill((px, py) => (strokes.some((stroke) => stroke(px, py)) ? color : null));
    }
  }
  return f.image;
}

const COVERS = [
  ramp(P.ink, P.vermilion[0], P.vermilion[1], P.vermilion[2]),
  ramp(P.ink, P.indigo[1], P.indigo[2], P.indigo[3]),
  ramp(P.ink, P.wood[0], P.wood[1], P.wood[2]),
] as const;

/** The library, in Yuki's wheelbarrow: as many books as it holds, and a few more. */
export function bookBarrow(): Bitmap {
  const f = new Figure(64, 46, INK);
  // Two rows of books on their side, one leaning.
  for (let row = 0; row < 3; row++)
    for (let k = 0; k < 4 - row; k++) {
      const cover = COVERS[(row * 2 + k) % COVERS.length] ?? COVERS[0];
      const [x, y] = [14 + row * 5 + k * 10, 19 - row * 6];
      f.part(cover, [box(x, y, 9, 6)], { light: 1, shade: 2 });
      f.tint(c(P.washi[1]), box(x + 1, y + 4, 7, 1));
    }
  f.part(TIMBER, [poly([8, 24], [56, 24], [50, 37], [16, 37])], { light: 1, shade: 2 });
  f.tint(c(P.wood[0]), limb([11, 30], 0.5, [53, 30], 0.5));
  f.part(TIMBER, [limb([54, 26], 1.4, [63, 21], 1.2)], { light: 1, shade: 1 });
  f.part(TIMBER, [limb([46, 36], 1.4, [49, 44], 1.4)], { light: 1, shade: 1 });
  f.part(GREY, [both(oval(16, 38, 7, 7), not(oval(16, 38, 3, 3)))], { light: 1, shade: 1 });
  f.tint(c(P.wood[1]), oval(16, 38, 1.5, 1.5));
  return f.outline().image;
}

/** One book, on the floor: closed, and set straight. */
export function leftBook(): Bitmap {
  const f = new Figure(32, 18, INK);
  f.part(COVERS[0], [poly([9, 5], [23, 5], [25, 14], [7, 14])], { light: 1, shade: 2 });
  f.tint(c(P.washi[1]), box(13, 7, 5, 4));
  return f.outline().image;
}
