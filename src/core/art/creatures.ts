/**
 * Year 1's creatures (docs/bestiary.md), drawn in code: a 4×4 sheet each, in
 * the layout of every character sheet: a column by facing (down, up, left,
 * right), a row by step of the walk, then those of one at rest (data/gait.ts):
 * the feet stay, the body breathes, and something of its own moves.
 */
import { CREATURE_POSES } from '../../../data/gait';
import { ART_PALETTE as P } from '../../../data/palette';
import { blit, createBitmap, parseHex, type Bitmap } from './pixels';
import { at, BLINK, breathOf, FOOT, INK, loop, riseOf, swayOf, type Painter } from './creaturePose';
import { ramp, Sculpt } from './sculpt';
import { shinro } from './shinro';
import { aobiLies, kawaroLies, takoroLies } from './lying';
import { miagero } from './miagero';
import { yurazu } from './yurazu';
import { okuro, okuroSit, tadoro, teruga, tsuzumo } from './creaturesYear2';
import { hamatsu, isabi, tsuyuma } from './creaturesYear3';
import { obiko, taruhi, yudaki } from './creaturesYear4';
import { hanobu, madeka, oboroga } from './creaturesYear5';
import { ikunagi, kiriami, sagibi } from './creaturesYear6';
import { YEAR_7_CREATURES } from './creaturesYear7';

export const FACINGS = ['down', 'up', 'left', 'right'] as const;

const c = parseHex;

const FUR = ramp(P.stone[1], P.stone[2], P.stone[3], P.white);
const DUSK = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
const WATER = ramp(P.water[0], P.water[1], P.water[2]);

/** A will-o'-the-wisp: a blue flame that hangs in the air, its tip leaning with the step. */
function wisp(s: Sculpt, x: number, y: number, r: number, lean: number): void {
  const flame = (k: number, color: string): void => {
    s.shape(
      [
        [x - r * k, y],
        [x - r * k * 0.7, y - r * k],
        [x + lean, y - r * 2.6 * k],
        [x + r * k * 0.8, y - r * k],
        [x + r * k, y],
        [x, y + r * k],
      ],
      c(color),
    );
  };
  flame(1, P.water[0]);
  flame(0.72, P.water[1]);
  flame(0.4, P.white);
}

