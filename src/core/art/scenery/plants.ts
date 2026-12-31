/** Trees, bushes and grasses of the island, drawn in code (#235). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { Figure, limb, oval, poly, type Point, type Shape } from '../figure';
import { hash, noise } from '../noise';
import { parseHex, type Bitmap, type Rgb } from '../pixels';
import { ramp, type Ramp } from '../sculpt';

const INK = parseHex(P.ink);
export const BARK = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
/** A tree's own dark line, softer than ink: a forest of ink outlines would be noise. */
const LEAF_LINE = parseHex(P.cedar[0]);
/** The same for red and golden leaves. */
const RUST_LINE = parseHex(P.hairCopper[0]);

const pick = (colors: Ramp, i: number): Rgb =>
  colors[Math.max(0, Math.min(colors.length - 1, Math.floor(i)))] ?? INK;

export type Blob = readonly [x: number, y: number, rx: number, ry: number];

/** Foliage: overlapping balls of leaves, the later ones in front, lit from the top left. */
export function leaves(
  f: Figure,
  blobs: readonly Blob[],
  colors: Ramp,
  seed: number,
  clump = 4,
): void {
  const n = colors.length;
  f.fill((x, y) => {
    let found: Rgb | null = null;
    blobs.forEach(([cx, cy, rx, ry], i) => {
      const u = (x + 0.5 - cx) / rx;
      const v = (y + 0.5 - cy) / ry;
      const ragged = (noise(x, y, 3, seed + i) - 0.5) * 0.34;
      const d = Math.sqrt(u * u + v * v) + ragged;
      if (d > 1) return;
      // Light falls from the top left; each clump of leaves catches it a little differently.
      const lit = 0.5 - u * 0.24 - v * 0.42 + (noise(x, y, clump, seed + 50 + i) - 0.5) * 0.62;
      found = pick(colors, (d > 0.9 && v > -0.2 ? lit - 0.25 : lit) * n);
    });
    return found;
  });
}

function trunk(f: Figure, x: number, top: number, bottom: number, r: number, lean = 0): void {
  f.part(
    BARK,
    [
      limb([x + lean, top], r * 0.8, [x, bottom - r], r),
      poly([x - r, bottom - 6], [x - r - 3.5, bottom], [x + r + 3.5, bottom], [x + r, bottom - 6]),
    ],
    { light: 1, shade: Math.max(1, Math.round(r * 0.7)) },
  );
}

/** Boughs laden with snow: dark under it, white on top. */
export const LADEN = [P.cedar[0], P.cedar[1], P.cedar[2], P.snow[1], P.snow[2], P.snow[3]];

/** New shoots, in summer. */
const SHOOTS = [P.cedar[1], P.cedar[2], P.cedar[3], P.cedar[4], P.meadow[3]];

/** A Japanese cedar: a tall cone of drooping branches. The last variants are young ones, for the edge of a wood. */
export function cedar(
  variant: number,
  kind: 'cedar' | 'larch' | 'snow' | 'fresh' = 'cedar',
): Bitmap {
  const young = variant >= 3;
  const w = young ? 48 : 68;
  const h = [104, 94, 112, 62, 54][variant] ?? 104;
  const f = new Figure(w, h, kind === 'larch' ? RUST_LINE : LEAF_LINE);
  const cx = w / 2;
  // A larch has a cedar's shape, and turns to gold in autumn.
  const colors = ramp(...{ cedar: P.cedar, larch: P.ginkgo, snow: LADEN, fresh: SHOOTS }[kind]);
  trunk(f, cx, h - 22, h - 1, young ? 3 : 4.5);
  const tiers = young ? 5 : 7;
  for (let i = 0; i < tiers; i++) {
    // From the lowest tier up: each one hangs over the one under it.
    const t = i / (tiers - 1);
    const half = young ? 21 - t * 15 : 31 - t * 24;
    const low = h - 9 - t * (h - 32);
    const high = low - (young ? 20 : 30) + t * 6;
    const jag = (x: number): number =>
      Math.abs(((x + variant * 3 + i * 4) % 9) - 4.5) * 1.3 + hash(x >> 1, i, variant + 9) * 2.4;
    f.fill((x, y) => {
      const dx = (x + 0.5 - cx) / half;
      if (Math.abs(dx) >= 1) return null;
      const ceiling = high + Math.abs(dx) ** 1.25 * (low - high) * 0.78;
      const floor = low + 3.5 * (1 - dx * dx) - jag(x);
      if (y < ceiling || y > floor) return null;
      const depth = (y - ceiling) / Math.max(1, floor - ceiling);
      const lit =
        0.78 - depth * 0.52 - dx * 0.2 + (noise(x, y * 0.6, 4, i + variant * 7) - 0.5) * 0.5;
      return pick(colors, lit * colors.length);
    });
  }
  return f.outline().image;
}

