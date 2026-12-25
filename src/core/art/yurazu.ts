/**
 * Yurazu (docs/bestiary.md), the catfish as long as the lake: one never sees him
 * whole. His head comes up through the ice, his back behind it, the shard of the
 * stone that nailed him still in it. One drawing for the map and the fight.
 * No yellow whiskers, no clown's face: old, heavy, and in pain.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { BLINK, breathOf, INK, type Painter } from './creaturePose';
import { both, Figure, limb, not, oval, poly, type Point } from './figure';
import { hash, noise } from './noise';
import { blit, createBitmap, parseHex, type Bitmap } from './pixels';
import { ramp } from './sculpt';

const c = parseHex;
const SIDE = 128;
const ON_MAP = 192;

const SKIN = ramp(P.ink, P.indigo[0], P.paving[0], P.paving[1]);
const PALE = ramp(P.indigo[0], P.paving[0], P.paving[1], P.paving[2]);
const ICE = ramp(P.indigo[2], P.snow[0], P.snow[1], P.white);
const ROCK = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
const ROPE = ramp(P.lines.washi, P.washi[2], P.washi[1], P.washi[0]);

/** The hole he made: black water, and what is left of the ice standing round it. */
function hole(f: Figure): void {
  f.part([c(P.indigo[1]), c(P.ink), c(P.indigo[0]), c(P.indigo[1])], [oval(64, 104, 62, 19)], {
    light: 2,
    shade: 2,
  });
  f.fill((x, y) => {
    const { width } = f;
    const [u, v] = [(x / width) * SIDE, (y / width) * SIDE];
    return oval(64, 104, 58, 16)(u, v) && noise(u, v * 3, 9, 440) > 0.68 ? c(P.indigo[1]) : null;
  });
}

function plates(f: Figure, front: boolean): void {
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + hash(i, 1, 441) * 0.2;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    if (sin > 0.12 !== front) continue;
    const [x, y] = [64 + cos * 57, 104 + sin * 17];
    const [wide, high] = [7 + hash(i, 2, 441) * 6, 5 + hash(i, 3, 441) * 9];
    const lean = cos * 7;
    f.part(
      ICE,
      [
        poly(
          [x - wide, y + 3],
          [x - wide * 0.7 + lean, y - high * 0.7],
          [x + wide * 0.2 + lean, y - high],
          [x + wide, y + 2],
          [x + wide * 0.2, y + 5],
        ),
      ],
      { light: 1, shade: 2 },
    );
  }
}

/** A whisker: thick at the lip, then a thread, bent through its points (Catmull-Rom). */
function whisker(f: Figure, points: readonly Point[]): void {
  const at = (i: number): Point => points[Math.max(0, Math.min(points.length - 1, i))] ?? [0, 0];
  const bend = (a: number, b: number, d: number, e: number, t: number): number =>
    0.5 *
    (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t ** 2 + (3 * b - a - 3 * d + e) * t ** 3);
  const steps = (points.length - 1) * 6;
  const on = (k: number): Point => {
    const i = Math.min(points.length - 2, Math.floor(k / 6));
    const t = k / 6 - i;
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return [bend(a[0], b[0], d[0], e[0], t), bend(a[1], b[1], d[1], e[1], t)];
  };
  const thick = (k: number): number => 2.2 * (1 - k / steps) + 0.7;
  const shapes = Array.from({ length: steps }, (_, k) =>
    limb(on(k), thick(k), on(k + 1), thick(k + 1)),
  );
  f.part(PALE, shapes, { light: 1, shade: 1 });
}

