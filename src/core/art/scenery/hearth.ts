/** The old hearth in the hills (docs/year-2.md, steps 8 and 9), drawn in code. Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly, type Point } from '../figure';
import { hash } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp, type Ramp } from '../sculpt';
import { PAPER, ROCK, TIMBER } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
/** Thatch and beams that nobody mends: straw gone grey, moss over it. */
const OLD_STRAW = TIMBER;
const MOSS = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
const FUR = ramp(P.stone[1], P.stone[3], P.hairSilver[2], P.white);

/** A house of the hamlet: the roof come down on one side, a fern where the door was. */
export function ruin(variant: 0 | 1): Bitmap {
  const f = new Figure(140, 112, INK);
  const x = (v: number): number => (variant === 0 ? v : 140 - v);
  f.part(ROCK, [poly([x(12), 104], [x(128), 104], [x(130), 111], [x(10), 111])], { shade: 1 });
  // What still stands of the walls: posts, two panels of plank, the night behind.
  f.part(ramp(P.ink, P.ink, P.ink), [poly([x(18), 60], [x(90), 60], [x(118), 104], [x(18), 104])], {
    light: 0,
    shade: 0,
  });
  f.part(TIMBER, [poly([x(18), 62], [x(46), 62], [x(46), 105], [x(18), 105])], {
    light: 1,
    shade: 3,
  });
  for (let i = 24; i < 46; i += 7)
    f.tint(c(P.lines.wood), poly([x(i), 62], [x(i + 1), 62], [x(i + 1), 105], [x(i), 105]));
  f.part(TIMBER, [limb([x(74), 58], 3, [x(74), 106], 3), limb([x(100), 78], 3, [x(100), 106], 3)], {
    light: 1,
    shade: 2,
  });
  // The roof: high on one side, slid to the ground on the other.
  const roof = [
    [x(34), 8],
    [x(78), 14],
    [x(136), 92],
    [x(122), 100],
    [x(84), 62],
    [x(6), 66],
    [x(2), 58],
  ] as const satisfies readonly Point[];
  f.part(OLD_STRAW, [poly(...roof)], { light: 3, shade: 6 });
  f.fill((px, py) => {
    if (!poly(...roof)(px, py) || !f.opaque(px - 2, py) || !f.opaque(px + 2, py)) return null;
    const tone = hash(Math.floor(px / 2), Math.floor(py / 6), 90 + variant);
    if (tone > 0.86) return c(P.wood[0]);
    return tone < 0.1 ? c(P.wood[2]) : null;
  });
  // A hole in it, and the rafters across.
  f.part(ramp(P.ink, P.ink, P.ink), [poly([x(58), 26], [x(82), 30], [x(92), 50], [x(66), 48])], {
    light: 0,
    shade: 0,
  });
  f.part(
    TIMBER,
    [limb([x(66), 24], 1.8, [x(76), 52], 1.8), limb([x(76), 26], 1.8, [x(87), 52], 1.8)],
    {
      light: 1,
      shade: 1,
    },
  );
  f.part(MOSS, [oval(x(26), 40, 13, 6), oval(x(40), 22, 9, 4), oval(x(112), 78, 9, 6)], {
    light: 1,
    shade: 2,
    line: false,
  });
  f.part(TIMBER, [limb([x(28), 9], 3, [x(82), 15], 3)], { light: 1, shade: 2 });
  for (let i = 0; i < 7; i++)
    f.part(MOSS, [limb([x(58), 110], 1.4, [x(50 + i * 3), 92 + Math.abs(i - 3) * 2.5], 0.8)], {
      light: 1,
      shade: 0,
    });
  return f.outline().image;
}

/** What is left of a wall of the middle house: two posts, a rail, the foot of the planks. */
export function lowWall(): Bitmap {
  const f = new Figure(96, 48, INK);
  f.part(ROCK, [poly([2, 41], [94, 41], [95, 47], [1, 47])], { shade: 1 });
  for (let i = 0; i < 13; i++) {
    const top = 20 + hash(i, 3, 17) * 18;
    f.part(
      TIMBER,
      [poly([8 + i * 6, top], [13.4 + i * 6, top + 3], [13.4 + i * 6, 43], [8 + i * 6, 43])],
      {
        light: 1,
        shade: 1,
      },
    );
  }
  f.part(TIMBER, [limb([6, 6], 3.4, [6, 44], 3.4), limb([90, 16], 3.4, [90, 44], 3.4)], {
    light: 1,
    shade: 2,
  });
  f.part(TIMBER, [limb([5, 30], 2, [91, 33], 2)], { light: 1, shade: 1 });
  f.part(MOSS, [oval(30, 42, 10, 3.4), oval(70, 43, 8, 3)], { light: 1, shade: 1, line: false });
  return f.outline().image;
}

