/**
 * Year 4's creatures of the pass as they stand in battle, on the frames of
 * fighters.ts (docs/bestiary.md).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, limb, not, oval, poly, type Figure, type Point } from './figure';
import { hash } from './noise';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

type Painter = (scene: { readonly f: Figure; readonly back: boolean }) => void;

const c = parseHex;
const INK = c(P.ink);

/** Taruhi, 128×128: her head held low (the top of the screen is near), every feather an icicle with the day in its tip. */
export const taruhi: Painter = ({ f, back }) => {
  const down = ramp(P.indigo[3], P.snow[1], P.snow[2], P.white);
  const ice = ramp(P.indigo[3], P.snow[0], P.snow[1], P.white);
  const leg = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
  const lit = ramp(P.lines.gold, P.gold[1], P.gold[0], P.washi[0]);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  /** A feather hung from the wing: ice, thin, its end lit. */
  const icicle = (dx: number, top: number, long: number, wide: number, lean = 0): void => {
    const tip: Point = [x(dx + lean), top + long];
    f.part(ice, [poly([x(dx - wide), top], [x(dx + wide), top], tip)], { light: 1, shade: 2 });
    f.tint(
      c(P.gold[0]),
      both(poly([x(dx - wide), top], [x(dx + wide), top], tip), (_x, y) => y > top + long * 0.62),
    );
    f.tint(
      c(P.washi[0]),
      both(poly([x(dx - wide), top], [x(dx + wide), top], tip), (_x, y) => y > top + long * 0.84),
    );
  };
  for (const [hip, knee, foot] of [
    [-6, -8, -4],
    [8, 11, 14],
  ] as const) {
    f.part(
      leg,
      [limb([x(hip), 94], 2.6, [x(knee), 108], 2), limb([x(knee), 108], 2, [x(foot), 121], 1.6)],
      { light: 1, shade: 1 },
    );
    for (const toe of [-8, 0, 7])
      f.part(leg, [limb([x(foot), 121], 1.6, [x(foot + toe), 124.5], 1)], { light: 0, shade: 0 });
  }
  // The far wing, then the near one: an arm, and what hangs from it.
  const wing = (from: Point, elbow: Point, end: Point, lengths: readonly number[]): void => {
    lengths.forEach((long, i) => {
      const t = i / (lengths.length - 1);
      const [ax, ay] = t < 0.5 ? from : elbow;
      const [bx, by] = t < 0.5 ? elbow : end;
      const u = t < 0.5 ? t * 2 : t * 2 - 1;
      icicle(ax + (bx - ax) * u, ay + (by - ay) * u + 2, long, 4.4, (t - 0.3) * 9);
    });
    f.part(
      down,
      [
        limb([x(from[0]), from[1]], 7, [x(elbow[0]), elbow[1]], 6),
        limb([x(elbow[0]), elbow[1]], 6, [x(end[0]), end[1]], 3),
      ],
      { light: 2, shade: 3 },
    );
  };
  wing([-6, 68], [-31, 56], [-52, 62], [18, 25, 31, 34, 30, 22]);
  for (const [dx, long] of [
    [16, 26],
    [22, 30],
    [28, 26],
    [33, 19],
  ] as const)
    icicle(dx, 84, long, 3.6, 5);
  f.orb(down, x(8), 80, 26, 17, m * 0.2);
  wing([8, 70], [33, 58], [54, 66], [20, 28, 34, 36, 31, 22]);
  // The breast, where the light of the day is kept.
  if (!back) {
    f.orb(lit, x(-9), 78, 12, 12);
    f.tint(c(P.white), oval(x(-12), 74, 4, 3.4));
  }
  f.part(
    down,
    [
      limb([x(-10), 70], 8, [x(-20), 60], 5.6),
      limb([x(-20), 60], 5.6, [x(-14), 49], 4.6),
      limb([x(-14), 49], 4.6, [x(-19), 40], 4.4),
    ],
    { light: 2, shade: 3 },
  );
  f.part(
    ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]),
    [poly([x(-24), 37], [x(-24), 44], [x(-45), 46])],
    { light: 1, shade: 1 },
  );
  f.orb(down, x(-20), 40, 8, 7);
  f.tint(
    c(P.vermilion[1]),
    both(oval(x(-20), 40, 7.4, 6.4), (_x, y) => y < 36.4),
  );
  if (!back) {
    f.tint(INK, oval(x(-23), 40.4, 1.8, 2.2));
    f.tint(c(P.white), oval(x(-23.6), 39.6, 0.8, 0.8));
  }
  f.outline();
};

