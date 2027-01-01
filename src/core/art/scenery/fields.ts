/** What stands in the rice fields (docs/year-2.md), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, oval, poly } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { PAPER, ROCK, TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
const CANE = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
const STRAW = ramp(P.straw[0], P.straw[1], P.straw[2], P.straw[3]);
const INDIGO = ramp(...P.indigo);
const AMBER = ramp(P.autumn[1], P.autumn[2], P.autumn[3], P.autumn[4]);

/** Ripe rice: stalks that bow under their ears. One wades in it. */
export function rice(variant: number): Bitmap {
  const f = new Figure(36, 34, INK);
  const stalk = [P.straw[0], P.straw[1], P.straw[2], P.gold[1]] as const;
  for (let i = 0; i < 38; i++) {
    const back = i / 38;
    const x = 3 + hash(i, 1, variant + 40) * 30;
    const foot = 23 + back * 10;
    const tall = 15 + hash(i, 2, variant + 40) * 6;
    const lean = (hash(i, 3, variant + 40) - 0.35) * 8;
    f.fill((px, py) => {
      const t = (foot - py) / tall;
      if (t < 0 || t > 1) return null;
      const near = Math.abs(px - (x + lean * t * t)) < 1.15 - t * 0.5;
      return near ? c(stalk[Math.min(3, Math.floor(t * 2.4 + back * 1.5))] ?? P.straw[1]) : null;
    });
    // The ear hangs from the tip, heavier than a plume.
    const way = lean < 0 ? -1 : 1;
    const [tx, ty] = [x + lean, foot - tall];
    f.tint(c(P.gold[2]), limb([tx, ty + 1], 1.1, [tx + way * 4, ty + 6], 1.8));
    f.tint(c(back > 0.4 ? P.gold[0] : P.gold[1]), limb([tx, ty], 0.7, [tx + way * 4, ty + 4], 1));
  }
  return f.image;
}

/** A scarecrow: a straw hat, a patched jacket on two canes, a face someone drew with a brush. */
export function scarecrow(): Bitmap {
  const f = new Figure(72, 80, INK);
  f.part(CANE, [limb([36, 79], 1.8, [36, 40], 1.8)], { light: 1, shade: 1 });
  f.part(CANE, [limb([5, 43], 1.6, [67, 41], 1.6)], { light: 1, shade: 1 });
  // Straw sticks out of the sleeves and under the hem.
  for (const [x0, y0, x1, y1] of [
    [11, 42, 4, 38],
    [11, 43, 3, 44],
    [11, 44, 5, 49],
    [61, 41, 68, 36],
    [61, 42, 69, 43],
    [61, 43, 67, 48],
    [30, 64, 28, 71],
    [34, 64, 33, 72],
    [40, 64, 41, 72],
    [43, 64, 46, 70],
  ] as const)
    f.part(STRAW, [limb([x0, y0], 1.4, [x1, y1], 0.9)], { light: 1, shade: 0 });
  f.part(
    INDIGO,
    [
      poly(
        [11, 38],
        [30, 36],
        [42, 36],
        [61, 37],
        [61, 50],
        [46, 48],
        [48, 66],
        [25, 66],
        [27, 48],
        [11, 51],
      ),
    ],
    { light: 2, shade: 4 },
  );
  // The folds of the collar, a rope for a belt, two patches.
  f.tint(c(P.washi[1]), limb([31, 36], 1.1, [38, 48], 1.1), limb([41, 36], 1.1, [35, 45], 1.1));
  f.part(STRAW, [limb([26, 53], 1.7, [47, 53], 1.7)], { light: 1, shade: 1 });
  f.tint(c(P.straw[2]), poly([16, 40], [23, 40], [23, 47], [16, 47]));
  f.tint(c(P.vermilion[1]), poly([38, 57], [45, 57], [45, 63], [38, 63]));
  for (const x of [16, 19, 22]) f.dots(c(P.wood[1]), [x, 39], [x, 47]);
  f.part(PAPER, [oval(36, 28, 9, 9)], { light: 2, shade: 3 });
  const brush = c(P.ink);
  f.tint(brush, limb([29, 27], 0.7, [31.5, 25.4], 0.7), limb([31.5, 25.4], 0.7, [34, 27.4], 0.7));
  f.tint(brush, limb([38, 27], 0.7, [40.5, 25.4], 0.7), limb([40.5, 25.4], 0.7, [43, 27.4], 0.7));
  f.tint(brush, limb([36, 27], 0.6, [36, 31], 0.6), limb([33, 33.4], 0.7, [39.4, 32.6], 0.7));
  f.part(STRAW, [poly([36, 6], [56, 23], [51, 26], [36, 27], [21, 26], [16, 23])], {
    light: 2,
    shade: 4,
  });
  for (const x of [22, 27, 32, 40, 45, 50])
    f.tint(c(P.straw[0]), limb([36, 8], 0.35, [x, 25], 0.5));
  f.part(STRAW, [oval(36, 7, 2.6, 2)], { light: 1, shade: 1 });
  return f.outline().image;
}