function whole(f: Figure, { up, blink, back }: { up: number; blink: boolean; back: boolean }) {
  const m = back ? -1 : 1;
  const x = (at: number): number => 64 + m * (at - 64);
  hole(f);
  plates(f, false);
  // The end of him, far behind, that beats the water.
  f.part(SKIN, [limb([x(108), 100], 9, [x(116), 78 - up], 5)], { light: 1, shade: 3 });
  f.part(
    PALE,
    [
      poly(
        [x(113), 82 - up],
        [x(104), 58 - up],
        [x(116), 64 - up],
        [x(127), 56 - up],
        [x(121), 82 - up],
      ),
    ],
    { light: 1, shade: 2 },
  );
  // His back: a hill, with the lake's weed on it.
  const hump = oval(x(80), 82 - up * 0.6, 38, 38);
  f.part(SKIN, [both(hump, (_, y) => y < 108)], { light: 3, shade: 9 });
  f.part(
    PALE,
    [
      poly(
        [x(70), 48 - up],
        [x(82), 34 - up],
        [x(95), 38 - up],
        [x(101), 52 - up],
        [x(84), 47 - up],
      ),
    ],
    {
      light: 1,
      shade: 2,
    },
  );
  const weed = ramp(P.cedar[0], P.cedar[1], P.cedar[2]);
  for (let i = 0; i < 13; i++) {
    const at = 48 + hash(i, 1, 442) * 62;
    const top = 52 + Math.abs(at - 80) * 0.75 - up;
    f.tint(
      weed[1 + (i % 2)] ?? INK,
      limb([x(at), top], 1.8, [x(at + 3), top + 7 + hash(i, 2, 442) * 9], 0.5),
    );
  }
  // The shard of the stone, and a scrap of the rope that was round it.
  const y = 44 - up;
  f.part(
    ROCK,
    [poly([x(98), y + 22], [x(91), y + 4], [x(101), y - 19], [x(112), y - 12], [x(110), y + 20])],
    {
      light: 2,
      shade: 5,
    },
  );
  f.part(ROPE, [limb([x(92), y + 3], 2.2, [x(111), y + 7], 2.2)], { light: 1, shade: 1 });
  f.part(
    ROPE,
    [poly([x(99), y + 7], [x(104), y + 8], [x(102), y + 13], [x(106), y + 18], [x(99), y + 14])],
    {
      light: 1,
      shade: 1,
    },
  );
  if (back) {
    f.part(SKIN, [both(oval(64, 86 - up, 42, 26), (_, v) => v < 108)], { light: 3, shade: 7 });
  } else {
    // The head: wide and flat, all mouth.
    const [hx, hy] = [50, 85 - up];
    const head = oval(hx, hy, 45, 24);
    f.part(SKIN, [head], { light: 3, shade: 5 });
    f.tint(c(P.paving[1]), both(oval(hx - 4, hy - 13, 26, 6), head));
    // Under the lip, his throat is pale.
    f.part(PALE, [both(oval(hx, hy + 5, 42, 20), (_, v) => v > hy + 8)], { light: 0, shade: 4 });
    f.tint(
      INK,
      both(oval(hx, hy - 6, 41, 17), not(oval(hx, hy - 8, 41.5, 17)), (_, v) => v > hy + 1),
    );
    for (const dx of [-6, 6]) f.tint(INK, oval(hx + dx, hy - 1, 1.3, 1));
    for (const dx of [-29, 29]) {
      f.part(PALE, [oval(hx + dx, hy - 9, 6, 5)], { light: 1, shade: 1 });
      if (blink) f.tint(INK, limb([hx + dx - 4, hy - 8], 0.8, [hx + dx + 4, hy - 8], 0.8));
      else {
        f.tint(INK, oval(hx + dx, hy - 9, 4.2, 3.8));
        f.tint(c(P.snow[1]), oval(hx + dx, hy - 9, 3.2, 2.9));
        f.tint(INK, oval(hx + dx, hy - 8, 1.6, 1.6));
      }
      // A lid that hangs: he is tired.
      f.tint(
        c(P.paving[0]),
        both(oval(hx + dx, hy - 9, 5, 4.2), (_, v) => v < hy - 10.6),
      );
    }
    // Old scars.
    for (const [a, b] of [
      [
        [34, -16],
        [41, -8],
      ],
      [
        [38, -18],
        [44, -11],
      ],
      [
        [63, -14],
        [58, -6],
      ],
    ] as const)
      f.tint(c(P.paving[2]), limb([a[0], hy + a[1]], 0.7, [b[0], hy + b[1]], 0.5));
    whisker(f, [
      [17, hy + 2],
      [8, hy - 8],
      [4, hy - 24],
      [10, hy - 36],
      [16, hy - 32],
    ]);
    whisker(f, [
      [83, hy + 2],
      [95, hy - 4],
      [101, hy + 6],
      [110, hy + 9],
      [115, hy + 4],
    ]);
    whisker(f, [
      [34, hy + 14],
      [28, hy + 22],
      [18, hy + 24],
      [13, hy + 20],
    ]);
    whisker(f, [
      [66, hy + 14],
      [71, hy + 23],
      [80, hy + 25],
      [84, hy + 21],
    ]);
  }
  plates(f, true);
  f.outline();
}

/** On the map: the same from every side. He goes up and down with the water. */
export const yurazu: Painter = (s, _view, step) => {
  const f = new Figure(ON_MAP, ON_MAP, INK, false, { zoom: ON_MAP / SIDE, x: 0, y: 0 });
  whole(f, { up: breathOf(step) * 1.4, blink: step === BLINK, back: false });
  blit(s.image, f.image, 0, 0);
};

export const yurazuFights = ({ f, back }: { readonly f: Figure; readonly back: boolean }): void => {
  const drawn = new Figure(SIDE, SIDE, INK);
  whole(drawn, { up: 2, blink: false, back });
  blit(f.image, drawn.image, 0, 0);
};

/** Asleep again at the bottom of the lake, in a ring: a shape under the ice, dark, with no edge. */
export function yurazuDeep(): Bitmap {
  const image = createBitmap(256, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const [u, v] = [(x - 128) / 116, (y - 64) / 54];
      const far = Math.hypot(u, v);
      const angle = Math.atan2(v, u);
      // From the tail, a thread, round to the head that nearly touches it.
      const along = (angle + Math.PI) / (2 * Math.PI);
      if (along < 0.05) continue;
      const head = along > 0.86 ? 1 + Math.sin(((along - 0.86) / 0.14) * Math.PI) * 0.5 : 1;
      const thick = 0.27 * (0.18 + Math.min(along, 0.7) * 1.1) * head;
      const away = Math.abs(far - 0.68) / thick + (noise(x, y, 12, 443) - 0.5) * 0.3;
      if (away > 1 || (away > 0.72 && (x + y) % 4 === 0)) continue;
      const tone = c(away < 0.55 ? P.indigo[3] : P.snow[0]);
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const)
        image.data.set([...tone, 255], ((y + j) * 256 + x + i) * 4);
    }
  }
  return image;
}
