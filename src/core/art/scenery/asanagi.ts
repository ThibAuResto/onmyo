/** What those who went across leave in Asanagi (docs/year-7.md, steps 1 and 2). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { PAPER, TIMBER } from './stones';

const c = parseHex;
const INK = c(P.ink);
const CLAY = ramp(P.ink, P.withered[1], P.withered[2], P.withered[3]);

const box = (x: number, y: number, w: number, h: number) =>
  poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);

/** Footprints in the sand, a pair of steps after the other, all of them the same way. */
export function footprints(): Bitmap {
  const f = new Figure(128, 30, INK);
  const [deep, edge] = [c(P.stone[1]), c(P.stone[2])];
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 14 + hash(i, 1, 660) * 3;
    const y = 11 + (i % 2) * 8 + hash(i, 2, 660) * 2;
    const [sole, heel] = [oval(x + 2, y, 3.6, 2.2), oval(x - 3, y + 0.4, 1.8, 1.6)];
    const rim = [oval(x + 2, y + 1, 3.8, 2.2), oval(x - 3, y + 1.2, 2, 1.7)];
    f.fill((px, py) => (rim.some((shape) => shape(px, py)) ? edge : null));
    f.fill((px, py) => (sole(px, py) || heel(px, py) ? deep : null));
  }
  return f.image;
}

/** Toki's boards on two trestles: the bowls nobody has come for, full, among the places of the others. */
export function bowlTable(left: number): Bitmap {
  const [w, h] = [96, 50];
  const f = new Figure(w, h, INK);
  f.part(TIMBER, [box(8, 34, 6, 15), box(w - 14, 34, 6, 15)], { light: 1, shade: 2 });
  f.part(TIMBER, [box(1, 6, w - 2, 26)], { light: 2, shade: 1 });
  f.part(TIMBER, [box(1, 31, w - 2, 5)], { light: 1, shade: 1 });
  f.tint(c(P.wood[0]), limb([4, 15], 0.5, [92, 15], 0.5), limb([4, 24], 0.5, [92, 24], 0.5));
  // Three rows, laid for all of them. The ring of a bowl shows where one was taken.
  const places = Array.from({ length: 26 }, (_, i) => i);
  const full = new Set(
    [...places].sort((a, b) => hash(a, 0, 661) - hash(b, 0, 661)).slice(0, left),
  );
  for (const i of places) {
    const [x, y] = [8 + (i % 9) * 10, 9 + Math.floor(i / 9) * 9];
    if (!full.has(i)) {
      f.tint(c(P.wood[1]), both(oval(x, y + 2, 3.4, 2), not(oval(x, y + 2, 2.2, 1))));
      continue;
    }
    f.part(PAPER, [both(oval(x, y, 4.2, 4.4), (_x, py) => py > y)], { light: 1, shade: 1 });
    f.tint(c(P.vermilion[0]), oval(x, y + 0.6, 4, 1.4));
    f.dots(c(P.vermilion[2]), [x - 2, y], [x - 1, y]);
  }
  return f.outline().image;
}

/** Ume's stove, out of the school kitchen: scoured, cold, a sheet of paper under its lid. */
export function cleanStove(): Bitmap {
  const f = new Figure(40, 40, INK);
  f.part(CLAY, [poly([5, 38], [3, 17], [37, 17], [35, 38])], { light: 2, shade: 4 });
  f.part(CLAY, [box(2, 13, 36, 6)], { light: 1, shade: 1 });
  f.tint(
    INK,
    both(oval(20, 35, 8, 10), (_x, y) => y < 37),
  );
  f.part(ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]), [oval(20, 10, 11, 6)], { shade: 2 });
  f.part(PAPER, [poly([22, 4], [33, 6], [31, 16], [21, 14])], { light: 0, shade: 1 });
  for (const y of [8, 11]) f.tint(c(P.stone[1]), limb([24, y], 0.5, [30, y + 1], 0.5));
  return f.outline().image;
}

