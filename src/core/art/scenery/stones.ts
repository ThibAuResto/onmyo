/** Stone, wood and paper things that stand outdoors (#235). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly, type Point } from '../figure';
import { noise } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';

const INK = parseHex(P.ink);
const c = parseHex;
export const ROCK = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
export const TIMBER = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
const PALE_TIMBER = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
export const VERMILION = ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
export const PAPER = ramp(P.lines.washi, P.washi[2], P.washi[0], P.white);

/** The grain of a rock: cracks and moss, whatever its shape. */
function weather(f: Figure, seed: number, mossy: number): void {
  const { image } = f;
  const crack = c(P.stone[1]);
  f.fill((x, y) => {
    if (!f.opaque(x, y)) return null;
    const above = !f.opaque(x, y - 5);
    if (above && noise(x, y, 6, seed) < mossy)
      return noise(x, y, 2, seed + 1) > 0.5 ? c(P.green[2]) : c(P.green[1]);
    const n = noise(x, y, 9, seed + 2);
    return Math.abs(n - 0.5) < 0.012 && image.width > 40 ? crack : null;
  });
}

export function rock(size: 'small' | 'middle' | 'large'): Bitmap {
  if (size === 'small') {
    const f = new Figure(32, 26, INK);
    f.part(ROCK, [poly([4, 24], [2, 16], [9, 7], [19, 4], [28, 11], [30, 21], [26, 25])], {
      light: 2,
      shade: 4,
    });
    f.tint(c(P.stone[3]), poly([9, 9], [18, 6], [20, 11], [11, 14]));
    weather(f, 3, 0.35);
    return f.outline().image;
  }
  if (size === 'middle') {
    const f = new Figure(64, 56, INK);
    f.part(ROCK, [poly([36, 54], [40, 26], [52, 22], [62, 36], [61, 52])], { light: 2, shade: 3 });
    f.part(ROCK, [poly([3, 54], [2, 36], [12, 16], [27, 4], [42, 12], [48, 32], [46, 54])], {
      light: 2,
      shade: 7,
    });
    f.tint(c(P.stone[3]), poly([13, 19], [27, 7], [33, 14], [22, 28], [12, 32]));
    f.tint(c(P.stone[1]), limb([33, 14], 0.8, [30, 34], 0.8), limb([30, 34], 0.8, [36, 50], 0.6));
    f.tint(
      c(P.stone[1]),
      poly([36, 24], [43, 14], [48, 32], [46, 54], [38, 54]),
      poly([56, 34], [62, 38], [61, 53], [57, 53]),
    );
    weather(f, 8, 0.42);
    return f.outline().image;
  }
  const f = new Figure(128, 92, INK);
  f.part(ROCK, [poly([84, 90], [82, 44], [98, 30], [118, 42], [126, 66], [124, 90])], {
    light: 2,
    shade: 8,
  });
  f.part(ROCK, [poly([2, 90], [3, 60], [16, 40], [34, 38], [44, 60], [44, 90])], {
    light: 2,
    shade: 6,
  });
  f.part(ROCK, [poly([26, 90], [28, 44], [42, 14], [62, 3], [82, 12], [94, 40], [98, 90])], {
    light: 3,
    shade: 12,
  });
  f.tint(c(P.stone[3]), poly([43, 18], [62, 6], [72, 14], [56, 38], [38, 50]));
  f.tint(
    c(P.stone[1]),
    limb([72, 14], 1, [62, 44], 1),
    limb([62, 44], 1, [70, 86], 0.7),
    limb([62, 44], 0.8, [44, 60], 0.6),
  );
  f.tint(
    c(P.stone[1]),
    poly([76, 44], [83, 14], [94, 40], [98, 90], [80, 90]),
    poly([114, 52], [118, 43], [126, 66], [124, 90], [114, 90]),
    poly([34, 62], [38, 48], [44, 60], [44, 90], [36, 90]),
  );
  weather(f, 14, 0.45);
  return f.outline().image;
}

/** A zigzag strip of white paper, hung on a sacred rope. */
function shide(f: Figure, x: number, y: number): void {
  f.stamp(x, y, ['www ', 'wwW ', ' wwW', ' wwW', 'www ', 'wW  ', ' ww ', ' wW '], {
    w: c(P.white),
    W: c(P.washi[1]),
  });
}

