/**
 * Machiyoi, seen whole at last (docs/year-7.md, step 11): a long white body, hare and mist,
 * ears that trail like sleeves. One side of her head is in the light, the eye of the screen;
 * the other has stayed in the dark, and no longer opens. The rope has grown into her fur.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, Figure, limb, not, oval, type Point, type Shape } from './figure';
import { hash } from './noise';
import { blit, createBitmap, parseHex, type Bitmap } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;
/** Side of a frame on the map. */
export const MACHIYOI_SIZE = 192;
/** In battle, whole on the smallest screen. */
export const MACHIYOI_FIGHTS = 128;

/** How she holds herself: a column of her sheet each. */
export const MACHIYOI_POSES = ['sits', 'rises', 'lies', 'sleeps'] as const;
export type MachiyoiPose = (typeof MACHIYOI_POSES)[number];

const FUR = ramp(P.snow[0], P.snow[1], P.snow[2], P.white);
const FAR = ramp(P.indigo[2], P.snow[0], P.snow[1], P.snow[2]);
const SILK = ramp(P.indigo[2], P.snow[1], P.snow[2], P.white);
const ROPE = ramp(P.lines.gold, P.washi[2], P.washi[1], P.washi[0]);
const EYE = ramp(P.lines.gold, P.gold[2], P.gold[0], P.washi[0]);

/** A soft tube through these points, from one radius to the other. */
const tube = (points: readonly Point[], r: number, end: number): Shape[] =>
  points.slice(1).map((to, i) => {
    const step = (end - r) / (points.length - 1);
    return limb(points[i] ?? to, r + step * i, to, r + step * (i + 1));
  });

/** An ear: narrow at the head, wide as a sleeve at the end, its hem banded like one. */
function ear(f: Figure, points: readonly Point[], wide: number): void {
  f.part(SILK, tube(points, 6, wide), { light: 2, shade: 4 });
  const [from, end] = [points.at(-2), points.at(-1)];
  if (from === undefined || end === undefined) return;
  const long = Math.hypot(end[0] - from[0], end[1] - from[1]) || 1;
  const along = (x: number, y: number): number =>
    ((x - from[0]) * (end[0] - from[0]) + (y - from[1]) * (end[1] - from[1])) / long - long;
  const on = (low: number, high: number): Shape =>
    both(oval(end[0], end[1], wide * 1.7, wide * 1.7), (x, y) => {
      const a = along(x, y);
      return a > low && a < high;
    });
  const inside = tube(points, 6, wide);
  const sleeve: Shape = (x, y) => inside.some((shape) => shape(x, y));
  f.tint(c(P.indigo[2]), both(sleeve, on(-4, 2)));
  f.tint(c(P.gold[1]), both(sleeve, on(4, 6)));
}

/** Mist at the end of her: fur that comes off in wisps. */
function mist(f: Figure, x: number, y: number, wide: number, seed: number): void {
  for (let i = 0; i < 16; i++) {
    const [u, v] = [hash(i, 1, seed), hash(i, 2, seed)];
    const at: Point = [x + u * wide, y - v * 16 * (1 - u * 0.5)];
    f.part(
      ramp(P.snow[0], P.snow[0], P.snow[1], P.white),
      [limb(at, 2.6 * (1 - u) + 0.8, [at[0] + 7 + u * 5, at[1] - 1], 0.6)],
      { light: 1, shade: 0, line: false },
    );
  }
}

/** Her head, its chin on (`x`, `y`): the eye of the light open or not, the other never. */
function head(f: Figure, x: number, y: number, open: boolean): void {
  f.orb(FUR, x, y - 24, 30, 25, -0.08);
  f.orb(FUR, x - 9, y - 12, 17, 12, 0);
  // What three hundred years of dark left on that side.
  const skull = (px: number, py: number): boolean =>
    oval(x, y - 24, 30, 25, -0.08)(px, py) || oval(x - 9, y - 12, 17, 12)(px, py);
  const edge: Shape = (px, py) => px > x + 3 + Math.sin(py / 5) * 2;
  f.tint(c(P.indigo[3]), both(skull, edge));
  f.tint(c(P.indigo[2]), both(skull, edge, not(oval(x - 2, y - 28, 27, 22))));
  f.tint(c(P.indigo[0]), both(oval(x + 15, y - 27, 8, 5), not(oval(x + 15, y - 29, 8.5, 5))));
  if (open) {
    f.part(EYE, [oval(x - 14, y - 28, 8.5, 9.5)], { light: 2, shade: 2 });
    f.tint(c(P.ink), oval(x - 15, y - 27, 3.4, 6));
    f.tint(c(P.white), oval(x - 17, y - 31, 2, 2));
  } else {
    f.tint(c(P.indigo[1]), both(oval(x - 14, y - 27, 8.5, 5), not(oval(x - 14, y - 29, 9, 5))));
  }
  f.tint(c(P.rose[2]), oval(x - 14, y - 16, 3, 2));
  f.tint(c(P.stone[1]), limb([x - 14, y - 14], 0.6, [x - 13, y - 9], 0.6));
  f.tint(c(P.stone[1]), limb([x - 13, y - 9], 0.6, [x - 7, y - 7], 0.6));
}