/** Aobi: a small dusk-blue fox under a white mask; its blue flames float apart from it. */
const aobi: Painter = (s, view, step) => {
  const y = -riseOf(step);
  const f = at(FOOT, step);
  /** At rest, the tail sweeps. */
  const sway = swayOf(step);
  const mask = ramp(P.washi[2], P.washi[1], P.washi[0], P.white);
  const red = c(P.vermilion[1]);
  if (view === 'side') {
    s.ball(24, 22 + y, 5.5, 2.8, DUSK, -0.7 - sway * 0.12).ball(
      26.5 - sway * 0.6,
      18.5 + y - sway,
      2.4,
      2,
      FUR,
    );
    s.ball(12 - f, 27, 1.6, 3, DUSK).ball(20 + f, 27, 1.6, 3, DUSK);
    s.ball(17, 22.5 + y, 6.5, 4.2, DUSK);
    s.shape(
      [
        [11, 12 + y],
        [13, 5 + y],
        [16, 12 + y],
      ],
      c(P.indigo[1]),
    );
    s.ball(11, 15.5 + y, 5.6, 5, DUSK)
      .ball(9.4, 16 + y, 4.6, 4.4, mask)
      .ball(5.6, 18 + y, 2.4, 1.7, mask);
    s.shape(
      [
        [8, 12 + y],
        [9.5, 6 + y],
        [12.5, 11.5 + y],
      ],
      c(P.indigo[2]),
    );
    s.outline();
    if (step === BLINK) s.dots(INK, [7, 15], [8, 15], [9, 15], [3, 17]);
    else s.dots(INK, [7, 15 + y], [8, 15 + y], [9, 14 + y], [3, 17 + y]);
    s.dots(red, [9, 11 + y], [10, 12 + y], [9, 18 + y], [10, 18 + y]);
  } else {
    const front = view === 'down';
    if (!front) s.ball(16, 28, 1, 1, DUSK);
    s.ball(12.5, 27 - Math.max(0, f), 1.9, 2.8, DUSK).ball(
      19.5,
      27 - Math.max(0, -f),
      1.9,
      2.8,
      DUSK,
    );
    s.ball(16, 23 + y, 5.4, 4.6, DUSK);
    if (front) s.ball(16, 23.5 + y, 2.6, 3, FUR);
    s.shape(
      [
        [8.5, 13 + y],
        [8.5, 4.5 + y],
        [14, 9.5 + y],
      ],
      c(P.indigo[2]),
    );
    s.shape(
      [
        [23.5, 13 + y],
        [23.5, 4.5 + y],
        [18, 9.5 + y],
      ],
      c(P.indigo[1]),
    );
    s.ball(16, 14.5 + y, 7.6, 6, DUSK);
    if (front) s.ball(16, 15.2 + y, 6, 5, mask).ball(16, 18 + y, 2.6, 2.2, mask);
    else s.ball(16 + sway, 23 + y, 2.6, 4.6, DUSK).ball(16 + sway * 2, 26.5 + y, 2, 1.8, FUR);
    s.outline();
    if (front) {
      s.dots(
        INK,
        [11, (step === BLINK ? 15 : 14) + y],
        [12, 15 + y],
        [13, 15 + y],
        [20, (step === BLINK ? 15 : 14) + y],
        [19, 15 + y],
        [18, 15 + y],
        [15, 18 + y],
        [16, 18 + y],
      );
      s.dots(
        red,
        [15, 11 + y],
        [16, 11 + y],
        [15, 12 + y],
        [16, 12 + y],
        [11, 17 + y],
        [12, 18 + y],
        [20, 17 + y],
        [19, 18 + y],
      );
    }
  }
  const float = loop([0, -1, -2, -1], step);
  const lean = f + sway;
  wisp(s, view === 'side' ? 25 : 27, 10 + float, 2.6, lean);
  wisp(s, view === 'side' ? 19.5 : 4.5, 6 - float, 2, -lean);
};

