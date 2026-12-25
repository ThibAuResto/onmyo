/**
 * Year 2's creatures of the rice fields as they stand in battle, on the frames
 * of fighters.ts (docs/bestiary.md).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, limb, not, oval, poly, twins, type Figure, type Shape } from './figure';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

type Painter = (scene: { readonly f: Figure; readonly back: boolean }) => void;

const c = parseHex;
const INK = c(P.ink);
const FLAT = { light: 0, shade: 0, line: false } as const;

export const tadoro: Painter = ({ f, back }) => {
  const mud = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
  const wet = ramp(P.ink, P.wood[0], P.wood[0], P.wood[1]);
  const rice = ramp(P.green[0], P.green[1], P.green[2], P.green[4]);
  // The puddle it stands in.
  f.part(wet, [oval(48, 87, 39, 7), oval(20, 88, 14, 4.6), oval(78, 89, 13, 4)], { shade: 1 });
  // Young rice: blades that arch out of its head.
  for (const [x, tx, ty, w] of [
    [38, 14, 22, 2.6],
    [58, 83, 20, 2.6],
    [42, 28, 8, 2.8],
    [54, 68, 7, 2.8],
    [48, 47, 2, 3],
  ] as const) {
    const bend = (x + tx) / 2 + (tx < 48 ? 3 : -3);
    f.part(
      rice,
      [
        limb([x, 36], w, [bend, (36 + ty) / 2 - 3], w),
        limb([bend, (36 + ty) / 2 - 3], w, [tx, ty], 0.4),
      ],
      {
        light: 1,
        shade: 1,
      },
    );
  }
  f.orb(mud, 48, 60, 33, 28);
  // Mud runs down in lobes, and gathers at the foot.
  f.part(
    mud,
    [
      limb([22, 74], 6, [17, 85], 5),
      limb([74, 74], 6, [79, 85], 5),
      limb([40, 80], 6, [38, 87], 4.4),
      limb([60, 80], 6, [62, 88], 4.4),
    ],
    { light: 0, shade: 2, line: false },
  );
  f.part(mud, [oval(48, 34, 15, 6), oval(37, 37, 8, 5), oval(60, 37, 8, 5)], {
    light: 1,
    shade: 1,
  });
  if (!back) {
    // Open hands, held out: it asks.
    for (const m of [-1, 1]) {
      const x = (d: number): number => 48 + m * d;
      f.part(mud, [limb([x(28), 62], 6, [x(39), 68], 5), oval(x(41), 68, 6.4, 5)], {
        light: 1,
        shade: 2,
      });
      f.tint(c(P.wood[2]), oval(x(41), 66.4, 4, 2.2));
      // A heavy brow over a tired, kind eye.
      f.part(ramp(P.wood[0], P.washi[2], P.washi[1], P.washi[0]), [oval(x(12), 55, 7, 6)], {
        shade: 1,
      });
      f.tint(INK, oval(x(11), 55, 4, 4.8));
      f.tint(c(P.white), oval(x(11) - 1.4, 52.8, 1.5, 1.6));
      f.part(mud, [limb([x(4), 46], 2.6, [x(21), 51], 3)], { light: 1, shade: 0 });
      f.tint(c(P.wood[0]), limb([x(8), 63.4], 0.6, [x(15), 62.6], 0.6));
    }
    f.part([INK, INK, INK], [oval(48, 70, 4.4, 3.4)], FLAT);
    f.tint(c(P.vermilion[0]), oval(48, 71.6, 2.6, 1.4));
  } else {
    f.tint(c(P.wood[0]), limb([34, 50], 0.8, [30, 66], 0.8), limb([60, 48], 0.8, [66, 62], 0.8));
  }
  // Straw and a pebble caught in it.
  f.tint(
    c(P.gold[1]),
    limb([68, 44], 0.7, [76, 50], 0.6),
    limb([71, 43], 0.7, [70, 51], 0.6),
    limb([24, 72], 0.7, [32, 76], 0.6),
  );
  f.part(ramp(P.stone[0], P.stone[1], P.stone[2]), [oval(64, 78, 4, 2.8)], { shade: 1 });
  f.outline();
  f.dots(
    c(P.water[2]),
    [20, 86],
    [21, 86],
    [22, 86],
    [72, 90],
    [73, 90],
    [48, 91],
    [49, 91],
    [50, 91],
  );
};

export const teruga: Painter = ({ f, back }) => {
  const skin = ramp(P.lines.water, P.green[0], P.green[1], P.green[2]);
  const pale = ramp(P.green[0], P.green[2], P.green[3], P.green[4]);
  const moon = ramp(P.lines.gold, P.gold[1], P.gold[0], P.white);
  const toes = (x: number, m: number): Shape =>
    poly(
      [x - m * 5, 86],
      [x + m * 5, 85],
      [x + m * 13, 91],
      [x + m * 7, 90],
      [x + m * 4, 93.6],
      [x, 90.6],
      [x - m * 5, 93],
      [x - m * 6, 89],
    );
  // Hind legs, folded.
  for (const m of [-1, 1]) {
    const x = (d: number): number => 48 + m * d;
    f.part(skin, [oval(x(29), 72, 12, 15, -m * 0.35)], { light: 2, shade: 3 });
    f.part(pale, [toes(x(30), m)], { light: 1, shade: 1 });
  }
  f.orb(skin, 48, 66, 27, 22);
  if (!back) {
    // Front legs, set in front of the throat.
    f.part(ramp(P.green[1], P.washi[2], P.washi[1], P.washi[0]), [oval(48, 74, 19, 13)], {
      light: 0,
      shade: 2,
    });
  } else {
    // A constellation on its back.
    const stars = [
      [36, 56],
      [46, 62],
      [58, 58],
      [62, 70],
      [42, 76],
    ] as const;
    stars.forEach(([x, y], i) => {
      const next = stars[i + 1];
      if (next !== undefined) f.tint(c(P.green[2]), limb([x, y], 0.5, [next[0], next[1]], 0.5));
    });
    for (const [x, y] of stars) f.tint(c(P.gold[0]), oval(x, y, 1.9, 1.9));
  }
  // The head, wide, its eyes on top.
  f.part(skin, [twins(48, oval(30, 24, 10, 10))], { light: 2, shade: 2 });
  f.orb(skin, 48, 39, 29, 16);
  if (back) {
    f.outline();
    return;
  }
  for (const m of [-1, 1]) {
    const x = (d: number): number => 48 + m * d;
    f.part(moon, [oval(x(18), 23, 6.6, 6.6)], { light: 0, shade: 1 });
    f.tint(INK, oval(x(18), 23.4, 4.6, 1.8));
    f.tint(c(P.white), oval(x(18) - 2, 21, 1.2, 1.2));
    f.tint(c(P.green[3]), oval(x(20), 41, 3.4, 1.8));
  }
  // The throat, full: the moon lies on the water there, and ripples cross it.
  f.part(moon, [oval(48, 62, 19, 16)], { light: 2, shade: 3 });
  f.tint(c(P.white), oval(45, 58, 11, 9));
  f.tint(c(P.gold[0]), both(oval(48, 62, 13, 11), not(oval(44, 59, 12.6, 10.6))));
  for (const [y, w] of [
    [66, 11],
    [70, 14],
    [74, 9],
  ] as const)
    f.tint(
      c(P.water[2]),
      limb([48 - w, y], 0.7, [48 - 3, y], 0.6),
      limb([48 + 2, y], 0.6, [48 + w, y], 0.7),
    );
  f.tint(
    INK,
    limb([22, 43], 0.8, [34, 47.6], 0.8),
    limb([34, 47.6], 0.8, [62, 47.6], 0.8),
    limb([62, 47.6], 0.8, [74, 43], 0.8),
    oval(44, 38, 0.9, 0.8),
    oval(52, 38, 0.9, 0.8),
  );
  for (const m of [-1, 1]) {
    const x = (d: number): number => 48 + m * d;
    f.part(skin, [limb([x(21), 68], 4.4, [x(18), 85], 3.4)], { light: 1, shade: 2 });
    f.part(pale, [toes(x(16), -m)], { light: 1, shade: 1 });
  }
  f.outline();
  // It shines a little round it.
  f.dots(c(P.gold[0]), [8, 52], [10, 40], [87, 50], [84, 38], [48, 12], [6, 64], [90, 62]).dots(
    c(P.white),
    [9, 46],
    [86, 44],
  );
};

export const tsuzumo: Painter = ({ f, back }) => {
  const fur = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
  const dark = ramp(P.ink, P.wood[0], P.wood[0], P.wood[1]);
  const skin = ramp(P.lines.washi, P.washi[2], P.washi[0], P.white);
  const red = ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
  const gold = ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]);
  const tail = (): void => {
    f.part(fur, [limb([62, 80], 7, [80, 70], 11), oval(83, 62, 11, 12, 0.3)], {
      light: 2,
      shade: 3,
    });
    f.part(dark, [oval(86, 50, 8, 8, 0.3), poly([79, 48], [90, 38], [94, 54])], {
      light: 1,
      shade: 2,
    });
  };
  if (!back) tail();
  for (const m of [-1, 1]) f.part(dark, [oval(48 + m * 16, 88, 11, 5.4)], { light: 1, shade: 2 });
  f.orb(fur, 48, 66, 28, 24);
  // Ears: round, dark, a pale heart.
  for (const m of [-1, 1]) {
    f.part(
      dark,
      [oval(48 + m * 18, 17, 6.6, 7), poly([48 + m * 11, 18], [48 + m * 22, 7], [48 + m * 25, 20])],
      { light: 1, shade: 2 },
    );
    if (!back) f.part(fur, [oval(48 + m * 18.4, 17.4, 3, 3.6)], { light: 0, shade: 0 });
  }
  if (back) {
    f.orb(fur, 48, 34, 27, 20);
    tail();
    f.part(
      red,
      [
        limb([24, 48], 2, [48, 53], 2),
        limb([72, 48], 2, [48, 53], 2),
        oval(48, 53, 4, 3),
        limb([46, 54], 1.6, [40, 66], 1.4),
        limb([50, 54], 1.6, [55, 67], 1.4),
      ],
      { light: 0, shade: 1 },
    );
    f.outline();
    return;
  }
  // The drum: a taut round belly, its rim laced with the red cord of a *tsuzumi*.
  f.part(red, [oval(48, 69, 21, 19)], { light: 1, shade: 1 });
  f.orb(skin, 48, 69, 18, 16.4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    f.tint(c(P.gold[0]), oval(48 + Math.cos(a) * 19.6, 69 + Math.sin(a) * 17.8, 1.3, 1.3));
  }
  f.tint(c(P.washi[2]), both(oval(48, 69, 10, 9), not(oval(48, 69, 9, 8))));
  // The head: full cheeks, a pale muzzle, eyes shut by the song.
  f.part(fur, [twins(48, poly([25, 30], [13, 42], [21, 42], [18, 50], [36, 52]))], {
    light: 1,
    shade: 2,
  });
  f.orb(fur, 48, 34, 27, 20);
  // Dark cheeks, a pale brow: the winter coat of a tanuki, no mask.
  f.part(
    dark,
    [
      twins(
        48,
        poly([27, 36], [12, 38], [17, 44], [11, 49], [21, 50], [24, 56], [36, 51], [33, 41]),
      ),
    ],
    {
      light: 1,
      shade: 2,
    },
  );
  f.tint(c(P.washi[2]), twins(48, oval(36, 25, 5, 2.6)));
  f.orb(skin, 48, 43, 12, 9);
  f.tint(c(P.wood[3]), poly([44, 15], [48, 30], [52, 15]));
  for (const m of [-1, 1]) {
    const x = (d: number): number => 48 + m * d;
    f.tint(
      INK,
      limb([x(8), 34], 1, [x(12.5), 30.4], 1.2),
      limb([x(12.5), 30.4], 1.2, [x(17), 34], 1),
    );

    f.tint(c(P.vermilion[3]), oval(x(17.6), 39, 2.8, 1.7));
  }
  f.part([INK, INK, INK], [oval(48, 39.6, 3.6, 2.4)], FLAT);
  f.tint(c(P.washi[1]), oval(47, 38.8, 1, 0.7));
  f.tint(INK, poly([42, 44.4], [48, 46], [54, 44.4], [52, 49], [48, 50.4], [44, 49]));
  f.tint(c(P.vermilion[1]), oval(48, 49, 2.6, 1.2));
  // The cord at its neck, with a wooden toggle.
  f.part(red, [limb([28, 50], 1.8, [48, 55], 1.8), limb([68, 50], 1.8, [48, 55], 1.8)], {
    light: 0,
    shade: 1,
  });
  f.part(gold, [oval(48, 55.6, 3.4, 2.6)], { shade: 1 });
  // One hand on the drum, the other up for the next beat.
  f.part(dark, [limb([24, 58], 5.4, [32, 68], 4.6), oval(36, 70, 6, 4.4, 0.4)], {
    light: 1,
    shade: 2,
  });
  f.part(dark, [limb([72, 58], 5.4, [84, 46], 4.6), oval(86, 42, 5.6, 5)], { light: 1, shade: 2 });
  f.outline();
  // The beat goes out in the air.
  for (const [r, color] of [
    [12, P.water[2]],
    [17, P.water[1]],
  ] as const)
    for (let a = -0.6; a <= 0.6; a += 0.05)
      f.dots(c(color), [23 - Math.cos(a) * r, 70 + Math.sin(a) * r]);
};

const NIGHT = ramp(P.hairInk[0], P.hairInk[1], P.hairInk[2], P.hairInk[3]);
const ASH = ramp(P.hairInk[0], P.hairInk[3], P.stone[2], P.stone[3]);

/** Okuro, 128×128: he stands over us, thin, his head low, and his eyes send the lanterns back. */
export const okuro: Painter = ({ f, back }) => {
  const tail = (): void => {
    f.part(NIGHT, [limb([88, 84], 5, [104, 92], 9), limb([104, 92], 9, [112, 108], 5)], {
      light: 2,
      shade: 4,
    });
    f.part(ASH, [limb([111, 104], 5, [114, 116], 2)], { light: 1, shade: 2 });
  };
  const leg = (x: number, foot: number, y: number, r: number): void => {
    f.part(NIGHT, [limb([x, 78], r + 2, [x + foot * 0.4, 98], r - 1)], { light: 2, shade: 3 });
    f.part(NIGHT, [limb([x + foot * 0.4, 98], r - 1, [x + foot, y - 3], r - 2)], {
      light: 1,
      shade: 2,
    });
    f.part(ASH, [oval(x + foot, y, r + 1.5, 4)], { light: 1, shade: 2 });
    f.tint(INK, limb([x + foot - 2, y + 1], 0.5, [x + foot - 2, y + 4], 0.5));
    f.tint(INK, limb([x + foot + 2, y + 1], 0.5, [x + foot + 2, y + 4], 0.5));
  };
  if (!back) tail();
  // The hind legs, then the body, lean, and the ruff of the shoulders.
  leg(84, 3, 116, 6);
  leg(44, -3, 116, 6);
  f.orb(NIGHT, 64, 80, 27, 20);
  const spikes = (y: number, n: number, reach: number, colors: typeof NIGHT): void => {
    f.part(
      colors,
      Array.from({ length: n }, (_, i) => {
        const a = Math.PI * (1.02 + (i / (n - 1)) * 0.96);
        const r = reach + (i % 2) * 5;
        const foot = (d: number): readonly [number, number] => [
          64 + Math.cos(a + d) * (reach - 12),
          y + Math.sin(a + d) * (reach - 14) * 0.8,
        ];
        return poly(foot(-0.17), [64 + Math.cos(a) * r, y + Math.sin(a) * r * 0.8], foot(0.17));
      }),
      { light: 2, shade: 2 },
    );
  };
  spikes(80, 13, 38, NIGHT);
  f.orb(NIGHT, 64, 74, 27, 22);
  if (back) {
    // From behind: the hair of the spine, the tail low between the legs.
    for (let i = 0; i < 6; i++)
      f.part(NIGHT, [poly([58, 58 + i * 7], [64, 70 + i * 7], [70, 58 + i * 7])], {
        light: 2,
        shade: 2,
      });
    leg(80, 4, 121, 7);
    leg(48, -4, 121, 7);
    f.part(NIGHT, [limb([64, 88], 6, [70, 104], 9), limb([70, 104], 9, [66, 118], 4)], {
      light: 2,
      shade: 4,
    });
    f.part(ASH, [limb([67, 114], 4.4, [65, 122], 2)], { light: 1, shade: 2 });
  } else {
    leg(78, 2, 121, 7);
    leg(50, -2, 121, 7);
    // The chest: long locks, one over the other.
    f.part(ASH, [poly([48, 62], [80, 62], [76, 82], [70, 78], [64, 96], [58, 78], [52, 82])], {
      light: 2,
      shade: 3,
    });
  }
  // The ears, tall, a nick in one: he is old.
  for (const m of [-1, 1]) {
    const x = (d: number): number => 64 + m * d;
    f.part(
      NIGHT,
      [
        m < 0
          ? poly([x(25), 36], [x(25), 4], [x(5), 24])
          : poly([x(25), 36], [x(25.6), 17], [x(22), 16], [x(25), 4], [x(5), 24]),
      ],
      { light: 2, shade: 3 },
    );
    if (!back)
      f.part([INK, INK, INK], [poly([x(21), 30], [x(21.6), 13], [x(11), 25])], {
        light: 0,
        shade: 0,
      });
    // The cheeks, in long points.
    f.part(
      NIGHT,
      [
        poly(
          [x(18), 28],
          [x(35), 46],
          [x(27), 46],
          [x(31), 57],
          [x(21), 54],
          [x(20), 64],
          [x(6), 56],
        ),
      ],
      { light: 2, shade: 3 },
    );
  }
  f.orb(NIGHT, 64, 38, 24, 20);
  if (back) {
    // The nape: locks that lie down towards the shoulders.
    for (let i = 0; i < 3; i++) {
      const y = 26 + i * 9;
      f.part(
        NIGHT,
        [-15, -5, 5, 15].map((x) => {
          const at = 64 + x * (1 - i * 0.12);
          return poly([at - 6, y], [at + 6, y], [at + x * 0.1, y + 15]);
        }),
        { light: 1, shade: 2 },
      );
    }
  } else {
    // A long muzzle, the brow low over the eyes.
    f.part(ASH, [poly([54, 34], [74, 34], [75, 56], [69, 65], [59, 65], [53, 56])], {
      light: 2,
      shade: 3,
    });
    f.tint(c(P.hairInk[2]), poly([57, 32], [71, 32], [68, 54], [60, 54]));
    f.tint(c(P.hairInk[3]), poly([60, 32], [66, 32], [65, 52], [61, 52]));
    for (const m of [-1, 1]) {
      const x = (d: number): number => 64 + m * d;
      f.tint(INK, poly([x(7), 42], [x(11), 35], [x(21), 30], [x(20), 38], [x(13), 43]));
      f.tint(
        c(P.gold[1]),
        poly([x(9), 41], [x(12), 36.4], [x(19), 32.6], [x(18), 37.6], [x(13), 41.4]),
      );
      f.tint(c(P.gold[0]), oval(x(14), 37.4, 3, 2.4));
      f.tint(INK, oval(x(13), 37.6, 1, 2));
      f.tint(c(P.white), oval(x(15), 36.2, 0.8, 0.8));
      // Whiskers' roots.
      f.dots(INK, [x(7), 54], [x(9), 57], [x(5), 57]);
    }
    f.part([INK, INK, c(P.hairInk[1]), c(P.hairInk[3])], [oval(64, 54, 5.4, 3.8)], {
      light: 1,
      shade: 1,
      line: false,
    });
    // The mouth stays shut: he does not threaten, he waits.
    f.tint(INK, limb([64, 57], 0.6, [64, 61], 0.6), limb([64, 61], 0.6, [55, 60], 0.6));
    f.tint(INK, limb([64, 61], 0.6, [73, 60], 0.6));
  }
  f.outline();
};
