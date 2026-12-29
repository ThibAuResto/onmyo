/**
 * Year 5's creatures of the cherry valley as they stand in battle, on the frames
 * of fighters.ts (docs/bestiary.md).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import {
  both,
  limb,
  not,
  oval,
  poly,
  type Figure,
  type Lighting,
  type Point,
  type Shape,
} from './figure';
import { hash } from './noise';
import { parseHex, type Rgb } from './pixels';
import { ramp, type Ramp } from './sculpt';

type Painter = (scene: { readonly f: Figure; readonly back: boolean }) => void;

const c = parseHex;
const INK = c(P.ink);

/** The same drawing, smaller, its feet where they were: the top of the screen is near. */
function shrunk(f: Figure, by: number) {
  const [cx, foot] = [64, 122];
  const small =
    (shape: Shape): Shape =>
    (x, y) =>
      shape(cx + (x - cx) / by, foot + (y - foot) / by);
  return {
    part: (colors: Ramp, shapes: readonly Shape[], lighting?: Lighting) =>
      f.part(colors, shapes.map(small), lighting),
    orb: (colors: Ramp, x: number, y: number, rx: number, ry: number, turn?: number) =>
      f.orb(colors, cx + (x - cx) * by, foot + (y - foot) * by, rx * by, ry * by, turn),
    tint: (color: Rgb, ...shapes: readonly Shape[]) => f.tint(color, ...shapes.map(small)),
    outline: () => f.outline(),
  };
}

/** Hanobu: held out flat on the air, thinner than a sheet, petals caught on its skin. */
export const hanobu: Painter = ({ f, back }) => {
  const m = back ? -1 : 1;
  const x = (d: number): number => 48 + m * d;
  const skin = ramp(P.blossom[0], P.blossom[1], P.blossom[2], P.blossom[3]);
  const fur = ramp(P.wood[1], P.wood[2], P.wood[3], P.washi[1]);
  const pale = ramp(P.wood[3], P.washi[2], P.washi[1], P.washi[0]);
  // The tail: a long flat brush, the wind in it.
  f.part(fur, [limb([x(14), 66], 6, [x(28), 78], 8), limb([x(28), 78], 8, [x(40), 72], 3)], {
    light: 2,
    shade: 3,
  });
  // The skin between its four paws.
  const corners: readonly Point[] = [
    [x(-42), 34],
    [x(-20), 30],
    [x(18), 24],
    [x(43), 30],
    [x(38), 48],
    [x(30), 70],
    [x(6), 68],
    [x(-24), 74],
    [x(-34), 56],
  ];
  f.part(skin, [poly(...corners)], { light: 3, shade: 5 });
  // Folds, from the body to the edge, like cloth.
  for (const [ax, ay, bx, by] of [
    [-10, 46, -34, 38],
    [-10, 54, -28, 66],
    [12, 42, 36, 34],
    [12, 54, 28, 64],
  ] as const) {
    f.tint(c(P.blossom[1]), limb([x(ax), ay], 0.6, [x(bx), by], 1.4));
    f.tint(c(P.blossom[4]), limb([x(ax), ay - 2], 0.4, [x(bx), by - 3], 1));
  }
  for (const [px, py] of [
    [-42, 34],
    [43, 30],
    [30, 70],
    [-24, 74],
  ] as const)
    f.part(fur, [oval(x(px), py, 5, 4)], { light: 1, shade: 1 });
  f.orb(fur, x(2), 52, 14, 18, m * 0.25);
  if (!back) f.part(pale, [oval(x(1), 56, 8, 12, m * 0.25)], { light: 1, shade: 2, line: false });
  else for (const dy of [42, 50, 58]) f.tint(c(P.lines.wood), oval(x(2), dy, 6, 1.2));
  // The head, round, too small for the rest.
  for (const d of [-20, -4])
    f.part(fur, [poly([x(d - 5), 30], [x(d + (d < -10 ? -3 : 3)), 15], [x(d + 5), 30])], {
      light: 1,
      shade: 1,
    });
  f.orb(fur, x(-12), 36, 14, 12);
  if (!back) {
    f.part(pale, [oval(x(-13), 41, 9, 6)], { light: 1, shade: 2, line: false });
    for (const d of [-19, -7]) {
      f.part([INK, INK, INK], [oval(x(d), 35, 3.8, 4.4)], { light: 0, shade: 0, line: false });
      f.tint(c(P.white), oval(x(d) - 1.3, 33.4, 1.4, 1.6));
    }
    f.tint(INK, oval(x(-13), 39.4, 1.8, 1.2));
    f.tint(
      INK,
      limb([x(-13), 41], 0.6, [x(-16), 43.4], 0.6),
      limb([x(-13), 41], 0.6, [x(-10), 43.4], 0.6),
    );
  }
  f.outline();
  // Petals: some are on it, some only pass.
  for (let i = 0; i < 9; i++) {
    const [px, py] = [8 + hash(i, 1, 453) * 80, 12 + hash(i, 2, 453) * 72];
    f.part(
      ramp(P.blossom[1], P.blossom[3], P.blossom[4]),
      [oval(px, py, 2.8, 1.7, hash(i, 3, 453) * 3)],
      {
        light: 1,
        shade: 0,
        line: false,
      },
    );
  }
};