/** Kawaro: a small, sly river child, slim and wet, its dish of water among wet hair. No shell. */
const kawaro: Painter = (s, view, step) => {
  const y = -riseOf(step);
  const f = at(FOOT, step);
  const skin = ramp(P.green[1], P.green[2], P.green[3], P.green[4]);
  const hair = ramp(P.green[0], P.indigo[0], P.indigo[1]);
  const belly = ramp(P.washi[2], P.washi[1], P.washi[0]);
  const side = view === 'side';
  if (side) {
    s.ball(14 - f * 1.5, 28, 2.8, 1.8, skin).ball(18 + f * 1.5, 28, 2.8, 1.8, skin);
    s.ball(16.5, 23 + y, 4.2, 5, skin).ball(14.6, 23.5 + y, 2.4, 3.6, belly);
    s.ball(15 - f, 22.5 + y, 1.4, 3.4, skin, 0.5);
    s.ball(15.5, 13.5 + y, 7, 6, skin);
    s.ball(20.4, 12.8 + y, 3.4, 5.6, hair, -0.15).ball(15.8, 8.6 + y, 6.4, 2, hair);
    s.ball(9.4, 16.6 + y, 2, 1.5, skin);
  } else {
    s.ball(12.5, 28 - Math.max(0, f), 2.7, 1.8, skin).ball(
      19.5,
      28 - Math.max(0, -f),
      2.7,
      1.8,
      skin,
    );
    s.ball(9.6, 22 + y + f, 1.5, 3.4, skin, 0.35).ball(22.4, 22 + y - f, 1.5, 3.4, skin, -0.35);
    s.ball(16, 23 + y, 4.8, 5, skin);
    if (view === 'down') s.ball(16, 23.6 + y, 3, 3.6, belly);
    s.ball(16, 13.5 + y, 7.6, 6.2, skin);
    if (view === 'down') {
      s.ball(8.6, 12 + y, 1.5, 4.8, hair, 0.12)
        .ball(23.4, 12 + y, 1.5, 4.8, hair, -0.12)
        .ball(16, 8.4 + y, 6.8, 1.9, hair);
      s.ball(16, 16.8 + y, 3.2, 1.9, belly);
    } else s.ball(16, 13 + y, 7.8, 6.4, hair);
  }
  // The dish: a rim of white, full to the brim.
  s.ball(side ? 15.5 : 16, 7 + y, 5, 1.9, ramp(P.washi[1], P.white));
  s.outline();
  s.ball(side ? 15.5 : 16, 6.9 + y, 3.8, 1.1, WATER);
  const glint = swayOf(step) * 2;
  s.dots(c(P.white), [14 + glint, 6 + y], [15 + glint, 6 + y]);
  if (view === 'down') {
    if (step === BLINK) s.dots(INK, [11, 13], [12, 14], [13, 14], [19, 14], [20, 14], [21, 13]);
    else
      s.dots(c(P.white), [12, 13 + y], [20, 13 + y], [13, 14 + y], [19, 14 + y]).dots(
        INK,
        [11, 12 + y],
        [12, 12 + y],
        [13, 13 + y],
        [12, 14 + y],
        [20, 12 + y],
        [21, 12 + y],
        [19, 13 + y],
        [20, 14 + y],
      );
    s.dots(INK, [14, 16 + y], [15, 17 + y], [16, 17 + y], [17, 17 + y], [18, 16 + y], [19, 15 + y]);
  } else if (side) {
    if (step === BLINK) s.dots(INK, [10, 14], [11, 14], [12, 13]);
    else
      s.dots(c(P.white), [11, 14 + y]).dots(
        INK,
        [10, 12 + y],
        [11, 12 + y],
        [12, 13 + y],
        [10, 14 + y],
      );
    s.dots(INK, [8, 17 + y], [9, 17 + y], [10, 16 + y]);
  }
};

/** Takoro: a length of young bamboo with a face in its hollow, leaves for hair and hands. */
const takoro: Painter = (s, view, step) => {
  const y = -riseOf(step);
  const f = at(FOOT, step);
  /** Its leaves, in the wind. */
  const wind = f + swayOf(step);
  const cane = ramp(P.green[1], P.green[2], P.green[3], P.green[4]);
  const leaf = (x: number, ly: number, dx: number, dy: number, dark = false): void => {
    const nx = -dy * 0.28;
    const ny = dx * 0.28;
    s.shape(
      [
        [x, ly],
        [x + dx * 0.45 + nx, ly + dy * 0.45 + ny],
        [x + dx, ly + dy],
        [x + dx * 0.45 - nx, ly + dy * 0.45 - ny],
      ],
      c(dark ? P.green[1] : P.green[2]),
    );
  };
  s.ball(
    13 + (view === 'side' ? -f : 0),
    28 - (view === 'side' ? 0 : Math.max(0, f)),
    2.2,
    1.7,
    ramp(P.wood[1], P.wood[2], P.wood[3]),
  );
  s.ball(
    19 + (view === 'side' ? f : 0),
    28 - (view === 'side' ? 0 : Math.max(0, -f)),
    2.2,
    1.7,
    ramp(P.wood[1], P.wood[2], P.wood[3]),
  );
  leaf(16, 9 + y, -9, -5 + wind, true);
  leaf(16, 9 + y, 9, -6 - wind, true);
  leaf(16, 9 + y, -4, -8, false);
  leaf(16, 9 + y, 5, -8, false);
  // Three lengths of cane, each a little proud of the joint under it.
  for (const [cy, h, w] of [
    [24.5, 4, 5.2],
    [17, 5, 5.6],
    [10.5, 2.4, 5],
  ] as const) {
    for (let x = -w; x <= w; x++) {
      const lit = (w - x) / (2 * w);
      const color = cane[Math.min(3, Math.floor(lit * 3.4))] ?? c(P.green[2]);
      s.shape(
        [
          [16 + x, cy - h + y],
          [17 + x, cy - h + y],
          [17 + x, cy + h + y],
          [16 + x, cy + h + y],
        ],
        color,
      );
    }
    s.shape(
      [
        [16 - w - 0.6, cy + h - 1 + y],
        [16 + w + 1.6, cy + h - 1 + y],
        [16 + w + 1.6, cy + h + y],
        [16 - w - 0.6, cy + h + y],
      ],
      c(P.green[1]),
    );
  }
  const arm = view === 'side' ? 15 : 10;
  leaf(arm, 21 + y, view === 'side' ? -7 : -8, 3 + wind);
  if (view !== 'side') leaf(22, 21 + y, 8, 3 - wind);
  s.outline();
  if (view === 'up') return;
  const x0 = view === 'side' ? 12 : 16;
  // The face: a pale hollow, two calm eyes.
  s.ball(x0, 17 + y, view === 'side' ? 3 : 4.2, 3.4, ramp(P.washi[2], P.washi[1], P.washi[0]));
  if (view === 'down')
    s.dots(
      INK,
      ...(step === BLINK
        ? ([12, 13, 18, 19] as const).map((x) => [x, 17] as const)
        : ([13, 18] as const).flatMap((x) => [[x, 16 + y] as const, [x, 17 + y] as const])),
      [15, 19 + y],
      [16, 19 + y],
    ).dots(c(P.vermilion[3]), [12, 18 + y], [19, 18 + y]);
  else s.dots(INK, step === BLINK ? [10, 17] : [11, 16 + y], [11, 17 + y], [10, 19 + y]);
};

