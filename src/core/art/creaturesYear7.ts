/**
 * Year 7's creatures of the empty school (docs/bestiary.md): one drawing each,
 * for the map and for the fight, as Miagero's (miagero.ts).
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { BLINK, breathOf, FOOT, at, INK, swayOf, type Painter } from './creaturePose';
import { both, Figure, limb, oval, poly, type Point } from './figure';
import { hash } from './noise';
import { blit, parseHex } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;

/** How it stands: which way, and what of it moves. */
interface Stance {
  readonly view: 'down' | 'up' | 'side';
  /** -1 to 1: one way, then the other. */
  readonly sway: number;
  /** 0 to 1: how full of air it is. */
  readonly breath: number;
  readonly blink: boolean;
}
type Whole = (f: Figure, stance: Stance) => void;

const WOOD = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
const SHEET = ramp(P.lines.washi, P.washi[2], P.washi[1], P.washi[0]);
/** Behind the paper, a room where no lamp is lit. */
const ROOM = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);

/** One eye in a square of paper: a damp grey ring round it, and it looks where one stands. */
function eye(f: Figure, x: number, y: number, r: number, look: number, shut: boolean): void {
  if (shut) {
    f.tint(
      INK,
      limb([x - r, y], 0.7, [x, y + r * 0.4], 0.8),
      limb([x, y + r * 0.4], 0.8, [x + r, y], 0.7),
    );
    return;
  }
  const almond = both(
    oval(x, y + r * 0.7, r * 1.3, r * 1.35),
    oval(x, y - r * 0.7, r * 1.3, r * 1.35),
  );
  f.tint(c(P.stone[2]), oval(x, y, r * 1.35, r * 0.95));
  f.tint(c(P.white), almond);
  f.tint(c(P.indigo[2]), both(oval(x + look, y, r * 0.55, r * 0.62), almond));
  f.tint(INK, both(oval(x + look, y, r * 0.3, r * 0.36), almond));
}

/**
 * Shojime: a paper door out of its rail, that walks on the two ends of its frame,
 * eyes in its squares. Several, never one alone: they look whether someone is home.
 */
