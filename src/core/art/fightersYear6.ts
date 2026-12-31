/**
 * Year 6's creatures of the bottom of the sea as they stand in battle, on the frames
 * of fighters.ts (docs/bestiary.md).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, limb, not, oval, poly, shrunk, type Figure, type Point } from './figure';
import { hash } from './noise';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

type Painter = (scene: { readonly f: Figure; readonly back: boolean }) => void;

const c = parseHex;
const INK = c(P.ink);
/** Flat marks: no light, no shade, no line. */
const FLAT = { light: 0, shade: 0, line: false } as const;

/** Sagibi, 128×128: hunched on one leg, its breast alight, sparks going up from it. */
export const sagibi: Painter = ({ f: whole, back }) => {
  const f = shrunk(whole, 0.8);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  const cap = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
  const wing = ramp(P.stone[1], P.stone[2], P.snow[0], P.snow[1]);
  const glow = ramp(P.gold[2], P.gold[1], P.gold[0], P.washi[0], P.white);
  const horn = ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]);
  const beak = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
  // One leg down, the other tucked up.
  f.part(horn, [limb([x(6), 92], 2.4, [x(4), 118], 2)], { light: 1, shade: 1 });
  for (const d of [-10, -1, 9])
    f.part(horn, [limb([x(4), 118], 1.8, [x(4 + d), 121], 1.2)], { light: 0, shade: 0 });
  f.part(
    horn,
    [limb([x(-6), 92], 2.4, [x(-14), 100], 2), limb([x(-14), 100], 2, [x(-5), 104], 1.4)],
    {
      light: 1,
      shade: 1,
    },
  );
  // The tail, short.
  f.part(wing, [poly([x(22), 78], [x(48), 94], [x(38), 98], [x(16), 94])], { light: 2, shade: 2 });
  f.orb(wing, x(6), 70, 30, 27, m * 0.25);
  if (!back) {
    f.orb(glow, x(-9), 72, 19, 24, m * 0.12);
    // Feathers of the breast: small tongues of a light that burns nothing.
    for (let i = 0; i < 12; i++) {
      const [px, py] = [x(-20 + hash(i, 1, 600) * 23), 58 + hash(i, 2, 600) * 32];
      f.tint(c(i % 3 === 0 ? P.gold[1] : P.white), limb([px, py], 1.5, [px, py + 5], 0.4));
    }
  }
  // The wing, folded, its quills in three rows.
  f.part(
    wing,
    [
      poly(
        [x(-2), 52],
        [x(24), 50],
        [x(40), 68],
        [x(47), 92],
        [x(30), 90],
        [x(12), 80],
        [x(0), 66],
      ),
    ],
    { light: 2, shade: 4 },
  );
  for (const [ax, ay, bx, by] of [
    [6, 60, 26, 74],
    [10, 68, 32, 84],
    [16, 58, 36, 76],
    [20, 76, 40, 89],
  ] as const) {
    f.tint(c(P.stone[2]), limb([x(ax), ay], 0.7, [x(bx), by], 1.1));
    f.tint(c(P.snow[1]), limb([x(ax), ay - 2], 0.5, [x(bx), by - 2], 0.7));
  }
  // The neck drawn in, the head on the shoulders, two white strings at the nape.
  f.orb(cap, x(-4), 44, 19, 14);
  f.part(
    ramp(P.stone[2], P.washi[1], P.washi[0]),
    [limb([x(10), 34], 1.4, [x(30), 44], 0.8), limb([x(11), 37], 1.4, [x(27), 50], 0.8)],
    { light: 0, shade: 0 },
  );
  f.orb(cap, x(-6), 32, 17, 14);
  if (!back) {
    f.part(glow, [both(oval(x(-9), 40, 14, 8), (_x, py) => py > 36)], {
      light: 1,
      shade: 2,
      line: false,
    });
    f.part(beak, [poly([x(-19), 31], [x(-17), 41], [x(-46), 45])], { light: 1, shade: 2 });
    f.tint(c(P.stone[3]), limb([x(-20), 37], 0.5, [x(-42), 44], 0.5));
    f.part([INK, c(P.vermilion[0]), c(P.vermilion[1])], [oval(x(-13), 32, 4.4, 4.4)], {
      light: 0,
      shade: 1,
    });
    f.tint(INK, oval(x(-13.6), 32.4, 2, 2.4));
    f.tint(c(P.white), oval(x(-13) - 1.6, 30.4, 1.1, 1.1));
  } else {
    // From behind, its light shows round it.
    f.part(glow, [both(oval(x(-21), 70, 6, 20, 0.1), (_x, py) => py < 90)], {
      light: 2,
      shade: 0,
      line: false,
    });
    f.part(beak, [poly([x(-20), 32], [x(-19), 38], [x(-34), 40])], { light: 1, shade: 1 });
  }
  f.outline();
  for (let i = 0; i < 16; i++) {
    const up = i / 15;
    const [px, py] = [x((i % 2 === 0 ? -36 : 30) + (hash(i, 4, 600) - 0.5) * 30), 84 - up * 74];
    f.part(
      up > 0.6 ? ramp(P.gold[2], P.gold[1], P.gold[1]) : ramp(P.gold[1], P.gold[0], P.white),
      [oval(px, py, 2.2 - up, 2.6 - up)],
      { light: 1, shade: 0, line: false },
    );
  }
};