/** The rope, turned round and round, across (`flat`) or along her; tufts have grown over it. */
function rope(f: Figure, from: Point, to: Point, turns: number, wide: number, flat = true): void {
  const at = (t: number, across: number): Point => [
    from[0] + (to[0] - from[0]) * t + (flat ? across * wide : across * 1.5),
    from[1] + (to[1] - from[1]) * t + (flat ? across * 1.5 : across * wide),
  ];
  for (let i = 0; i < turns; i++) {
    const t = i / Math.max(1, turns - 1);
    f.part(ROPE, [limb(at(t, -1), 2.2, at(t, 1), 2.2)], { light: 1, shade: 1 });
    for (let k = -1; k < 1; k += 5 / wide) {
      const [x, y] = at(t, k);
      f.tint(c(P.lines.gold), limb([x - 1, y + 1.5], 0.5, [x + 1, y - 1.5], 0.5));
    }
  }
  for (let i = 0; i < turns * 3; i++) {
    const [x, y] = at(hash(i, 3, 71), hash(i, 4, 71) * 1.9 - 0.95);
    f.tint(c(P.white), limb([x, y - 4], 1.6, [x + 1, y + 4], 0.5));
  }
}

/** Her, in this pose, or about to leap as she fights; `tied`, with the rope still on. Her feet are at 178. */
function paint(f: Figure, pose: MachiyoiPose | 'plays', tied: boolean): void {
  if (pose === 'sits' || pose === 'rises') {
    const up = pose === 'rises' ? 12 : 0;
    mist(f, 148, 172, 32, 5);
    // The far ear, then the long back, the haunch, the chest.
    ear(
      f,
      [
        [96, 44 - up],
        [110, 24 - up],
        [132, 30 - up],
        [150, 64 - up],
        [160, 108],
        [166, 146],
      ],
      15,
    );
    f.part(
      FAR,
      tube(
        [
          [92, 96 - up],
          [118, 108],
          [140, 136],
          [142, 158],
        ],
        22,
        22,
      ),
      { light: 3, shade: 6 },
    );
    f.orb(FUR, 122, 146, 36, 32, 0.1);
    f.part(FUR, [oval(128, 172, 27, 8)], { light: 2, shade: 3 });
    f.part(
      FUR,
      tube(
        [
          [82, 74 - up],
          [82, 104 - up / 2],
          [86, 140],
        ],
        21,
        28,
      ),
      { light: 4, shade: 8 },
    );
    // Forelegs, together, as one sits to wait for somebody.
    f.part(
      FAR,
      tube(
        [
          [100, 138],
          [102, 168],
        ],
        10,
        10,
      ),
      { light: 1, shade: 3 },
    );
    f.part(
      FUR,
      tube(
        [
          [78, 138],
          [76, 168],
        ],
        11,
        11,
      ),
      { light: 2, shade: 4 },
    );
    f.part(FUR, [oval(72, 173, 15, 7)], { light: 2, shade: 2 });
    f.part(FAR, [oval(100, 174, 13, 6)], { light: 1, shade: 2 });
    // The ruff, in tongues, and the fur of the haunch.
    for (let i = 0; i < 26; i++) {
      const [u, v] = [hash(i, 1, 9), hash(i, 2, 9)];
      const [px, py] = [64 + u * 38, 88 - up + v * 42];
      f.tint(c(i % 3 === 0 ? P.snow[1] : P.white), limb([px, py], 1.7, [px - 1, py + 8], 0.5));
    }
    for (let i = 0; i < 18; i++) {
      const [px, py] = [110 + hash(i, 3, 9) * 38, 126 + hash(i, 4, 9) * 36];
      f.tint(c(P.snow[1]), limb([px, py], 1.2, [px + 5, py + 4], 0.5));
    }
    if (tied) rope(f, [88, 144], [88, 165], 4, 24);
    ear(
      f,
      [
        [66, 44 - up],
        [54, 24 - up],
        [34, 28 - up],
        [21, 62 - up],
        [18, 110],
        [22, 150],
      ],
      17,
    );
    head(f, 80, 84 - up, true);
    return;
  }
  if (pose === 'plays') {
    mist(f, 166, 150, 22, 8);
    // Her back up, her chest to the ground: the way one asks to be chased.
    ear(
      f,
      [
        [78, 92],
        [96, 72],
        [122, 74],
        [146, 96],
        [158, 124],
      ],
      12,
    );
    f.part(
      FAR,
      tube(
        [
          [72, 138],
          [112, 120],
          [146, 128],
        ],
        21,
        27,
      ),
      { light: 3, shade: 6 },
    );
    f.orb(FUR, 140, 136, 37, 33, 0.1);
    f.part(
      FUR,
      tube(
        [
          [150, 150],
          [158, 170],
        ],
        13,
        9,
      ),
      { light: 1, shade: 3 },
    );
    f.part(FUR, [oval(150, 174, 22, 7)], { light: 2, shade: 3 });
    for (let i = 0; i < 20; i++) {
      const [px, py] = [116 + hash(i, 3, 9) * 48, 114 + hash(i, 4, 9) * 38];
      f.tint(c(P.snow[1]), limb([px, py], 1.2, [px + 6, py + 3], 0.5));
    }
    f.part(
      FUR,
      tube(
        [
          [62, 130],
          [84, 146],
          [104, 148],
        ],
        22,
        21,
      ),
      { light: 4, shade: 7 },
    );
    f.part(
      FAR,
      tube(
        [
          [86, 158],
          [62, 172],
        ],
        9,
        7,
      ),
      { light: 1, shade: 2 },
    );
    f.part(
      FUR,
      tube(
        [
          [92, 164],
          [40, 174],
        ],
        10,
        7,
      ),
      { light: 2, shade: 2 },
    );
    if (tied) rope(f, [66, 169], [86, 166], 4, 10, false);
    ear(
      f,
      [
        [40, 92],
        [30, 74],
        [14, 82],
        [8, 112],
        [12, 146],
      ],
      11,
    );
    head(f, 54, 134, true);
    return;
  }
  const awake = pose === 'lies';
  const chin = awake ? 160 : 174;
  mist(f, 160, 172, 24, 8);
  f.part(
    FAR,
    tube(
      [
        [78, 148],
        [116, 138],
        [150, 150],
      ],
      20,
      25,
    ),
    { light: 3, shade: 6 },
  );
  f.orb(FUR, 138, 152, 36, 27, 0.1);
  for (let i = 0; i < 20; i++) {
    const [px, py] = [114 + hash(i, 3, 9) * 48, 134 + hash(i, 4, 9) * 34];
    f.tint(c(P.snow[1]), limb([px, py], 1.2, [px + 6, py + 3], 0.5));
  }
  f.part(
    FUR,
    tube(
      [
        [64, 156],
        [100, 154],
      ],
      20,
      22,
    ),
    { light: 4, shade: 6 },
  );
  f.part(FUR, [oval(146, 174, 24, 7)], { light: 2, shade: 3 });
  ear(
    f,
    [
      [70, chin - 40],
      [84, chin - 50],
      [106, 128],
      [122, 146],
      [130, 168],
    ],
    12,
  );
  f.part(
    FUR,
    tube(
      [
        [96, 169],
        [40, 173],
      ],
      9,
      7,
    ),
    { light: 2, shade: 2 },
  );
  if (tied) rope(f, [82, 170], [101, 169], 4, 8, false);
  ear(
    f,
    [
      [40, chin - 40],
      [28, chin - 50],
      [14, chin - 34],
      [11, chin - 8],
      [16, 169],
    ],
    10,
  );
  head(f, 54, chin, awake);
}

/** On the map: a pose a column, and a row with the rope, then one without; twice, for the game counts four. */
export function machiyoiSheet(): Bitmap {
  const size = MACHIYOI_SIZE;
  const sheet = createBitmap(4 * size, 4 * size);
  for (const [row, tied] of [true, false, true, false].entries())
    for (const [column, pose] of MACHIYOI_POSES.entries()) {
      const f = new Figure(size, size, c(P.ink));
      paint(f, pose, tied);
      blit(sheet, f.outline().image, column * size, row * size);
    }
  return sheet;
}

/** In battle, she faces us; from behind, nobody ever sees her. */
export function machiyoiFights(): Bitmap {
  const size = MACHIYOI_FIGHTS;
  const sheet = createBitmap(2 * size, size);
  const f = new Figure(size, size, c(P.ink), false, { zoom: 2 / 3, x: -4, y: 0 });
  paint(f, 'plays', true);
  const { image } = f.outline();
  for (const column of [0, 1]) blit(sheet, image, column * size, 0);
  return sheet;
}