/** Hayute: a gust with a weasel in it: long, pale, quick; its tail and scarf are wind. */
const hayute: Painter = (s, view, step) => {
  const y = -riseOf(step) * 1.5;
  const f = at(FOOT, step) * 2;
  const sway = swayOf(step);
  const coat = ramp(P.wood[2], P.wood[3], P.washi[2], P.washi[1]);
  const wind = ramp(P.water[1], P.water[2], P.white);
  const pale = ramp(P.washi[1], P.washi[0], P.white);
  const band = ramp(P.wood[1], P.wood[2], P.wood[2]);
  if (view === 'side') {
    s.ball(23, 17 + y, 6.4, 2.2, wind, -0.75 - sway * 0.1).ball(
      27 - sway,
      12 + y,
      3.2,
      1.5,
      wind,
      -1.2 - sway * 0.2,
    );
    s.ball(11 - f, 26.5, 1.2, 2.8, coat, 0.3).ball(21 + f, 26.5, 1.2, 2.8, coat, -0.3);
    s.ball(16.5, 21.5 + y, 7.4, 3.4, coat, 0.12).ball(14, 23 + y, 5, 1.6, pale);
    s.ball(9.5, 17 + y, 4.8, 4, coat)
      .ball(8.2, 16.2 + y, 2.8, 1.5, band)
      .ball(5.6, 18.4 + y, 2.2, 1.6, pale);
    s.ball(11.8, 13 + y, 1.6, 1.7, coat);
    s.ball(13, 19.6 + y, 1.8, 2.8, wind, 0.3);
    s.outline();
    if (step === BLINK) s.dots(INK, [6, 17], [7, 17], [8, 17], [3, 18]);
    else
      s.dots(INK, [7, 16 + y], [8, 16 + y], [7, 17 + y], [3, 18 + y]).dots(c(P.white), [8, 17 + y]);
  } else {
    const front = view === 'down';
    if (front)
      s.ball(23, 21 + y, 2, 5, wind, 0.7)
        .ball(26.5 + sway * 0.6, 14 + y, 2.4, 4.4, wind, -0.1)
        .ball(24.6 + sway * 1.4, 8.6 + y, 1.8, 2.6, wind, -0.7);
    s.ball(12.8, 27 - Math.max(0, f / 2), 1.6, 2.2, coat).ball(
      19.2,
      27 - Math.max(0, -f / 2),
      1.6,
      2.2,
      coat,
    );
    s.ball(16, 22.5 + y, 4.2, 5, coat);
    if (front) s.ball(16, 23.5 + y, 2.4, 3.6, pale);
    s.ball(11, 11 + y, 1.9, 1.9, coat).ball(21, 11 + y, 1.9, 1.9, coat);
    s.ball(16, 14.5 + y, 6, 5, coat);
    if (front)
      s.ball(12.8, 14 + y, 2.3, 1.7, band, 0.25)
        .ball(19.2, 14 + y, 2.3, 1.7, band, -0.25)
        .ball(16, 17 + y, 2.8, 2.2, pale);
    s.ball(16, 19.8 + y, 4.8, 1.5, wind);
    if (!front) s.ball(16, 23 + y, 2, 5.4, wind, 0.1).ball(18 + sway * 1.5, 28 + y, 2.6, 1.3, wind);
    s.outline();
    if (front) {
      if (step === BLINK) s.dots(INK, [12, 14], [13, 14], [19, 14], [20, 14]);
      else
        s.dots(
          INK,
          [12, 13 + y],
          [13, 14 + y],
          [12, 14 + y],
          [20, 13 + y],
          [19, 14 + y],
          [20, 14 + y],
        ).dots(c(P.white), [13, 13 + y], [19, 13 + y]);
      s.dots(INK, [15, 16 + y], [16, 16 + y]);
    }
  }
  // Two blades of wind go by, never the same way.
  const go = loop([0, 3, 6, 3], step);
  const streak = c(P.water[2]);
  s.dots(
    streak,
    [2 + go, 24],
    [3 + go, 24],
    [4 + go, 24],
    [5 + go, 23],
    [24 - go, 7],
    [25 - go, 7],
    [26 - go, 6],
  );
};