/** Ikunagi, 128×128: loop over loop, and the tail still out of the frame. */
export const ikunagi: Painter = ({ f: whole, back }) => {
  const f = shrunk(whole, 0.8);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  const skin = ramp(P.lines.water, P.sea[1], P.sea[3], P.water[1]);
  const far = ramp(P.indigo[0], P.sea[0], P.sea[1], P.sea[2]);
  const pale = ramp(P.washi[2], P.washi[2], P.washi[1], P.washi[0]);
  const rope = (points: readonly Point[], r: number, end = r) =>
    points.slice(1).map((to, i) => {
      const step = (end - r) / (points.length - 1);
      return limb(points[i] ?? to, r + step * i, to, r + step * (i + 1));
    });
  f.part(
    far,
    rope(
      [
        [x(64), 52],
        [x(48), 46],
        [x(30), 52],
        [x(10), 48],
        [x(-12), 54],
        [x(-34), 62],
      ],
      8,
      9,
    ),
    { light: 2, shade: 4 },
  );
  f.part(
    far,
    rope(
      [
        [x(-34), 62],
        [x(-50), 74],
        [x(-46), 90],
      ],
      9,
      10,
    ),
    { light: 2, shade: 4 },
  );
  const low: readonly Point[] = [
    [x(-46), 92],
    [x(-34), 106],
    [x(-10), 108],
    [x(14), 104],
    [x(36), 108],
    [x(50), 96],
    [x(48), 80],
    [x(34), 72],
  ];
  f.part(skin, rope(low, 11, 12), { light: 3, shade: 6 });
  // The belly, where a loop turns over; and the fin all along, low as a hem.
  f.part(
    pale,
    [limb([x(-32), 113], 3, [x(-8), 115], 3), limb([x(12), 111], 2.4, [x(34), 115], 3)],
    { light: 1, shade: 1, line: false },
  );
  for (let i = 0; i < 13; i++) {
    const t = i / 12;
    const px = x(-42 + 86 * t);
    f.tint(
      c(P.sea[0]),
      limb([px, 96 + Math.sin(t * 9) * 2], 0.7, [px + 2, 101 + Math.sin(t * 9) * 2], 0.6),
    );
  }
  const neck: readonly Point[] = back
    ? [
        [x(34), 72],
        [x(16), 66],
        [x(4), 52],
        [x(-4), 38],
      ]
    : [
        [x(34), 72],
        [x(14), 70],
        [x(-2), 58],
        [x(-12), 44],
      ];
  f.part(skin, rope(neck, 12.4, 12), { light: 3, shade: 5 });
  if (!back) {
    f.part(
      pale,
      rope(
        [
          [x(4), 72],
          [x(-10), 62],
          [x(-19), 50],
        ],
        3,
        5,
      ),
      { light: 1, shade: 2, line: false },
    );
    f.orb(skin, x(-18), 34, 22, 17, m * 0.12);
    f.part(pale, [both(oval(x(-22), 41, 17, 9, m * 0.1), (_x, py) => py > 40)], {
      light: 1,
      shade: 2,
      line: false,
    });
    // A wide flat mouth, that says neither yes nor no.
    f.tint(
      INK,
      limb([x(-39), 39], 0.8, [x(-22), 42], 0.8),
      limb([x(-22), 42], 0.8, [x(-6), 39], 0.8),
    );
    for (const d of [-29, -9]) {
      f.part(ramp(P.lines.water, P.washi[1], P.washi[0]), [oval(x(d), 28, 5, 5)], {
        light: 0,
        shade: 1,
      });
      f.tint(
        INK,
        both(oval(x(d) - 0.6, 28.8, 3, 3.6), (_x, py) => py > 26.6),
      );
      f.tint(
        c(P.sea[1]),
        both(oval(x(d), 28, 5, 5), (_x, py) => py < 26),
      );
      f.tint(c(P.white), oval(x(d) - 1.6, 28, 1, 1));
    }
    for (const d of [-24, -17]) f.tint(c(P.indigo[0]), oval(x(d), 34, 1, 0.8));
  } else {
    f.orb(skin, x(-7), 30, 17, 15);
    for (const d of [20, 27, 34, 43, 52])
      f.tint(
        c(P.sea[0]),
        limb([x(-6 + (d - 20) * 0.2), d], 1.4, [x(-5 + (d - 20) * 0.2), d + 3], 1),
      );
  }
  // Spots along the back, dulled by the salt.
  for (let i = 0; i < 18; i++) {
    const at = low[1 + (i % (low.length - 2))] ?? [64, 100];
    const [dx, dy] = [(hash(i, 1, 601) - 0.5) * 22, (hash(i, 2, 601) - 0.8) * 9];
    f.tint(c(i % 3 === 0 ? P.snow[1] : P.sea[1]), oval(at[0] + dx, at[1] + dy, 1.9, 1.2));
  }
  f.outline();
};

