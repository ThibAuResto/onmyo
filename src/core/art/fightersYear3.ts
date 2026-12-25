/**
 * Year 3's creatures of the coast as they stand in battle, on the frames of
 * fighters.ts (docs/bestiary.md).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, limb, oval, poly, type Figure, type Point } from './figure';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

type Painter = (scene: { readonly f: Figure; readonly back: boolean }) => void;

const c = parseHex;
const INK = c(P.ink);

/** Isabi: the lantern leans on its back, larger than it is. */
export const isabi: Painter = ({ f, back }) => {
  const crab = ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[3]);
  const iron = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
  const glass = ramp(P.lines.gold, P.gold[1], P.gold[0], P.washi[0]);
  const legs = (): void => {
    for (const m of [-1, 1])
      for (const [reach, foot] of [
        [36, 86],
        [28, 90],
      ] as const) {
        const knee: Point = [48 + m * (reach - 6), foot - 14];
        f.part(
          crab,
          [limb([48 + m * 14, 74], 4, knee, 3), limb(knee, 3, [48 + m * reach, foot], 1)],
          {
            light: 1,
            shade: 1,
          },
        );
      }
  };
  const lantern = (): void => {
    f.part(iron, [oval(52, 72, 27, 7)], { light: 1, shade: 3 });
    f.orb(glass, 52, 47, 25, 24);
    // The fire inside: one flame, never still.
    f.tint(c(P.vermilion[3]), oval(52, 55, 9, 11), poly([44, 52], [55, 28], [60, 52]));
    f.tint(c(P.vermilion[2]), oval(52, 58, 6, 7), poly([47, 56], [53, 39], [57, 56]));
    f.tint(c(P.gold[0]), oval(52, 60, 3, 4));
    // Its cage.
    for (const d of [-16, 0, 16])
      f.part(
        iron,
        [
          limb([52 + d * 0.8, 25], 1.1, [52 + d * 1.3, 47], 1.1),
          limb([52 + d * 1.3, 47], 1.1, [52 + d, 70], 1.1),
        ],
        { light: 0, shade: 0, line: false },
      );
    f.part(iron, [both(oval(52, 48, 26, 3), (_x, y) => y > 48.4)], {
      light: 0,
      shade: 0,
      line: false,
    });
    f.part(iron, [oval(52, 24, 19, 6), poly([40, 22], [46, 11], [58, 11], [64, 22])], {
      light: 1,
      shade: 3,
    });
    f.part(iron, [both(oval(52, 7, 7, 6), (x, y) => (x - 52) ** 2 + (y - 7) ** 2 > 18)], {
      light: 0,
      shade: 1,
    });
    // Rust and salt.
    f.tint(c(P.hairCopper[2]), oval(41, 73, 4, 1.6), oval(60, 24, 4, 1.4));
    f.tint(c(P.washi[0]), oval(66, 74, 3, 1.2));
  };
  legs();
  lantern();
  if (back) {
    f.outline();
    return;
  }
  const claw = (x: number, y: number, r: number, m: number): void => {
    f.part(crab, [limb([48 + m * 12, 74], 4, [x - m * r * 0.4, y + r * 0.7], 4)], { shade: 1 });
    f.part(
      crab,
      [
        both(
          oval(x, y, r, r * 0.82, -m * 0.5),
          (px, py) =>
            !poly(
              [x - m * r * 0.1, y - r * 0.1],
              [x - m * r * 0.5, y - r * 1.4],
              [x + m * r * 0.4, y - r * 1.3],
            )(px, py),
        ),
      ],
      { light: 2, shade: 3 },
    );
  };
  claw(76, 76, 9, 1);
  // Its face peeps out from under the rim.
  f.orb(crab, 46, 76, 19, 11);
  claw(16, 68, 14, -1);
  for (const x of [38, 54]) {
    f.part(crab, [limb([x, 70], 2.4, [x - 1, 60], 2.6)], { light: 1, shade: 1 });
    f.part([INK, INK, INK], [oval(x - 1, 57, 4.4, 5)], { light: 0, shade: 0 });
    f.tint(c(P.white), oval(x - 2.4, 55, 1.6, 1.8));
    f.tint(c(P.gold[1]), oval(x, 60, 1.6, 0.9));
  }
  f.tint(INK, limb([42, 78], 0.8, [46, 80], 0.8), limb([46, 80], 0.8, [50, 78], 0.8));
  f.tint(c(P.vermilion[3]), oval(34, 77, 3, 1.6), oval(58, 77, 3, 1.6));
  f.outline();
};

