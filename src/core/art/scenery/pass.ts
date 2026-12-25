/** What stands on the pass (docs/year-4.md, step 7), drawn in code. Always under the snow. Feet at the bottom. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, oval, poly } from '../figure';
import { hash, noise } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { snowed } from './snow';
import { rock, TIMBER, VERMILION } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
const ICE = ramp(P.indigo[3], P.snow[0], P.snow[1], P.white);

const snowy = (image: Bitmap, depth = 4): Bitmap => snowed({ image, panes: [] }, depth).image;

/** Icicles from a ledge at `y`, between two columns, never two alike. */
function icicles(
  f: Figure,
  from: number,
  to: number,
  y: (x: number) => number,
  long: number,
): void {
  for (let x = from; x < to; x += 5 + Math.floor(hash(x, 1, 394) * 5)) {
    const drop = long * (0.45 + hash(x, 2, 394) * 0.55);
    const top = y(x);
    f.part(ICE, [poly([x - 2, top], [x + 2.4, top], [x + 0.3, top + drop])], {
      light: 1,
      shade: 1,
    });
  }
}

/** A cliff the water ran down until it froze. */
export function iceCliff(): Bitmap {
  const f = new Figure(128, 92, INK);
  const cliff = rock('large');
  f.fill((x, y) => {
    const at = (y * cliff.width + x) * 4;
    if ((cliff.data[at + 3] ?? 0) === 0) return null;
    return [cliff.data[at] ?? 0, cliff.data[at + 1] ?? 0, cliff.data[at + 2] ?? 0];
  });
  const lip = (x: number): number => 34 + Math.sin(x / 9) * 4;
  // A frozen fall in the middle, then what hangs beside it.
  f.part(ICE, [poly([50, 26], [74, 24], [78, 52], [73, 88], [49, 89], [46, 56])], {
    light: 3,
    shade: 5,
  });
  for (const x of [53, 58, 64, 69])
    f.tint(c(P.snow[0]), limb([x, 34 + (x % 7)], 0.7, [x - 1, 80 - (x % 5) * 3], 0.5));
  icicles(f, 32, 48, lip, 30);
  icicles(f, 80, 96, lip, 34);
  icicles(f, 100, 120, (x) => 50 + Math.sin(x / 7) * 4, 22);
  return snowy(f.outline().image, 5);
}

/** A rock with a row of icicles under its brow. */
export function icicleRock(): Bitmap {
  const f = new Figure(64, 56, INK);
  const under = rock('middle');
  f.fill((x, y) => {
    const at = (y * under.width + x) * 4;
    if ((under.data[at + 3] ?? 0) === 0) return null;
    return [under.data[at] ?? 0, under.data[at + 1] ?? 0, under.data[at + 2] ?? 0];
  });
  // Two ledges, one lower than the other; what hangs is longest where the most water ran.
  for (const [x, y, long] of [
    [9, 24, 9],
    [14, 21, 17],
    [19, 19, 12],
    [25, 18, 22],
    [30, 18, 8],
    [47, 30, 13],
    [53, 29, 19],
    [58, 32, 8],
  ] as const)
    f.part(ICE, [poly([x - 2.4, y], [x + 2.8, y], [x + 0.3, y + long])], { light: 1, shade: 1 });
  f.part(ramp(...P.snow), [limb([7, 23], 2.4, [31, 17], 2.6), limb([45, 29], 2, [59, 30], 2)], {
    light: 1,
    shade: 1,
  });
  return snowy(f.image, 5);
}

/** A pole that says where the way is once the snow has covered it, a red rag at its top. */
export function snowPole(): Bitmap {
  const f = new Figure(32, 58, INK);
  f.part(TIMBER, [limb([16, 56], 2.4, [15, 6], 2)], { light: 1, shade: 1 });
  f.part(VERMILION, [poly([15, 9], [27, 12], [23, 16], [28, 21], [16, 19])], {
    light: 1,
    shade: 2,
  });
  f.part(VERMILION, [limb([12, 14], 2, [18, 14], 2)], { light: 1, shade: 1 });
  f.part(ramp(...P.snow), [oval(16, 55, 8, 3.4)], { light: 1, shade: 1 });
  return snowy(f.outline().image, 2);
}

/** What bathers left by the spring: a bucket, a folded cloth, the ladle across. */
export function bathBucket(): Bitmap {
  const f = new Figure(32, 30, INK);
  const pale = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
  f.part(pale, [poly([5, 12], [25, 12], [23, 28], [7, 28])], { light: 1, shade: 3 });
  f.part(pale, [oval(15, 12, 10, 3.4)], { light: 1, shade: 0 });
  f.tint(c(P.water[1]), oval(15, 12.4, 7.6, 2));
  f.tint(c(P.vermilion[1]), (_, y) => y > 19 && y < 22);
  f.part(pale, [limb([12, 11], 1, [30, 4], 0.9), oval(11, 11, 3.4, 2)], { light: 1, shade: 1 });
  f.part(
    ramp(P.indigo[1], P.indigo[2], P.indigo[3]),
    [poly([19, 10], [28, 13], [26, 20], [19, 18])],
    {
      light: 1,
      shade: 1,
    },
  );
  return f.outline().image;
}

