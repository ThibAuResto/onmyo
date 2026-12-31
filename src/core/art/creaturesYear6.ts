/**
 * Year 6's creatures of the bottom of the sea (docs/bestiary.md), drawn in code like
 * the ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { at, BLINK, breathOf, FOOT, INK, riseOf, swayOf, type Painter } from './creaturePose';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;

/** Sagibi, 64×64: a night heron, its neck drawn in, its breast alight like a lamp someone forgot. */
export const sagibi: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const y = -riseOf(step);
  const cap = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
  const wing = ramp(P.stone[1], P.stone[2], P.snow[0], P.snow[1]);
  const glow = ramp(P.gold[2], P.gold[1], P.gold[0], P.washi[0], P.white);
  const horn = ramp(P.lines.gold, P.gold[2], P.gold[1]);
  const leg = (x: number, lift: number): void => {
    s.ball(x, 53 - lift * 0.5, 1.3, 7, horn);
    s.ball(x - (view === 'side' ? 1.8 : 0), 60.4 - lift, 3.2, 1.4, horn);
  };
  /** Sparks that leave its breast, and go out. */
  const sparks = (cx: number, cy: number): void => {
    for (let i = 0; i < 5; i++) {
      const up = (step * 3 + i * 5) % 14;
      s.dots(c(up > 8 ? P.gold[1] : P.washi[0]), [
        Math.round(cx + Math.sin(i * 2.4) * (6 + up * 0.4)),
        Math.round(cy - up),
      ]);
    }
  };
  if (view === 'side') {
    leg(32 - foot * 3, Math.max(0, foot) * 2);
    leg(37 + foot * 3, Math.max(0, -foot) * 2);
    s.shape(
      [
        [44, 34 + y],
        [44, 42 + y],
        [56, 46 + y + swayOf(step)],
      ],
      c(P.stone[2]),
    );
    s.ball(34, 37 + y, 13, 9.4, wing, 0.3);
    s.ball(26, 37 + y, 8, 9.6, glow, 0.2);
    s.ball(38, 36 + y, 10.6, 6, wing, 0.35);
    s.ball(24, 24 + y, 7.6, 6.6, cap).ball(23, 27 + y, 6, 4.4, glow, -0.1);
    s.shape(
      [
        [18, 23 + y],
        [18, 27.6 + y],
        [6, 28.6 + y],
      ],
      c(P.stone[1]),
    );
    s.outline();
    s.dots(c(P.stone[3]), [33, 38 + y], [37, 40 + y], [41, 42 + y], [40, 37 + y], [44, 40 + y]);
    if (step === BLINK) s.dots(INK, [20, 25 + y], [21, 25 + y]);
    else
      s.dots(c(P.vermilion[1]), [20, 24 + y], [21, 24 + y], [20, 25 + y], [21, 25 + y]).dots(INK, [
        20,
        25 + y,
      ]);
    sparks(25, 32 + y);
    return;
  }
  const front = view === 'down';
  leg(28, Math.max(0, foot) * 2);
  leg(36, Math.max(0, -foot) * 2);
  s.ball(32, 37 + y, 12, 11, wing);
  if (front) s.ball(32, 38 + y, 8, 9.6 + breathOf(step) * 0.4, glow);
  for (const m of [-1, 1]) s.ball(32 + m * 10, 38 + y, 4.6, 9.6, wing, m * -0.18);
  s.ball(32, 23.6 + y, 8, 6.8, cap);
  if (front) {
    s.ball(32, 27 + y, 5.6, 3.6, glow);
    s.shape(
      [
        [29.6, 26 + y],
        [34.4, 26 + y],
        [32, 36 + y],
      ],
      c(P.stone[1]),
    );
  }
  s.outline();
  if (front) {
    for (const x of [26, 36])
      if (step === BLINK) s.dots(INK, [x, 25 + y], [x + 1, 25 + y]);
      else
        s.dots(c(P.vermilion[1]), [x, 24 + y], [x + 1, 24 + y], [x, 25 + y], [x + 1, 25 + y]).dots(
          INK,
          [x === 26 ? 27 : 36, 25 + y],
        );
    sparks(32, 34 + y);
  } else {
    s.dots(c(P.stone[3]), [28, 36 + y], [36, 36 + y], [30, 40 + y], [34, 40 + y], [32, 44 + y]);
    for (const m of [-1, 1]) s.dots(c(P.gold[0]), [32 + m * 15, 36 + y], [32 + m * 15, 38 + y]);
  }
};