/** Iwabe: stones off an old path that got up together, moss on top; eyes glow in the gap. */
const iwabe: Painter = (s, view, step) => {
  // It is slow: it leans rather than hops.
  const lean = at(FOOT, step);
  const y = 0;
  /** At rest, only its head of stone goes up and down. */
  const head = -breathOf(step);
  const rock = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const warm = ramp(P.wood[0], P.wood[1], P.stone[2], P.washi[2]);
  const moss = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const side = view === 'side';
  s.ball(9.5, 27 - Math.max(0, lean), 4, 2.8, warm).ball(
    22.5,
    27 - Math.max(0, -lean),
    4,
    2.8,
    rock,
  );
  if (!side) s.ball(5.5, 21, 3, 4, rock, 0.3).ball(26.5, 21.5, 3, 3.8, warm, -0.3);
  s.ball(16, 21.5 + y, side ? 9 : 10.5, 6, rock);
  s.ball(12 + lean * 0.5, 13 + y, 7.4, 5, warm, -0.15).ball(
    21 + lean * 0.5,
    13.5 + y,
    6,
    5.2,
    rock,
    0.2,
  );
  s.ball(16.5 + lean, 7.5 + head, 5.6, 3.6, rock, 0.1);
  s.outline();
  s.ball(15.5 + lean, 5.6 + head, 5, 2, moss, 0.1)
    .ball(23 + lean * 0.5, 9.8 + y, 3, 1.4, moss, 0.4)
    .ball(8 + lean * 0.5, 9.8 + y, 2.6, 1.2, moss, -0.4);
  // Lichen, and the joints between the stones.
  s.dots(
    c(P.green[4]),
    [13 + lean, 4 + head],
    [18 + lean, 5 + head],
    [24, 10],
    [7, 20],
    [24, 23],
    [20, 25],
  );
  s.dots(c(P.gold[1]), [21, 21], [22, 21], [22, 22], [9, 24]);
  for (let x = 6; x <= 26; x++) s.dots(INK, [x, 17 + (x % 5 === 0 ? 1 : 0)]);
  if (view === 'up') return;
  const glow = c(P.gold[0]);
  const dark =
    view === 'down'
      ? [
          [11, 15],
          [18, 15],
        ]
      : [[7, 15]];
  for (const [x, ey] of dark as [number, number][]) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s.dots(INK, [x + i, ey + j]);
    if (step !== BLINK) s.dots(glow, [x + 1, ey + 1], [x + 2, ey + 1]);
  }
};