/** The lake taken from edge to edge: clear dark ice, long cracks, snow the wind has left in tongues. */
export function ice(x: number, y: number): ReturnType<typeof parseHex> {
  const lies = noise(x * 0.5, y * 1.5, 30, 401) * 0.7 + noise(x, y, 9, 402) * 0.3;
  if (lies > 0.62) return c(lies > 0.7 ? P.snow[3] : P.snow[2]);
  if (lies > 0.6) return c(P.snow[1]);
  // Two nets of cracks, one wide, one fine: pale lines, their shade under them.
  const wide = noise(x, y, 64, 403) * 0.75 + noise(x, y, 18, 404) * 0.25;
  const fine = noise(x, y, 34, 405) * 0.8 + noise(x, y, 8, 406) * 0.2;
  if (Math.abs(wide - 0.5) < 0.006) return c(P.white);
  if (Math.abs(fine - 0.42) < 0.0045) return c('#6f8fb8');
  // Bubbles caught on their way up.
  if (hash(x >> 1, y >> 1, 407) > 0.994) return c(P.snow[2]);
  const deep = noise(x * 0.6, y, 44, 408);
  if ((x + y * 3) % 97 < 9 && hash(Math.floor((x + y * 3) / 97), y >> 3, 409) > 0.8)
    return c(P.snow[1]);
  return c(deep > 0.62 ? '#a8c8de' : deep > 0.4 ? '#96b8d6' : '#86a8cc');
}

/** A hot spring: milky, its light rings where it comes up. */
export function spring(x: number, y: number): ReturnType<typeof parseHex> {
  const swell = noise(x * 0.7, y * 1.6, 16, 411) * 0.7 + noise(x, y * 2, 6, 412) * 0.3;
  if (hash(x >> 1, y >> 1, 413) > 0.99) return c(P.white);
  return c(swell > 0.62 ? P.water[2] : swell > 0.4 ? '#7fc4cc' : P.water[1]);
}

/** The stone that nailed him to the bottom: in two since that winter, its rope hanging, or whole again. */
export function nailStone(split: boolean): Bitmap {
  const f = new Figure(96, 88, INK);
  const stone = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const rope = ramp(P.lines.washi, P.washi[2], P.washi[1], P.washi[0]);
  const paper = (x: number, y: number): void => {
    f.part(
      rope,
      [
        poly(
          [x, y],
          [x + 6, y],
          [x + 3, y + 6],
          [x + 7, y + 6],
          [x + 1, y + 14],
          [x + 3, y + 7],
          [x - 1, y + 7],
        ),
      ],
      {
        light: 1,
        shade: 1,
      },
    );
  };
  if (split) {
    f.part(
      stone,
      [poly([12, 84], [9, 46], [18, 20], [32, 10], [37, 26], [33, 44], [40, 60], [38, 85])],
      {
        light: 3,
        shade: 7,
      },
    );
    f.part(stone, [poly([49, 85], [52, 66], [47, 52], [58, 36], [70, 34], [84, 52], [88, 85])], {
      light: 3,
      shade: 8,
    });
    f.part(rope, [limb([10, 48], 3, [32, 45], 3)], { light: 1, shade: 1 });
    f.part(rope, [limb([32, 45], 2.4, [39, 66], 2), limb([39, 66], 2, [44, 80], 1.4)], {
      light: 1,
      shade: 1,
    });
    paper(17, 50);
  } else {
    f.part(
      stone,
      [poly([16, 85], [12, 48], [22, 20], [40, 6], [58, 9], [76, 28], [84, 54], [82, 85])],
      {
        light: 3,
        shade: 10,
      },
    );
    // Where it closed, a line of light.
    for (const [a, b] of [
      [
        [49, 9],
        [44, 28],
      ],
      [
        [44, 28],
        [52, 44],
      ],
      [
        [52, 44],
        [45, 62],
      ],
      [
        [45, 62],
        [50, 84],
      ],
    ] as const)
      f.tint(c(P.gold[0]), limb([a[0], a[1]], 1, [b[0], b[1]], 1));
    f.part(rope, [limb([13, 48], 3.4, [48, 54], 3.4), limb([48, 54], 3.4, [82, 48], 3.4)], {
      light: 1,
      shade: 2,
    });
    for (const x of [24, 45, 66]) paper(x, 55);
  }
  return snowy(f.outline().image, 5);
}

/** The circle Ren holds on the shore (data/guardWalk.ts): beads of light on the snow. */
export function guardRing(): Bitmap {
  const f = new Figure(96, 48, INK);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const [x, y] = [48 + Math.cos(angle) * 43, 24 + Math.sin(angle) * 19];
    f.part(ramp(P.lines.gold, P.gold[1], P.gold[0], P.white), [oval(x, y, 3, 2.6)], {
      light: 1,
      shade: 1,
    });
  }
  return f.image;
}