/** Ikunagi, 64×64: an eel laid in loops on the dry sand, that has not finished going by. */
export const ikunagi: Painter = (s, view, step) => {
  const wave = at(FOOT, step) + swayOf(step);
  const y = -breathOf(step);
  const skin = ramp(P.lines.water, P.sea[1], P.sea[3], P.water[1], P.water[2]);
  const far = ramp(P.indigo[0], P.sea[0], P.sea[1], P.sea[2]);
  const pale = ramp(P.washi[2], P.washi[1], P.washi[0]);
  /** A run of its body, from one point to the next, round as a rope. */
  const run = (
    points: readonly (readonly [number, number])[],
    r: number,
    colors: typeof skin,
  ): void => {
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[i + 1] ?? [ax, ay];
      for (let t = 0; t < 1; t += 0.25)
        s.ball(ax + (bx - ax) * t, ay + (by - ay) * t, r, r * 0.86, colors);
    });
  };
  const eye = (x: number, ey: number): void => {
    if (step === BLINK) s.dots(INK, [x, ey + 1], [x + 1, ey + 1]);
    else s.dots(INK, [x, ey], [x + 1, ey], [x, ey + 1], [x + 1, ey + 1]).dots(c(P.white), [x, ey]);
  };
  // The tail goes out of sight behind, always.
  run(
    [
      [62, 34 - wave],
      [54, 31 + wave],
      [46, 35 - wave],
      [36, 32 + wave],
      [24, 34],
      [14, 38],
    ],
    4.6,
    far,
  );
  run(
    [
      [12, 40],
      [10, 47],
      [18, 52],
      [30, 49 + wave],
      [42, 52 - wave],
      [52, 47],
      [52, 40],
    ],
    6,
    skin,
  );
  if (view === 'side') {
    run(
      [
        [50, 38],
        [40, 37],
        [30, 32 + y],
        [22, 27 + y],
      ],
      6.4,
      skin,
    );
    s.ball(17, 25 + y, 8.6, 6.8, skin, 0.1).ball(14, 29 + y, 6.4, 3, pale);
    s.outline();
    eye(13, 23 + y);
    s.dots(INK, [9, 28 + y], [11, 28 + y], [13, 28 + y], [15, 27 + y]);
  } else if (view === 'down') {
    run(
      [
        [50, 38],
        [42, 36],
        [34, 33 + y],
      ],
      6.4,
      skin,
    );
    s.ball(32, 29 + y, 9.4, 8, skin).ball(32, 34 + y, 7, 3.4, pale);
    s.outline();
    eye(26, 27 + y);
    eye(36, 27 + y);
    s.dots(INK, [28, 33 + y], [30, 34 + y], [32, 34 + y], [34, 34 + y], [36, 33 + y]);
  } else {
    run(
      [
        [50, 38],
        [42, 33],
        [34, 27 + y],
      ],
      6.4,
      skin,
    );
    s.ball(32, 22 + y, 8.6, 7.4, skin);
    s.outline();
    s.dots(c(P.sea[0]), [32, 18 + y], [32, 21 + y], [33, 24 + y]);
  }
  // Wet still, here and there; and the salt that dries on it.
  s.dots(c(P.white), [16, 48], [28, 45 + wave], [44, 48 - wave], [51, 37]);
  s.dots(c(P.snow[1]), [20, 54], [21, 54], [34, 52 + wave], [46, 53 - wave], [12, 50]);
};