/** Kuromoya, the lost yokai: a nue. A pale face, a striped body, a snake for a tail, all in a black cloud. */
const kuromoya: Painter = (s, view, step) => {
  const drift = loop([0, 1, 2, 1], step);
  const cloud = ramp(P.ink, P.ink, P.indigo[0], P.indigo[1]);
  const fur = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
  const face = ramp(P.vermilion[0], P.vermilion[1], P.vermilion[2], P.vermilion[3]);
  const snake = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const mane = ramp(P.stone[0], P.indigo[0], P.indigo[1], P.stone[2]);
  const side = view === 'side';
  s.ball(12, 52 - drift, 11, 7, cloud)
    .ball(50, 51 + drift - 1, 12, 8, cloud)
    .ball(32, 54, 18, 7, cloud);
  // The tail: a snake that rears up behind it.
  const coil: [number, number, number][] = [
    [50, 40, 4],
    [54, 34, 3.8],
    [55, 27, 3.6],
    [52, 21, 3.4],
    [48, 17, 3.6],
  ];
  for (const [x, ty, r] of coil) s.ball(x + (ty < 30 ? drift : 0), ty, r, r + 1, snake);
  if (!side) s.ball(20, 46, 5, 9, fur, 0.1).ball(44, 46, 5, 9, fur, -0.1);
  else s.ball(18 - drift, 47, 4.6, 9, fur, 0.15).ball(42 + drift, 47, 5, 9, fur, -0.1);
  s.ball(side ? 32 : 32, 36, side ? 17 : 14, 11, fur);
  const hx = side ? 17 : 32;
  // The mane: tufts of smoke, long and short by turns, that never lie still.
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.92 + (i / 12) * 1.16);
    const r = (i % 2 === 0 ? 20.5 : 17) + (i % 3 === step % 3 ? 1.5 : 0);
    const tip: [number, number] = [hx + Math.cos(a) * r, 25 + Math.sin(a) * r];
    const foot = (by: number): [number, number] => [
      hx + Math.cos(a + by) * 11,
      25 + Math.sin(a + by) * 11,
    ];
    s.shape([foot(-0.3), tip, foot(0.3)], c(i % 2 === 0 ? P.indigo[0] : P.indigo[1]));
  }
  s.ball(hx, 23.5, 14, 13, mane);
  if (view !== 'up')
    s.ball(side ? hx - 4 : hx, 25, side ? 8 : 9.5, 9, face).ball(
      side ? hx - 7 : hx,
      29.5,
      side ? 5 : 6,
      4,
      ramp(P.washi[2], P.washi[1], P.washi[0]),
    );
  s.outline();
  // Tiger stripes, on what shows of the body.
  for (const [x = 0, ty = 0] of side
    ? [
        [28, 28],
        [34, 27],
        [40, 30],
        [44, 34],
      ]
    : [
        [20, 34],
        [23, 40],
        [44, 34],
        [41, 40],
      ]) {
    for (let i = 0; i < 5; i++) s.dots(INK, [x + (i >> 1), ty + i], [x + 1 + (i >> 1), ty + i]);
  }
  const gold = c(P.gold[0]);
  const eye = (x: number, ey: number, flip: number): void => {
    for (let i = 0; i < 5; i++)
      s.dots(INK, [x + i * flip, ey - 2 + (i < 2 ? 1 : 0)], [x + i * flip, ey + 1]);
    if (step === BLINK) return;
    s.dots(
      gold,
      [x + flip, ey],
      [x + 2 * flip, ey],
      [x + 3 * flip, ey],
      [x + 2 * flip, ey - 1],
    ).dots(INK, [x + 2 * flip, ey]);
  };
  if (view === 'down') {
    eye(24, 24, 1);
    eye(40, 24, -1);
    for (let x = 28; x <= 36; x++) s.dots(INK, [x, 30 + (x === 28 || x === 36 ? 1 : 0)]);
    s.dots(c(P.white), [29, 31], [29, 32], [35, 31], [35, 32]).dots(INK, [31, 27], [33, 27]);
  } else if (side) {
    eye(9, 24, 1);
    for (let x = 6; x <= 13; x++) s.dots(INK, [x, 30]);
    s.dots(c(P.white), [8, 31], [8, 32]).dots(INK, [5, 27]);
  }
  s.dots(gold, [47 + drift, 16]).dots(c(P.vermilion[2]), [44 + drift, 19], [43 + drift, 20]);
  // The cloud comes over its feet.
  s.ball(20 + drift, 58, 9, 4.5, cloud)
    .ball(42 - drift, 58.5, 10, 4.5, cloud)
    .ball(5 + drift, 56, 5, 3.4, cloud)
    .ball(59 - drift, 56, 4.4, 3.4, cloud);
};

