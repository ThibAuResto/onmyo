/**
 * Year 2's creatures of the rice fields (docs/bestiary.md), drawn in code like
 * the ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { parseHex } from './pixels';
import { at, BLINK, breathOf, FOOT, INK, loop, riseOf, swayOf, type Painter } from './creaturePose';
import { ramp, type Sculpt } from './sculpt';

const c = parseHex;

/** Tadoro: a round clod of mud that asks for its field back, young rice on its head. */
export const tadoro: Painter = (s, view, step) => {
  // Mud does not hop: it spreads, then gathers itself.
  const wide = riseOf(step);
  const lean = at(FOOT, step);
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
        [x0 + tip + lean + swayOf(step), 14 - h],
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
    if (step === BLINK) {
      s.dots(INK, [x - 1, 22], [x, 22], [x + 1, 22], [x + 2, 22]);
      return;
    }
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
  /** At rest, its throat swells and the moon with it. */
  const throat = breathOf(step) * 0.8;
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
    s.ball(9.5 - throat * 0.5, 22 + y, 4.2 + throat, 3.6 + throat * 0.6, moon);
    s.outline();
    if (step === BLINK) s.dots(INK, [10, 14], [11, 14], [12, 14], [13, 14]);
    else
      s.dots(c(P.gold[0]), [11, 12 + y], [12, 12 + y], [11, 13 + y], [12, 14 + y]).dots(INK, [
        12,
        13 + y,
      ]);
    s.dots(INK, [5, 18 + y], [6, 19 + y], [7, 19 + y], [8, 19 + y], [9, 19 + y]);
    return;
  }
  const front = view === 'down';
  for (const m of [-1, 1]) {
    s.ball(16 + m * 8.2, 25 + y * 0.5, 3.4, 3.6, skin, -m * 0.4);
    s.ball(16 + m * (8.6 + reach * 0.6), 28.4 + y * 0.3, 3.2, 1.2, skin);
  }
  s.ball(16, 22 + y, 8 + throat * 0.9, 6, back);
  s.ball(11, 13.4 + y, 2.9, 2.9, skin).ball(21, 13.4 + y, 2.9, 2.9, skin);
  s.ball(16, 17.4 + y, 7.8, 4.4, back);
  if (front) {
    s.ball(16, 23.6 + y, 5.4 + throat, 4.4 + throat * 0.5, moon);
    s.ball(11.4, 27.8 + y * 0.5, 1.5, 1.6, skin).ball(20.6, 27.8 + y * 0.5, 1.5, 1.6, skin);
  }
  s.outline();
  if (front) {
    if (step === BLINK)
      s.dots(INK, ...[9, 10, 11, 12, 20, 21, 22, 23].map((x) => [x, 14] as const));
    else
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
  // One hand strikes, then the other: it dances as it walks, and beats on at rest, its feet still.
  const beat = loop(FOOT, step);
  const sway = beat - swayOf(step);
  const y = -riseOf(step);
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
    s.ball(14 - (beat < 0 ? 2.5 : 0), 20.5 + y, 3.6, 1.7, dark, beat < 0 ? 0 : -0.5);
    s.outline();
    if (step === BLINK) s.dots(INK, [9, 13], [10, 13], [11, 13]);
    else s.dots(INK, [10, 12 + y], [10, 13 + y]).dots(c(P.white), [11, 12 + y]);
    s.dots(INK, [5, 14 + y], [6, 14 + y], [7, 16 + y]);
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
      const strikes = beat === m;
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
  // Its eyes smile; shut, they are flat.
  const lid = step === BLINK ? 12 : 11 + y;
  s.dots(INK, [11, 12 + y], [12, lid], [13, 12 + y], [18, 12 + y], [19, lid], [20, 12 + y])
    .dots(INK, [15, 14 + y], [16, 14 + y], [14, 16 + y], [15, 17 + y], [16, 17 + y], [17, 16 + y])
    .dots(c(P.gold[0]), [15, 19 + y], [16, 19 + y], [15, 20 + y], [16, 20 + y]);
  // The beat, on both sides of the drum.
  if (beat !== 0) {
    const x = beat > 0 ? 28 : 3;
    s.dots(c(P.water[2]), [x, 19], [x + beat, 20], [x + beat, 21], [x + beat, 22], [x, 23]);
  }
};

const NIGHT = ramp(P.hairInk[0], P.hairInk[1], P.hairInk[2], P.hairInk[3]);
/** Its underside, its muzzle, the tip of its tail: ash, a little lighter than the night. */
const ASH = ramp(P.hairInk[1], P.hairInk[3], P.stone[2], P.stone[3]);