/** The hearth of six: a square of stone sunk in the floor, cold ash. Lit, a fire burns over it (data/effects.ts). */
export function oldHearth(): Bitmap {
  const f = new Figure(72, 60, INK);
  f.part(ROCK, [poly([4, 20], [68, 20], [70, 58], [2, 58])], { light: 2, shade: 3 });
  for (const x of [20, 36, 52])
    f.tint(c(P.stone[0]), poly([x, 48], [x + 1, 48], [x + 1, 58], [x, 58]));
  f.part(
    ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]),
    [poly([12, 26], [60, 26], [61, 48], [11, 48])],
    {
      light: 0,
      shade: 3,
    },
  );
  f.tint(c(P.stone[3]), oval(34, 39, 15, 5), oval(44, 36, 9, 4));
  f.part(TIMBER, [limb([20, 42], 2.6, [46, 35], 2.2), limb([28, 34], 2.2, [50, 42], 2.4)], {
    light: 1,
    shade: 1,
  });
  return f.outline().image;
}

/** The engraved stone by the hearth: one name chiselled away, and what the ink will bring out. */
export function namedStone(): Bitmap {
  const f = new Figure(44, 60, INK);
  f.part(ROCK, [poly([9, 10], [22, 3], [35, 9], [40, 56], [4, 57])], { light: 2, shade: 4 });
  // Six strokes round a circle; one of them hammered out.
  f.tint(c(P.stone[0]), both(oval(22, 27, 11, 11), not(oval(22, 27, 9.4, 9.4))));
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const [px, py] = [22 + Math.cos(a) * 10.4, 27 + Math.sin(a) * 10.4];
    if (i === 1)
      f.part(ramp(P.stone[0], P.stone[1], P.stone[3]), [oval(px, py, 4.4, 4)], {
        shade: 1,
        line: false,
      });
    else f.tint(c(P.ink), oval(px, py, 2, 2));
  }
  for (const y of [43, 47, 51])
    f.tint(c(P.stone[0]), poly([12, y], [32, y], [32, y + 1], [12, y + 1]));
  f.part(MOSS, [oval(10, 55, 8, 4), oval(33, 56, 7, 3)], { light: 1, shade: 1, line: false });
  return f.outline().image;
}

/** A cedar down across the old path. Nobody cut it. */
export function fallenCedar(): Bitmap {
  const f = new Figure(144, 60, INK);
  f.part(TIMBER, [limb([20, 42], 11, [122, 36], 6)], { light: 3, shade: 4 });
  f.part(ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]), [oval(15, 42, 8, 12)], {
    light: 1,
    shade: 2,
  });
  f.tint(c(P.wood[1]), both(oval(15, 42, 5, 8), not(oval(15, 42, 3.8, 6.4))));
  for (let i = 0; i < 9; i++) {
    const [x, m] = [46 + i * 9, i % 2 === 0 ? -1 : 1];
    f.part(
      MOSS,
      [poly([x, 38], [x + 16, 38 + m * 12], [x + 20, 38 + m * 20], [x + 6, 38 + m * 14])],
      {
        light: 1,
        shade: 2,
      },
    );
  }
  f.part(MOSS, [oval(34, 32, 11, 4)], { light: 1, shade: 1, line: false });
  return f.outline().image;
}

/** A creature asleep, curled up: its own colours, its eyes shut. */
export function asleep(who: 'hayute' | 'iwabe' | 'tsuzumo' | 'teruga'): Bitmap {
  const f = new Figure(34, 26, INK);
  const shut = (x: number, y: number): void => {
    f.dots(INK, [x, y], [x + 1, y + 1], [x + 2, y + 1], [x + 3, y]);
  };
  const curl = (body: Ramp, tail: Ramp): void => {
    f.orb(body, 18, 16, 13, 8.6);
    f.part(body, [poly([5, 11], [6, 4], [11, 9]), poly([11, 9], [15, 4], [16, 11])], { shade: 1 });
    f.part(body, [oval(11, 14.5, 7, 5.8)], { light: 2, shade: 2 });
    f.part(tail, [limb([28, 18], 4, [12, 22], 2.8)], { light: 1, shade: 2 });
    shut(6, 14);
    shut(12, 14);
  };
  if (who === 'hayute') curl(FUR, ramp(P.stone[1], P.stone[2], P.stone[3], P.white));
  else if (who === 'tsuzumo')
    curl(
      ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]),
      ramp(P.wood[0], P.wood[0], P.wood[1], P.wood[2]),
    );
  else if (who === 'iwabe') {
    f.orb(ROCK, 17, 16, 14, 9);
    f.part(MOSS, [oval(14, 9.4, 8, 3)], { light: 1, shade: 1 });
    shut(8, 17);
    shut(17, 17);
  } else {
    f.orb(MOSS, 17, 17, 13, 7.6);
    f.part(ramp(P.gold[2], P.gold[2], P.gold[1], P.gold[0]), [oval(16, 21, 7, 3)], { shade: 1 });
    f.part(MOSS, [oval(10, 11, 3.6, 3), oval(21, 11, 3.6, 3)], { shade: 1 });
    shut(8, 11);
    shut(19, 11);
  }
  return f.outline().image;
}

