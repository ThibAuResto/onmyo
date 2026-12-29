/**
 * Year 5's creatures of the cherry valley (docs/bestiary.md), drawn in code like
 * the ones of year 1 (creatures.ts): these are their frames on the map.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { at, BLINK, breathOf, FOOT, INK, riseOf, swayOf, type Painter } from './creaturePose';
import { parseHex } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;

/** Hanobu, 32×32: a small beast as flat as a sheet, that glides among the petals and is taken for one. */
export const hanobu: Painter = (s, view, step) => {
  const y = -riseOf(step) - 3;
  const flap = at(FOOT, step) * 1.2 + swayOf(step);
  const skin = ramp(P.blossom[0], P.blossom[1], P.blossom[2], P.blossom[3]);
  const fur = ramp(P.wood[1], P.wood[2], P.wood[3], P.washi[1]);
  if (view === 'side') {
    // Seen from the side: a petal on the air, its tail behind.
    s.shape(
      [
        [28, 13 + y + flap],
        [30, 17 + y + flap],
        [20, 19 + y],
      ],
      c(P.wood[2]),
    );
    s.ball(17, 18 + y, 10, 3.4, skin, 0.1 + flap * 0.05);
    s.ball(16, 16 + y, 7, 3.6, fur, 0.1).ball(8.5, 15.4 + y, 4.4, 4, fur);
    s.ball(10.6, 11.4 + y, 1.4, 2, fur);
    s.outline();
    s.dots(c(P.blossom[4]), [13, 20 + y], [17, 21 + y], [21, 20 + y]);
    if (step === BLINK) s.dots(INK, [6, 15 + y], [7, 15 + y]);
    else
      s.dots(INK, [6, 14 + y], [7, 14 + y], [6, 15 + y], [7, 15 + y]).dots(c(P.white), [6, 14 + y]);
    s.dots(INK, [4, 16 + y]);
    return;
  }
  const front = view === 'down';
  // The skin, held out at four corners, notched like a petal.
  for (const m of [-1, 1]) {
    s.ball(16 + m * 7, 16 + y - flap * m, 6.6, 6.2, skin, m * 0.35);
    s.ball(16 + m * 5.6, 21.4 + y + flap * m * 0.5, 5, 4.4, skin, m * -0.4);
  }
  s.ball(16, 19 + y, 5, 7.4, fur);
  if (front) s.ball(16, 13 + y, 5.4, 4.6, fur);
  else s.ball(16, 12 + y, 4.6, 4, fur).ball(16 + swayOf(step), 26 + y, 2.4, 4, fur);
  for (const m of [-1, 1]) s.ball(16 + m * 3.8, 8.8 + y, 1.4, 1.8, fur);
  s.outline();
  for (const m of [-1, 1])
    s.dots(
      c(P.blossom[4]),
      [16 + m * 9, 13 + y],
      [16 + m * 10, 14 + y],
      [16 + m * 8, 18 + y],
      [16 + m * 7, 22 + y],
    );
  if (!front) return;
  s.dots(c(P.washi[0]), [15, 18 + y], [16, 18 + y], [15, 20 + y], [16, 20 + y], [16, 22 + y]);
  for (const x of [13, 18])
    if (step === BLINK) s.dots(INK, [x, 13 + y], [x + 1, 13 + y]);
    else
      s.dots(INK, [x, 12 + y], [x + 1, 12 + y], [x, 13 + y], [x + 1, 13 + y]).dots(c(P.white), [
        x,
        12 + y,
      ]);
  s.dots(INK, [15, 15 + y], [16, 15 + y]);
};

/** Oboroga, 64×64: a great night moth, that keeps the ring of a veiled moon around it. */
export const oboroga: Painter = (s, view, step) => {
  const y = -riseOf(step) - 6;
  const beat = at(FOOT, step) * 2 + swayOf(step);
  const wing = ramp(P.stone[2], P.stone[3], P.washi[2], P.washi[1], P.washi[0]);
  const low = ramp(P.stone[1], P.stone[2], P.stone[3], P.washi[2]);
  const body = ramp(P.wood[1], P.wood[3], P.washi[1], P.white);
  /** The halo: a ring broken by the haze, that breathes. */
  const halo = (cx: number, cy: number, r: number): void => {
    for (let i = 0; i < 40; i++) {
      if ((i + step) % 5 === 0) continue;
      const a = (i / 40) * Math.PI * 2;
      s.dots(c(i % 2 === 0 ? P.gold[0] : P.washi[1]), [
        Math.round(cx + Math.cos(a) * r),
        Math.round(cy + Math.sin(a) * r),
      ]);
    }
  };
  /** A pale moon on the wing, half behind a cloud. */
  const moon = (x: number, my: number, r: number): void => {
    s.ball(x, my, r, r, ramp(P.gold[2], P.gold[1], P.gold[0], P.white));
    s.dots(c(P.stone[3]), [x - 2, my + 1], [x - 1, my + 1], [x, my + 1], [x + 1, my + 2]);
  };
  const breath = breathOf(step);
  if (view === 'side') {
    s.ball(40, 40 + y, 9, 7, low, 0.5);
    s.ball(38, 28 + y - beat, 9.5, 15, wing, 0.55);
    s.ball(30, 40 + y, 11, 4.6, body, 0.12).ball(19, 37 + y, 5, 4.8, body);
    moon(39, 25 + y - beat, 3.6);
    s.outline();
    for (let i = 0; i < 7; i++)
      s.dots(c(P.washi[2]), [16 - i, 32 + y - i], [15 - i, 34 + y - i], [18 - i, 31 + y - i]);
    s.dots(INK, [16, 36 + y], [17, 36 + y], [16, 37 + y], [17, 37 + y]);
    if (step !== BLINK) s.dots(c(P.gold[0]), [16, 36 + y]);
    halo(32, 34 + y, 26 + breath);
    return;
  }
  const front = view === 'down';
  for (const m of [-1, 1]) {
    s.ball(32 + m * 10, 45 + y + beat * 0.4, 8, 9, low, m * -0.35);
    s.ball(32 + m * 13, 31 + y - beat, 13, 9.6, wing, m * -0.42);
    moon(32 + m * 15, 30 + y - beat, 3.8);
  }
  s.ball(32, 42 + y, 4.4, 10, body).ball(32, 30 + y, 5.4, 5.6, body);
  s.outline();
  // Its antennae, like two ferns.
  for (const m of [-1, 1])
    for (let i = 0; i < 6; i++)
      s.dots(c(P.washi[2]), [32 + m * (2 + i), 24 + y - i], [32 + m * (4 + i), 25 + y - i]);
  if (front)
    for (const x of [28, 34]) {
      s.dots(INK, [x, 30 + y], [x + 1, 30 + y], [x, 31 + y], [x + 1, 31 + y]);
      if (step !== BLINK) s.dots(c(P.gold[0]), [x, 30 + y]);
    }
  else for (const dy of [36, 40, 44, 48]) s.dots(c(P.wood[1]), [31, dy + y], [32, dy + y]);
  halo(32, 35 + y, 26 + breath);
};

