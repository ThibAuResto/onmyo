/**
 * Year 4's creatures of the pass (docs/bestiary.md), drawn in code like the
 * ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { BLINK, breathOf, FOOT, INK, riseOf, swayOf, at, type Painter } from './creaturePose';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;

/** Taruhi, 64×64: a crane whose feathers hang like icicles, a day's light kept in them. */
export const taruhi: Painter = (s, view, step) => {
  const y = -riseOf(step);
  const foot = at(FOOT, step);
  const sway = swayOf(step);
  const down = ramp(P.snow[0], P.snow[1], P.snow[2], P.white);
  const leg = ramp(P.indigo[1], P.indigo[2], P.indigo[2]);
  const lit = ramp(P.gold[1], P.gold[0], P.washi[0], P.white);
  /** A feather: ice, long and thin, its tip bright. */
  const icicle = (x: number, top: number, long: number, wide = 2): void => {
    s.shape(
      [
        [x - wide, top],
        [x + wide, top],
        [x + 0.5, top + long],
        [x - 0.5, top + long],
      ],
      c(P.snow[1]),
    );
    s.shape(
      [
        [x - wide + 1, top],
        [x + 0.5, top],
        [x, top + long - 3],
      ],
      c(P.white),
    );
    for (let i = 0; i < 4; i++) s.dots(c(P.gold[0]), [x, top + long - 1 - i]);
  };
  const thin = (x: number, lift: number): void => {
    s.ball(x, 50, 1.3, 9, leg);
    s.ball(x - (view === 'side' ? 1.5 : 0), 60.5 - lift, 3, 1.4, leg);
  };
  if (view === 'side') {
    thin(35 - foot * 3, Math.max(0, foot) * 2);
    thin(39 + foot * 3, Math.max(0, -foot) * 2);
    for (let i = 0; i < 5; i++)
      icicle(38 + i * 4.4 + sway * 0.4, 32 + y + i * 0.6, 17 - Math.abs(i - 2) * 2.4);
    s.ball(38, 32 + y, 14, 7.6, down, 0.08).ball(28, 31 + y, 6.4, 6.8, lit);
    for (const [x, ny, r] of [
      [23.5, 27, 3.4],
      [21, 23, 3],
      [20.5, 19, 2.7],
      [21, 15, 2.6],
    ] as const)
      s.ball(x, ny + y, r, 3.2, down);
    s.shape(
      [
        [17, 9 + y],
        [17, 12.5 + y],
        [7, 13 + y],
      ],
      c(P.gold[2]),
    );
    s.ball(20, 11 + y, 4, 3.6, down);
    s.outline();
    s.dots(c(P.vermilion[1]), ...([18, 19, 20, 21] as const).map((x) => [x, 8 + y] as const));
    if (step === BLINK) s.dots(INK, [18, 11 + y], [19, 11 + y]);
    else s.dots(INK, [18, 10 + y], [18, 11 + y], [19, 10 + y], [19, 11 + y]);
    return;
  }
  thin(28, Math.max(0, foot) * 2);
  thin(36, Math.max(0, -foot) * 2);
  for (const m of [-1, 1])
    for (let i = 0; i < 3; i++)
      icicle(32 + m * (15 - i * 4) + sway * 0.4, 32 + y + i, 13 + i * 3 - (i === 2 ? 4 : 0));
  s.ball(32, 33 + y, 13.5, 9.6, down);
  if (view === 'down') s.ball(32, 34 + y, 6, 6.4, lit);
  else for (const x of [26, 32, 38]) icicle(x, 38 + y, 11);
  for (const ny of [25, 21, 17]) s.ball(32, ny + y, 2.9, 3.2, down);
  s.ball(32, 12 + y, 4.4, 4, down);
  s.outline();
  s.dots(c(P.vermilion[1]), ...([30, 31, 32, 33] as const).map((x) => [x, 9 + y] as const));
  if (view === 'up') return;
  s.shape(
    [
      [30.5, 13 + y],
      [33.5, 13 + y],
      [32, 21 + y],
    ],
    c(P.gold[2]),
  );
  for (const x of [28, 35])
    if (step === BLINK) s.dots(INK, [x, 12 + y]);
    else s.dots(INK, [x, 11 + y], [x, 12 + y]);
};

/** Obiko: a ball of fur on the slope, its hands round its mouth, who says it all again. */
export const obiko: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const y = -riseOf(step);
  const breath = breathOf(step);
  const fur = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
  const face = ramp(P.skinTan[2], P.skinTan[3], P.skinPale[3]);
  const side = view === 'side';
  for (const m of [-1, 1])
    s.ball(16 + m * (side ? 3 : 5) + (side ? foot * m : 0), 29 - Math.max(0, foot * m), 3, 2, face);
  // Fur in locks: a soft ball, its edge never even.
  s.ball(16, 18 + y, 10.4, 10 + breath * 0.4, fur);
  for (const [dx, dy, r] of [
    [-9.4, 4, 2.4],
    [-7, 8, 2.8],
    [9.4, 4, 2.4],
    [7, 8, 2.8],
    [-3, -9.4, 2.2],
    [2.5, -10, 2.4],
  ] as const)
    s.ball(16 + dx, 18 + dy + y, r, r, fur);
  if (side) {
    s.ball(9.5, 18 + y, 4.6, 5.4, face).ball(18, 12 + y, 2, 2.4, face);
    s.ball(6, 22 + y, 2.6, 2.6, fur);
  } else if (view === 'down') {
    s.ball(16, 18 + y, 6.8, 5.6, face);
    for (const m of [-1, 1]) s.ball(16 + m * 5.6, 22.4 + y, 2.6, 2.8, fur);
  }
  s.outline();
  // Locks, combed by the wind of the slope.
  for (const [lx, ly] of [
    [12, 9],
    [19, 8],
    [23, 13],
    [22, 25],
    [10, 26],
  ] as const)
    s.dots(c(P.wood[0]), [lx, ly + y], [lx + 1, ly + 1 + y]);
  if (view === 'up') return;
  const shut = step === BLINK;
  for (const x of side ? [8] : [12, 18]) {
    if (shut) s.dots(INK, [x, 17 + y], [x + 1, 17 + y]);
    else
      s.dots(INK, [x, 16 + y], [x + 1, 16 + y], [x, 17 + y], [x + 1, 17 + y]).dots(c(P.white), [
        x,
        16 + y,
      ]);
  }
  // Its mouth stays open: what it repeats is not over yet.
  const mouth = side ? 5 : 15;
  s.dots(INK, [mouth, 20 + y], [mouth + 1, 20 + y], [mouth, 21 + y], [mouth + 1, 21 + y]);
  s.dots(c(P.vermilion[1]), [mouth, 21 + y]);
};

