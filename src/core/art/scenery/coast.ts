/** What stands on the coast of Asanagi (docs/year-3.md, #355), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly } from '../figure';
import { noise } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { LADEN, BARK, leaves, type Blob } from './plants';
import { ROCK, TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
const LEAF_LINE = c(P.cedar[0]);
/** Wood the salt and the sun have washed. */
const SALTED = ramp(P.stone[1], P.stone[2], P.stone[3], P.hairSilver[2]);

/** A pine the sea wind has bent all its life: it leans inland, its needles in flat pads, all on one side. */
export function bentPine(small: boolean, snow = false): Bitmap {
  const f = small ? new Figure(72, 62, LEAF_LINE) : new Figure(124, 104, LEAF_LINE);
  const needles = snow
    ? ramp(...LADEN)
    : ramp(P.cedar[0], P.cedar[1], P.green[1], P.green[2], P.meadow[3]);
  if (small) {
    f.part(
      BARK,
      [
        limb([36, 60], 4, [30, 44], 3.4),
        limb([30, 44], 3.4, [44, 28], 2.6),
        limb([44, 28], 2.6, [58, 22], 1.6),
        poly([32, 55], [28, 61], [43, 61], [40, 55]),
      ],
      { light: 1, shade: 2 },
    );
    const pads: Blob[] = [
      [34, 30, 13, 6],
      [58, 24, 13, 6],
      [45, 14, 17, 8],
    ];
    for (const [i, pad] of pads.entries()) leaves(f, [pad], needles, 60 + i, 3);
    return f.outline().image;
  }
  f.part(
    BARK,
    [
      limb([62, 102], 7, [48, 80], 6),
      limb([48, 80], 6, [58, 54], 5),
      limb([58, 54], 5, [86, 36], 3.4),
      limb([86, 36], 3.4, [108, 32], 2),
      limb([53, 68], 3, [28, 58], 2),
      limb([66, 48], 3, [62, 26], 2),
      poly([55, 95], [48, 103], [76, 103], [69, 95]),
    ],
    { light: 2, shade: 3 },
  );
  const pads: Blob[] = [
    [26, 56, 17, 8],
    [104, 42, 18, 7],
    [74, 38, 20, 8],
    [102, 26, 20, 9],
    [58, 22, 21, 9],
    [82, 12, 24, 10],
  ];
  for (const [i, pad] of pads.entries()) leaves(f, [pad], needles, 40 + i, 3);
  return f.outline().image;
}

/** A fishing boat, drawn up and turned over on two logs: nobody has gone to sea since the winter. */
export function turnedBoat(): Bitmap {
  const f = new Figure(128, 58, INK);
  f.part(TIMBER, [oval(30, 53, 6, 4), oval(98, 53, 6, 4)], { light: 1, shade: 1 });
  const hull = poly(
    [2, 45],
    [10, 27],
    [30, 13],
    [60, 7],
    [94, 9],
    [116, 21],
    [126, 40],
    [112, 50],
    [16, 51],
  );
  f.part(ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]), [hull], { light: 2, shade: 5 });
  // Her keel, then her planks, that follow the round of her.
  f.part(TIMBER, [limb([12, 25], 1.6, [60, 6], 2), limb([60, 6], 2, [114, 19], 1.6)], { shade: 1 });
  for (const [low, high] of [
    [42, 32],
    [34, 22],
    [27, 15],
  ] as const)
    f.tint(
      c(P.wood[0]),
      both(hull, (x, y) => Math.abs(y - (low - (low - high) * (1 - ((x - 62) / 62) ** 2))) < 0.6),
    );
  // A band of red gone pale, and the weed that dried on her.
  f.tint(
    c(P.vermilion[1]),
    both(hull, (_, y) => y > 44 && y < 48),
  );
  f.fill((x, y) =>
    f.opaque(x, y) && y < 36 && noise(x, y, 7, 130) > 0.72 ? c(P.hairSilver[1]) : null,
  );
  return f.outline().image;
}

/** A trunk the sea gave back, white as a bone. */
export function driftwood(): Bitmap {
  const f = new Figure(96, 40, INK);
  f.part(
    SALTED,
    [
      limb([8, 32], 5, [62, 27], 6.5),
      limb([62, 27], 6.5, [88, 19], 3),
      limb([70, 24], 3, [78, 6], 1.4),
      limb([34, 28], 2.6, [26, 14], 1.2),
      limb([12, 32], 3.6, [3, 24], 1.6),
    ],
    { light: 2, shade: 3 },
  );
  f.tint(
    c(P.stone[2]),
    limb([16, 31], 0.6, [40, 29], 0.6),
    limb([48, 27], 0.6, [74, 23], 0.6),
    both(oval(54, 29, 3.4, 2.6), not(oval(54, 29, 2, 1.4))),
  );
  return f.outline().image;
}

/** A rock of the shore: black under its weed, dry on top, a skirt of shells. */
export function seaRock(): Bitmap {
  const f = new Figure(64, 50, INK);
  f.part(ROCK, [poly([2, 48], [4, 30], [16, 14], [32, 6], [48, 16], [60, 32], [62, 48])], {
    light: 3,
    shade: 7,
  });
  f.tint(c(P.stone[3]), poly([15, 18], [31, 9], [39, 17], [24, 27], [12, 28]));
  f.tint(c(P.stone[1]), limb([39, 17], 0.8, [36, 34], 0.8), limb([36, 34], 0.8, [44, 46], 0.6));
  f.fill((x, y) => {
    if (!f.opaque(x, y) || y < 31 + noise(x, 0, 9, 131) * 12) return null;
    if (y > 42 && noise(x, y, 3, 132) > 0.7) return c(P.washi[0]);
    return noise(x, y, 4, 133) > 0.5 ? c(P.green[1]) : c(P.green[0]);
  });
  return f.outline().image;
}