/** Tsuyuma: a shell like a head of hydrangea, and the drop that never falls. */
export const tsuyuma: Painter = ({ f, back }) => {
  const skin = ramp(P.sea[0], P.water[1], P.water[2], P.snow[2]);
  const shell = ramp(P.indigo[0], P.indigo[2], P.indigo[3], P.plum[3]);
  const water = ramp(P.sea[0], P.water[0], P.water[1], P.water[2]);
  const horn = (x: number, tip: number, top: number): void => {
    f.part(skin, [limb([x, top + 18], 3, [tip, top], 2.2), oval(tip, top, 4, 4)], {
      light: 1,
      shade: 1,
    });
  };
  // The trail it leaves, and the foot it slides on.
  f.part(water, [oval(50, 90, 42, 4)], { light: 0, shade: 1 });
  f.part(skin, [oval(50, 86, 36, 7), poly([80, 82], [94, 89], [78, 92])], { light: 2, shade: 3 });
  const spiral = (cx: number, cy: number, turns: number, open: number): void => {
    for (let a = 0; a < turns * Math.PI * 2; a += 0.05) {
      const r = 2 + a * open;
      f.tint(INK, oval(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.96, 0.9, 0.9));
    }
  };
  /** Four petals and a heart, along the whorl. */
  const flower = (x: number, y: number, tone: string): void => {
    for (const [dx, dy] of [
      [-2.4, 0],
      [2.4, 0],
      [0, -2.4],
      [0, 2.4],
    ] as const)
      f.tint(c(tone), oval(x + dx, y + dy, 2.1, 2.1));
    f.tint(c(P.white), oval(x, y, 0.9, 0.9));
  };
  const drop = (): void => {
    f.part(water, [oval(85, 57, 5, 5.6), poly([81.4, 54], [84, 43], [88.6, 54])], {
      light: 1,
      shade: 1,
    });
    f.tint(c(P.white), oval(83, 55.6, 1.3, 1.9));
  };
  if (back) {
    horn(38, 32, 14);
    horn(58, 64, 14);
    f.orb(shell, 48, 52, 34, 33);
    spiral(48, 53, 3.4, 1.35);
    for (const [x, y, tone] of [
      [28, 42, P.plum[3]],
      [40, 30, P.water[2]],
      [62, 32, P.plum[3]],
      [70, 50, P.water[2]],
      [62, 70, P.plum[2]],
      [32, 68, P.water[1]],
    ] as const)
      flower(x, y, tone);
    drop();
    f.outline();
    return;
  }
  f.orb(shell, 56, 46, 32, 32);
  spiral(60, 45, 3.2, 1.35);
  for (const [x, y, tone] of [
    [42, 26, P.water[2]],
    [58, 19, P.plum[3]],
    [75, 30, P.water[2]],
    [80, 45, P.plum[3]],
    [72, 64, P.plum[2]],
    [36, 40, P.plum[3]],
  ] as const)
    flower(x, y, tone);
  drop();
  // The head, held high, a little sorry for the weather.
  f.part(skin, [limb([34, 82], 11, [28, 62], 11)], { light: 2, shade: 3 });
  f.orb(skin, 27, 60, 16, 14);
  horn(18, 11, 34);
  horn(33, 37, 33);
  for (const x of [19, 32]) {
    f.part([INK, INK, INK], [oval(x, 60, 3.4, 4.4)], { light: 0, shade: 0, line: false });
    f.tint(c(P.white), oval(x - 1.2, 58.4, 1.3, 1.6));
  }
  f.tint(INK, limb([22, 68], 0.8, [25.5, 69.4], 0.8), limb([25.5, 69.4], 0.8, [29, 68], 0.8));
  f.tint(c(P.rose[3]), oval(14.6, 66, 2.6, 1.6), oval(37, 66, 2.6, 1.6));
  f.outline();
};