/** The rock where something sleeps, a sacred rope round it. */
export function ropedRock(): Bitmap {
  const f = new Figure(84, 84, INK);
  f.part(ROCK, [poly([4, 82], [2, 50], [14, 22], [34, 5], [56, 8], [74, 28], [82, 56], [79, 82])], {
    light: 3,
    shade: 10,
  });
  f.tint(c(P.stone[3]), poly([16, 26], [34, 9], [46, 12], [30, 34], [14, 44]));
  f.tint(c(P.stone[1]), poly([62, 44], [58, 12], [74, 28], [82, 56], [79, 82], [66, 82]));
  weather(f, 21, 0.44);
  const straw = ramp(P.lines.gold, P.gold[2], P.wood[3], P.gold[0]);
  f.part(
    straw,
    [
      limb([3, 46], 3, [24, 52], 3.8),
      limb([24, 52], 3.8, [58, 52], 3.8),
      limb([58, 52], 3.8, [81, 46], 3),
    ],
    { light: 1, shade: 1 },
  );
  for (let x = 6; x < 80; x += 5) f.tint(c(P.gold[2]), limb([x, 47], 0.6, [x + 3, 56], 0.6));
  for (const x of [18, 38, 58]) shide(f, x, 55);
  return f.outline().image;
}

/** A stone lantern. Its window glows at night. */
export function stoneLantern(): Bitmap {
  const f = new Figure(32, 52, INK);
  f.part(ROCK, [poly([6, 51], [8, 45], [24, 45], [26, 51])], { shade: 2 });
  f.part(ROCK, [poly([13, 45], [13.6, 32], [18.4, 32], [19, 45])], { shade: 2 });
  f.part(ROCK, [poly([7, 32], [9, 28], [23, 28], [25, 32])], { shade: 1 });
  f.part(ROCK, [poly([9.4, 28], [9.4, 17], [22.6, 17], [22.6, 28])], { shade: 2 });
  f.part(
    ROCK,
    [
      poly(
        [1.5, 18],
        [3, 14],
        [9, 11],
        [12, 7],
        [20, 7],
        [23, 11],
        [29, 14],
        [30.5, 18],
        [25, 16.6],
        [7, 16.6],
      ),
    ],
    { light: 1, shade: 2 },
  );
  f.part(ROCK, [oval(16, 4.6, 3, 3.4)], { shade: 1 });
  f.tint(c(P.gold[2]), poly([12, 19], [20, 19], [20, 26], [12, 26]));
  f.tint(c(P.washi[1]), poly([13, 20], [19, 20], [19, 25], [13, 25]));
  f.tint(c(P.green[2]), oval(5, 15, 2.6, 1.2), oval(21, 46, 3, 1.2)).tint(
    c(P.green[1]),
    oval(10, 50, 3, 1),
  );
  return f.outline().image;
}
export const STONE_LANTERN_PANES = [[12, 19, 8, 7]] as const;

/** A paper lantern on a red post, with the academy's moon. */
export function paperLantern(): Bitmap {
  const f = new Figure(32, 64, INK);
  f.part(
    VERMILION,
    [poly([22, 63], [22, 6], [25.4, 6], [25.4, 63]), poly([4, 7], [28, 7], [28, 10], [4, 10])],
    { light: 1, shade: 1 },
  );
  f.part(ROCK, [poly([18, 63], [19, 58], [28, 58], [29, 63])], { shade: 1 });
  f.part(
    TIMBER,
    [
      poly([7, 12], [15, 12], [15, 14.6], [7, 14.6]),
      poly([7, 33], [15, 33], [15, 35.6], [7, 35.6]),
    ],
    { light: 0, shade: 1 },
  );
  f.part(PAPER, [oval(11, 24, 7.6, 9.6)], { light: 1, shade: 3 });
  for (const y of [18, 21, 24, 27, 30])
    f.tint(
      c(P.washi[2]),
      both(oval(11, 24, 7.6, 9.6), (_x, py) => py >= y && py < y + 0.9),
    );
  f.tint(c(P.vermilion[1]), both(oval(11, 24, 3.4, 3.8), not(oval(12.6, 23.4, 2.8, 3.2))));
  f.part(VERMILION, [poly([10, 36], [12, 36], [13, 43], [9, 43])], { light: 0, shade: 0 });
  return f.outline().image;
}
export const PAPER_LANTERN_PANES = [[6, 16, 10, 16]] as const;