const shojime: Whole = (f, { view, sway, breath, blink }) => {
  const y = -breath * 2;
  if (view === 'side') {
    // Edge on: a post, the paper swollen on both sides, a torn strip that trails.
    f.part(SHEET, [
      limb([70, 44 + y], 3, [92, 36 + y + sway * 5], 1),
      limb([70, 70 + y], 3, [88, 74 + y - sway * 5], 1),
    ]);
    f.part(SHEET, [oval(62, 56 + y, 11, 40)], { light: 2, shade: 3 });
    f.part(WOOD, [poly([58, 12 + y], [68, 12 + y], [70, 112], [60, 112])], { light: 1, shade: 2 });
    f.part(WOOD, [limb([64 - sway * 8, 116], 4.4, [66 + sway * 8, 116], 4.4)]);
    for (const [dy, r] of [
      [32, 4],
      [54, 5],
      [78, 4],
    ] as const)
      eye(f, 54, dy + y, r, -1.4, blink);
    f.outline();
    return;
  }
  const back = view === 'up';
  const lean = sway * 3;
  /** A point of the door, from its own corners: it leans as it goes. */
  const on = (u: number, v: number): Point => [
    32 + u * 64 + (1 - v) * lean,
    10 + y + v * (102 - y),
  ];
  const slab = (u0: number, v0: number, u1: number, v1: number) =>
    poly(on(u0, v0), on(u1, v0), on(u1, v1), on(u0, v1));
  // A strip that came unstuck, on the right.
  f.part(SHEET, [
    limb(on(0.98, 0.34), 3.4, [106 + lean, 40 + y - sway * 3], 2.4),
    limb([106 + lean, 40 + y - sway * 3], 2.4, [112 + lean, 52 + y + sway * 4], 0.8),
  ]);
  // Its feet: the two ends of the frame, one before the other.
  f.part(WOOD, [
    limb([38, 108], 4.4, [36 - Math.max(0, sway) * 3, 119 - Math.max(0, sway) * 3], 4.6),
  ]);
  f.part(WOOD, [
    limb([90, 108], 4.4, [92 + Math.max(0, -sway) * 3, 119 - Math.max(0, -sway) * 3], 4.6),
  ]);
  f.part(
    back ? ramp(P.lines.washi, P.stone[2], P.washi[2], P.washi[1]) : SHEET,
    [slab(0, 0, 1, 1)],
    {
      light: 0,
      shade: 0,
    },
  );
  // Yellowed where the damp went up.
  for (let i = 0; i < 9; i++) {
    const [px, py] = on(0.1 + hash(i, 1, 701) * 0.8, 0.55 + hash(i, 2, 701) * 0.4);
    f.tint(c(P.washi[2]), both(oval(px, py, 6, 4), slab(0, 0, 1, 1)));
  }
  // Two squares torn: the dark of a room behind.
  const holes = [
    [0.73, 0.2, 9, 10],
    [0.26, 0.66, 10, 8],
  ] as const;
  for (const [u, v, rx, ry] of holes) {
    const [x, hy] = on(u, v);
    const spiky = (px: number, py: number): boolean => {
      const turn = Math.atan2(py - hy, px - x);
      const far = Math.hypot((px - x) / rx, (py - hy) / ry);
      return far < 0.78 + 0.2 * Math.cos(turn * 7);
    };
    f.part(ROOM, [spiky], { light: 0, shade: 2 });
  }
  if (!back) {
    // Out of step with each other: when some blink, the others watch.
    eye(f, ...on(0.25, 0.2), 8, 1.2, false);
    eye(f, ...on(0.74, 0.43), 9.4, -1.6, blink);
    eye(f, ...on(0.25, 0.43), 6, 1.6, blink);
    eye(f, ...on(0.75, 0.67), 6.6, -0.6, false);
    const [hx, hy] = on(0.26, 0.665);
    f.tint(c(P.gold[0]), oval(hx - 2.6, hy, 1.3, 1.6), oval(hx + 2.6, hy, 1.3, 1.6));
  } else {
    // From behind, only their shadow on the paper.
    for (const [u, v, r] of [
      [0.75, 0.43, 8],
      [0.26, 0.2, 7],
    ] as const)
      f.tint(c(P.stone[1]), oval(...on(u, v), r, r * 0.6));
  }
  // The lattice, then the frame.
  const bars = [
    slab(0.485, 0, 0.515, 0.8),
    ...[0.31, 0.545].map((v) => slab(0, v - 0.011, 1, v + 0.011)),
  ];
  f.part(WOOD, bars, { light: 1, shade: 1 });
  f.part(
    WOOD,
    [
      slab(-0.04, -0.02, 1.04, 0.045),
      slab(-0.04, 0, 0.05, 1),
      slab(0.95, 0, 1.04, 1),
      slab(0, 0.79, 1, 1),
    ],
    { light: 1, shade: 2 },
  );
  f.part(WOOD, [slab(0.1, 0.84, 0.9, 0.955)], { light: 0, shade: 1 });
  f.outline();
};

/**
 * Usukemu: the last smoke of a stove gone cold, up from a spoonful of ash. It is a
 * ribbon that rolls up at its end, two embers in the roll. No ball, no skull, no human face.
 */