/** A harvest lantern: three canes tied at the top, amber paper, a sheaf at their foot. */
export function harvestLantern(): Bitmap {
  const f = new Figure(40, 66, INK);
  f.part(CANE, [limb([20, 5], 1.4, [20, 60], 1.6)], { light: 1, shade: 1 });
  f.part(CANE, [limb([22, 4], 1.4, [6, 64], 1.6), limb([18, 4], 1.4, [34, 64], 1.6)], {
    light: 1,
    shade: 1,
  });
  f.part(
    TIMBER,
    [
      poly([15, 14], [25, 14], [25, 16.6], [15, 16.6]),
      poly([15, 37], [25, 37], [25, 39.6], [15, 39.6]),
    ],
    {
      light: 0,
      shade: 1,
    },
  );
  f.part(AMBER, [oval(20, 27, 9, 11)], { light: 2, shade: 3 });
  for (const y of [20, 24, 28, 32])
    f.tint(
      c(P.autumn[2]),
      both(oval(20, 27, 9, 11), (_x, py) => py >= y && py < y + 0.9),
    );
  // An ear of rice painted on the paper.
  f.tint(
    c(P.washi[0]),
    limb([18, 32], 0.6, [21, 23], 0.6),
    oval(22.6, 24, 1.6, 1.1),
    oval(17.8, 26, 1.6, 1.1),
    oval(22.2, 28, 1.6, 1.1),
  );
  f.part(STRAW, [limb([22, 4], 2, [18, 7], 2)], { light: 1, shade: 0 });
  f.part(STRAW, [poly([14, 64], [16, 54], [12, 47], [28, 47], [24, 54], [26, 64])], {
    light: 1,
    shade: 2,
  });
  f.tint(c(P.vermilion[1]), poly([15, 53], [25, 53], [25, 55.4], [15, 55.4]));
  return f.outline().image;
}
/** Its paper, lit from inside at night. */
export const HARVEST_LANTERN_PANES = [[15, 19, 10, 16]] as const;

/** Sheaves drying on a pole, heads down. */
export function riceRack(): Bitmap {
  const f = new Figure(104, 60, INK);
  for (const x of [8, 96]) {
    f.part(CANE, [limb([x, 6], 1.8, [x - 6, 58], 1.8), limb([x, 6], 1.8, [x + 6, 58], 1.8)], {
      light: 1,
      shade: 1,
    });
  }
  f.part(CANE, [limb([2, 10], 2, [102, 10], 2)], { light: 1, shade: 1 });
  for (let i = 0; i < 9; i++) {
    const x = 12 + i * 10;
    const low = 40 + Math.floor(hash(i, 1, 60) * 5);
    f.part(STRAW, [poly([x - 3, 7], [x + 3, 7], [x + 6, low], [x, low + 4], [x - 6, low])], {
      light: 2,
      shade: 3,
    });
    f.tint(
      c(P.straw[0]),
      limb([x, 12], 0.35, [x - 3, low], 0.35),
      limb([x, 12], 0.35, [x + 3, low], 0.35),
    );
    f.tint(
      c(P.gold[2]),
      poly([x - 5, low - 6], [x + 5, low - 6], [x + 5, low - 1], [x, low + 3], [x - 5, low - 1]),
    );
    for (let j = 0; j < 5; j++) f.dots(c(P.gold[0]), [x - 4 + j * 2, low - 4 + (j % 2) * 2]);
    f.tint(c(P.wood[1]), poly([x - 4, 13], [x + 4, 13], [x + 4, 15], [x - 4, 15]));
  }
  return f.outline().image;
}