/** Yudaki, 64×64: the old salamander of the springs, hot stones along its back. */
export const yudaki: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const y = -breathOf(step) * 0.5;
  const sway = swayOf(step);
  const skin = ramp(P.lines.wood, P.wood[0], P.wood[1], P.earth[0]);
  const belly = ramp(P.wood[1], P.earth[0], P.earth[1]);
  const stone = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const hot = (x: number, top: number, rx: number, ry: number): void => {
    s.ball(x, top + y, rx, ry, stone);
  };
  /** What glows under a stone, brighter as it breathes. */
  const ember = (x: number, top: number): void => {
    const tone = c(breathOf(step) > 0 ? P.autumn[4] : P.autumn[2]);
    for (let i = -2; i <= 2; i++) s.dots(tone, [x + i, top + 5 + y - (Math.abs(i) > 1 ? 1 : 0)]);
  };
  /** Steam: a few pixels that rise. */
  const steam = (x: number, top: number): void => {
    const up = step % 4;
    s.dots(
      c(P.snow[2]),
      [x + (up % 2), top - up],
      [x + 1 - (up % 2), top - 3 - up],
      [x + (up % 2), top - 5 - up],
    );
  };
  const spots = (...at: readonly (readonly [number, number])[]): void => {
    for (const [x, sy] of at)
      s.dots(c(P.lines.wood), [x, sy], [x + 1, sy], [x, sy + 1], [x + 2, sy + 1]);
  };
  if (view === 'side') {
    s.ball(56, 52 + sway, 8, 5, skin, 0.25);
    for (const [x, m] of [
      [22, 1],
      [46, -1],
    ] as const)
      s.ball(x + foot * m * 2.4, 58.6 - Math.max(0, foot * m), 5, 2.8, belly);
    s.ball(36, 51 + y * 0.4, 21, 8.6, skin).ball(34, 56.4, 18, 3.4, belly);
    s.ball(14, 51.5, 11.5, 7.6, skin).ball(12, 55.6, 9.6, 3, belly);
    hot(26, 43, 6.2, 5);
    hot(38, 41.4, 7.4, 6);
    hot(49, 44.6, 5, 4);
    s.outline();
    ember(26, 41);
    ember(38, 38);
    ember(49, 43);
    spots([20, 49], [31, 51], [43, 50], [52, 51], [10, 47]);
    for (let x = 3; x < 17; x++) s.dots(INK, [x, 54 + (x > 13 ? -1 : 0)]);
    if (step === BLINK) s.dots(INK, [8, 48], [9, 48]);
    else s.dots(INK, [8, 47], [9, 47], [8, 48], [9, 48]).dots(c(P.gold[0]), [8, 47]);
    steam(38, 32);
    steam(27, 36);
    return;
  }
  const front = view === 'down';
  for (const m of [-1, 1])
    for (const [dx, dy, k] of [
      [15, front ? 57 : 58, 1],
      [14, 47, -1],
    ] as const)
      s.ball(32 + m * dx, dy - Math.max(0, foot * m * k), 4.6, 3, belly);
  if (front) s.ball(32, 47, 14.5, 9.6, skin);
  else s.ball(32, 46, 12, 8, skin).ball(32, 50, 14.5, 9.6, skin);
  hot(24, 40, 5.4, 4.6);
  hot(41, 40.4, 5, 4.2);
  hot(32, 37, 7, 5.8);
  if (front) s.ball(32, 53.6, 14, 7.6, skin).ball(32, 58, 11, 2.8, belly);
  else s.ball(32 + sway * 1.5, 57, 4.6, 6, skin);
  s.outline();
  ember(32, 34);
  ember(24, 38);
  ember(41, 39);
  steam(33, 27);
  steam(23, 32);
  if (!front) {
    spots([24, 50], [38, 52], [30, 48], [42, 47]);
    return;
  }
  spots([24, 49], [38, 48], [31, 50]);
  for (let x = 21; x < 44; x++) s.dots(INK, [x, 57 - (x < 24 || x > 40 ? 1 : 0)]);
  for (const x of [22, 41]) {
    if (step === BLINK) s.dots(INK, [x, 53], [x + 1, 53]);
    else s.dots(INK, [x, 52], [x + 1, 52], [x, 53], [x + 1, 53]).dots(c(P.gold[0]), [x, 52]);
  }
};