/** The gate to a sacred place. Its feet are 2 tiles apart, a tile of path between. */
export function torii(): Bitmap {
  const f = new Figure(136, 128, INK);
  const post = (x: number): void => {
    f.part(VERMILION, [poly([x - 6, 126], [x - 5, 24], [x + 5, 24], [x + 6, 126])], {
      light: 2,
      shade: 4,
    });
    f.part(
      ramp(P.ink, P.ink, P.stone[0], P.stone[1]),
      [poly([x - 8, 127], [x - 7.4, 113], [x + 7.4, 113], [x + 8, 127])],
      { light: 1, shade: 3 },
    );
  };
  post(36);
  post(100);
  f.part(VERMILION, [poly([22, 44], [114, 44], [114, 53], [22, 53])], { light: 1, shade: 2 });
  f.part(TIMBER, [poly([61, 27], [75, 27], [75, 45], [61, 45])], { light: 1, shade: 1 });
  f.part(VERMILION, [poly([12, 20], [68, 25], [124, 20], [122, 30], [68, 33], [14, 30])], {
    light: 2,
    shade: 3,
  });
  f.part(
    ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]),
    [
      poly(
        [3, 7],
        [30, 13],
        [68, 15],
        [106, 13],
        [133, 7],
        [129, 18],
        [104, 22],
        [68, 24],
        [32, 22],
        [7, 18],
      ),
    ],
    { light: 1, shade: 3 },
  );
  // The academy's moon on the plaque.
  f.tint(c(P.gold[0]), both(oval(68, 36, 4.6, 5.4), not(oval(70.4, 35, 3.8, 4.6))));
  const straw = ramp(P.lines.gold, P.gold[2], P.wood[3], P.gold[0]);
  f.part(straw, [limb([41, 57], 2, [68, 63], 3.4), limb([68, 63], 3.4, [95, 57], 2)], {
    light: 1,
    shade: 1,
  });
  f.outline();
  for (const x of [50, 66, 82]) shide(f, x, 64);
  return f.image;
}

/** A guardian fox of stone, a red bib round its neck. */
export function foxStatue(mirrored: boolean): Bitmap {
  const f = new Figure(40, 66, INK, mirrored);
  f.part(ROCK, [poly([3, 65], [5, 52], [35, 52], [37, 65])], { light: 1, shade: 3 });
  f.part(ROCK, [poly([7, 53], [8, 48], [32, 48], [33, 53])], { shade: 1 });
  f.part(ROCK, [limb([28, 45], 3, [35, 30], 4), limb([35, 30], 4, [31, 17], 1.4)], {
    light: 1,
    shade: 2,
  });
  f.part(ROCK, [oval(23, 40, 9, 9), poly([12, 48], [13, 28], [25, 28], [26, 48])], {
    light: 2,
    shade: 3,
  });
  f.part(
    ROCK,
    [poly([9, 18], [10, 4], [15, 12], [19, 12], [23, 4], [25, 18], [22, 26], [12, 27], [5, 22])],
    { light: 1, shade: 3 },
  );
  f.part(VERMILION, [poly([11, 26], [25, 26], [24, 35], [18, 38], [12, 34])], {
    light: 1,
    shade: 1,
  });
  f.dots(INK, [12, 18], [13, 17], [19, 17], [18, 18], [6, 22]);
  f.tint(c(P.green[2]), oval(30, 46, 3, 1.4), oval(8, 60, 3, 1.6));
  return f.outline().image;
}

/** The moon stone of the walled garden: a disc of pale rock, the first headmaster's seal cut in it. */
export function moonStone(): Bitmap {
  const f = new Figure(68, 84, INK);
  f.part(ROCK, [poly([2, 83], [5, 70], [63, 70], [66, 83])], { light: 1, shade: 3 });
  f.part(ROCK, [poly([9, 71], [12, 63], [56, 63], [59, 71])], { light: 1, shade: 2 });
  const pale = ramp(P.stone[1], P.paving[1], P.paving[2], P.paving[3]);
  f.orb(pale, 34, 34, 30, 30);
  const groove = c(P.paving[0]);
  f.tint(groove, both(oval(34, 34, 24, 24), not(oval(34, 34, 22.6, 22.6))));
  const star = Array.from({ length: 5 }, (_, i): Point => {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    return [34 + Math.cos(a) * 21, 34 + Math.sin(a) * 21];
  });
  star.forEach((from, i) => f.tint(groove, limb(from, 0.8, star[(i + 1) % 5] ?? from, 0.8)));
  f.tint(c(P.water[2]), both(oval(34, 34, 6, 6), not(oval(36.6, 32.6, 5, 5))));
  f.tint(c(P.green[2]), oval(12, 52, 5, 2.6), oval(16, 68, 6, 1.6), oval(54, 81, 5, 1.8)).tint(
    c(P.green[1]),
    oval(9, 48, 2.6, 3),
  );
  return f.outline().image;
}

