/** What lies on the bottom of the sea (docs/year-6.md, step 4), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly, type Shape } from '../figure';
import { hash, noise } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp } from '../sculpt';
import { TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
/** Wood that has been under the sea longer than anyone remembers. */
const DROWNED = ramp(P.ink, P.wood[0], P.stone[1], P.stone[2]);
const BONE = ramp(P.stone[1], P.washi[2], P.washi[1], P.washi[0]);
const RUST = ramp(P.lines.wood, P.autumn[0], P.wood[1], P.wood[2]);

/** Weed that stood in the water, and stands still, dry as paper: `kind` 0 is tall, 2 is a stump of it. */
export function kelp(kind: 0 | 1 | 2): Bitmap {
  const [w, h] = (
    [
      [56, 104],
      [56, 84],
      [48, 52],
    ] as const
  )[kind];
  const f = new Figure(w, h, c(P.lines.wood));
  const stalk = ramp(P.lines.wood, P.tea[0], P.tea[1]);
  const blades = [
    ramp(P.wood[0], P.tea[0], P.tea[1], P.tea[2]),
    ramp(P.wood[0], P.wood[0], P.tea[0], P.tea[1]),
    ramp(P.wood[0], P.straw[0], P.straw[1], P.straw[2]),
  ];
  const stems = kind === 2 ? 3 : 4;
  for (let i = 0; i < stems; i++) {
    const x0 = 12 + (i * (w - 24)) / (stems - 1);
    const top = 6 + hash(i, kind, 610) * h * 0.3;
    const lean = (hash(i, kind, 611) - 0.5) * 16;
    const at = (t: number): readonly [number, number] => [
      x0 + lean * t + Math.sin(t * 7 + i) * 2.4,
      h - 2 - (h - 2 - top) * t,
    ];
    for (let s = 0; s < 6; s++)
      f.part(stalk, [limb(at(s / 6), 1.7, at((s + 1) / 6), 1.4)], { light: 0, shade: 1 });
    const count = Math.round((h - top) / 11);
    for (let s = 1; s <= count; s++) {
      const [bx, by] = at(s / count);
      const side = (s + i) % 2 === 0 ? 1 : -1;
      // Each blade hangs: nothing holds it up any more.
      const colors = blades[Math.floor(hash(s, i, 612) * 3)] ?? stalk;
      f.part(
        colors,
        [
          limb([bx, by], 2.4, [bx + side * 7, by + 5], 2.8),
          limb([bx + side * 7, by + 5], 2.8, [bx + side * 9, by + 13], 0.8),
        ],
        { light: 1, shade: 1 },
      );
    }
  }
  return f.outline().image;
}

/** A fishing boat lying on her side, planks gone, someone's name washed off her bow. */
export function wreck(): Bitmap {
  const f = new Figure(136, 82, INK);
  // Her ribs, seen where the planks are gone.
  for (const [x, up] of [
    [52, 20],
    [68, 14],
    [84, 16],
    [100, 24],
  ] as const)
    f.part(DROWNED, [limb([x, 76], 3, [x + 5, up], 1.8)], { light: 1, shade: 1 });
  const hull = poly(
    [4, 38],
    [18, 34],
    [40, 52],
    [110, 56],
    [130, 40],
    [126, 70],
    [108, 80],
    [26, 80],
    [10, 66],
  );
  f.part(ramp(P.ink, P.wood[0], P.wood[1], P.wood[2]), [hull], { light: 2, shade: 6 });
  for (const y of [60, 67, 74])
    f.tint(
      c(P.wood[0]),
      both(hull, (x, v) => Math.abs(v - y - Math.sin(x / 38) * 2) < 0.7),
    );
  // A hole one could sit in, the dark behind.
  f.part([INK, INK, c(P.hairInk[1])], [both(hull, oval(74, 68, 13, 8))], { light: 0, shade: 0 });
  f.part(DROWNED, [limb([66, 62], 1.6, [70, 76], 1.2)], { light: 0, shade: 0 });
  // Her mast, lying across.
  f.part(TIMBER, [limb([34, 56], 3.4, [94, 6], 2.2), limb([66, 20], 1.6, [88, 28], 1.4)], {
    light: 1,
    shade: 2,
  });
  f.tint(
    c(P.vermilion[0]),
    both(hull, (x, y) => y < 52 && y > 47 + (x > 60 ? 6 : 0) && x < 40),
  );
  f.fill((x, y) => {
    if (!f.opaque(x, y)) return null;
    const n = noise(x, y, 7, 613);
    if (y > 58 && n > 0.72) return c(P.washi[1]);
    return n < 0.24 && y > 34 ? c(P.tea[0]) : null;
  });
  return f.outline().image;
}