/** Obiko: a ball of fur with its hands round its mouth; what it says comes back a beat late. */
export const obiko: Painter = ({ f, back }) => {
  const fur = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
  const lock = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
  const face = ramp(P.skinTan[0], P.skinTan[1], P.skinTan[2], P.skinTan[3]);
  for (const m of [-1, 1]) f.part(face, [oval(48 + m * 15, 88, 10, 5)], { light: 1, shade: 2 });
  // A mane all round: long locks, then shorter ones over them.
  const ring = (count: number, r: number, long: number, colors: typeof fur, turn: number): void => {
    for (let i = 0; i < count; i++) {
      const a = turn + (i / count) * Math.PI * 2;
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const reach = r + long * (0.7 + hash(i, count, 393) * 0.5);
      f.part(
        colors,
        [
          limb(
            [48 + dx * r * 0.7, 52 + dy * r * 0.7],
            8,
            [48 + dx * reach, 56 + dy * reach * 0.9 + Math.abs(dx) * 5],
            3.4,
          ),
        ],
        { light: 1, shade: 2 },
      );
    }
  };
  ring(17, 27, 12, fur, 0.1);
  f.orb(fur, 48, 52, 31, 30);
  ring(13, 20, 11, lock, 0.3);
  f.part(lock, [oval(48, 50, 21, 20)], { light: 2, shade: 3, line: false });
  if (back) {
    for (let i = 0; i < 16; i++) {
      const [x, y] = [30 + hash(i, 1, 394) * 36, 32 + hash(i, 2, 394) * 36];
      f.tint(c(P.wood[0]), limb([x, y], 0.8, [x + (x - 48) * 0.16, y + 6], 0.5));
    }
    f.outline();
    return;
  }
  for (const m of [-1, 1]) {
    f.part(face, [oval(48 + m * 25, 40, 5, 6)], { light: 1, shade: 1 });
    f.tint(c(P.skinTan[1]), oval(48 + m * 25, 41, 2, 3));
  }
  f.orb(face, 48, 53, 20, 16);
  // A fringe over the brow.
  for (const d of [-14, -7, 0, 7, 14])
    f.part(lock, [limb([48 + d * 0.8, 34], 5, [48 + d * 1.1, 44 - Math.abs(d) * 0.1], 1.2)], {
      light: 1,
      shade: 1,
    });
  for (const m of [-1, 1]) {
    f.part([INK, INK, INK], [oval(48 + m * 9.5, 51, 4.6, 5.4)], {
      light: 0,
      shade: 0,
      line: false,
    });
    f.tint(c(P.white), oval(48 + m * 9.5 - 1.6, 49, 1.8, 2));
    f.tint(
      c(P.gold[1]),
      both(oval(48 + m * 9.5, 51, 4, 4.8), (_x, y) => y > 53.4),
    );
  }
  // The mouth, wide open, in the hollow of its hands.
  f.part(ramp(P.lines.vermilion, P.lines.vermilion, P.vermilion[0]), [oval(48, 65, 6, 6.6)], {
    light: 0,
    shade: 0,
  });
  f.tint(c(P.vermilion[2]), oval(48, 69, 4, 2.4));
  for (const m of [-1, 1]) {
    f.part(fur, [limb([48 + m * 30, 76], 7, [48 + m * 17, 70], 6)], { light: 1, shade: 2 });
    f.part(face, [oval(48 + m * 12.5, 66, 5, 8, m * 0.2)], { light: 1, shade: 2 });
    for (const dy of [-3, 1, 5])
      f.tint(c(P.skinTan[0]), limb([48 + m * 10, 66 + dy], 0.5, [48 + m * 14, 66.6 + dy], 0.5));
  }
  f.outline();
};