/**
 * The crate the headmaster sits on. `left`: his coat, folded, the keys of the
 * school on it, and the list of the pupils.
 */
export function directorCrate(left: boolean): Bitmap {
  const f = new Figure(48, 44, INK);
  f.part(TIMBER, [box(4, 16, 40, 10)], { light: 2, shade: 1 });
  f.part(TIMBER, [box(4, 25, 40, 17)], { light: 1, shade: 2 });
  for (const y of [31, 37]) f.tint(c(P.wood[0]), limb([6, y], 0.5, [42, y], 0.5));
  if (left) {
    const cloth = ramp(P.ink, P.plum[0], P.plum[1], P.plum[2]);
    f.part(cloth, [box(8, 9, 24, 11)], { light: 1, shade: 2 });
    f.tint(c(P.plum[0]), limb([9, 14], 0.6, [31, 14], 0.6));
    f.tint(c(P.gold[1]), box(18, 9, 2, 5));
    // The ring of keys.
    f.part(ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]), [
      both(oval(16, 8, 4, 3.4), not(oval(16, 8, 2.2, 1.7))),
      limb([19, 9], 1, [26, 11], 1),
      limb([18, 11], 1, [22, 15], 1),
    ]);
    f.part(PAPER, [poly([33, 11], [43, 13], [41, 24], [31, 22])], { light: 0, shade: 1 });
    for (const y of [15, 18]) f.tint(c(P.stone[1]), limb([34, y], 0.4, [40, y + 1], 0.4));
    // One name struck out, neatly.
    f.tint(c(P.vermilion[1]), limb([33, 14], 0.5, [41, 16], 0.5));
  }
  return f.outline().image;
}

/** A branch of red leaves in a vase, and clean water: someone changes it. */
export function leafVase(): Bitmap {
  const f = new Figure(32, 52, INK);
  const glaze = ramp(P.lines.water, P.water[0], P.water[1], P.water[2]);
  f.part(glaze, [oval(16, 42, 8, 8), box(12.5, 30, 7, 8)], { light: 1, shade: 3 });
  f.tint(c(P.water[2]), oval(16, 31, 3, 1));
  f.tint(
    c(P.lines.wood),
    limb([16, 31], 0.8, [13, 16], 0.7),
    limb([14, 22], 0.6, [23, 10], 0.6),
    limb([13, 17], 0.6, [7, 9], 0.5),
  );
  for (const [i, [x, y]] of (
    [
      [6, 9],
      [10, 13],
      [13, 7],
      [18, 15],
      [22, 9],
      [25, 14],
      [15, 20],
    ] as const
  ).entries())
    f.part(ramp(P.ink, P.vermilion[0], P.vermilion[1], P.autumn[2]), [
      oval(x, y, 3.2 + (i % 2) * 0.6, 2.6),
    ]);
  return f.outline().image;
}

/** The oldest book of the school on a low stand: its cover cannot be read, and a cord holds it shut. */
export function oldBook(): Bitmap {
  const f = new Figure(64, 46, INK);
  f.part(TIMBER, [box(8, 30, 5, 15), box(51, 30, 5, 15)], { light: 1, shade: 2 });
  f.part(TIMBER, [poly([5, 20], [59, 20], [62, 32], [2, 32])], { light: 2, shade: 1 });
  f.part(
    ramp(P.ink, P.wood[0], P.wood[1], P.wood[2]),
    [poly([20, 9], [45, 9], [47, 24], [18, 24])],
    {
      light: 1,
      shade: 2,
    },
  );
  f.part(PAPER, [poly([18, 24], [47, 24], [47, 28], [18, 28])], { light: 1, shade: 1 });
  f.tint(c(P.washi[2]), box(28, 12, 9, 8));
  f.tint(c(P.vermilion[1]), limb([32, 9], 0.7, [32, 28], 0.7), limb([19, 17], 0.6, [46, 17], 0.6));
  return f.outline().image;
}