/** Two shells and a twist of weed, left by the tide. */
export function shells(): Bitmap {
  const f = new Figure(20, 14, c(P.wood[1]));
  f.part(ramp(P.rose[1], P.rose[2], P.rose[3], P.white), [oval(6, 7, 4, 3.4)], {
    light: 1,
    shade: 1,
  });
  f.part(ramp(P.lines.washi, P.washi[2], P.washi[0], P.white), [oval(14, 10, 3, 2.6)], {
    light: 1,
  });
  f.outline();
  f.dots(c(P.rose[1]), [5, 7], [7, 7], [6, 5]);
  f.dots(c(P.green[1]), [11, 4], [12, 3], [13, 3], [14, 4], [15, 3]);
  return f.image;
}

/** Fish drying on two poles, in the sea wind. */
export function fishRack(): Bitmap {
  const f = new Figure(96, 60, INK);
  f.part(
    TIMBER,
    [
      limb([9, 59], 2, [13, 6], 1.6),
      limb([87, 59], 2, [83, 6], 1.6),
      limb([4, 12], 1.6, [92, 12], 1.6),
      limb([6, 34], 1.6, [90, 34], 1.6),
    ],
    { shade: 1 },
  );
  const fish = ramp(P.stone[1], P.stone[2], P.stone[3], P.hairSilver[2]);
  for (const [row, y] of [15, 37].entries())
    for (let i = 0; i < 7; i++) {
      const x = 19 + i * 9.6 + row * 2;
      f.part(
        fish,
        [oval(x, y + 6, 2.6, 6.4), poly([x, y + 10], [x + 3, y + 16], [x - 3, y + 16])],
        {
          light: 1,
          shade: 1,
        },
      );
    }
  return f.outline().image;
}

/** Three logs driven into the sand, cut to a point and roped together. */
export function palisade(): Bitmap {
  const f = new Figure(38, 62, INK);
  for (const [x, top] of [
    [7, 10],
    [31, 8],
    [19, 3],
  ] as const) {
    f.part(
      TIMBER,
      [poly([x - 6, top + 10], [x, top], [x + 6, top + 10], [x + 6, 61], [x - 6, 61])],
      {
        light: 2,
        shade: 3,
      },
    );
    // The pale cut of the point, then the grain.
    f.tint(c(P.wood[3]), poly([x - 4, top + 9], [x, top + 2], [x + 3, top + 9]));
    f.tint(c(P.wood[0]), limb([x - 1, top + 16], 0.5, [x - 1, 58], 0.5));
  }
  f.part(ramp(P.lines.wood, P.wood[2], P.wood[3]), [limb([2, 27], 1.8, [36, 27], 1.8)], {
    light: 1,
    shade: 1,
  });
  return f.outline().image;
}

/** Where the fire of the coast burns: a drum of sea stones, as high as a man, black at the top; its logs, `lit`, are the fire's own. */
export function coastHearth(lit: boolean): Bitmap {
  const f = new Figure(112, 84, INK);
  f.part(ROCK, [poly([14, 40], [98, 40], [106, 82], [6, 82])], { light: 3, shade: 6 });
  // Its courses, each stone a hand wide.
  for (const [row, y] of [50, 61, 72].entries()) {
    f.tint(c(P.stone[0]), poly([4, y], [108, y], [108, y + 1.2], [4, y + 1.2]));
    for (let x = 10 + (row % 2) * 8; x < 104; x += 16)
      f.tint(c(P.stone[0]), poly([x, y], [x + 1.2, y], [x + 1.2, y + 11], [x, y + 11]));
  }
  f.part(ROCK, [oval(56, 40, 43, 10)], { light: 2, shade: 2 });
  f.part(ramp(P.ink, P.stone[0], P.stone[1]), [oval(56, 40, 35, 7)], { light: 0, shade: 2 });
  f.fill((x, y) =>
    f.opaque(x, y) && y > 41 && y < 58 && noise(x, y, 5, 140) > 0.35 + (y - 41) / 28
      ? c(P.stone[0])
      : null,
  );
  if (!lit) {
    f.tint(c(P.stone[3]), oval(50, 40, 18, 3.4), oval(66, 41, 9, 2));
    f.part(TIMBER, [limb([34, 42], 3, [70, 33], 2.6), limb([44, 34], 2.6, [80, 42], 3)], {
      light: 1,
      shade: 1,
    });
  }
  // Wood for the night, against its foot.
  for (const [x, y] of [
    [82, 78],
    [91, 78],
    [100, 78],
    [86.5, 71],
    [95.5, 71],
  ] as const)
    f.part(ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]), [oval(x, y, 4.8, 4.4)], {
      light: 1,
      shade: 1,
    });
  return f.outline().image;
}

/** The bed Shinro has made herself: the sand pushed up in rings round where she lies, water in the lowest. */
export function clamHollow(): Bitmap {
  const f = new Figure(256, 128, INK);
  return f.fill((x, y) => {
    const u = (x + 0.5 - 128) / 126;
    const v = (y + 0.5 - 70) / 57;
    const d = Math.sqrt(u * u + v * v) + (noise(x, y, 20, 160) - 0.5) * 0.12;
    if (d > 1 || (d > 0.93 && noise(x, y, 3, 161) > 0.5)) return null;
    const ring = (d * 9) % 1;
    if (d < 0.8 && d > 0.7) return c(noise(x * 0.5, y * 2, 9, 162) > 0.55 ? P.sea[3] : P.sea[2]);
    if (ring < 0.16) return c(P.earth[0]);
    if (ring < 0.4) return c(P.earth[2]);
    return c(noise(x, y, 14, 163) > 0.35 ? P.earth[1] : P.earth[0]);
  }).image;
}
