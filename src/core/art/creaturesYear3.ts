/**
 * Year 3's creatures of the coast (docs/bestiary.md), drawn in code like the
 * ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { parseHex } from './pixels';
import { BLINK, breathOf, FOOT, INK, loop, riseOf, swayOf, at, type Painter } from './creaturePose';
import { ramp } from './sculpt';

const c = parseHex;

/** Isabi: a hermit crab in an old fishing lantern, its fire still in it. */
export const isabi: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const y = -riseOf(step);
  const crab = ramp(P.vermilion[0], P.vermilion[1], P.vermilion[2], P.vermilion[3]);
  const iron = ramp(P.stone[0], P.stone[1], P.stone[2]);
  const glow = ramp(P.gold[1], P.gold[0], P.washi[0], P.white);
  const side = view === 'side';
  const x0 = side ? 19 : 16;
  // Its legs, thin, under the lantern.
  for (const m of [-1, 1])
    for (const [dx, k] of [
      [6, 1],
      [9.5, -1],
    ] as const)
      s.ball(
        (side ? 15 : 16) + m * dx + foot * k,
        28 - (foot === k * m ? 1 : 0),
        1.5,
        2.4,
        crab,
        -m * 0.5,
      );
  // The lantern: a foot, a round glass in its bars, a cap and a ring.
  s.ball(x0, 23.5 + y, 8, 2.4, iron);
  s.ball(x0, 16.5 + y, 7.6, 7.4, glow);
  s.ball(x0, 9.4 + y, 5.6, 2.4, iron).ball(x0, 7.2 + y, 2.6, 1.8, iron);
  if (view !== 'up') {
    const front = side ? 9 : 16;
    s.ball(front, 25 + y, side ? 5 : 6.4, 3.4, crab);
    // One claw larger than the other.
    s.ball(front - (side ? 3.5 : 8), 26 + y - Math.max(0, foot), 3.6, 2.8, crab, 0.4);
    s.ball(front + (side ? 3 : 7.6), 27 + y - Math.max(0, -foot), 2.4, 2, crab, -0.4);
    for (const dx of side ? [-3, 1] : [-3, 3]) s.ball(front + dx, 21.5 + y, 1.8, 2.6, crab);
  }
  s.outline();
  // The bars, over the glass.
  for (const dx of [-5, 0, 5])
    for (let j = 11; j <= 21; j++)
      if (dx !== 0 || view === 'up' || j < 19)
        s.dots(c(P.stone[0]), [x0 + dx + (j < 13 || j > 20 ? -Math.sign(dx) : 0), j + y]);
  s.dots(
    c(P.stone[0]),
    [x0 - 2, 5 + y],
    [x0 + 2, 5 + y],
    [x0 - 1, 4 + y],
    [x0, 4 + y],
    [x0 + 1, 4 + y],
  );
  // The flame leans one way, then the other.
  const lean = swayOf(step);
  s.dots(
    c(P.vermilion[2]),
    [x0 - 2, 17 + y],
    [x0 - 2, 18 + y],
    [x0 + 2, 17 + y],
    [x0 + 2, 18 + y],
  ).dots(
    c(P.vermilion[3]),
    [x0 - 2 + lean, 15 + y],
    [x0 + 2 + lean, 15 + y],
    [x0 - 2, 16 + y],
    [x0 + 2, 16 + y],
  );
  if (view === 'up') return;
  const eyes = side ? [5, 9] : [12, 18];
  for (const x of eyes) {
    if (step === BLINK) s.dots(INK, [x, 21], [x + 1, 21]);
    else
      s.dots(INK, [x, 20 + y], [x + 1, 20 + y], [x, 21 + y], [x + 1, 21 + y]).dots(c(P.white), [
        x,
        20 + y,
      ]);
  }
};