/** What one sets out for the full moon: ten dumplings in a pile on a white wood stand, and tall grass in a vase. */
export function moonOffering(): Bitmap {
  const f = new Figure(64, 66, INK);
  // The stand: a tray on a foot with its hole.
  f.part(TIMBER, [poly([8, 48], [32, 48], [34, 63], [6, 63])], { light: 2, shade: 1 });
  f.tint(c(P.wood[0]), oval(20, 56, 3, 3));
  f.part(TIMBER, [box(3, 42, 34, 6)], { light: 2, shade: 1 });
  // Seen from a little above: rows of four, three, two, one.
  for (const [row, count] of [4, 3, 2, 1].entries())
    for (let i = 0; i < count; i++)
      f.part(PAPER, [oval(20 + (i - (count - 1) / 2) * 7.4, 38 - row * 6.6, 4.3, 4.1)], {
        light: 1,
        shade: 1,
      });
  const glaze = ramp(P.lines.water, P.water[0], P.water[1], P.water[2]);
  // The grass leans all the same way, as if there were wind.
  const stalks = [
    [45, 14, -1],
    [50, 5, 0],
    [55, 11, 1],
    [59, 18, 2],
  ] as const;
  for (const [x, y, lean] of stalks) {
    f.part(ramp(P.ink, P.straw[1], P.straw[2], P.straw[3]), [
      limb([50 + lean * 0.6, 44], 1, [x - 1, y + 9], 0.9),
    ]);
    f.part(ramp(P.ink, P.straw[2], P.straw[3], P.washi[0]), [
      limb([x - 1, y + 11], 1.4, [x, y + 2], 2.1),
      limb([x, y + 3], 1.9, [x + 3, y], 1),
    ]);
  }
  f.part(glaze, [oval(50, 55, 7, 8), box(47, 42, 7, 7)], { light: 1, shade: 3 });
  return f.outline().image;
}

/** A cushion on the sand, plumped, that nobody sits on. */
export function emptyCushion(): Bitmap {
  const f = new Figure(32, 26, INK);
  const cloth = ramp(P.ink, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
  f.part(cloth, [poly([5, 7], [27, 7], [30, 21], [2, 21])], { light: 2, shade: 2 });
  f.tint(c(P.vermilion[0]), limb([4, 20], 0.6, [28, 20], 0.6));
  f.dots(c(P.gold[1]), [16, 14], [3, 21], [29, 21], [6, 7], [26, 7]);
  return f.outline().image;
}

/** The director's desk: thirty years of lists, squared up, and a cup of tea gone cold. */
export function officeDesk(): Bitmap {
  const f = new Figure(96, 48, INK);
  f.part(TIMBER, [box(5, 20, 86, 26)], { light: 1, shade: 2 });
  f.tint(c(P.wood[0]), limb([34, 21], 0.5, [34, 45], 0.5), limb([62, 21], 0.5, [62, 45], 0.5));
  f.dots(c(P.gold[1]), [20, 32], [21, 32], [48, 32], [49, 32], [76, 32], [77, 32]);
  f.part(TIMBER, [box(1, 6, 94, 15)], { light: 2, shade: 1 });
  f.part(PAPER, [poly([10, 9], [26, 9], [27, 18], [9, 18])], { light: 1, shade: 1 });
  for (const y of [11, 13, 15]) f.tint(c(P.stone[1]), limb([12, y], 0.4, [23, y], 0.4));
  f.part(PAPER, [box(68, 4, 15, 9)], { light: 1, shade: 2 });
  f.tint(c(P.stone[1]), limb([68, 7], 0.4, [82, 7], 0.4), limb([68, 10], 0.4, [82, 10], 0.4));
  f.part(ramp(P.ink, P.water[0], P.water[1], P.water[2]), [box(56, 9, 6, 6)], {
    light: 1,
    shade: 1,
  });
  f.tint(c(P.wood[0]), oval(59, 9.5, 2.4, 0.9));
  return f.outline().image;
}