/** Kiriami, 64×64: a beaked shrimp that floats at the height of the nets, a blade at each arm. */
export const kiriami: Painter = (s, view, step) => {
  const y = -riseOf(step) - 4;
  const sway = swayOf(step) + at(FOOT, step);
  const shell = ramp(P.ink, P.hairInk[1], P.plum[0], P.plum[1], P.plum[2]);
  const belly = ramp(P.plum[0], P.plum[1], P.plum[2], P.plum[3]);
  const horn = ramp(P.stone[1], P.washi[2], P.washi[1], P.washi[0]);
  /** Half a pair of scissors: a blade like a new moon, and the ring of its handle. */
  const blade = (x: number, by: number, m: number): void => {
    const open = step % 2 === 0 ? 2 : 0;
    s.shape(
      [
        [x, by],
        [x + m * 9, by - 7 - open],
        [x + m * 6, by - 1],
        [x + m * 2, by + 2],
      ],
      c(P.snow[1]),
    );
    s.shape(
      [
        [x, by + 2],
        [x + m * 10, by + 3 + open],
        [x + m * 5, by + 5],
      ],
      c(P.snow[0]),
    );
  };
  if (view === 'side') {
    // The body curls under, ring after ring.
    for (const [i, [x, by, r]] of (
      [
        [46, 50, 3.4],
        [49, 45, 4.4],
        [48, 39, 5.4],
        [44, 33, 6.4],
        [38, 28, 7.2],
      ] as const
    ).entries())
      s.ball(x + sway * (1 - i * 0.2), by + y, r, r * 0.8, shell, 0.5);
    s.shape(
      [
        [45, 51 + y],
        [36 + sway, 56 + y],
        [44 + sway, 59 + y],
      ],
      c(P.plum[2]),
    );
    s.ball(26, 24 + y, 9.4, 8, shell);
    s.shape(
      [
        [18, 20 + y],
        [18, 28 + y],
        [5, 30 + y],
        [10, 23 + y],
      ],
      c(P.washi[1]),
    );
    s.ball(28, 36 + y, 2.2, 5.4, belly, 0.5);
    blade(24, 42 + y, -1);
    s.outline();
    s.dots(c(P.plum[3]), [41, 25 + y], [47, 31 + y], [51, 38 + y], [51, 44 + y]);
    for (const x of [30, 34, 38]) s.dots(c(P.plum[3]), [x, 35 + y + (x % 4)], [x, 37 + y]);
    s.dots(c(P.washi[2]), [9, 28 + y], [12, 27 + y], [15, 27 + y]);
    if (step === BLINK) s.dots(c(P.plum[3]), [22, 22 + y], [23, 22 + y]);
    else
      s.dots(c(P.gold[0]), [22, 21 + y], [23, 21 + y], [22, 22 + y], [23, 22 + y]).dots(INK, [
        22,
        22 + y,
      ]);
  } else {
    const front = view === 'down';
    for (const [dy, r] of [
      [30, 3.6],
      [25, 5],
      [19, 6.4],
      [12, 7.6],
    ] as const)
      s.ball(32 + (sway * dy) / 24, 24 + dy + y, r, r * 0.66, shell);
    s.shape(
      [
        [32 + sway, 54 + y],
        [25 + sway, 61 + y],
        [39 + sway, 61 + y],
      ],
      c(P.plum[2]),
    );
    for (const m of [-1, 1]) {
      s.ball(32 + m * 11, 34 + y, 5.6, 2.2, belly, m * 0.5);
      blade(32 + m * 16, 37 + y, m);
    }
    s.ball(32, 23 + y, 10, 8.6, shell);
    if (front) s.ball(32, 28 + y, 4.6, 5.6, horn);
    s.outline();
    for (const dy of [36, 43, 49]) s.dots(c(P.plum[3]), [29, dy + y], [35, dy + y]);
    if (front) {
      s.dots(c(P.stone[1]), [32, 27 + y], [32, 29 + y], [32, 31 + y]);
      for (const x of [25, 37])
        if (step === BLINK) s.dots(c(P.plum[3]), [x, 23 + y], [x + 1, 23 + y]);
        else
          s.dots(c(P.gold[0]), [x, 22 + y], [x + 1, 22 + y], [x, 23 + y], [x + 1, 23 + y]).dots(
            INK,
            [x === 25 ? 26 : 37, 23 + y],
          );
    } else s.dots(c(P.plum[2]), [32, 18 + y], [32, 21 + y], [32, 24 + y]);
  }
  // A bit of net it cut, and carries about without knowing.
  const [nx, ny] = view === 'side' ? [22, 48] : [19, 44];
  for (let i = 0; i < 4; i++)
    s.dots(
      c(P.washi[2]),
      [nx + i * 2, ny + y + i],
      [nx + 6 - i * 2, ny + y + i],
      [nx + i * 2, ny + 4 + y + i],
      [nx + 6 - i * 2, ny + 4 + y + i],
    );
};