/** Each creature drawn here: its painter and the side of one frame. */
export const CREATURES = {
  aobi: { paint: aobi, size: 32 },
  kawaro: { paint: kawaro, size: 32 },
  takoro: { paint: takoro, size: 32 },
  aobiLies: { paint: aobiLies, size: 32 },
  kawaroLies: { paint: kawaroLies, size: 32 },
  takoroLies: { paint: takoroLies, size: 32 },
  hayute: { paint: hayute, size: 32 },
  iwabe: { paint: iwabe, size: 32 },
  kuromoya: { paint: kuromoya, size: 64 },
  tadoro: { paint: tadoro, size: 32 },
  teruga: { paint: teruga, size: 32 },
  tsuzumo: { paint: tsuzumo, size: 32 },
  isabi: { paint: isabi, size: 32 },
  tsuyuma: { paint: tsuyuma, size: 32 },
  hamatsu: { paint: hamatsu, size: 32 },
  okuro: { paint: okuro, size: 64 },
  okuroSit: { paint: okuroSit, size: 64 },
  shinro: { paint: shinro, size: 192 },
  taruhi: { paint: taruhi, size: 64 },
  obiko: { paint: obiko, size: 32 },
  yudaki: { paint: yudaki, size: 64 },
  hanobu: { paint: hanobu, size: 32 },
  oboroga: { paint: oboroga, size: 64 },
  madeka: { paint: madeka, size: 64 },
  sagibi: { paint: sagibi, size: 64 },
  ikunagi: { paint: ikunagi, size: 64 },
  kiriami: { paint: kiriami, size: 64 },
  yurazu: { paint: yurazu, size: 192 },
  miageroTall: { paint: miagero, size: 192 },
  ...YEAR_7_CREATURES,
} as const satisfies Record<string, { paint: Painter; size: number }>;
export type DrawnCreature = keyof typeof CREATURES;
export const DRAWN = Object.keys(CREATURES) as DrawnCreature[];

/** The whole sheet of a creature; its other rows left blank if only the first `rows` are asked for. */
export function creatureSheet(id: DrawnCreature, rows: number = CREATURE_POSES): Bitmap {
  const { paint, size } = CREATURES[id];
  const sheet = createBitmap(4 * size, CREATURE_POSES * size);
  FACINGS.forEach((facing, column) => {
    for (let step = 0; step < rows; step++) {
      const view = facing === 'left' || facing === 'right' ? 'side' : facing;
      const s = new Sculpt(size, INK, facing === 'right');
      paint(s, view, step);
      blit(sheet, s.image, column * size, step * size);
    }
  });
  return sheet;
}