/** The fields' hut: thatch down to the shoulders, tools against its wall. */
export function fieldHut(snow = false): Bitmap {
  const f = new Figure(116, 104, INK);
  f.part(ROCK, [poly([16, 98], [100, 98], [102, 103], [14, 103])], { shade: 1 });
  f.part(TIMBER, [poly([18, 50], [98, 50], [98, 100], [18, 100])], { light: 1, shade: 5 });
  for (let x = 26; x < 98; x += 8)
    f.tint(c(P.lines.wood), poly([x, 52], [x + 1, 52], [x + 1, 99], [x, 99]));
  f.tint(c(P.ink), poly([46, 62], [70, 62], [70, 100], [46, 100]));
  // A reed blind half rolled down over the doorway.
  f.part(STRAW, [poly([44, 60], [72, 60], [72, 78], [44, 78])], { light: 1, shade: 2 });
  for (let y = 63; y < 78; y += 3)
    f.tint(c(P.straw[0]), poly([45, y], [71, y], [71, y + 0.9], [45, y + 0.9]));
  f.part(CANE, [limb([90, 101], 1.5, [84, 60], 1.5)], { light: 1, shade: 1 });
  f.part(ROCK, [poly([78, 57], [90, 60], [88, 64], [79, 62])], { light: 1, shade: 1 });
  f.part(STRAW, [oval(30, 88, 9, 11)], { light: 2, shade: 3 });
  f.tint(c(P.vermilion[1]), poly([21, 85], [39, 85], [39, 87.6], [21, 87.6]));
  f.part(
    snow ? ramp(...P.snow) : STRAW,
    [poly([30, 10], [86, 10], [114, 56], [108, 62], [8, 62], [2, 56])],
    {
      light: 3,
      shade: 7,
    },
  );
  f.fill((x, y) => {
    if (y < 14 || y > 61 || !f.opaque(x, y) || !f.opaque(x - 2, y) || !f.opaque(x + 2, y))
      return null;
    const lean = Math.floor(x + (x - 58) * (y / 110));
    const tone = hash(lean, Math.floor(y / 7), 61);
    if (tone > 0.84) return c(snow ? P.straw[1] : P.straw[0]);
    return tone < 0.1 && !snow ? c(P.straw[3]) : null;
  });
  f.part(TIMBER, [limb([26, 11], 3, [90, 11], 3)], { light: 1, shade: 2 });
  for (const x of [36, 50, 66, 80])
    f.part(CANE, [limb([x, 5], 1.6, [x + 3, 19], 1.6)], { light: 1, shade: 0 });
  return f.outline().image;
}

/** Bamboo tied across the way to the fields: three rows of it, the way being seen from its side. */
export function fieldGate(): Bitmap {
  const f = new Figure(40, 122, INK);
  f.part(CANE, [limb([14, 24], 2.2, [14, 112], 2.2), limb([26, 32], 2.2, [26, 118], 2.2)], {
    light: 1,
    shade: 1,
  });
  for (const y of [28, 58, 88, 118]) {
    f.part(CANE, [limb([20, y - 24], 3.2, [20, y], 3.2)], { light: 2, shade: 2 });
    f.tint(c(P.wood[1]), poly([17, y - 14], [24, y - 14], [24, y - 12.6], [17, y - 12.6]));
    f.part(STRAW, [limb([13, y - 10], 1.8, [27, y - 4], 1.8)], { light: 1, shade: 1 });
  }
  // A paper on it: not this year.
  f.part(PAPER, [poly([13, 66], [28, 66], [28, 84], [13, 84])], { light: 1, shade: 2 });
  f.tint(c(P.vermilion[1]), oval(20.5, 72, 3.2, 3.2));
  f.tint(c(P.ink), poly([19.8, 77], [21, 77], [21, 82], [19.8, 82]));
  return f.outline().image;
}