const usukemu: Whole = (f, { view, sway, breath, blink }) => {
  const back = view === 'up';
  const m = back ? -1 : 1;
  const thin = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const smoke = ramp(P.stone[0], P.stone[2], P.stone[3], P.snow[1]);
  const pale = ramp(P.stone[1], P.stone[3], P.snow[1], P.white);
  const ash = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
  /** Its middle, from the ash (0) to where it starts to roll up (1). */
  const stem = (t: number): Point => [
    64 + m * Math.sin(t * Math.PI * 1.9 + sway * 0.5) * (5 + t * 17),
    110 - t * (66 + breath * 4),
  ];
  const [tx, ty] = stem(1);
  /** Its roll, from outside to the middle. */
  const roll = (t: number): Point => {
    const turn = Math.PI * (0.62 - t * 2.15);
    const r = 23 * (1 - t * 0.78);
    return [tx + m * (6 + Math.cos(turn) * r), ty - 17 + Math.sin(turn) * r];
  };
  const along = (at: (t: number) => Point, n: number, r0: number, r1: number) =>
    Array.from({ length: n }, (_, i) =>
      limb(at(i / n), r0 + ((r1 - r0) * i) / n, at((i + 1) / n), r0 + ((r1 - r0) * (i + 1)) / n),
    );
  // Thinner threads that go their own way behind.
  for (const [side, long] of [
    [-1, 0.62],
    [1, 0.44],
  ] as const) {
    const thread = (t: number): Point => [
      64 + side * (6 + t * 25 + Math.sin(t * 7 + sway + side) * 5),
      108 - t * 100 * long,
    ];
    f.part(thin, along(thread, 12, 4.2, 0.6), { light: 1, shade: 1 });
  }
  f.part(ash, [oval(64, 114, 24, 7), oval(58, 110, 12, 6)], { light: 1, shade: 2 });
  // Thin where it leaves the ash, and a few puffs that let go of it.
  f.part(smoke, along(stem, 22, 3.5, 10), { light: 2, shade: 2 });
  for (const [t, off, r] of [
    [0.3, 15, 3.4],
    [0.52, -17, 4],
    [0.74, 16, 2.8],
  ] as const) {
    const [x, y] = stem(t);
    f.part(smoke, [oval(x + m * off, y - breath * 3, r * 1.3, r)], { light: 1, shade: 1 });
  }
  f.part(smoke, [oval(tx + m * 6, ty - 17, 19, 18)], { light: 0, shade: 0, line: false });
  f.part(pale, along(roll, 26, 9, 5), { light: 2, shade: 2 });
  // What passes through it, going up.
  for (let i = 0; i < 6; i++) {
    const [x, y] = stem(0.12 + i * 0.15);
    f.tint(c(P.snow[1]), limb([x - 4, y + 2], 0.8, [x + 3, y - 3], 0.6));
  }
  if (!back) {
    // Two embers, half shut: it dozes off as it stands.
    for (const side of [-1, 1]) {
      const [x, y] = [tx + 7 + side * 6.4, ty - 14];
      if (blink) {
        f.tint(c(P.vermilion[0]), limb([x - 2.8, y], 0.8, [x + 2.8, y], 0.8));
        continue;
      }
      const open = both(oval(x, y, 3.9, 3.7), (_u, v) => v > y - 1.2);
      f.tint(
        c(P.lines.vermilion),
        both(oval(x, y, 4.9, 4.7), (_u, v) => v > y - 2.4),
      );
      f.tint(c(P.vermilion[1]), open);
      f.tint(c(P.gold[0]), both(oval(x - 0.4, y + 0.8, 1.7, 1.6), open));
    }
  }
  // What still glows in the ash.
  for (let i = 0; i < 8; i++) {
    const [x, y] = [46 + hash(i, 1, 702) * 36, 110 + hash(i, 2, 702) * 7];
    f.tint(c(i % 3 === 0 ? P.gold[1] : P.vermilion[1]), oval(x, y, 1.5, 1.2));
  }
  f.outline();
};

/**
 * Miagero for whoever does not look up: a drop of night no higher than a knee, one
 * lantern of the road round its neck, that looks up at everybody else.
 */