/** Kiriami, 128×128: a beak, a shell in rings, two pairs of blades open; bits of net all round. */
export const kiriami: Painter = ({ f: whole, back }) => {
  const f = shrunk(whole, 0.8);
  const m = back ? -1 : 1;
  const x = (d: number): number => 64 + m * d;
  const shell = ramp(P.ink, P.hairInk[1], P.plum[0], P.plum[1]);
  const rim = ramp(P.ink, P.plum[0], P.plum[1], P.plum[2]);
  const horn = ramp(P.stone[1], P.washi[2], P.washi[1], P.washi[0]);
  const steel = ramp(P.stone[0], P.snow[0], P.snow[1], P.snow[3]);
  const arm = ramp(P.ink, P.plum[1], P.plum[2], P.plum[3]);
  // The tail curls under, the last ring first.
  f.part(rim, [poly([x(22), 108], [x(2), 118], [x(8), 108], [x(-2), 102], [x(20), 99])], {
    light: 2,
    shade: 2,
  });
  for (const [px, py, rx, ry, turn] of [
    [26, 102, 10, 7, 0.9],
    [34, 91, 12, 8.4, 0.6],
    [36, 78, 14.6, 10, 0.2],
    [31, 64, 17, 12, -0.25],
    [20, 52, 19, 14, -0.5],
  ] as const) {
    f.part(rim, [oval(x(px), py + 2, rx, ry, m * turn)], { light: 0, shade: 2 });
    f.part(shell, [oval(x(px), py, rx - 1, ry - 1.6, m * turn)], { light: 2, shade: 4 });
    f.tint(c(P.plum[2]), limb([x(px + 2), py - ry + 5], 1, [x(px + 8), py - ry + 7], 0.6));
  }
  // Small legs, that hang and never touch the ground.
  for (const [px, py] of [
    [8, 72],
    [15, 80],
    [19, 90],
  ] as const)
    f.part(arm, [limb([x(px + 8), py - 6], 2, [x(px - 6), py + 5], 1)], { light: 0, shade: 1 });
  /** Two blades crossed, open like someone about to help. */
  const scissors = (px: number, py: number, s: number, turn: number): void => {
    const p = (d: number, h: number): Point => [
      x(px + s * (d * Math.cos(turn) - h * Math.sin(turn))),
      py + s * (d * Math.sin(turn) + h * Math.cos(turn)),
    ];
    f.part(steel, [poly(p(0, 3), p(-10, -4), p(-31, -15), p(-20, -3), p(-6, 5))], {
      light: 1,
      shade: 2,
    });
    f.part(steel, [poly(p(0, -3), p(-11, 5), p(-30, 16), p(-17, 11), p(-3, 4))], {
      light: 1,
      shade: 2,
    });
    f.part(arm, [oval(...p(0, 0), 4 * s, 4 * s)], { light: 1, shade: 1 });
    f.tint(c(P.gold[0]), oval(...p(0, 0), 1.4, 1.4));
  };
  f.part(arm, [limb([x(24), 62], 4, [x(2), 80], 3)], { light: 1, shade: 2 });
  scissors(-2, 82, 1, -0.15);
  // The head: a bird's beak on a shell.
  f.orb(shell, x(-2), 38, 23, 19, m * 0.15);
  f.part(
    rim,
    [poly([x(6), 24], [x(20), 12], [x(16), 30]), poly([x(12), 30], [x(29), 22], [x(20), 40])],
    { light: 1, shade: 1 },
  );
  if (!back) {
    f.part(horn, [poly([x(-15), 29], [x(-32), 34], [x(-49), 52], [x(-28), 46], [x(-12), 48])], {
      light: 2,
      shade: 3,
    });
    f.tint(c(P.stone[1]), limb([x(-14), 42], 0.7, [x(-44), 50], 0.6), oval(x(-27), 37, 1.6, 1));
    f.part([INK, c(P.gold[1]), c(P.gold[0])], [oval(x(-6), 34, 6, 6)], { light: 0, shade: 1 });
    f.tint(INK, oval(x(-7), 34.6, 2.4, 2.8));
    f.tint(c(P.white), oval(x(-6) - 2.4, 32, 1.3, 1.3));
  } else f.part(horn, [poly([x(-19), 32], [x(-34), 42], [x(-18), 44])], { light: 1, shade: 2 });
  f.part(arm, [limb([x(10), 56], 4.4, [x(-18), 66], 3.4)], { light: 1, shade: 2 });
  scissors(-22, 66, 1.05, back ? 0.25 : 0.1);
  f.outline();
  // What it has cut: knots undone, that fall slowly.
  for (let i = 0; i < 5; i++) {
    const [px, py] = [x(-52 + hash(i, 1, 602) * 46), 84 + hash(i, 2, 602) * 34];
    const lean = (hash(i, 3, 602) - 0.5) * 8;
    f.part(
      ramp(P.washi[2], P.washi[2], P.washi[1]),
      [
        limb([px - 6, py - 3], 0.8, [px + 6, py + 3 + lean], 0.8),
        limb([px - 5, py + 4], 0.8, [px + 5, py - 4 + lean], 0.8),
        both(oval(px, py, 2.4, 2.4), not(oval(px, py, 1, 1))),
      ],
      FLAT,
    );
  }
};