/** The eyes send the lanterns' light back: drawn last, over the ink. */
function gleam(s: Sculpt, shut: boolean, ...eyes: readonly (readonly [number, number])[]): void {
  for (const [x, y] of eyes) {
    if (shut) {
      s.dots(INK, [x - 1, y + 1], [x, y + 1], [x + 1, y + 1], [x + 2, y + 1]);
      continue;
    }
    s.dots(c(P.gold[0]), [x, y], [x + 1, y]).dots(c(P.gold[1]), [x, y + 1], [x + 1, y + 1]);
  }
}

/** The head from the front, its chin at `y`: tall ears, a long narrow muzzle. */
function wolfHead(s: Sculpt, x: number, y: number, front: boolean): void {
  for (const m of [-1, 1]) {
    s.shape(
      [
        [x + m * 10, y - 12],
        [x + m * 10.5, y - 29],
        [x + m * 2, y - 19],
      ],
      c(m < 0 ? P.hairInk[3] : P.hairInk[2]),
    );
    if (front)
      s.shape(
        [
          [x + m * 8.4, y - 17],
          [x + m * 9, y - 25],
          [x + m * 4.6, y - 19],
        ],
        c(P.hairInk[0]),
      );
    // The cheeks, in points.
    s.shape(
      [
        [x + m * 6, y - 16],
        [x + m * 14.5, y - 6],
        [x + m * 10, y - 6],
        [x + m * 11, y - 1],
        [x + m * 3, y - 3],
      ],
      c(m < 0 ? P.hairInk[3] : P.hairInk[1]),
    );
  }
  s.ball(x, y - 12, 10.5, 9.5, NIGHT);
  if (front) s.ball(x, y - 4.5, 4.6, 6.5, ASH);
}

/** The mane of the shoulders, seen from the side: locks that fall back, the pale chest under them. */
function ruff(s: Sculpt, x: number, y: number): void {
  s.ball(x, y, 11.5, 11.5, NIGHT, -0.4);
  s.ball(x - 4.5, y + 5, 5.4, 6, ASH, -0.3);
  for (const [dx, dy, reach] of [
    [-3, -10, 9],
    [2, -8, 11],
    [5, -3, 11],
    [5, 3, 10],
    [2, 8, 8],
  ] as const) {
    s.shape(
      [
        [x + dx - 4, y + dy - 2],
        [x + dx + reach, y + dy + 1],
        [x + dx - 2, y + dy + 5],
      ],
      c(dy < 0 ? P.hairInk[3] : P.hairInk[1]),
    );
  }
}

/** The head from the side, its middle at `x`, `y`; closes the drawing: the line, then the eye. */
function wolfProfile(s: Sculpt, x: number, y: number, shut: boolean): void {
  s.shape(
    [
      [x + 3, y - 4],
      [x + 8, y - 17],
      [x + 11, y - 1],
    ],
    c(P.hairInk[1]),
  );
  s.ball(x, y, 9.6, 8.6, NIGHT).ball(x - 7, y + 3.6, 6.4, 3.9, ASH, -0.14);
  // The bridge of the nose, dark over the pale muzzle.
  s.ball(x - 5.5, y + 0.6, 6, 2.8, NIGHT, -0.34);
  s.shape(
    [
      [x - 4, y - 5],
      [x + 1, y - 19],
      [x + 6, y - 4],
    ],
    c(P.hairInk[3]),
  );
  s.shape(
    [
      [x - 1, y - 7],
      [x + 1.4, y - 15],
      [x + 3.4, y - 6],
    ],
    c(P.hairInk[0]),
  );
  s.shape(
    [
      [x + 1, y - 1],
      [x + 13, y + 3],
      [x + 7, y + 4],
      [x + 10, y + 9],
      [x + 3, y + 7],
      [x + 3, y + 11],
      [x - 3, y + 6],
    ],
    c(P.hairInk[3]),
  );
  s.outline();
  s.dots(INK, [x - 13, y + 2], [x - 12, y + 2], [x - 13, y + 3], [x - 12, y + 3]);
  for (let i = -11; i < -4; i++) s.dots(INK, [x + i, y + 5]);
  s.dots(INK, [x - 5, y - 2], [x - 4, y - 3], [x - 3, y - 3], [x - 2, y - 3]);
  gleam(s, shut, [x - 4, y - 2]);
}