/** Yudaki, 128×128: wider than the path, slow, hot stones on its back and steam over them. */
export const yudaki: Painter = ({ f, back }) => {
  const skin = ramp(P.lines.wood, P.wood[0], P.wood[1], P.earth[0]);
  const belly = ramp(P.lines.wood, P.earth[0], P.earth[1], P.earth[3]);
  const rock = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
  const warm = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  const spots = (
    seed: number,
    count: number,
    cx: number,
    cy: number,
    w: number,
    h: number,
  ): void => {
    for (let i = 0; i < count; i++) {
      const [px, py] = [cx + (hash(i, 1, seed) - 0.5) * w, cy + (hash(i, 2, seed) - 0.5) * h];
      f.tint(
        c(P.lines.wood),
        oval(x(px), py, 1.4 + hash(i, 3, seed) * 2.2, 1.2 + hash(i, 4, seed) * 1.2),
      );
    }
  };
  /** A stone the river rounded: it glows underneath only, where it lies on the skin. */
  const stone = (dx: number, cy: number, rx: number, ry: number, colors: typeof rock): void => {
    const shape = oval(x(dx), cy, rx, ry);
    f.orb(colors, x(dx), cy, rx, ry);
    for (const [cut, tone] of [
      [0.5, P.autumn[0]],
      [0.72, P.autumn[2]],
      [0.88, P.autumn[4]],
    ] as const)
      f.tint(
        c(tone),
        both(shape, (px, py) => py > cy + ry * cut + Math.sin(px * 0.7) * 1.2),
      );
  };
  /** Steam, that leans as it goes up. */
  const steam = (dx: number, top: number): void => {
    for (const [ox, oy, r] of [
      [0, 0, 4.6],
      [4, -8, 3.6],
      [1, -15, 2.6],
    ] as const)
      f.part(
        ramp(P.snow[1], P.snow[1], P.snow[2], P.white),
        [oval(x(dx + ox), top + oy, r, r * 0.8)],
        {
          light: 1,
          shade: 1,
          line: false,
        },
      );
  };
  // The tail, flat, behind.
  if (!back)
    f.part(skin, [limb([x(30), 100], 15, [x(50), 92], 10), limb([x(50), 92], 10, [x(60), 82], 4)], {
      light: 2,
      shade: 4,
    });
  for (const dx of [-32, 34])
    f.part(skin, [limb([x(dx * 0.8), 100], 9, [x(dx * 1.24), 113], 7)], { light: 1, shade: 3 });
  f.orb(skin, x(4), 90, 46, 26);
  stone(-22, 66, 15, 10, rock);
  stone(32, 67, 14, 10, rock);
  stone(5, 58, 21, 14, warm);
  stone(8, 43, 13, 9, rock);
  // The back goes over the foot of the stones.
  f.part(skin, [both(oval(x(4), 92, 45, 25), (_x, y) => y > 74)], {
    light: 2,
    shade: 5,
    line: false,
  });
  spots(395, 18, 6, 88, 70, 16);
  if (back) {
    f.part(skin, [limb([x(8), 100], 13, [x(16), 114], 7), limb([x(16), 114], 7, [x(30), 121], 3)], {
      light: 2,
      shade: 3,
    });
    f.outline();
    steam(8, 28);
    return;
  }
  for (const dx of [-40, 26]) {
    f.part(skin, [limb([x(dx * 0.8), 104], 8, [x(dx * 1.1), 117], 7)], { light: 1, shade: 3 });
    for (const toe of [-7, 0, 7])
      f.part(belly, [oval(x(dx * 1.1 + toe), 120, 3.6, 3)], { light: 1, shade: 1 });
  }
  // The head: a flat stone with a very long smile.
  f.orb(skin, x(-14), 100, 37, 19);
  f.part(belly, [both(oval(x(-14), 101, 36, 18), (_x, y) => y > 107)], {
    light: 0,
    shade: 3,
    line: false,
  });
  f.tint(
    INK,
    both(oval(x(-14), 96, 34, 13), not(oval(x(-14), 94.6, 34, 13)), (_x, y) => y > 101),
  );
  spots(396, 12, -14, 92, 50, 12);
  for (const dx of [-38, 10]) {
    f.part([INK, INK, INK], [oval(x(dx), 95, 3.4, 3.4)], { light: 0, shade: 0, line: false });
    f.tint(c(P.gold[0]), oval(x(dx), 95, 2, 2));
    f.tint(INK, oval(x(dx), 95.4, 0.9, 1.4));
  }
  f.tint(INK, oval(x(-19), 97, 1.2, 0.9), oval(x(-10), 97, 1.2, 0.9));
  f.outline();
  steam(8, 28);
  steam(-24, 50);
};