/** Oboroga, 128×128: wings like a clouded moon, and its ring. */
export const oboroga: Painter = ({ f: whole, back }) => {
  const f = shrunk(whole, 0.8);
  const wing = ramp(P.stone[1], P.washi[2], P.washi[1], P.washi[0]);
  const low = ramp(P.stone[1], P.stone[2], P.stone[3], P.washi[2]);
  const moon = ramp(P.lines.gold, P.gold[1], P.gold[0], P.white);
  const body = ramp(P.lines.wood, P.wood[3], P.washi[1], P.white);
  for (const m of [-1, 1]) {
    const x = (d: number): number => 64 + m * d;
    // The lower wing, then the upper one over it, its edge in scallops.
    f.part(
      low,
      [poly([x(4), 66], [x(34), 72], [x(40), 88], [x(28), 106], [x(14), 98], [x(5), 84])],
      {
        light: 2,
        shade: 4,
      },
    );
    f.part(low, [oval(x(26), 100, 5, 9, m * -0.3)], { light: 1, shade: 2 });
    f.part(
      wing,
      [
        poly(
          [x(3), 52],
          [x(18), 32],
          [x(42), 18],
          [x(55), 22],
          [x(52), 38],
          [x(55), 50],
          [x(46), 60],
          [x(42), 72],
          [x(28), 72],
          [x(5), 68],
        ),
      ],
      { light: 3, shade: 5 },
    );
    // Veins, then bands of cloud.
    for (const [bx, by] of [
      [50, 26],
      [50, 44],
      [42, 64],
    ] as const)
      f.tint(c(P.washi[2]), limb([x(6), 58], 0.5, [x(bx), by], 0.9));
    f.orb(moon, x(32), 45, 10, 10);
    f.part(
      ramp(P.washi[2], P.washi[2], P.washi[1]),
      [oval(x(35), 50, 12, 3), oval(x(28), 46.6, 7, 1.8)],
      {
        light: 1,
        shade: 0,
        line: false,
      },
    );
    f.tint(c(P.gold[1]), both(oval(x(24), 88, 6, 6), not(oval(x(24), 86, 6, 5.4))));
  }
  f.orb(body, 64, 82, 8, 22);
  for (const dy of [74, 82, 90, 97])
    f.tint(
      c(P.wood[3]),
      both(oval(64, 82, 7.6, 21), (_x, y) => y > dy && y < dy + 2),
    );
  f.orb(body, 64, 58, 12, 11);
  f.orb(body, 64, 44, 10, 9);
  for (const m of [-1, 1]) {
    // Antennae like ferns.
    const tip: Point = [64 + m * 22, 14];
    f.part(ramp(P.lines.wood, P.wood[2], P.wood[3]), [limb([64 + m * 5, 37], 1.4, tip, 1)], {
      light: 0,
      shade: 0,
    });
    for (let i = 1; i < 7; i++) {
      const t = i / 7;
      const [ax, ay] = [64 + m * (5 + 17 * t), 37 - 23 * t];
      f.part(
        ramp(P.wood[2], P.wood[3], P.wood[3]),
        [limb([ax, ay], 0.9, [ax + m * 6, ay + 2], 0.7)],
        {
          light: 0,
          shade: 0,
          line: false,
        },
      );
    }
    if (!back) {
      f.part([INK, INK, INK], [oval(64 + m * 5.4, 44, 3.8, 4.4)], {
        light: 0,
        shade: 0,
        line: false,
      });
      f.tint(
        c(P.gold[0]),
        both(oval(64 + m * 5.4, 44, 3, 3.6), (_x, y) => y > 45),
      );
      f.tint(c(P.white), oval(64 + m * 5.4 - 1.2, 42.4, 1.2, 1.4));
      f.part(body, [limb([64 + m * 6, 64], 2, [64 + m * 12, 72], 1.4)], { light: 1, shade: 1 });
    }
  }
  f.outline();
  // The ring of the veiled moon: beads, worn away by the haze on one side.
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    if (hash(i, 1, 454) < 0.22) continue;
    const r = 57 + (i % 2) * 2;
    f.part(
      ramp(P.gold[1], P.gold[0], P.washi[0]),
      [oval(64 + Math.cos(a) * r, 62 + Math.sin(a) * r, 2.6, 2.2)],
      { light: 1, shade: 1, line: false },
    );
  }
};

