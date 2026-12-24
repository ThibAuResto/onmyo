/**
 * Year 2's creatures of the rice fields (docs/bestiary.md), drawn in code like
 * the ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { parseHex } from './pixels';
import { ramp, type Sculpt } from './sculpt';

type Painter = (s: Sculpt, view: 'down' | 'up' | 'side', step: number) => void;

const c = parseHex;
const INK = c(P.ink);
const at = (list: readonly number[], step: number): number => list[step] ?? 0;

/** Tadoro: a round clod of mud that asks for its field back, young rice on its head. */
export const tadoro: Painter = (s, view, step) => {
  // Mud does not hop: it spreads, then gathers itself.
  const wide = at([0, 1, 0, 1], step);
  const lean = at([0, 1, 0, -1], step);
  const mud = ramp(P.wood[0], P.wood[1], P.wood[1], P.wood[2], P.wood[3]);
  const wet = ramp(P.wood[0], P.wood[0], P.wood[1]);
  const x0 = 16 + lean * 0.5;
  // Young rice, planted in a tuft.
  for (const [dx, tip, h, color] of [
    [-3, -7, 7, P.green[2]],
    [3, 7.5, 7, P.green[2]],
    [-1, -3, 10, P.green[3]],
    [1.5, 3.5, 9.5, P.green[3]],
    [0, 0.5, 11, P.meadow[3]],
  ] as const)
    s.shape(
      [
        [x0 + dx - 1.1, 14],
        [x0 + tip + lean, 14 - h],
        [x0 + dx + 1.1, 14],
      ],
      c(color),
    );
  // The puddle it drags along, the body, two stubs of arms.
  s.ball(16, 28, 10.5 + wide, 2.6, wet);
  s.ball(x0, 21 + wide * 0.5, 9.4 + wide * 0.4, 8.2 - wide * 0.4, mud);
  if (view !== 'side')
    s.ball(6.8, 23 - lean, 2.6, 2, mud, 0.5).ball(25.2, 23 + lean, 2.6, 2, mud, -0.5);
  else s.ball(13 - lean, 24, 2.8, 1.9, mud, 0.3);
  s.outline();
  // Straw stuck in it, and drops that run.
  s.dots(c(P.gold[1]), [22, 18], [23, 17], [11, 26], [12, 26]).dots(
    c(P.wood[0]),
    [10, 20],
    [10, 21],
    [22, 23],
    [22, 24],
    [19, 27],
  );
  if (view === 'up') return;
  // Tired, kind eyes under a heavy brow; a small round mouth that asks.
  const eye = (x: number): void => {
    s.dots(INK, [x, 20], [x + 1, 20], [x, 21], [x + 1, 21], [x, 22], [x + 1, 22]).dots(c(P.white), [
      x,
      20,
    ]);
  };
  if (view === 'down') {
    eye(11);
    eye(19);
    s.dots(c(P.wood[0]), [10, 18], [11, 18], [12, 17], [21, 18], [20, 18], [19, 17]);
    s.dots(INK, [15, 25], [16, 25], [15, 24], [16, 24]);
  } else {
    eye(9);
    s.dots(INK, [8, 24], [9, 24], [8, 25]);
  }
};