/** An anchor as tall as a child, one arm in the mud. */
export function anchor(): Bitmap {
  const f = new Figure(48, 60, INK);
  f.part(RUST, [both(oval(26, 8, 6, 6), not(oval(26, 8, 3, 3)))], { light: 1, shade: 1 });
  f.part(RUST, [limb([26, 13], 2.6, [20, 48], 3.4), limb([15, 18], 2, [36, 22], 2)], {
    light: 1,
    shade: 2,
  });
  f.part(
    RUST,
    [
      limb([20, 50], 3.4, [6, 42], 2.6),
      limb([20, 50], 3.4, [36, 46], 2.6),
      poly([1, 44], [7, 34], [11, 43]),
      poly([32, 45], [40, 36], [42, 49]),
    ],
    { light: 1, shade: 2 },
  );
  f.part(ramp(P.wood[0], P.earth[0], P.earth[1]), [both(oval(20, 58, 18, 7), (_x, y) => y < 59)], {
    light: 1,
    shade: 1,
  });
  for (const [x, y] of [
    [27, 16],
    [30, 20],
    [28, 25],
    [32, 30],
    [31, 35],
  ] as const)
    f.part(RUST, [both(oval(x + 7, y + 6, 2.6, 2), not(oval(x + 7, y + 6, 1, 0.8)))], {
      light: 0,
      shade: 0,
    });
  return f.outline().image;
}

/** The ribs of something larger than any boat of the port, white in the mud. */
export function ribs(): Bitmap {
  const f = new Figure(108, 66, INK);
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 20;
    const top = 8 + Math.abs(i - 1.6) * 6;
    f.part(
      BONE,
      [
        limb([x, 64], 3, [x - 5, (64 + top) / 2], 3),
        limb([x - 5, (64 + top) / 2], 3, [x + 4, top + 4], 2.2),
        limb([x + 4, top + 4], 2.2, [x + 13, top], 1.1),
      ],
      { light: 1, shade: 2 },
    );
  }
  f.part(BONE, [limb([6, 60], 3.4, [100, 62], 2.4)], { light: 1, shade: 2 });
  return f.outline().image;
}

/** Old nets, left where the last tide dropped them, over a stake; glass floats still in. */
export function deadNets(): Bitmap {
  const f = new Figure(98, 44, INK);
  f.part(TIMBER, [limb([24, 42], 2, [28, 3], 1.6), limb([72, 42], 2, [68, 10], 1.6)], {
    light: 1,
    shade: 1,
  });
  f.outline();
  const heap: Shape = (x, y) =>
    y > 42 - 24 * Math.exp(-(((x - 28) / 22) ** 2)) - 17 * Math.exp(-(((x - 68) / 18) ** 2)) - 5 &&
    x > 3 &&
    x < 95 &&
    y < 43;
  f.fill((x, y) => {
    if (!heap(x, y)) return null;
    if ((x + y) % 5 === 0 || (x - y + 600) % 5 === 0)
      return c(noise(x, y, 9, 614) > 0.5 ? P.washi[2] : P.earth[0]);
    return noise(x, y, 6, 615) > 0.42 ? c(P.wood[0]) : null;
  });
  const glass = ramp(P.lines.water, P.water[0], P.water[1], P.water[2]);
  for (const [x, y] of [
    [14, 37],
    [47, 38],
    [85, 38],
  ] as const)
    f.part(glass, [oval(x, y, 4.4, 4.4)], { light: 1, shade: 1 });
  return f.image;
}

/** A shell older than the school, open on nothing. */
export function giantShell(): Bitmap {
  const f = new Figure(62, 46, INK);
  const shell = ramp(P.rose[0], P.earth[1], P.washi[1], P.washi[0]);
  f.part(shell, [both(oval(31, 40, 29, 34), (_x, y) => y < 34)], { light: 2, shade: 3 });
  for (let i = -3; i <= 3; i++)
    f.tint(c(P.earth[0]), limb([31 + i * 2, 33], 0.6, [31 + i * 8.4, 9 + i * i * 1.4], 0.9));
  f.part(ramp(P.ink, P.rose[0], P.rose[1]), [oval(31, 35, 25, 5)], { light: 0, shade: 0 });
  f.part(shell, [both(oval(31, 35, 28, 10), (_x, y) => y > 36)], { light: 1, shade: 2 });
  f.fill((x, y) => (f.opaque(x, y) && y > 30 && noise(x, y, 5, 616) > 0.7 ? c(P.tea[0]) : null));
  return f.outline().image;
}

/** Across the crack: the mast someone has to lay there. Five tiles, seen from above. */
export function mastBridge(): Bitmap {
  const f = new Figure(60, 176, INK);
  for (const x of [18, 41])
    f.part(TIMBER, [limb([x, 4], 6, [x + (x < 30 ? 1 : -1), 172], 7)], { light: 2, shade: 3 });
  for (let i = 0; i < 9; i++) {
    const y = 14 + i * 18.4;
    const lean = (hash(i, 1, 617) - 0.5) * 5;
    f.part(
      ramp(P.wood[0], P.wood[1], P.wood[3], P.earth[3]),
      [limb([5, y + lean], 3.6, [54, y - lean], 3.6)],
      { light: 1, shade: 2 },
    );
    f.tint(c(P.washi[1]), oval(18, y + lean * 0.5, 3, 1.4), oval(41, y - lean * 0.5, 3, 1.4));
  }
  return f.outline().image;
}

/** Nothing laid across yet: a little dust that slides in. */
export function openCrack(): Bitmap {
  const f = new Figure(64, 20, INK);
  f.fill((x, y) => (hash(x, y, 618) > 0.93 && y > 8 ? c(P.earth[2]) : null));
  return f.image;
}