/** Tsuyuma: a round snail the colour of hydrangeas; a drop always about to fall from its shell. */
export const tsuyuma: Painter = (s, view, step) => {
  // It slides: it stretches, then gathers.
  const long = loop([0, 1, 2, 1], step < 4 ? step : 0);
  const y = -breathOf(step) * 0.5;
  const skin = ramp(P.water[0], P.water[1], P.water[2], P.snow[2]);
  const shell = ramp(P.indigo[1], P.indigo[2], P.indigo[3], P.indigo[3], P.plum[3]);
  const wet = ramp(P.water[0], P.water[1], P.water[2], P.white);
  /** A horn, one pixel wide, a bead at its end. */
  const horn = (x: number, foot: number, lean: number): void => {
    const tip = x + lean + swayOf(step);
    s.dots(c(P.water[1]), [x, foot], [x, foot - 1], [x + lean * 0.5, foot - 2], [tip, foot - 3]);
    s.ball(tip + 0.5, foot - 4.5, 1.3, 1.3, skin);
  };
  if (view === 'side') {
    s.ball(16 - long * 0.5, 27.6, 12 + long * 0.7, 2.6, skin);
    s.ball(19, 17 + y, 9.6, 9.4, shell);
    s.ball(7.5 - long * 0.7, 23, 4.2, 4.4, skin);
    horn(5 - long * 0.7, 19, -2);
    horn(9 - long * 0.7, 19, 1);
  } else if (view === 'up') {
    horn(12, 8 + y, -2);
    horn(19, 8 + y, 2);
    s.ball(16, 27.4, 9 + long * 0.5, 2.8, skin);
    s.ball(16, 17 + y, 9.8, 9.6, shell);
  } else {
    s.ball(16, 27.4, 9 + long * 0.5, 2.8, skin);
    s.ball(16, 13 + y, 9.8, 9.6, shell);
    s.ball(16, 23.4, 6.6, 5, skin);
    horn(12, 19, -2);
    horn(19, 19, 2);
  }
  // The drop: it swells with each breath.
  const [dx, dy] = view === 'side' ? [28.5, 20] : [26, 17];
  s.ball(dx, dy + 1.5, 1.9, 2.4 + breathOf(step) * 0.6, wet);
  s.outline();
  // The whorl, and flowers along it.
  const [wx, wy] = view === 'side' ? [19, 16] : view === 'up' ? [15, 16] : [15, 10];
  const turns = view === 'down' ? 1.3 : 1.9;
  for (let a = 0; a < turns * Math.PI * 2; a += 0.12) {
    const r = 1 + a * 0.52;
    s.dots(c(P.indigo[0]), [wx + Math.cos(a) * r, wy + y + Math.sin(a) * r]);
  }
  s.dots(c(P.water[2]), [wx - 4, wy - 4 + y], [wx + 5, wy - 2 + y], [wx - 1, wy - 7 + y]);
  if (view !== 'down') s.dots(c(P.plum[3]), [wx + 3, wy + 6 + y], [wx - 5, wy + 3 + y]);
  s.dots(c(P.white), [dx - 1, dy + 1]);
  if (view === 'up') return;
  const eye = (x: number, top: number): void => {
    if (step === BLINK) s.dots(INK, [x, top + 1], [x + 1, top + 1]);
    else
      s.dots(INK, [x, top], [x + 1, top], [x, top + 1], [x + 1, top + 1]).dots(c(P.white), [
        x,
        top,
      ]);
  };
  if (view === 'side') {
    const x = Math.round(5 - long * 0.7);
    eye(x, 22);
    s.dots(INK, [x, 25], [x + 1, 25]).dots(c(P.rose[2]), [x + 3, 24]);
  } else {
    eye(12, 22);
    eye(18, 22);
    s.dots(INK, [15, 25], [16, 25]).dots(c(P.rose[2]), [11, 25], [20, 25]);
  }
};

/** Hamatsu: a small leaning pine; it only moves when nobody looks. */
export const hamatsu: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const sway = swayOf(step) * 0.6;
  const bark = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
  const pine = ramp(P.cedar[0], P.cedar[1], P.cedar[2], P.cedar[3], P.cedar[4]);
  // Which way the sea wind bent it.
  const bend = view === 'up' ? -1 : 1;
  const x = (d: number): number => 16 + bend * d;
  // Roots for feet.
  s.ball(11 + foot, 28.6 - Math.max(0, foot), 3.4, 1.5, bark, 0.2)
    .ball(21 + foot, 28.6 - Math.max(0, -foot), 3.4, 1.5, bark, -0.2)
    .ball(16, 28.4, 3, 1.6, bark);
  // The trunk goes one way, then the other.
  s.ball(x(-1), 24, 4.6, 5, bark)
    .ball(x(-3), 18.6, 3, 4.6, bark, bend * 0.3)
    .ball(x(-1), 13.5, 2.3, 4, bark, -bend * 0.7)
    .ball(x(3), 10.5, 1.8, 3.4, bark, -bend * 0.9);
  // Flat crowns of needles, one over the other.
  s.ball(x(-7 + sway), 14.6, 6, 2.8, pine)
    .ball(x(7 + sway), 12.4, 7, 3.2, pine)
    .ball(x(0 + sway * 1.5), 6.4, 8.4, 3.8, pine);
  s.outline();
  s.dots(
    c(P.cedar[4]),
    ...(
      [
        [-9, 13],
        [-5, 13],
        [4, 10],
        [9, 11],
        [-4, 4],
        [1, 3],
        [5, 5],
      ] as const
    ).map(([dx, dy]) => [x(dx + sway), dy] as const),
  );
  s.dots(c(P.wood[0]), [x(-2), 19], [x(-4), 17], [x(1), 27]);
  // A cone, forgotten there.
  s.dots(c(P.wood[2]), [x(7), 16], [x(8), 16], [x(7), 17]).dots(c(P.wood[1]), [x(8), 17]);
  if (view === 'up') return;
  // Two knots in the bark that look straight ahead.
  const eyes = view === 'side' ? [12] : [12, 17];
  for (const e of eyes) {
    if (step === BLINK) s.dots(INK, [e, 24], [e + 1, 24]);
    else
      s.dots(c(P.gold[0]), [e, 23], [e + 1, 23], [e, 24], [e + 1, 24]).dots(
        INK,
        [e + 1, 23],
        [e + 1, 24],
      );
  }
};