/** Teruga: a small frog of the fields; the moon's reflection sits in its throat. */
export const teruga: Painter = (s, view, step) => {
  const hop = at([0, 2.5, 0, 2.5], step);
  const y = -hop;
  const skin = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const back = ramp(P.lines.water, P.water[0], P.green[1], P.green[2]);
  const moon = ramp(P.gold[1], P.gold[0], P.white, P.white);
  const reach = hop > 0 ? 1.5 : 0;
  if (view === 'side') {
    s.ball(22 + reach, 25 + y * 0.4, 4.6, 3, skin, -0.4).ball(
      23 + reach * 2,
      28 + y * 0.3,
      3.6,
      1.3,
      skin,
    );
    s.ball(17.5, 21.5 + y, 7.5, 5.4, back, -0.25);
    s.ball(12 - reach, 27 + y * 0.5, 1.4, 2.6, skin, 0.2).ball(
      11 - reach,
      28.6 + y * 0.4,
      2.4,
      1,
      skin,
    );
    s.ball(11, 17.5 + y, 6, 4.4, back).ball(12, 13 + y, 2.6, 2.6, skin);
    s.ball(9.5, 22 + y, 4.2, 3.6, moon);
    s.outline();
    s.dots(c(P.gold[0]), [11, 12 + y], [12, 12 + y], [11, 13 + y], [12, 14 + y]).dots(
      INK,
      [12, 13 + y],
      [5, 18 + y],
      [6, 19 + y],
      [7, 19 + y],
      [8, 19 + y],
      [9, 19 + y],
    );
    return;
  }
  const front = view === 'down';
  for (const m of [-1, 1]) {
    s.ball(16 + m * 8.2, 25 + y * 0.5, 3.4, 3.6, skin, -m * 0.4);
    s.ball(16 + m * (8.6 + reach * 0.6), 28.4 + y * 0.3, 3.2, 1.2, skin);
  }
  s.ball(16, 22 + y, 8, 6, back);
  s.ball(11, 13.4 + y, 2.9, 2.9, skin).ball(21, 13.4 + y, 2.9, 2.9, skin);
  s.ball(16, 17.4 + y, 7.8, 4.4, back);
  if (front) {
    s.ball(16, 23.6 + y, 5.4, 4.4, moon);
    s.ball(11.4, 27.8 + y * 0.5, 1.5, 1.6, skin).ball(20.6, 27.8 + y * 0.5, 1.5, 1.6, skin);
  }
  s.outline();
  if (front) {
    for (const x of [10, 20])
      s.dots(
        c(P.gold[0]),
        [x, 12 + y],
        [x + 1, 12 + y],
        [x, 13 + y],
        [x + 1, 13 + y],
        [x, 14 + y],
        [x + 1, 14 + y],
      ).dots(INK, [x, 13 + y], [x + 1, 13 + y]);
    // A wide, still mouth; ripples across the moon it holds.
    s.dots(
      INK,
      ...[10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(
        (x) => [x, x === 10 || x === 21 ? 18 + y : 19 + y] as const,
      ),
    );
    s.dots(
      c(P.water[2]),
      [13, 25 + y],
      [14, 25 + y],
      [17, 25 + y],
      [18, 25 + y],
      [15, 26 + y],
      [16, 26 + y],
    );
  } else {
    // Three stars down its back.
    s.dots(c(P.gold[0]), [16, 17 + y], [13, 21 + y], [19, 23 + y]).dots(
      c(P.green[3]),
      [15, 20 + y],
      [17, 19 + y],
    );
  }
};

/** Tsuzumo: a round tanuki that beats time on its belly. No mask, no stripe, no leaf. */
export const tsuzumo: Painter = (s, view, step) => {
  // One hand strikes, then the other: it dances as it walks.
  const sway = at([0, 1, 0, -1], step);
  const y = -at([0, 1, 0, 1], step);
  const fur = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
  const dark = ramp(P.lines.wood, P.wood[0], P.wood[1]);
  const skin = ramp(P.washi[2], P.washi[1], P.washi[0], P.white);
  const red = c(P.vermilion[1]);
  const front = view === 'down';
  if (view === 'side') {
    s.ball(25, 22 + y, 5, 3.4, fur, -0.7).ball(27.6, 18.4 + y, 2.4, 2.2, dark);
    s.ball(14 - sway * 1.5, 28.2, 3, 1.8, dark).ball(20 + sway * 1.5, 28.2, 3, 1.8, dark);
    s.ball(17, 21.5 + y, 7.6, 7, fur).ball(11.6, 22.5 + y, 3.4, 5, skin);
    s.ball(18, 8 + y, 2, 2.2, dark);
    s.ball(13.6, 13 + y, 6.6, 5.6, fur)
      .ball(13, 16.4 + y, 3.4, 2, dark, 0.2)
      .ball(8.2, 15 + y, 3, 2, skin);
    s.ball(14 - (sway < 0 ? 2.5 : 0), 20.5 + y, 3.6, 1.7, dark, sway < 0 ? 0 : -0.5);
    s.outline();
    s.dots(INK, [10, 12 + y], [10, 13 + y], [5, 14 + y], [6, 14 + y], [7, 16 + y]).dots(
      c(P.white),
      [11, 12 + y],
    );
    s.dots(red, ...[10, 11, 12, 13, 14, 15, 16, 17].map((x) => [x, 18 + y] as const));
    return;
  }
  if (!front) {
    s.ball(12, 28.2 - Math.max(0, sway), 3, 1.8, dark).ball(
      20,
      28.2 - Math.max(0, -sway),
      3,
      1.8,
      dark,
    );
  }
  s.ball(10, 7.6 + y, 2, 2.4, dark, -0.4).ball(22, 7.6 + y, 2, 2.4, dark, 0.4);
  s.ball(16, 21.6 + y, 9.4, 7.2, fur);
  if (front) {
    s.ball(16, 22.4 + y, 6.4, 5.6, skin);
    s.ball(11.4, 28.4 - Math.max(0, sway), 3, 1.8, dark).ball(
      20.6,
      28.4 - Math.max(0, -sway),
      3,
      1.8,
      dark,
    );
  }
  s.ball(16, 12.6 + y, 7.8, 5.8, fur);
  if (front) {
    s.ball(9.6, 15 + y, 2.8, 2, dark, 0.4).ball(22.4, 15 + y, 2.8, 2, dark, -0.4);
    s.ball(16, 15 + y, 3.8, 2.6, skin);
    // The hand that strikes lies on the drum, the other is lifted.
    for (const m of [-1, 1] as const) {
      const strikes = sway === m;
      s.ball(
        16 + m * (strikes ? 5.5 : 9),
        (strikes ? 22 : 17.5) + y,
        3.4,
        1.8,
        dark,
        m * (strikes ? 0.2 : -0.9),
      );
    }
  } else s.ball(16, 25 + y, 4.4, 4, fur).ball(16, 28 + y, 2.6, 1.8, dark);
  s.outline();
  s.dots(
    red,
    ...[10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(
      (x) => [x, (x < 12 || x > 19 ? 17 : 18) + y] as const,
    ),
  );
  if (!front) return;
  s.dots(INK, [11, 12 + y], [12, 11 + y], [13, 12 + y], [18, 12 + y], [19, 11 + y], [20, 12 + y])
    .dots(INK, [15, 14 + y], [16, 14 + y], [14, 16 + y], [15, 17 + y], [16, 17 + y], [17, 16 + y])
    .dots(c(P.gold[0]), [15, 19 + y], [16, 19 + y], [15, 20 + y], [16, 20 + y]);
  // The beat, on both sides of the drum.
  if (sway !== 0) {
    const x = sway > 0 ? 28 : 3;
    s.dots(c(P.water[2]), [x, 19], [x + sway, 20], [x + sway, 21], [x + sway, 22], [x, 23]);
  }
};