/** The moon in a flooded field, cut by a ripple; two drawings that take turns. */
export function fieldMoon(ripple: 0 | 1): Bitmap {
  const f = new Figure(44, 40, INK);
  f.fill((x, y) => {
    // Lower on the water, the ripples pull it further apart.
    const row = Math.floor(y / 3);
    const pull = y < 10 ? 0 : (hash(row, ripple, 62) - 0.5) * (y - 8) * 0.34;
    const d = Math.hypot(x + 0.5 - 22 - pull, (y + 0.5 - 18) * (y > 18 ? 0.86 : 1.12)) / 13;
    if (d > 1 || (y > 16 && y % 6 === (ripple === 0 ? 4 : 1))) return null;
    if (d > 0.86) return c(P.gold[1]);
    return hash(x >> 2, y >> 2, 63) > 0.8 ? c(P.gold[1]) : d < 0.5 ? c('#fbe9a8') : c(P.gold[0]);
  });
  return f.image;
}

/**
 * The walled garden's gate, two tiles wide, between the ends of its wall: two
 * leaves of planks and lattice. Open, they stand folded against the posts.
 */
export function gardenGate(open: boolean): Bitmap {
  const f = new Figure(64, 58, INK);
  const leaf = (x0: number, x1: number): void => {
    f.part(CANE, [poly([x0, 14], [x1, 14], [x1, 55], [x0, 55])], { light: 1, shade: 2 });
    f.tint(c(P.wood[0]), poly([x0, 34], [x1, 34], [x1, 36], [x0, 36]));
    if (x1 - x0 < 12) return;
    // The lattice above, planks below.
    f.part(PAPER, [poly([x0 + 3, 18], [x1 - 3, 18], [x1 - 3, 32], [x0 + 3, 32])], {
      light: 1,
      shade: 2,
      line: false,
    });
    for (let x = x0 + 6; x < x1 - 3; x += 5)
      f.tint(c(P.wood[1]), poly([x, 18], [x + 1, 18], [x + 1, 32], [x, 32]));
    f.tint(c(P.wood[1]), poly([x0 + 3, 24], [x1 - 3, 24], [x1 - 3, 25], [x0 + 3, 25]));
    for (let x = x0 + 7; x < x1 - 2; x += 7)
      f.tint(c(P.wood[0]), poly([x, 37], [x + 1, 37], [x + 1, 55], [x, 55]));
  };
  if (open) {
    leaf(5, 11);
    leaf(53, 59);
  } else {
    leaf(5, 31.5);
    leaf(32.5, 59);
    // The bar across, tied with a straw rope.
    f.part(TIMBER, [poly([14, 39], [50, 39], [50, 43], [14, 43])], { light: 1, shade: 1 });
    f.part(STRAW, [oval(32, 41, 3.4, 4)], { light: 1, shade: 1 });
  }
  f.part(
    TIMBER,
    [
      poly([1, 8], [6, 8], [6, 57], [1, 57]),
      poly([58, 8], [63, 8], [63, 57], [58, 57]),
      poly([0, 6], [64, 6], [64, 11], [0, 11]),
    ],
    { light: 1, shade: 1 },
  );
  return f.outline().image;
}

/**
 * The gate on the way down to the port, two tiles wide: two low leaves of planks
 * between posts, and a board over them with a wave on it. Open, they stand folded back.
 */