/** A stake with an ofuda tied to it: nobody goes by here any more. */
export function ofudaStake(): Bitmap {
  const f = new Figure(26, 52, INK);
  f.part(TIMBER, [limb([13, 8], 2.4, [13, 50], 2.4)], { light: 1, shade: 1 });
  f.part(PAPER, [poly([6, 12], [20, 12], [20, 36], [6, 36])], { light: 1, shade: 2 });
  f.tint(c(P.vermilion[1]), oval(13, 18, 3.4, 3.4));
  for (const y of [24, 28, 32])
    f.tint(c(P.ink), poly([9, y], [17, y], [17, y + 1.4], [9, y + 1.4]));
  f.part(ramp(P.straw[0], P.straw[1], P.straw[2]), [limb([5, 11], 1.6, [21, 11], 1.6)], {
    shade: 1,
  });
  return f.outline().image;
}

/** Three small figures of stone, all turned the same way: a fox, a kappa, a spirit of the bamboo. */
export function threeFigures(): Bitmap {
  const f = new Figure(84, 48, INK);
  f.part(ROCK, [poly([2, 47], [4, 40], [80, 40], [82, 47])], { light: 1, shade: 2 });
  // The fox sits, its muzzle to the right.
  f.part(ROCK, [limb([9, 36], 2.6, [5, 26], 3)], { light: 1, shade: 1 });
  f.part(ROCK, [poly([9, 41], [12, 23], [21, 22], [24, 41])], { light: 1, shade: 3 });
  f.part(
    ROCK,
    [poly([12, 18], [13, 7], [17, 12], [20, 7], [23, 15], [30, 19], [22, 24], [14, 23])],
    {
      light: 1,
      shade: 2,
    },
  );
  f.dots(INK, [22, 16], [23, 16], [29, 18]);
  // The kappa: its shell behind, the dish on its head.
  f.part(ROCK, [oval(37, 31, 7, 9)], { light: 1, shade: 3 });
  f.part(ROCK, [poly([37, 41], [39, 24], [48, 24], [50, 41])], { light: 1, shade: 3 });
  f.part(ROCK, [oval(44, 18, 7.4, 7)], { light: 1, shade: 2 });
  f.part(ROCK, [poly([49, 18], [56, 20], [49, 23])], { light: 1, shade: 1 });
  f.part(ramp(P.stone[2], P.stone[3], P.paving[3]), [oval(43, 11, 7, 2.6)], { shade: 1 });
  f.dots(INK, [47, 16], [48, 16]);
  // The spirit of the bamboo: a round cap, a leaf.
  f.part(ROCK, [poly([62, 41], [64, 26], [73, 26], [75, 41])], { light: 1, shade: 3 });
  f.part(ROCK, [oval(69, 20, 7, 7)], { light: 1, shade: 2 });
  f.part(ROCK, [poly([66, 14], [62, 3], [72, 8], [72, 14])], { light: 1, shade: 2 });
  f.dots(INK, [73, 19], [74, 19]);
  f.part(MOSS, [oval(20, 42, 9, 3), oval(60, 43, 8, 2.6)], { light: 1, shade: 1, line: false });
  return f.outline().image;
}

/** At the foot of one of the three figures, a rope so old that it was taken for moss: `at` is the figure's middle. */
export function mossRope(at: number): Bitmap {
  const f = new Figure(84, 46, INK);
  const old = ramp(P.ink, P.green[0], P.green[2], P.green[4]);
  const straw = ramp(P.lines.wood, P.wood[1], P.straw[0], P.straw[1]);
  f.part(straw, [limb([at - 13, 6], 2.6, [at, 9], 3), limb([at, 9], 3, [at + 13, 6], 2.6)], {
    light: 1,
    shade: 1,
  });
  // The knot, and its two ends on the ground.
  f.part(straw, [limb([at - 2, 11], 1.8, [at - 8, 20], 1.4)], { light: 1, shade: 1 });
  f.part(straw, [limb([at + 2, 11], 1.8, [at + 7, 21], 1.4)], { light: 1, shade: 1 });
  f.part(straw, [oval(at, 10, 5, 4.4)], { light: 1, shade: 2 });
  for (const [x, y] of [
    [at - 10, 5],
    [at - 4, 8],
    [at + 5, 7],
    [at + 11, 5],
    [at - 6, 17],
  ] as const)
    f.part(old, [oval(x, y, 3, 2)], { light: 1, shade: 1, line: false });
  return f.outline().image;
}