/** Okuro, the wolf who sees travellers home: tall, thin, night-coloured. No white, no mark, no bone. */
export const okuro: Painter = (s, view, step) => {
  const y = -riseOf(step);
  const f = at(FOOT, step) * 2.5;
  /** Its tail, at rest. */
  const sweep = swayOf(step);
  const shut = step === BLINK;
  if (view === 'side') {
    // The tail hangs low, and sweeps.
    s.ball(53, 42 + y, 9, 4.4, NIGHT, 0.8 + sweep * 0.06).ball(
      58 - sweep,
      50 + y,
      4.6,
      3.2,
      ASH,
      1,
    );
    for (const [x, lift, far] of [
      [28, -f, true],
      [48, f, true],
      [24, f, false],
      [45, -f, false],
    ] as const) {
      const fur = far ? ramp(P.hairInk[0], P.hairInk[0], P.hairInk[1], P.hairInk[2]) : NIGHT;
      s.ball(x + lift * 0.4, 46, 4.2, 8, fur, lift * 0.03)
        .ball(x + lift, 54, 2.8, 6.5, fur)
        .ball(x + lift - 1.4, 60, 3.8, 2, far ? fur : ASH);
    }
    s.ball(37, 38.5 + y, 15, 7.6, NIGHT, -0.04).ball(45, 38.5 + y, 8, 8, NIGHT);
    ruff(s, 25, 35 + y);
    wolfProfile(s, 15, 25 + y, shut);
    return;
  }
  const front = view === 'down';
  if (front) s.ball(32, 40 + y, 3, 6, NIGHT);
  for (const m of [-1, 1]) {
    const lift = Math.max(0, m * f);
    s.ball(32 + m * 9, 47 + y, 4, 8, NIGHT).ball(32 + m * 8, 55 - lift / 2, 2.6, 6, NIGHT);
    s.ball(32 + m * 8, 60 - lift, 3.6, 2, ASH);
  }
  s.ball(32, 42 + y, 12, 11, NIGHT);
  if (front) {
    s.shape(
      [
        [24, 34 + y],
        [40, 34 + y],
        [38, 44 + y],
        [35, 42 + y],
        [32, 51 + y],
        [29, 42 + y],
        [26, 44 + y],
      ],
      c(P.hairInk[3]),
    );
  }
  wolfHead(s, 32, 36 + y, front);
  if (!front) {
    const tail = f + sweep * 1.5;
    s.ball(32 + tail, 47 + y, 4.4, 10, NIGHT, tail * 0.05).ball(
      32 + tail * 1.4,
      56 + y,
      3,
      3.6,
      ASH,
    );
  }
  s.outline();
  if (front) {
    gleam(s, shut, [25, 23 + y], [37, 23 + y]);
    s.dots(INK, [31, 32 + y], [32, 32 + y], [31, 33 + y], [32, 33 + y], [31, 36 + y], [32, 36 + y]);
  }
};

/** The same, sat down, as whoever he follows sits down: the tail round his feet. */
export const okuroSit: Painter = (s, view, step) => {
  const breath = -riseOf(step);
  const sweep = swayOf(step);
  const shut = step === BLINK;
  if (view === 'side') {
    s.ball(48, 57, 11, 3.6, NIGHT, 0.12).ball(58, 58 - Math.max(0, sweep), 3.8, 2.8, ASH);
    s.ball(41, 50, 10.5, 10, NIGHT).ball(35, 42, 10, 12, NIGHT, -0.5);
    s.ball(29, 50, 4, 10, NIGHT).ball(27, 59.8, 4.4, 2, ASH).ball(43, 59.6, 6.4, 2.2, ASH);
    ruff(s, 29, 36 + breath);
    wolfProfile(s, 20, 24 + breath, shut);
    return;
  }
  const front = view === 'down';
  s.ball(32, 50, 14, 10.5, NIGHT).ball(32, 40, 10.5, 12, NIGHT);
  if (front) {
    s.ball(43, 58, 9, 3, NIGHT, 0.1).ball(51, 58 - Math.max(0, sweep), 3.2, 2.4, ASH);
    for (const m of [-1, 1])
      s.ball(32 + m * 4.6, 51, 3, 9, NIGHT).ball(32 + m * 4.8, 59.6, 3.6, 2, ASH);
    s.shape(
      [
        [25, 35],
        [39, 35],
        [37, 44],
        [34, 42],
        [32, 50],
        [30, 42],
        [27, 44],
      ],
      c(P.hairInk[3]),
    );
  } else s.ball(34, 58, 12, 3.4, NIGHT, 0.08).ball(45, 58.6 - Math.max(0, sweep), 3.4, 2.4, ASH);
  wolfHead(s, 32, 36 + breath, front);
  s.outline();
  if (front) {
    gleam(s, shut, [25, 23 + breath], [37, 23 + breath]);
    s.dots(
      INK,
      ...([32, 33, 36] as const).flatMap((ny) => [
        [31, ny + breath] as const,
        [32, ny + breath] as const,
      ]),
    );
  }
};