/** Hamatsu: the sea wind bent it one way, then the other; it stares. */
export const hamatsu: Painter = ({ f, back }) => {
  const bark = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
  const pine = ramp(P.cedar[0], P.cedar[1], P.cedar[2], P.cedar[3]);
  // From behind, it leans the other way.
  const m = back ? -1 : 1;
  const x = (d: number): number => 48 + m * d;
  /** A flat crown: a few tufts, needles on top. */
  const crown = (cx: number, cy: number, w: number): void => {
    const tufts = [-0.62, -0.2, 0.24, 0.64].map((d, i) =>
      oval(x(cx + d * w), cy - (i === 1 || i === 2 ? 4 : 0), w * 0.42, 8),
    );
    f.part(pine, [oval(x(cx), cy + 2, w, 6.4), ...tufts], { light: 2, shade: 3 });
    for (let i = -3; i <= 3; i++) {
      const nx = cx + (i / 3.6) * w;
      const ny = cy - 3 + Math.abs(i) * 1.1;
      f.tint(
        c(P.cedar[4]),
        limb([x(nx), ny], 0.5, [x(nx - 2.4), ny - 4], 0.4),
        limb([x(nx), ny], 0.5, [x(nx + 2.4), ny - 4], 0.4),
      );
    }
  };
  // Roots, set wide on the sand.
  for (const [to, y] of [
    [-30, 90],
    [-14, 92],
    [13, 92],
    [28, 89],
  ] as const)
    f.part(bark, [limb([x(to * 0.35), 80], 6, [x(to), y], 1.8)], { light: 1, shade: 2 });
  crown(-24, 40, 18);
  f.part(
    bark,
    [
      limb([x(0), 82], 13, [x(-7), 62], 10),
      limb([x(-7), 62], 10, [x(-6), 46], 7),
      limb([x(-6), 46], 7, [x(10), 32], 5),
      limb([x(10), 32], 5, [x(8), 18], 3.4),
      limb([x(-6), 48], 3.6, [x(-22), 42], 2.2),
      limb([x(8), 34], 3.6, [x(26), 33], 2.2),
    ],
    { light: 2, shade: 4 },
  );
  // Plates of bark.
  for (const [dx, y] of [
    [-11, 54],
    [2, 48],
    [-14, 78],
    [9, 76],
    [2, 88],
    [-3, 40],
  ] as const)
    f.tint(c(P.wood[0]), limb([x(dx), y], 0.8, [x(dx + 3), y + 5], 0.6));
  crown(27, 30, 18);
  crown(4, 14, 25);
  // Two cones.
  for (const [dx, y] of [
    [24, 42],
    [-27, 51],
  ] as const) {
    f.part(ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]), [oval(x(dx), y, 3.6, 4.8)], {
      light: 1,
      shade: 1,
    });
    f.tint(
      c(P.wood[0]),
      limb([x(dx - 2.6), y], 0.4, [x(dx + 2.6), y - 1], 0.4),
      limb([x(dx - 2), y + 2.4], 0.4, [x(dx + 2), y + 1.4], 0.4),
    );
  }
  if (!back)
    for (const e of [-13, 3]) {
      // Hollows in the bark, and something gold in them.
      f.tint(c(P.lines.wood), oval(x(e), 68, 6, 6.4, 0.2));
      f.tint(c(P.gold[0]), oval(x(e + 0.4), 68.4, 3.8, 4.4));
      f.tint(INK, oval(x(e + 0.8), 68.4, 1.5, 3.6));
      f.tint(c(P.white), oval(x(e - 0.8), 66.4, 1, 1));
    }
  if (!back) f.tint(c(P.lines.wood), limb([x(-8), 80], 0.9, [x(0), 80], 0.9));
  f.outline();
};