const miageroSmall: Whole = (f, { view, sway, breath, blink }) => {
  const dark = ramp(P.ink, P.hairInk[1], P.indigo[0], P.indigo[3]);
  const paper = ramp(P.lines.washi, P.vermilion[1], P.gold[0], P.washi[0]);
  const m = view === 'up' ? -1 : 1;
  const y = -breath * 3;
  const lean = sway * 2;
  // A lock of smoke where the endless neck would go on.
  f.part(dark, [
    limb([64, 42 + y], 6, [64 + m * 7 + lean, 28 + y], 3.4),
    limb([64 + m * 7 + lean, 28 + y], 3.4, [64 + m * 1 + lean * 2, 17 + y], 0.8),
  ]);
  f.part(
    dark,
    [
      oval(64, 62 + y, 27, 24),
      poly([40, 66 + y], [88, 66 + y], [98, 112], [30, 112]),
      ...Array.from({ length: 6 }, (_, i) => {
        const x = 36 + i * 11.2;
        return poly(
          [x - 7, 108],
          [x + 7, 108],
          [x + (x - 64) * 0.2 + lean, 116 + hash(i, 1, 703) * 6],
        );
      }),
    ],
    { light: 2, shade: 5 },
  );
  if (view !== 'up') {
    const turn = view === 'side' ? -8 : 0;
    for (const side of [-1, 1]) {
      const [x, ey] = [64 + turn + side * 11, 58 + y];
      if (blink) {
        f.tint(c(P.snow[0]), limb([x - 5, ey], 1.1, [x + 5, ey], 1.1));
        continue;
      }
      const lid = both(oval(x, ey, 7, 7.4), (u, v) => v > ey - 4.6 + side * (u - x) * 0.4);
      f.tint(c(P.snow[1]), lid);
      // It looks up.
      f.tint(c(P.indigo[1]), both(oval(x, ey - 1.6, 3.2, 3.4), lid));
      f.tint(c(P.white), both(oval(x - 1.2, ey - 2.6, 1.2, 1.2), lid));
    }
  }
  const [lx, ly] = [64 + (view === 'side' ? -8 : 0) - lean, 90 + y * 0.5];
  f.part(
    ramp(P.ink, P.wood[1], P.wood[2]),
    [limb([44, 78 + y], 1.4, [lx, 81 + y], 1.4), limb([lx, 81 + y], 1.4, [84, 78 + y], 1.4)],
    {
      light: 0,
      shade: 0,
    },
  );
  if (view !== 'up') {
    f.part(paper, [oval(lx, ly, 7.4, 8.8)], { light: 2, shade: 2 });
    f.tint(
      INK,
      limb([lx - 4, ly - 8.6], 1.2, [lx + 4, ly - 8.6], 1.2),
      limb([lx - 4, ly + 8.6], 1.2, [lx + 4, ly + 8.6], 1.2),
    );
    f.tint(c(P.white), oval(lx, ly, 2.8, 4));
  }
  f.outline();
};

/** Side of the frame the drawings above are made in. */
const SIDE = 128;

/** The same drawing on the map, in a frame of `size`. */
const onMap =
  (whole: Whole, size: number): Painter =>
  (s, view, step) => {
    const f = new Figure(size, size, INK, false, { zoom: size / SIDE, x: 0, y: 0 });
    const sway = at(FOOT, step) || swayOf(step);
    whole(f, { view, sway, breath: Math.max(0, breathOf(step)), blink: step === BLINK });
    blit(s.image, f.image, 0, 0);
  };

/** And in battle, facing us or away. */
const inBattle =
  (whole: Whole) =>
  ({ f, back }: { readonly f: Figure; readonly back: boolean }): void => {
    const drawn = new Figure(f.width, f.width, INK, false, { zoom: f.width / SIDE, x: 0, y: 0 });
    whole(drawn, { view: back ? 'up' : 'down', sway: 0, breath: 0.5, blink: false });
    blit(f.image, drawn.image, 0, 0);
  };

export const YEAR_7_CREATURES = {
  shojime: { paint: onMap(shojime, 64), size: 64 },
  usukemu: { paint: onMap(usukemu, 64), size: 64 },
  miagero: { paint: onMap(miageroSmall, 32), size: 32 },
} as const;

/** Whole on the smallest screen. */
export const YEAR_7_FIGHTERS = {
  shojime: { paint: inBattle(shojime), size: 96 },
  usukemu: { paint: inBattle(usukemu), size: 96 },
  miagero: { paint: inBattle(miageroSmall), size: 96 },
} as const;