/** A pine shaped by the wind: flat pads of needles on a crooked trunk. */
export function pine(snow = false): Bitmap {
  const f = new Figure(92, 100, LEAF_LINE);
  f.part(
    BARK,
    [
      limb([44, 98], 6, [38, 74], 5),
      limb([38, 74], 5, [52, 50], 4),
      limb([52, 50], 4, [44, 26], 3),
      limb([42, 66], 3, [20, 56], 2),
      limb([50, 54], 3, [74, 48], 2),
      poly([38, 92], [32, 99], [57, 99], [50, 92]),
    ],
    { light: 1, shade: 3 },
  );
  const colors = snow
    ? ramp(...LADEN)
    : ramp(P.cedar[0], P.cedar[1], P.green[1], P.green[2], P.meadow[3]);
  const pads: Blob[] = [
    [72, 48, 18, 8],
    [20, 56, 18, 9],
    [58, 36, 20, 9],
    [30, 32, 18, 9],
    [46, 18, 21, 11],
  ];
  for (const [i, pad] of pads.entries()) leaves(f, [pad], colors, 20 + i, 3);
  return f.outline().image;
}

/** A cherry tree, in flower, withered or rusted by autumn. `large` is the old one of the walled garden. */
export function sakura(
  large: boolean,
  season: 'spring' | 'lateSpring' | 'summer' | 'autumn' | 'drought' | 'heldAutumn' = 'spring',
): Bitmap {
  const foliage = {
    spring: P.blossom,
    lateSpring: P.withered,
    summer: GREEN,
    autumn: RUST,
    drought: PARCHED,
    heldAutumn: HELD,
  }[season];
  const s = large ? 1.32 : 1;
  const line = season === 'summer' ? LEAF_LINE : RUST_LINE;
  const f = new Figure(Math.round(96 * s), Math.round(92 * s), line);
  const at = (x: number, y: number): Point => [x * s, y * s];
  f.part(
    BARK,
    [
      limb(at(48, 88), 6 * s, at(46, 64), 5 * s),
      limb(at(46, 66), 4 * s, at(26, 46), 2.4 * s),
      limb(at(47, 64), 4 * s, at(70, 44), 2.4 * s),
      limb(at(47, 64), 3 * s, at(50, 40), 2 * s),
      poly(at(42, 82), at(34, 91.5), at(62, 91.5), at(54, 82)),
    ],
    { light: 1, shade: 3 },
  );
  const blob = (x: number, y: number, rx: number, ry: number): Blob => [
    x * s,
    y * s,
    rx * s,
    ry * s,
  ];
  // Late in spring, the bare boughs show between what is left.
  const crown =
    season === 'lateSpring'
      ? [
          blob(24, 42, 14, 9),
          blob(74, 41, 13, 9),
          blob(35, 25, 14, 10),
          blob(63, 27, 13, 9),
          blob(49, 17, 14, 9),
          blob(49, 42, 11, 7),
        ]
      : [
          blob(24, 44, 20, 16),
          blob(72, 44, 21, 16),
          blob(48, 52, 18, 11),
          blob(34, 26, 21, 17),
          blob(64, 26, 21, 17),
          blob(48, 20, 20, 16),
          blob(48, 38, 22, 15),
        ];
  if (season === 'lateSpring')
    f.part(
      BARK,
      [
        limb(at(26, 46), 2.2 * s, at(15, 30), 1.2 * s),
        limb(at(30, 48), 2 * s, at(35, 24), 1.2 * s),
        limb(at(50, 42), 2 * s, at(48, 14), 1.2 * s),
        limb(at(62, 50), 2 * s, at(64, 24), 1.2 * s),
        limb(at(70, 44), 2 * s, at(84, 32), 1.2 * s),
      ],
      { light: 1, shade: 1 },
    );
  leaves(f, crown, ramp(...foliage), 7, 5);
  f.outline();
  // In year 7, nothing lets go.
  if (season === 'summer' || season === 'heldAutumn') return f.image;
  // Petals that let go.
  const petal = parseHex(foliage[2]);
  for (let i = 0; i < 14; i++)
    f.dots(petal, [Math.floor(hash(i, 1, 3) * 94 * s), Math.floor((66 + hash(i, 2, 3) * 24) * s)]);
  return f.image;
}