/** Three little stone travellers, in red bonnets: they watch over the road. */
export function jizo(): Bitmap {
  const f = new Figure(64, 46, INK);
  f.part(ROCK, [poly([1, 45], [2, 38], [62, 38], [63, 45])], { light: 1, shade: 2 });
  for (const [x, top] of [
    [13, 10],
    [32, 4],
    [51, 11],
  ] as const) {
    f.part(ROCK, [poly([x - 8, 39], [x - 7, top + 15], [x + 7, top + 15], [x + 8, 39])], {
      light: 1,
      shade: 3,
    });
    f.part(ROCK, [oval(x, top + 9, 7, 7.4)], { light: 1, shade: 3 });
    f.part(VERMILION, [both(oval(x, top + 8, 7.8, 7.8), (_x, y) => y < top + 6)], {
      light: 1,
      shade: 2,
    });
    f.part(
      VERMILION,
      [poly([x - 6, top + 16], [x + 6, top + 16], [x + 4, top + 23], [x - 4, top + 23])],
      { light: 0, shade: 1 },
    );
    f.dots(
      INK,
      [x - 3, top + 10],
      [x - 2, top + 10],
      [x + 2, top + 10],
      [x + 3, top + 10],
      [x, top + 13],
    );
  }
  return f.outline().image;
}

export function campfire(): Bitmap {
  const f = new Figure(60, 48, INK);
  const ring = [
    [8, 36],
    [15, 43],
    [27, 46],
    [40, 45],
    [51, 40],
    [53, 32],
    [44, 27],
    [15, 28],
  ] as const;
  for (const [x, y] of ring.slice(6)) f.part(ROCK, [oval(x, y, 6, 4)], { shade: 2 });
  f.part(TIMBER, [limb([16, 38], 3, [42, 31], 2.6), limb([18, 31], 2.6, [44, 39], 3)], {
    light: 1,
    shade: 1,
  });
  for (const [x, y] of ring.slice(0, 6))
    f.part(ROCK, [oval(x, Math.min(y, 43), 6.4, 4.4)], { light: 1, shade: 2 });
  f.outline();
  return blaze(f).image;
}

/** The fire alone: what still shines when the stones are dark. */
export function flames(): Bitmap {
  return blaze(new Figure(60, 48, INK)).image;
}

function blaze(f: Figure): Figure {
  for (const [k, color] of [
    [1, P.vermilion[2]],
    [0.78, P.autumn[3]],
    [0.54, P.gold[0]],
    [0.3, P.white],
  ] as const) {
    f.fill((x, y) => {
      const t = (37 - y) / (34 * k);
      if (t < 0 || t > 1) return null;
      const half = 13 * k * (1 - t) ** 0.7 * (0.55 + Math.min(1, t * 5) * 0.45);
      const sway = Math.sin(t * 7) * 2.4 * t;
      return Math.abs(x + 0.5 - 30 - sway) < half ? c(color) : null;
    });
  }
  return f;
}

/** The notice board of the academy, under its own little roof. */
export function noticeBoard(): Bitmap {
  const f = new Figure(64, 60, INK);
  f.part(
    TIMBER,
    [poly([9, 59], [9, 14], [13, 14], [13, 59]), poly([51, 59], [51, 14], [55, 14], [55, 59])],
    { shade: 1 },
  );
  f.part(PALE_TIMBER, [poly([6, 17], [58, 17], [58, 44], [6, 44])], { light: 1, shade: 2 });
  for (const [x, y, w, h] of [
    [10, 20, 12, 17],
    [25, 21, 15, 11],
    [43, 20, 11, 15],
    [27, 34, 10, 8],
  ] as const) {
    f.part(PAPER, [poly([x, y], [x + w, y], [x + w, y + h], [x, y + h])], { light: 0, shade: 1 });
    for (let l = y + 3; l < y + h - 2; l += 3)
      f.tint(
        c(P.stone[2]),
        poly([x + 2, l], [x + w - 3 - (l % 4), l], [x + w - 3 - (l % 4), l + 1], [x + 2, l + 1]),
      );
  }
  f.tint(c(P.vermilion[1]), oval(19, 33, 2, 2), oval(50, 32, 2, 2));
  f.part(
    ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]),
    [poly([1, 15], [12, 5], [52, 5], [63, 15], [60, 18], [4, 18])],
    { light: 1, shade: 3 },
  );
  return f.outline().image;
}