export function portGate(open: boolean): Bitmap {
  const f = new Figure(64, 72, INK);
  const leaf = (x0: number, x1: number): void => {
    f.part(TIMBER, [poly([x0, 36], [x1, 36], [x1, 69], [x0, 69])], { light: 2, shade: 1 });
    for (let x = x0 + 5; x < x1 - 1; x += 5)
      f.tint(c(P.wood[0]), poly([x, 37], [x + 1, 37], [x + 1, 69], [x, 69]));
    for (const y of [41, 61])
      f.part(CANE, [poly([x0, y], [x1, y], [x1, y + 3.4], [x0, y + 3.4])], { light: 1, shade: 1 });
  };
  if (open) {
    leaf(6, 11);
    leaf(53, 58);
  } else {
    leaf(6, 31.5);
    leaf(32.5, 58);
    // The latch, and the rope round it.
    f.part(TIMBER, [poly([25, 50], [39, 50], [39, 54], [25, 54])], { light: 1, shade: 1 });
    f.part(STRAW, [oval(32, 52, 3, 3.8)], { light: 1, shade: 1 });
  }
  f.part(
    TIMBER,
    [
      poly([1, 12], [6, 12], [6, 71], [1, 71]),
      poly([58, 12], [63, 12], [63, 71], [58, 71]),
      poly([0, 9], [64, 9], [64, 14], [0, 14]),
    ],
    { light: 1, shade: 1 },
  );
  // The board hangs from the beam: a boat's sail over two waves.
  for (const x of [22, 41]) f.tint(c(P.straw[1]), poly([x, 14], [x + 1, 14], [x + 1, 18], [x, 18]));
  f.part(PAPER, [poly([17, 17], [47, 17], [47, 32], [17, 32])], { light: 1, shade: 2 });
  f.tint(c(P.ink), poly([32, 19], [32, 26], [26, 26]), poly([33, 20], [37, 26], [33, 26]));
  for (let x = 20; x < 44; x++) f.dots(parseHex(P.indigo[1]), [x, 28 + (x % 6 < 3 ? 0 : 1)]);
  return f.outline().image;
}

/** *Tsukimi*: rice dumplings piled for the moon on a stand of pale wood, and susuki in a jar. */
export function moonStand(): Bitmap {
  const f = new Figure(64, 72, INK);
  // The susuki first, behind.
  for (let i = 0; i < 9; i++) {
    const lean = (i - 4) * 3.4 + (hash(i, 1, 71) - 0.5) * 3;
    const top = 6 + Math.abs(i - 4) * 2.6 + hash(i, 2, 71) * 5;
    f.tint(c(P.straw[1]), limb([49, 44], 0.7, [49 + lean * 0.7, top + 10], 0.7));
    f.part(STRAW, [limb([49 + lean * 0.7, top + 10], 1.9, [49 + lean, top], 0.9)], {
      light: 2,
      shade: 0,
      line: false,
    });
  }
  f.part(INDIGO, [poly([43, 42], [55, 42], [57, 52], [54, 62], [44, 62], [41, 52])], {
    light: 1,
    shade: 2,
  });
  f.tint(c(P.washi[1]), poly([42, 50], [56, 50], [56, 51.4], [42, 51.4]));
  // The stand: a tray on a foot with a round hole.
  f.part(CANE, [poly([9, 50], [31, 50], [33, 70], [7, 70])], { light: 1, shade: 2 });
  f.tint(c(P.wood[0]), oval(20, 60, 3.6, 3.6));
  f.part(CANE, [poly([2, 44], [38, 44], [36, 50], [4, 50])], { light: 2, shade: 1 });
  const white = ramp(P.washi[2], P.washi[1], P.washi[0], P.white);
  for (const [y, xs] of [
    [40, [9, 16.5, 24, 31]],
    [33.5, [12.7, 20.2, 27.7]],
    [27, [16.5, 24]],
    [20.5, [20.2]],
  ] as const)
    for (const x of xs) f.part(white, [oval(x, y, 4.3, 4.1)], { light: 1, shade: 1 });
  return f.outline().image;
}