/** A small maple, red the whole year round: spirits like its shade. `held`: darker, in year 7. */
export function maple(held = false): Bitmap {
  const f = new Figure(80, 84, RUST_LINE);
  f.part(
    BARK,
    [
      limb([40, 80], 4.6, [40, 56], 4),
      limb([40, 60], 3, [22, 42], 2),
      limb([40, 58], 3, [58, 40], 2),
      poly([35, 76], [29, 83], [51, 83], [45, 76]),
    ],
    { light: 1, shade: 2 },
  );
  leaves(
    f,
    [
      [20, 42, 18, 13],
      [60, 42, 18, 13],
      [40, 48, 16, 9],
      [28, 24, 19, 15],
      [54, 24, 19, 15],
      [40, 18, 17, 13],
      [40, 34, 20, 12],
    ],
    ramp(...(held ? BLOODED : P.autumn)),
    31,
    4,
  );
  return f.outline().image;
}

/** Cherry leaves in autumn: rust more than flame, so a maple still stands out. */
const RUST = [P.hairCopper[0], P.hairCopper[1], P.hairCopper[2], P.hairCopper[3], P.autumn[4]];

/** The same in summer: deep, and nearly blue under the rain. */
const GREEN = [P.cedar[1], P.green[1], P.meadow[0], P.meadow[1], P.meadow[2]];

/** After months without rain: leaves that hang, more straw than green. */
/** The maples of year 7, a shade above its cherry trees. */
const BLOODED = [P.hairAuburn[0], '#631915', '#7c2219', '#97301f', '#b0452e'];
/** Dark red, and dry: the leaves of year 7. */
const HELD = ['#2b1019', '#45161f', '#5c1e26', '#74292e', '#8c3a3a'];
const PARCHED = [P.tea[0], P.tea[1], '#7d8145', P.tea[2], P.straw[2]];

/** A ginkgo in autumn: an upright tree, all gold. */
export function ginkgo(): Bitmap {
  const f = new Figure(84, 106, RUST_LINE);
  f.part(
    BARK,
    [
      limb([42, 102], 5, [42, 66], 4),
      limb([42, 74], 3, [26, 54], 2),
      limb([42, 72], 3, [58, 52], 2),
      poly([37, 97], [30, 105], [54, 105], [47, 97]),
    ],
    { light: 1, shade: 2 },
  );
  leaves(
    f,
    [
      [22, 60, 18, 15],
      [61, 60, 19, 15],
      [42, 66, 18, 11],
      [26, 40, 18, 16],
      [58, 40, 18, 16],
      [42, 21, 16, 17],
      [42, 48, 20, 15],
    ],
    ramp(...P.ginkgo),
    61,
    4,
  );
  return f.outline().image;
}

/** A stand of bamboo. */
export function bamboo(variant: number): Bitmap {
  const f = new Figure(64, 112, parseHex(P.green[0]));
  const cane = ramp(P.green[0], P.green[1], P.green[2], P.meadow[3]);
  const canes = [
    [12, 26],
    [24, 8],
    [36, 18],
    [47, 4],
    [55, 30],
  ] as const;
  for (const [i, [x, top]] of canes.entries()) {
    const lean = (hash(i, variant, 2) - 0.5) * 8;
    const foot = 110 - (i % 2) * 5;
    f.part(cane, [limb([x + lean, top], 2, [x, foot], 2.6)], { light: 1, shade: 1 });
    for (let y = top + 12 + i * 2; y < foot - 4; y += 15) {
      const cx = x + lean * (1 - (y - top) / (foot - top));
      f.tint(parseHex(P.green[4]), limb([cx - 2.4, y], 0.6, [cx + 2.4, y], 0.6));
      f.tint(parseHex(P.green[0]), limb([cx - 2.4, y + 1.2], 0.5, [cx + 2.4, y + 1.2], 0.5));
    }
  }
  const leafy = ramp(P.green[0], P.green[1], P.green[2], P.meadow[3], P.green[4]);
  for (let i = 0; i < 46; i++) {
    const x = 4 + hash(i, 5, variant) * 56;
    const y = 4 + hash(i, 6, variant) ** 1.4 * 62;
    const way = hash(i, 7, variant) > 0.5 ? 1 : -1;
    const long = 8 + hash(i, 8, variant) * 6;
    const tip: Point = [x + way * long, y + 5 + hash(i, 9, variant) * 4];
    f.part(
      [pick(leafy, 0), pick(leafy, 1), pick(leafy, 1 + hash(i, 4, variant) * 4)],
      [poly([x, y], [x + way * long * 0.45, y - 0.6], tip, [x + way * long * 0.35, y + 4])],
      { light: 0, shade: 0 },
    );
  }
  return f.outline().image;
}

