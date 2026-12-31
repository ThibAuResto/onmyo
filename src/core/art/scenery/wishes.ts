/** The bamboo of the wishes (docs/year-6.md, step 5), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, poly, type Point, type Shape } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp, type Ramp } from '../sculpt';

const INK = parseHex(P.ink);
const c = parseHex;
const CANE = ramp(P.green[0], P.green[1], P.green[2], P.meadow[3]);
const cord = ramp(P.lines.washi, P.washi[2], P.washi[1]);
const DRY = ramp(P.tea[0], P.tea[1], P.straw[1], P.straw[2]);
const TILE = 32;
const box = (x: number, y: number, w: number, h: number): Shape =>
  poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
/** One strip each, by who wrote it: Nao, Mio, Yuki, the headmaster, Ren (white), Sora. */
export const STRIPS = 6;
const PAPERS: readonly (readonly [string, string, string])[] = [
  [P.gold[2], P.gold[1], P.gold[0]],
  [P.green[2], P.meadow[3], P.green[4]],
  [P.rose[1], P.rose[2], P.rose[3]],
  [P.indigo[1], P.indigo[2], P.indigo[3]],
  [P.washi[1], P.washi[0], P.white],
  [P.water[1], P.water[2], P.water[2]],
];

/** A cane from its foot to its tip, bent by its own leaves, with its joints. */
function cane(f: Figure, path: readonly Point[], colors: Ramp): void {
  path.slice(1).forEach((to, i) => {
    const from = path[i] ?? to;
    const thick = 3.4 - (i / path.length) * 2;
    f.part(colors, [limb(from, thick, to, thick - 0.4)], { light: 1, shade: 1 });
    f.tint(c(P.green[4]), limb([to[0] - 2, to[1]], 0.6, [to[0] + 2, to[1]], 0.6));
  });
}

/** Leaves in small fans, hanging from a point. */
function fan(f: Figure, [x, y]: Point, seed: number, dry: boolean): void {
  const leafy = dry
    ? [P.tea[0], P.tea[1], P.straw[1]]
    : [P.green[2], P.meadow[3], P.green[4], P.green[4]];
  for (let i = 0; i < 6; i++) {
    const way = i % 2 === 0 ? 1 : -1;
    const long = 11 + hash(seed, i, 641) * 9;
    const color = leafy[Math.floor(hash(seed, i, 642) * leafy.length)] ?? P.green[2];
    const drop = 3 + hash(seed, i, 643) * 8;
    f.part(
      ramp(P.green[0], color, color),
      [
        poly(
          [x, y],
          [x + way * long * 0.45, y + drop * 0.2],
          [x + way * long, y + drop],
          [x + way * long * 0.35, y + drop * 0.7 + 2],
        ),
      ],
      { light: 0, shade: 0 },
    );
  }
}

/** A strip of paper, a wish down its middle; nothing on the white one. */
function strip(f: Figure, x: number, y: number, i: number, tilt = 0): void {
  const [dark, mid, light] = PAPERS[i % PAPERS.length] ?? [P.washi[2], P.washi[1], P.washi[0]];
  f.part(
    ramp(dark, mid, light),
    [poly([x - 4 + tilt, y], [x + 4 + tilt, y], [x + 4 - tilt, y + 27], [x - 4 - tilt, y + 27])],
    { light: 1, shade: 1 },
  );
  if (i === 4) return;
  for (let k = 0; k < 6; k++)
    if (hash(i, k, 644) > 0.2)
      f.tint(INK, box(x - 1 - (hash(i, k, 645) > 0.5 ? 1 : 0), y + 4 + k * 3.4, 2 + (k % 2), 1.6));
}

/** Two canes tied together over six people's wishes. */
export function wishBamboo(): Bitmap {
  const W = STRIPS * TILE;
  const H = 128;
  const f = new Figure(W, H, INK);
  cane(
    f,
    [
      [10, 126],
      [12, 98],
      [18, 70],
      [34, 44],
      [62, 26],
      [98, 18],
      [124, 20],
    ],
    CANE,
  );
  cane(
    f,
    [
      [182, 126],
      [181, 100],
      [175, 72],
      [158, 46],
      [132, 30],
      [100, 24],
      [72, 28],
    ],
    CANE,
  );
  const over: readonly Point[] = [
    [14, 86],
    [20, 64],
    [34, 42],
    [50, 32],
    [68, 22],
    [86, 18],
    [104, 18],
    [122, 20],
    [140, 32],
    [156, 44],
    [172, 64],
    [179, 88],
  ];
  over.forEach((at, i) => {
    fan(f, at, i, false);
    fan(f, [at[0] + 5, at[1] - 7], i + 40, false);
    fan(f, [at[0] - 6, at[1] + 5], i + 60, false);
  });
  // The cord the strips hang from, from one cane to the other.
  const line = (x: number): number => 62 + Math.sin(((x - 14) / 164) * Math.PI) * 9;
  for (let x = 16; x < 176; x += 8)
    f.part(cord, [limb([x, line(x)], 0.9, [x + 8, line(x + 8)], 0.9)], { light: 0, shade: 0 });
  for (let i = 0; i < STRIPS; i++) {
    const x = i * TILE + 16;
    const hung = Math.max(18, Math.min(174, x));
    f.part(cord, [limb([hung, line(hung)], 0.7, [hung, line(hung) + 7], 0.7)], {
      light: 0,
      shade: 0,
    });
    strip(f, hung, line(hung) + 7, i, (hash(i, 2, 646) - 0.5) * 2);
  }
  return f.outline().image;
}

/** The same, thrown to a sea that is not there: it lies at the foot of the quay, its papers still on. */
export function wishBambooDown(): Bitmap {
  const f = new Figure(160, 58, INK);
  cane(
    f,
    [
      [4, 50],
      [34, 46],
      [66, 40],
      [98, 30],
      [128, 22],
      [152, 22],
    ],
    DRY,
  );
  cane(
    f,
    [
      [12, 34],
      [44, 38],
      [78, 42],
      [112, 42],
      [146, 48],
    ],
    DRY,
  );
  const over: readonly Point[] = [
    [58, 34],
    [78, 30],
    [96, 24],
    [112, 20],
    [128, 16],
    [142, 18],
    [104, 36],
    [124, 38],
    [142, 42],
  ];
  over.forEach((at, i) => fan(f, at, i + 80, true));
  // Seven now: the player's own is there too.
  const papers = [
    [30, 28, 3],
    [50, 24, -5],
    [70, 27, 4],
    [88, 21, -3],
    [106, 25, 6],
    [122, 20, -4],
    [140, 24, 3],
  ] as const;
  papers.forEach(([x, y, tilt], i) => strip(f, x, y, i, tilt));
  return f.outline().image;
}