/** Madeka, 128×128: leaning over whoever stands there, its wings half open, its beak wide. */
export const madeka: Painter = ({ f: whole, back }) => {
  const f = shrunk(whole, 0.86);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  const down = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
  const quill = ramp(P.ink, P.plum[0], P.plum[1], P.plum[2]);
  const horn = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  // The tail: ribbons that never end.
  for (const [mid, end] of [
    [
      [34, 104],
      [58, 96],
    ],
    [
      [32, 110],
      [52, 118],
    ],
    [
      [24, 112],
      [36, 124],
    ],
  ] as const)
    f.part(
      quill,
      [
        limb([x(12), 90], 6, [x(mid[0]), mid[1]], 4),
        limb([x(mid[0]), mid[1]], 4, [x(end[0]), end[1]], 1),
      ],
      {
        light: 1,
        shade: 2,
      },
    );
  /** A wing: an arm, and its feathers hanging, each apart. */
  const wing = (from: Point, elbow: Point, end: Point, long: number, count: number): void => {
    for (let i = count - 1; i >= 0; i--) {
      const t = i / (count - 1);
      const [ax, ay] = [elbow[0] + (end[0] - elbow[0]) * t, elbow[1] + (end[1] - elbow[1]) * t];
      const reach = long * (0.7 + 0.3 * Math.sin(t * Math.PI));
      f.part(
        i % 2 === 0 ? quill : down,
        [limb([x(ax), ay], 4.6, [x(ax + (end[0] - elbow[0]) * 0.22), ay + reach], 1.6)],
        {
          light: 1,
          shade: 2,
        },
      );
    }
    f.part(
      down,
      [
        limb([x(from[0]), from[1]], 8, [x(elbow[0]), elbow[1]], 7),
        limb([x(elbow[0]), elbow[1]], 7, [x(end[0]), end[1]], 3),
      ],
      {
        light: 2,
        shade: 3,
      },
    );
  };
  wing([4, 72], [-22, 50], [-50, 45], 38, 7);
  for (const [hip, foot] of [
    [-2, -8],
    [12, 14],
  ] as const) {
    f.part(horn, [limb([x(hip), 98], 3, [x(foot), 119], 2)], { light: 1, shade: 1 });
    for (const toe of [-9, 0, 8])
      f.part(horn, [limb([x(foot), 119], 1.8, [x(foot + toe), 124], 1)], { light: 0, shade: 0 });
  }
  f.orb(down, x(6), 82, 20, 22, m * 0.35);
  wing([12, 72], [30, 52], [51, 50], 40, 7);
  // The neck, too long, that comes down towards you.
  f.part(
    down,
    [
      limb([x(2), 70], 10, [x(8), 50], 7),
      limb([x(8), 50], 7, [x(2), 32], 6),
      limb([x(2), 32], 6, [x(-10), 27], 7),
    ],
    { light: 2, shade: 3 },
  );
  for (const [dx, dy] of [
    [0, 80],
    [8, 86],
    [-2, 90],
    [6, 74],
    [12, 80],
  ] as const)
    f.tint(c(P.indigo[2]), oval(x(dx), dy, 3, 1.4));
  // Three feathers up on the nape.
  for (const [dx, dy] of [
    [12, 14],
    [17, 20],
    [18, 27],
  ] as const)
    f.part(quill, [limb([x(0), 26], 3, [x(dx), dy], 1)], { light: 1, shade: 1 });
  if (!back) {
    f.part(horn, [poly([x(-16), 33], [x(-10), 38], [x(-33), 46])], { light: 1, shade: 1 });
    f.part(
      ramp(P.lines.vermilion, P.lines.vermilion, P.vermilion[0]),
      [poly([x(-16), 28], [x(-12), 36], [x(-28), 38])],
      {
        light: 0,
        shade: 0,
      },
    );
    f.part(horn, [poly([x(-14), 20], [x(-15), 30], [x(-42), 33])], { light: 2, shade: 1 });
  }
  f.orb(down, x(-9), 26, 10, 9);
  if (!back) {
    // The eye: a pale ring, nothing in it but the dark.
    f.part(ramp(P.washi[2], P.washi[1], P.washi[0]), [oval(x(-10), 24, 5, 5)], {
      light: 1,
      shade: 1,
    });
    f.tint(INK, oval(x(-10.6), 25.4, 2.6, 2.6));
    // A heavy lid: it has been asking for a long time.
    f.tint(
      c(P.indigo[0]),
      both(oval(x(-10), 24, 5.4, 5.4), (_x, y) => y < 23),
    );
    f.tint(c(P.white), oval(x(-10.6) - 0.6, 24.6, 0.8, 0.8));
  }
  f.outline();
};