export function barrel(): Bitmap {
  const f = new Figure(30, 36, INK);
  f.part(PALE_TIMBER, [poly([3, 8], [27, 8], [28, 20], [26, 34], [4, 34], [2, 20])], {
    light: 2,
    shade: 5,
  });
  for (const x of [8, 13, 18, 23])
    f.tint(c(P.wood[1]), poly([x, 9], [x + 0.9, 9], [x + 0.9, 34], [x, 34]));
  f.part(
    ramp(P.lines.gold, P.gold[2], P.wood[3], P.gold[0]),
    [
      poly([2, 13], [28, 13], [28.4, 17], [1.6, 17]),
      poly([2.4, 26], [27.6, 26], [27, 30], [3, 30]),
    ],
    { light: 1, shade: 1 },
  );
  f.part(PALE_TIMBER, [oval(15, 7.6, 12.4, 5)], { light: 1, shade: 1 });
  f.tint(c(P.vermilion[1]), oval(15, 7.6, 4, 2));
  return f.outline().image;
}

export function crates(): Bitmap {
  const f = new Figure(64, 56, INK);
  const box = (x: number, y: number, w: number, h: number): void => {
    f.part(PALE_TIMBER, [poly([x, y], [x + w, y], [x + w, y + 6], [x, y + 6])], {
      light: 1,
      shade: 0,
    });
    f.part(PALE_TIMBER, [poly([x, y + 6], [x + w, y + 6], [x + w, y + h], [x, y + h])], {
      light: 0,
      shade: 3,
    });
    for (let l = y + 13; l < y + h - 3; l += 7)
      f.tint(c(P.wood[1]), poly([x, l], [x + w, l], [x + w, l + 1], [x, l + 1]));
    f.tint(
      c(P.wood[1]),
      poly([x + 4, y + 6], [x + 5, y + 6], [x + 5, y + h], [x + 4, y + h]),
      poly([x + w - 5, y + 6], [x + w - 4, y + 6], [x + w - 4, y + h], [x + w - 5, y + h]),
    );
  };
  box(2, 24, 30, 31);
  box(33, 27, 29, 28);
  box(15, 3, 30, 25);
  f.tint(c(P.vermilion[1]), both(oval(30, 18, 5, 5), not(oval(32.4, 17, 4.2, 4.2))));
  return f.outline().image;
}