/** Madeka, 64×64: a long bird of the evening, its neck stretched, that asks the same thing over and over. */
export const madeka: Painter = (s, view, step) => {
  const foot = at(FOOT, step);
  const y = -riseOf(step);
  const sway = swayOf(step);
  const down = ramp(P.ink, P.hairInk[1], P.indigo[0], P.indigo[1], P.indigo[2]);
  const quill = ramp(P.ink, P.plum[0], P.plum[1], P.plum[2]);
  const horn = ramp(P.stone[1], P.stone[2], P.stone[3]);
  const leg = (x: number, lift: number): void => {
    s.ball(x, 53, 1.4, 6.6, horn);
    s.ball(x - (view === 'side' ? 1.6 : 0), 60.4 - lift, 3.2, 1.5, horn);
  };
  // Its call: it opens and shuts its beak all the time.
  const calls = step % 2 === 0;
  const eye = (x: number, ey: number): void => {
    s.dots(c(P.washi[0]), [x, ey - 1], [x + 1, ey - 1], [x, ey + 2], [x + 1, ey + 2]);
    s.dots(c(P.washi[0]), [x - 1, ey], [x - 1, ey + 1], [x + 2, ey], [x + 2, ey + 1]);
    s.dots(
      step === BLINK ? c(P.stone[3]) : INK,
      [x, ey],
      [x + 1, ey],
      [x, ey + 1],
      [x + 1, ey + 1],
    );
  };
  if (view === 'side') {
    leg(35 - foot * 3, Math.max(0, foot) * 2);
    leg(40 + foot * 3, Math.max(0, -foot) * 2);
    // The tail: three long feathers that drag.
    for (const [dx, dy] of [
      [0, 0],
      [1, 4],
      [-2, 8],
    ] as const)
      s.shape(
        [
          [44, 38 + y + dy * 0.4],
          [44, 43 + y + dy * 0.4],
          [62 + dx, 46 + dy + sway],
        ],
        c(dy === 4 ? P.plum[2] : P.plum[1]),
      );
    s.ball(37, 42 + y, 12, 7.4, down, 0.12).ball(41, 41 + y, 10, 5, quill, 0.2);
    s.ball(26, 33 + y, 4, 8, down, -0.5).ball(22.4, 21 + y, 3.2, 9, down, -0.12);
    s.ball(20, 12.6 + y, 5, 4.4, down);
    s.shape(
      [
        [16, 9 + y],
        [16, 12.6 + y],
        [5, 11 + y - (calls ? 2 : 0)],
      ],
      c(P.stone[3]),
    );
    s.shape(
      [
        [16, 12 + y],
        [16, 15 + y],
        [7, 13 + y + (calls ? 3 : 0)],
      ],
      c(P.stone[2]),
    );
    s.outline();
    eye(19, 11 + y);
    s.dots(c(P.plum[3]), [36, 40 + y], [40, 41 + y], [44, 42 + y], [38, 43 + y], [42, 44 + y]);
    return;
  }
  const front = view === 'down';
  leg(28, Math.max(0, foot) * 2);
  leg(36, Math.max(0, -foot) * 2);
  if (!front)
    for (const m of [-1, 0, 1])
      s.shape(
        [
          [29 + m * 3, 44 + y],
          [35 + m * 3, 44 + y],
          [32 + m * 7 + sway, 60],
        ],
        c(m === 0 ? P.plum[2] : P.plum[1]),
      );
  for (const m of [-1, 1]) s.ball(32 + m * 9, 42 + y, 5, 8.6, quill, m * -0.2);
  s.ball(32, 42 + y, 9.4, 9, down);
  s.ball(32, 25 + y, 3.6, 12, down);
  s.ball(32, 12.6 + y, 5.4, 4.8, down);
  if (front) {
    s.shape(
      [
        [29.5, 13 + y],
        [34.5, 13 + y],
        [32, (calls ? 23 : 20) + y],
      ],
      c(P.stone[3]),
    );
  }
  s.outline();
  if (!front) return;
  eye(27, 11 + y);
  eye(35, 11 + y);
  if (calls) s.dots(c(P.vermilion[0]), [32, 17 + y], [32, 18 + y], [31, 17 + y]);
};