const BUSHES = {
  green: [P.cedar[1], P.green[1], P.green[2], P.meadow[2], P.meadow[3]],
  bronze: [P.tea[0], P.tea[1], P.straw[1], P.straw[2], P.ginkgo[2]],
  red: P.autumn,
  snow: LADEN,
  dry: PARCHED,
  held: HELD,
} as const;

export function bush(
  kind: 'plain' | 'azalea' | 'camellia' | 'bronze' | 'red' | 'snow' | 'dry' | 'held',
): Bitmap {
  const turned = kind === 'bronze' || kind === 'red';
  const f = new Figure(36, 30, turned ? RUST_LINE : LEAF_LINE);
  leaves(
    f,
    [
      [11, 19, 10, 9],
      [25, 19, 10, 9],
      [18, 14, 13, 11],
      [18, 22, 14, 7],
    ],
    ramp(...BUSHES[kind === 'plain' || kind === 'azalea' || kind === 'camellia' ? 'green' : kind]),
    kind.length,
    3,
  );
  f.outline();
  if (kind !== 'azalea' && kind !== 'camellia') return f.image;
  const flower =
    kind === 'azalea' ? [P.blossom[1], P.blossom[3]] : [P.vermilion[1], P.vermilion[3]];
  for (let i = 0; i < 9; i++) {
    const x = 6 + Math.floor(hash(i, 1, 77) * 23);
    const y = 6 + Math.floor(hash(i, 2, 77) * 17);
    f.dots(parseHex(flower[0] ?? P.white), [x, y], [x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    f.dots(parseHex(flower[1] ?? P.white), [x, y]);
  }
  return f.image;
}

/** A hydrangea in the rains: its great round heads, each made of small flowers of four petals. */
export function hydrangea(kind: 'blue' | 'plum'): Bitmap {
  const f = new Figure(36, 30, LEAF_LINE);
  leaves(
    f,
    [
      [10, 20, 9, 8],
      [26, 20, 9, 8],
      [18, 15, 14, 11],
      [18, 23, 14, 6],
    ],
    ramp(...BUSHES.green),
    11,
    4,
  );
  const colors =
    kind === 'blue'
      ? ramp(P.indigo[2], P.indigo[3], '#8fa4dc', '#c3d0f2')
      : ramp(P.plum[2], P.plum[3], '#d0a0c8', '#ecd0e4');
  const heads: readonly Point[] = [
    [9, 14],
    [20, 9],
    [29, 16],
    [17, 20],
    [6, 23],
    [27, 24],
  ];
  for (const [i, [cx, cy]] of heads.entries()) {
    const r = i % 3 === 0 ? 4.6 : 5.2;
    f.fill((x, y) => {
      const [u, v] = [(x + 0.5 - cx) / r, (y + 0.5 - cy) / (r * 0.86)];
      if (u * u + v * v > 1) return null;
      // Flowers two pixels wide, each turned its own way.
      const petal = (hash(x >> 1, y >> 1, 81 + i) - 0.5) * 1.5;
      return pick(colors, 2.1 - u * 0.7 - v * 1.4 + petal);
    });
  }
  return f.outline().image;
}

/** Tall grass: whoever walks there wades in it. In autumn, *susuki*, its silver plumes bent by the wind. */
export function reeds(variant: number, kind: 'grass' | 'susuki' = 'grass'): Bitmap {
  const f = new Figure(36, 30, INK);
  const susuki = kind === 'susuki';
  const blades = susuki
    ? ramp(P.tea[1], P.straw[0], P.straw[1], P.straw[2], P.straw[3])
    : ramp(P.meadow[0], P.meadow[1], P.meadow[2], P.meadow[3], P.green[4]);
  for (let i = 0; i < 30; i++) {
    const back = i / 30;
    const x = 2 + hash(i, 1, variant) * 32;
    const foot = 20 + back * 9;
    const tall = 12 + hash(i, 2, variant) * 9;
    const lean = (hash(i, 3, variant) - 0.35) * 9;
    f.fill((px, py) => {
      const t = (foot - py) / tall;
      if (t < 0 || t > 1) return null;
      const at = x + lean * t * t;
      return Math.abs(px - at) < 1.25 - t * 0.8 ? pick(blades, 0.5 + t * 2.6 + back * 1.6) : null;
    });
    if (susuki && i % 4 === 0) {
      // A plume: a stroke that droops the way the blade leans.
      const way = lean < 0 ? -1 : 1;
      const [px, py] = [x + lean, foot - tall];
      f.tint(parseHex(P.washi[1]), limb([px - way, py + 4], 1.1, [px + way * 3, py], 1.3));
      f.tint(parseHex(P.white), limb([px, py + 1], 0.6, [px + way * 4, py - 0.4], 0.7));
    } else if (!susuki && i % 6 === 0)
      f.dots(
        parseHex(P.washi[1]),
        [Math.round(x + lean), Math.round(foot - tall)],
        [Math.round(x + lean), Math.round(foot - tall) + 1],
      );
  }
  return f.image;
}

/** Flowers that lie on the ground: nothing to walk round. */
export function flowers(
  kind: 'bellflower' | 'spiderlily' | 'daisy' | 'fern' | 'bronzeFern' | 'mum',
): Bitmap {
  const f = new Figure(32, 32, INK);
  const stem = parseHex(P.green[1]);
  const leaf = parseHex(P.green[2]);
  if (kind === 'fern' || kind === 'bronzeFern') {
    const [dark, mid, tip] =
      kind === 'fern'
        ? [P.green[1], P.green[2], P.meadow[2]]
        : [P.hairCopper[1], P.hairCopper[2], P.straw[2]];
    const frond = ramp(dark, dark, mid, tip);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.08 + (i / 6) * 0.84);
      f.part(frond, [limb([16, 27], 1.4, [16 + Math.cos(a) * 13, 27 + Math.sin(a) * 13], 0.8)], {
        light: 1,
        shade: 0,
      });
    }
    return f.image;
  }
  const spots: readonly Point[] = [
    [8, 13],
    [20, 9],
    [25, 19],
    [13, 22],
  ];
  for (const [i, [x, y]] of spots.entries()) {
    f.dots(stem, [x, y + 3], [x, y + 4], [x, y + 5], [x, y + 6]).dots(
      leaf,
      [x - 1, y + 5],
      [x + 1, y + 4],
      [x + 2, y + 4],
      [x - 2, y + 5],
    );
    if (kind === 'bellflower')
      f.stamp(x - 2, y - 2, [' b b ', 'bBbBb', ' BwB ', 'bBbBb', '  b  '], {
        b: parseHex(P.indigo[2]),
        B: parseHex(P.indigo[3]),
        w: parseHex(P.white),
      });
    else if (kind === 'spiderlily')
      f.stamp(x - 3, y - 3, ['r  r  r', ' r r r ', '  RrR  ', 'rrrRrrr', '  RrR  ', ' r   r '], {
        r: parseHex(P.vermilion[1]),
        R: parseHex(P.vermilion[2]),
      });
    else if (kind === 'mum')
      f.stamp(x - 2, y - 2, [' yYy ', 'yYwYy', 'YwwwY', 'yYwYy', ' yyy '], {
        y: parseHex(P.ginkgo[1]),
        Y: parseHex(P.ginkgo[2]),
        w: parseHex(P.ginkgo[4]),
      });
    else
      f.stamp(
        x - 2,
        y - 2,
        [' w w ', 'wwyww', ' yYy ', 'wwyww', ' w w '].slice(i % 2 === 0 ? 0 : 1),
        { w: parseHex(P.white), y: parseHex(P.gold[0]), Y: parseHex(P.gold[1]) },
      );
  }
  return f.image;
}

/** Water lilies, on a pond; `faded`, their flower gone and their pads turned. */
export function lilies(faded = false): Bitmap {
  const f = new Figure(32, 32, parseHex(P.green[0]));
  const pad = faded
    ? ramp(P.tea[0], P.tea[1], P.straw[1], P.straw[3])
    : ramp(P.green[0], P.green[1], P.green[2], P.meadow[3]);
  const pads: Shape[] = [oval(10, 12, 6, 4), oval(22, 19, 7, 4.6), oval(9, 25, 4, 2.8)];
  for (const shape of pads) f.part(pad, [shape], { light: 1, shade: 1 });
  f.outline();
  if (faded) return f.image;
  f.stamp(19, 14, ['  p  ', ' pPp ', 'pPwPp', ' ppp '], {
    p: parseHex(P.blossom[1]),
    P: parseHex(P.blossom[3]),
    w: parseHex(P.white),
  });
  return f.image;
}