/** Nets hung to dry between two poles, with glass floats. */
export function nets(): Bitmap {
  const f = new Figure(96, 56, INK);
  f.part(
    TIMBER,
    [
      limb([8, 55], 2, [8, 6], 1.6),
      limb([88, 55], 2, [88, 6], 1.6),
      limb([4, 9], 1.6, [92, 9], 1.6),
    ],
    { shade: 1 },
  );
  f.outline();
  const cord = c(P.water[1]);
  f.fill((x, y) => {
    if (x < 11 || x > 85 || y < 11) return null;
    const sag = 34 + Math.sin(((x - 11) / 74) * Math.PI * 3) * 5;
    if (y > sag) return null;
    return (x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? cord : null;
  });
  const glass = ramp(P.lines.water, P.water[0], P.water[1], P.water[2]);
  for (const x of [22, 48, 74]) f.part(glass, [oval(x, 38, 4, 4)], { light: 1, shade: 1 });
  return f.outline().image;
}

/** The boat that brings the new students, moored, its lantern lit. */
export function boat(): Bitmap {
  const f = new Figure(128, 112, INK);
  f.part(TIMBER, [poly([60, 80], [60, 8], [64, 8], [64, 80])], { light: 1, shade: 1 });
  f.part(PAPER, [poly([24, 14], [100, 14], [96, 40], [100, 62], [24, 62], [28, 40])], {
    light: 1,
    shade: 4,
  });
  for (let x = 34; x < 96; x += 11)
    f.tint(c(P.washi[1]), poly([x, 15], [x + 1.4, 15], [x + 1.4, 62], [x, 62]));
  f.tint(c(P.vermilion[1]), both(oval(62, 38, 14, 14), not(oval(68, 35, 12, 12))));
  f.part(TIMBER, [limb([22, 13], 1.8, [102, 13], 1.8)], { shade: 1 });
  f.part(
    PALE_TIMBER,
    [poly([6, 70], [14, 78], [104, 78], [124, 62], [116, 92], [102, 104], [26, 104], [12, 92])],
    { light: 2, shade: 8 },
  );
  f.tint(c(P.wood[1]), limb([13, 88], 0.7, [116, 88], 0.7), limb([19, 96], 0.7, [109, 96], 0.7));
  f.part(
    VERMILION,
    [poly([5, 69], [14, 77], [104, 77], [125, 60], [122, 69], [105, 83], [13, 83], [4, 75])],
    { light: 1, shade: 1 },
  );
  f.part(TIMBER, [limb([112, 72], 1.2, [112, 46], 1.2)], { shade: 0 });
  f.part(PAPER, [oval(112, 48, 5, 6)], { light: 1, shade: 1 });
  f.outline();
  f.fill((x, y) =>
    y >= 103 && y <= 106 && x > 10 && x < 114 && (x + y * 3) % 7 < 4 ? c(P.water[2]) : null,
  );
  return f.image;
}
export const BOAT_PANES = [[109, 45, 6, 7]] as const;

/** A plaster wall under a cap of tiles, one cell of it: `mask` tells which sides go on (1 n, 2 e, 4 s, 8 w). */
export function gardenWall(mask: number): Bitmap {
  const f = new Figure(32, 52, INK);
  const [n, e, s, w] = [1, 2, 4, 8].map((bit) => (mask & bit) !== 0);
  const left = w ? 0 : 6;
  const right = e ? 32 : 26;
  const cap = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
  const flat = { light: 0, shade: 0 } as const;
  if (!s) {
    f.part(PAPER, [poly([left, 22], [right, 22], [right, 50], [left, 50])], {
      light: 0,
      shade: e ? 0 : 2,
    });
    f.part(ROCK, [poly([left, 44], [right, 44], [right, 52], [left, 52])], { light: 1, shade: 0 });
    for (let x = left + 7; x < right; x += 11)
      f.tint(c(P.stone[0]), poly([x, 45], [x + 1, 45], [x + 1, 52], [x, 52]));
    f.tint(c(P.washi[2]), poly([left, 22], [right, 22], [right, 26], [left, 26]));
    f.tint(c(P.wood[1]), poly([left, 33], [right, 33], [right, 34.4], [left, 34.4]));
  }
  if (e || w || (!n && !s)) {
    f.part(cap, [poly([w ? 0 : 2, 9], [e ? 32 : 30, 9], [e ? 32 : 31, 22], [w ? 0 : 1, 22])], flat);
    f.fill((x, y) => {
      if (y < 9 || y > 23 || x < (w ? 0 : 1) || x > (e ? 31 : 30)) return null;
      const rib = x % 8;
      if (y >= 21) return rib < 5 ? c(P.indigo[3]) : c(P.ink);
      return rib === 0
        ? c(P.indigo[3])
        : rib < 4
          ? c(P.indigo[2])
          : rib === 7
            ? c(P.indigo[0])
            : c(P.indigo[1]);
    });
    f.part(cap, [poly([w ? 0 : 1, 5], [e ? 32 : 31, 5], [e ? 32 : 31, 10], [w ? 0 : 1, 10])], {
      light: 1,
      shade: 1,
    });
  }
  if (n || s) {
    const top = n ? 0 : 6;
    const low = s ? 52 : 24;
    f.fill((x, y) => {
      if (y < top || y > low || x < 4 || x > 27) return null;
      if (x >= 13 && x <= 18)
        return x === 13 ? c(P.indigo[3]) : x === 18 ? c(P.indigo[0]) : c(P.indigo[2]);
      const rib = y % 8;
      const shade = x > 18 ? 1 : 0;
      return rib === 0
        ? c(P.indigo[3 - shade] ?? P.ink)
        : rib === 7
          ? c(P.indigo[0])
          : c(P.indigo[2 - shade] ?? P.ink);
    });
  }
  return f.image;
}
