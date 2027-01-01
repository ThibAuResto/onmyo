/** What stands in the houses of the academy, drawn in code (#236). Feet at the bottom of each image. */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly, type Shape } from '../figure';
import { hash, noise } from '../noise';
import { parseHex, type Bitmap } from '../pixels';
import { ramp, type Ramp } from '../sculpt';
import { PAPER, ROCK, TIMBER, VERMILION } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
const BOARD = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
const GOLD = ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]);
const IRON = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
const box = (x: number, y: number, w: number, h: number): Shape =>
  poly([x, y], [x + w, y], [x + w, y + h], [x, y + h]);

/** A futon laid out for the night, seen from above: the quilt's colour is its owner's. */
export function futon(color: 'indigo' | 'rose'): Bitmap {
  const f = new Figure(32, 62, INK);
  const quilt: Ramp = color === 'indigo' ? ramp(...P.indigo) : ramp(...P.rose);
  f.part(PAPER, [poly([3, 2], [29, 2], [30, 60], [2, 60])], { light: 1, shade: 2 });
  f.part(PAPER, [oval(16, 10, 10, 5.4)], { light: 2, shade: 2 });
  f.part(quilt, [poly([2, 22], [30, 22], [31, 60], [1, 60])], { light: 1, shade: 3 });
  f.part(PAPER, [box(2, 20, 28, 6)], { light: 1, shade: 1 });
  // Waves sewn all over it.
  const thread = quilt[3] ?? INK;
  for (let y = 33; y < 58; y += 8) {
    for (let x = 4 + ((y >> 3) % 2) * 5; x < 29; x += 10) {
      f.tint(
        thread,
        both(oval(x, y + 3, 4.6, 4.6), not(oval(x, y + 3.6, 3.4, 3.8)), (_x, py) => py < y + 3),
      );
    }
  }
  return f.outline().image;
}

/** A futon nobody slept in: the quilt folded square, the pillow on top. */
export function futonMade(): Bitmap {
  const f = new Figure(32, 62, INK);
  f.part(PAPER, [poly([3, 2], [29, 2], [30, 60], [2, 60])], { light: 1, shade: 2 });
  f.part(ramp(...P.rose), [box(4, 34, 24, 23)], { light: 2, shade: 3 });
  f.tint(c(P.rose[0]), box(4, 41, 24, 1), box(4, 48, 24, 1));
  f.part(PAPER, [oval(16, 33, 9, 4.6)], { light: 2, shade: 2 });
  return f.outline().image;
}

/** A paper lamp on the floor. */
export function andon(): Bitmap {
  const f = new Figure(26, 42, INK);
  f.part(TIMBER, [box(3, 36, 20, 4), box(4, 4, 18, 34)], { light: 0, shade: 1 });
  f.part(PAPER, [box(6, 7, 14, 12), box(6, 21, 14, 13)], { light: 0, shade: 0 });
  f.tint(c(P.gold[0]), oval(13, 25, 5, 7)).tint(c(P.white), oval(13, 26, 2.6, 4));
  f.tint(c(P.wood[1]), box(5, 19, 16, 2));
  return f.outline().image;
}

/** A chest of drawers with iron fittings; `tea` things on it. */
export function tansu(): Bitmap {
  const f = new Figure(64, 64, INK);
  f.part(BOARD, [box(2, 14, 60, 49)], { light: 1, shade: 3 });
  f.part(BOARD, [box(1, 10, 62, 6)], { light: 1, shade: 1 });
  for (const [x, y, w, h] of [
    [5, 19, 26, 12],
    [33, 19, 26, 12],
    [5, 33, 54, 12],
    [5, 47, 34, 13],
    [41, 47, 18, 13],
  ] as const) {
    f.part(BOARD.slice(0, 3).concat([c(P.wood[2])]), [box(x, y, w, h)], { light: 1, shade: 1 });
    f.tint(INK, limb([x + w / 2 - 3, y + h / 2], 0.8, [x + w / 2 + 3, y + h / 2], 0.8));
    f.tint(
      c(P.stone[1]),
      box(x, y, 3, 3),
      box(x + w - 3, y, 3, 3),
      box(x, y + h - 3, 3, 3),
      box(x + w - 3, y + h - 3, 3, 3),
    );
  }
  // A flower in a vase, a box.
  f.part(ramp(P.lines.water, P.water[0], P.water[1], P.water[2]), [oval(14, 7, 4, 4)], {
    light: 1,
    shade: 1,
  });
  f.dots(c(P.blossom[1]), [13, 1], [15, 0], [16, 2], [12, 2]).dots(c(P.green[2]), [14, 2], [14, 3]);
  f.part(VERMILION, [box(38, 4, 16, 7)], { light: 1, shade: 1 });
  f.tint(c(P.gold[0]), box(45, 6, 2, 2));
  return f.outline().image;
}

/** Shelves of bound books, scrolls and jars. */
export function bookshelf(full = true): Bitmap {
  const f = new Figure(64, 84, INK);
  f.part(BOARD, [box(1, 3, 62, 80)], { light: 1, shade: 2 });
  f.part(BOARD, [box(0, 0, 64, 5)], { light: 1, shade: 1 });
  const spines = [
    P.indigo[2],
    P.vermilion[1],
    P.tea[2],
    P.plum[2],
    P.water[0],
    P.gold[1],
    P.green[2],
    P.washi[2],
  ];
  for (const [i, y] of [8, 27, 46, 65].entries()) {
    f.tint(c(P.lines.wood), box(4, y, 56, 16));
    if (!full) continue;
    for (let x = 6, k = 0; x < 57; k++) {
      const roll = hash(k, i, 60);
      if (roll > 0.8 && x < 49) {
        // Scrolls, lying in a heap.
        for (const [dx, dy] of [
          [3, 12],
          [9, 12],
          [6, 7],
        ] as const)
          f.part(PAPER, [oval(x + dx, y + dy, 3, 3)], { light: 1, shade: 1 }).dots(
            c(P.vermilion[1]),
            [x + dx, y + dy],
          );
        x += 13;
        continue;
      }
      if (roll < 0.12 && x < 52) {
        f.part(
          ramp(P.lines.water, P.water[0], P.water[1], P.water[2]),
          [oval(x + 4, y + 11, 4, 5), box(x + 2, y + 4, 4, 4)],
          { light: 1, shade: 1 },
        );
        x += 10;
        continue;
      }
      const w = 3 + Math.floor(hash(k, i, 61) * 3);
      const top = y + 2 + Math.floor(hash(k, i, 62) * 4);
      const color = c(spines[Math.floor(hash(k, i, 63) * spines.length)] ?? P.wood[2]);
      f.tint(color, box(x, top, w, y + 16 - top))
        .tint(c(P.gold[0]), box(x, top + 3, w, 1))
        .tint(INK, box(x + w, top + 1, 0.9, y + 15 - top));
      x += w + 1;
    }
    f.part(BOARD, [box(2, y + 16, 60, 3)], { light: 1, shade: 1 });
  }
  return f.outline().image;
}

/** A sunken hearth, the kettle on its hook; it burns all year. */
export function irori(): Bitmap {
  const f = new Figure(62, 74, INK);
  f.part(BOARD, [box(1, 22, 60, 50)], { light: 2, shade: 2 });
  f.part(ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]), [box(8, 28, 46, 38)], {
    light: 0,
    shade: 3,
  });
  for (let i = 0; i < 40; i++)
    f.dots(c(i % 2 === 0 ? P.stone[1] : P.stone[3]), [
      9 + Math.floor(hash(i, 1, 64) * 44),
      30 + Math.floor(hash(i, 2, 64) * 35),
    ]);
  f.part(TIMBER, [limb([18, 56], 2.6, [42, 48], 2.6), limb([20, 48], 2.6, [44, 57], 2.6)], {
    light: 1,
    shade: 1,
  });
  f.tint(c(P.vermilion[2]), oval(31, 50, 9, 5)).tint(c(P.gold[0]), oval(31, 50, 5, 3));
  f.part(TIMBER, [limb([31, 0], 1, [31, 26], 1)], { light: 0, shade: 0 });
  f.part(IRON, [oval(31, 36, 11, 9), poly([38, 33], [46, 27], [48, 30], [41, 38])], {
    light: 1,
    shade: 3,
  });
  f.part(IRON, [oval(31, 28, 5, 2.4), oval(31, 25, 2, 2)], { light: 1, shade: 1 });
  return f.outline().image;
}

/** A low table and its cushions. `meal`: bowls of rice and fish; else tea. */
export function table(meal: boolean): Bitmap {
  const [w, h] = meal ? [96, 66] : [64, 50];
  const f = new Figure(w, h, INK);
  const cushion = (x: number, y: number, k: number): void => {
    const colors = [ramp(...P.indigo), ramp(...P.vermilion), ramp(...P.plum)][k % 3] ?? VERMILION;
    f.part(colors, [poly([x + 2, y], [x + 18, y], [x + 20, y + 11], [x, y + 11])], {
      light: 1,
      shade: 2,
    });
  };
  const places = meal ? [8, 38, 68] : [6, 38];
  for (const [i, x] of places.entries()) cushion(x, 0, i);
  f.part(BOARD, [box(2, 9, w - 4, h - 30)], { light: 2, shade: 1 });
  f.part(TIMBER, [box(2, h - 22, w - 4, 6), box(6, h - 17, 6, 8), box(w - 12, h - 17, 6, 8)], {
    light: 1,
    shade: 1,
  });
  for (let y = 15; y < h - 24; y += 8) f.tint(c(P.wood[2]), limb([8, y], 0.5, [w - 12, y], 0.5));
  if (meal) {
    for (const [i, x] of places.entries()) {
      for (const y of [16, 32]) {
        f.part(PAPER, [oval(x + 6, y, 5, 3.6)], { light: 1, shade: 1 });
        f.tint(c(P.white), oval(x + 6, y - 1, 3.4, 2));
        f.part(i % 2 === 0 ? VERMILION : IRON, [oval(x + 16, y + 1, 4, 3)], { light: 1, shade: 1 });
        f.tint(c(P.wood[0]), limb([x + 2, y + 5.5], 0.4, [x + 17, y + 6], 0.4));
      }
    }
  } else {
    f.part(IRON, [oval(32, 17, 6, 4.6), limb([37, 16], 1.4, [41, 13], 1)], { light: 1, shade: 1 });
    for (const x of [16, 48])
      f.part(ramp(P.tea[0], P.tea[1], P.tea[2], P.tea[3]), [oval(x, 18, 3.4, 2.8)], {
        light: 1,
        shade: 1,
      });
  }
  for (const [i, x] of places.entries()) cushion(x, h - 13, i + 1);
  return f.outline().image;
}

/** The refectory's table once everyone has gone. `soup`: one bowl left, under its lid. */
export function clearedTable(soup: boolean): Bitmap {
  const [w, h] = [96, 66];
  const f = new Figure(w, h, INK);
  f.part(BOARD, [box(2, 9, w - 4, h - 30)], { light: 2, shade: 1 });
  f.part(TIMBER, [box(2, h - 22, w - 4, 6), box(6, h - 17, 6, 8), box(w - 12, h - 17, 6, 8)], {
    light: 1,
    shade: 1,
  });
  for (let y = 15; y < h - 24; y += 8) f.tint(c(P.wood[2]), limb([8, y], 0.5, [w - 12, y], 0.5));
  if (soup) {
    f.part(VERMILION, [oval(48, 24, 8, 6)], { light: 1, shade: 2 });
    f.part(IRON, [oval(48, 20, 9, 4)], { light: 1, shade: 1 });
    f.part(IRON, [box(46, 14, 4, 3)], { light: 1 });
    f.tint(c(P.wood[0]), limb([60, 20], 0.5, [62, 30], 0.5), limb([63, 20], 0.5, [65, 30], 0.5));
  }
  return f.outline().image;
}

/** A pupils' desk, three places: open books, brushes, an ink stone. */
export function desk(): Bitmap {
  const f = new Figure(96, 48, INK);
  f.part(BOARD, [box(1, 6, 94, 20)], { light: 1, shade: 1 });
  f.part(TIMBER, [box(1, 26, 94, 14)], { light: 1, shade: 2 });
  f.part(TIMBER, [box(4, 38, 8, 9), box(44, 38, 8, 9), box(84, 38, 8, 9)], { shade: 1 });
  for (const x of [8, 40, 71]) {
    f.part(
      PAPER,
      [
        poly([x, 11], [x + 8, 9], [x + 8, 20], [x, 22]),
        poly([x + 9, 9], [x + 17, 11], [x + 17, 22], [x + 9, 20]),
      ],
      { light: 0, shade: 1 },
    );
    for (const y of [13, 16]) f.tint(c(P.stone[2]), box(x + 2, y, 5, 1), box(x + 11, y, 5, 1));
    f.tint(INK, box(x + 20, 10, 5, 7)).tint(c(P.water[0]), box(x + 21, 11, 3, 3));
  }
  // The moon, burnt in the front board.
  f.tint(c(P.gold[1]), both(oval(48, 33, 4.4, 4.4), not(oval(50, 32, 3.8, 3.8))));
  return f.outline().image;
}

/** The blackboard: a circle, a star, a line of a lesson. No letters: nothing to translate. */
export function blackboard(): Bitmap {
  const f = new Figure(96, 58, INK);
  f.part(BOARD, [box(1, 2, 94, 50)], { light: 1, shade: 2 });
  f.part(ramp(P.cedar[0], P.cedar[1], P.cedar[1], P.cedar[2]), [box(5, 6, 86, 41)], {
    light: 0,
    shade: 0,
  });
  const chalk = c(P.white);
  const pale = c(P.water[2]);
  f.tint(chalk, both(oval(26, 26, 16, 16), not(oval(26, 26, 14.8, 14.8))));
  const tips = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    return [26 + Math.cos(a) * 14, 26 + Math.sin(a) * 14] as const;
  });
  tips.forEach((from, i) => f.tint(pale, limb(from, 0.6, tips[(i + 1) % 5] ?? from, 0.6)));
  // The five natures, and what beats what.
  for (const [i, color] of [P.vermilion[2], P.water[1], P.green[3], P.gold[0]].entries())
    f.tint(c(color), oval(54 + i * 10, 16, 3.4, 3.4));
  for (let i = 0; i < 3; i++) f.tint(chalk, limb([58 + i * 10, 16], 0.5, [60 + i * 10, 16], 0.5));
  for (const [y, w] of [
    [26, 34],
    [32, 28],
    [38, 31],
  ] as const)
    for (let x = 50; x < 50 + w; x += 5)
      f.tint(chalk, limb([x, y + (x % 2)], 0.5, [x + 2.6, y], 0.5));
  f.part(BOARD, [box(3, 50, 90, 4)], { light: 1, shade: 1 });
  f.tint(chalk, box(20, 49, 6, 2)).tint(c(P.vermilion[2]), box(30, 49, 5, 2));
  return f.outline().image;
}

/** A hanging picture: ink mountains, or the stars of the five natures. */
export function scroll(kind: 'mountain' | 'stars' | 'tide'): Bitmap {
  const f = new Figure(30, 60, INK);
  const night = kind === 'stars';
  f.part(ramp(...P.plum), [box(4, 5, 22, 48)], { light: 0, shade: 0 });
  if (!night) f.part(ramp(...P.tea), [box(4, 5, 22, 48)], { light: 0, shade: 0 });
  f.part(night ? ramp(...P.indigo) : PAPER, [box(6, 11, 18, 36)], { light: 0, shade: 0 });
  if (night) {
    f.tint(c(P.indigo[0]), box(6, 11, 18, 36)).tint(
      c(P.gold[0]),
      both(oval(15, 19, 4, 4), not(oval(17, 18, 3.4, 3.4))),
    );
    const stars = [
      [9, 30],
      [14, 27],
      [20, 31],
      [17, 38],
      [10, 40],
    ] as const;
    stars.forEach((from, i) =>
      f.tint(c(P.indigo[3]), limb(from, 0.4, stars[(i + 1) % 5] ?? from, 0.4)),
    );
    for (const [x, y] of stars) f.dots(c(P.white), [x, y], [x + 1, y], [x, y + 1]);
  } else if (kind === 'tide') {
    // The sea of Asanagi, wave behind wave, and something round asleep far out.
    f.tint(c(P.water[2]), oval(15, 27, 5, 3));
    for (const [i, y] of [30, 35, 40, 45].entries())
      f.fill((x, py) =>
        x >= 6 && x < 24 && py < 47 && py === y + Math.round(Math.sin((x + i * 3) * 0.9) * 1.4)
          ? c(i % 2 === 0 ? P.water[0] : P.water[1])
          : null,
      );
    f.tint(c(P.vermilion[2]), oval(18, 17, 2.6, 2.6));
  } else {
    f.tint(c(P.stone[3]), poly([6, 40], [13, 24], [19, 38], [24, 30], [24, 47], [6, 47]));
    f.tint(c(P.stone[1]), poly([6, 47], [11, 33], [18, 47]));
    f.tint(c(P.vermilion[2]), oval(19, 18, 2.6, 2.6));
  }
  f.part(TIMBER, [limb([2, 4], 1.4, [28, 4], 1.4), limb([2, 54], 1.8, [28, 54], 1.8)], {
    light: 1,
    shade: 0,
  });
  return f.outline().image;
}

/** Letters on a small stand, under a sea stone: those that came, and those that never left. */
export function letterTray(): Bitmap {
  const f = new Figure(32, 40, INK);
  f.part(TIMBER, [box(3, 24, 26, 4), box(5, 28, 4, 11), box(23, 28, 4, 11)], {
    light: 1,
    shade: 1,
  });
  for (const [x, y, w] of [
    [5, 19, 21],
    [7, 15, 20],
    [5, 11, 20],
  ] as const)
    f.part(PAPER, [box(x, y, w, 5)], { light: 1, shade: 1 });
  f.tint(c(P.vermilion[1]), box(20, 12, 3, 3), box(9, 16, 3, 3));
  f.part(ROCK, [oval(15, 8, 6, 4)], { light: 1, shade: 2 });
  return f.outline().image;
}

/** A house's banner, its crest on it: a flame, a wave, a leaf. */
export function banner(crest: 'flame' | 'wave' | 'leaf'): Bitmap {
  const f = new Figure(32, 62, INK);
  const cloth = {
    flame: ramp(...P.vermilion),
    wave: ramp(P.lines.water, P.water[0], P.water[0], P.water[1]),
    leaf: ramp(P.green[0], P.green[1], P.green[1], P.green[2]),
  }[crest];
  f.part(cloth, [poly([4, 4], [28, 4], [28, 58], [16, 51], [4, 58])], { light: 1, shade: 2 });
  f.tint(
    c(P.gold[1]),
    box(4, 6, 24, 2),
    limb([4, 56], 0.7, [16, 49], 0.7),
    limb([16, 49], 0.7, [28, 56], 0.7),
  );
  const pale = c(P.washi[0]);
  f.tint(pale, both(oval(16, 27, 9.6, 9.6), not(oval(16, 27, 8.2, 8.2))));
  if (crest === 'flame')
    f.tint(pale, poly([16, 19], [20, 26], [20, 31], [16, 34], [12, 31], [12, 27], [14, 27])).tint(
      cloth[1] ?? INK,
      oval(16, 31, 1.8, 2.2),
    );
  if (crest === 'wave')
    f.tint(pale, both(oval(15, 28, 6, 6), not(oval(17.4, 26.6, 4.6, 4.4))), box(10, 32, 12, 1.4));
  if (crest === 'leaf')
    f.tint(pale, both(oval(12.5, 27, 7.6, 7.6), oval(19.5, 27, 7.6, 7.6))).tint(
      cloth[1] ?? INK,
      limb([16, 22], 0.6, [16, 33], 0.6),
    );
  f.part(TIMBER, [limb([2, 3.6], 1.6, [30, 3.6], 1.6)], { light: 1, shade: 0 });
  return f.outline().image;
}

/** The door nobody opens: two iron-bound leaves, a rope, paper seals, a circle that still glows. */
export function sealedDoor(more: boolean): Bitmap {
  return door(more ? 'more' : 'shut');
}

/** The same since the summer (docs/year-7.md): its leaves folded back, stairs, and the moon at the foot of them. */
export function openDoor(): Bitmap {
  return door('open');
}

/** The other side of it, at the foot of the stairs: a round way through the rock, white grass, and the moon. */
export function moonGate(): Bitmap {
  const f = new Figure(116, 160, INK);
  f.part(ROCK, [box(2, 146, 112, 13)], { light: 1, shade: 1 });
  f.part(ROCK, [oval(58, 88, 56, 62), box(4, 100, 108, 48)], { light: 2, shade: 5 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    f.tint(
      c(P.stone[0]),
      limb(
        [58 + Math.cos(a) * 42, 92 + Math.sin(a) * 47],
        0.6,
        [58 + Math.cos(a) * 55, 90 + Math.sin(a) * 60],
        0.6,
      ),
    );
  }
  const through = oval(58, 94, 41, 46);
  const way = (x: number, y: number): boolean =>
    through(x, y) || (y > 94 && y < 147 && Math.abs(x - 58) < 36);
  f.tint(c(P.indigo[1]), way);
  f.tint(
    c(P.indigo[2]),
    both(way, (_x, y) => y > 78),
  );
  f.tint(c(P.hairSilver[1]), both(way, oval(58, 84, 25, 25)));
  f.tint(c(P.white), both(way, oval(58, 84, 20, 20)));
  f.tint(c(P.hairSilver[2]), both(way, oval(52, 79, 4, 3)), both(way, oval(65, 90, 5, 4)));
  // The hill, and its grass, blade by blade.
  f.tint(c(P.hairSilver[1]), both(way, oval(58, 152, 62, 42)));
  f.tint(c(P.hairSilver[2]), both(way, oval(52, 156, 54, 36)));
  for (let i = 0; i < 34; i++) {
    const [x, y] = [18 + ((i * 37) % 80), 116 + ((i * 23) % 30)];
    f.tint(c(P.white), both(way, limb([x, y], 0.5, [x + 1 + (i % 3), y - 5], 0.4)));
  }
  return f.outline().image;
}

/** The great door from behind, for whoever stays (docs/year-7.md, step 13): bare boards, a bar, a line of light under. */
export function doorWithin(): Bitmap {
  const f = new Figure(116, 160, INK);
  f.part(ROCK, [box(2, 140, 112, 19)], { light: 1, shade: 1 });
  f.part(ROCK, [box(2, 8, 20, 134), box(94, 8, 20, 134), box(2, 8, 112, 24)], {
    light: 2,
    shade: 5,
  });
  for (const x of [22, 59]) {
    f.part(BOARD.slice(0, 3).concat([c(P.wood[1])]), [box(x, 32, 35, 106)], { light: 0, shade: 3 });
    for (let l = x + 8; l < x + 33; l += 9) f.tint(c(P.wood[0]), box(l, 33, 1, 104));
  }
  for (const y of [54, 108]) f.part(TIMBER, [box(20, y, 76, 8)], { light: 1, shade: 1 });
  f.tint(c(P.gold[1]), box(23, 135, 70, 4));
  f.tint(c(P.washi[0]), box(25, 136, 66, 2));
  return f.outline().image;
}

/** The moon they shut in with her, low over the hill: one could touch it. */
export function hillMoon(): Bitmap {
  const f = new Figure(160, 160, c(P.gold[2]));
  f.part([c(P.gold[2]), c(P.gold[1]), c(P.gold[0]), c(P.washi[0])], [oval(80, 80, 70, 70)], {
    light: 3,
    shade: 6,
  });
  const disc = oval(80, 80, 68, 68);
  f.tint(c('#f9e6a4'), both(oval(74, 74, 58, 58), disc));
  for (const [x, y, rx, ry] of [
    [50, 56, 14, 11],
    [92, 44, 9, 7],
    [106, 88, 17, 13],
    [62, 106, 20, 11],
    [84, 72, 6, 5],
    [118, 60, 5, 6],
  ] as const)
    f.tint(c(P.gold[0]), both(disc, oval(x, y, rx, ry)));
  return f.outline().image;
}

function door(how: 'shut' | 'more' | 'open'): Bitmap {
  const more = how === 'more';
  const f = new Figure(116, 160, INK);
  f.part(ROCK, [box(2, 146, 112, 13)], { light: 1, shade: 1 });
  f.part(ROCK, [box(8, 136, 100, 12)], { light: 1, shade: 1 });
  f.part(VERMILION, [box(8, 22, 12, 116), box(96, 22, 12, 116)], { light: 2, shade: 4 });
  f.part(IRON, [box(6, 124, 16, 14), box(94, 124, 16, 14)], { light: 1, shade: 2 });
  f.part(TIMBER, [box(20, 32, 76, 106)], { light: 0, shade: 0 });
  if (how === 'open') {
    f.part(ramp(P.ink, P.ink, P.indigo[0], P.indigo[0]), [box(22, 34, 72, 103)], {
      light: 0,
      shade: 0,
    });
    // Down they go: each step lower, narrower, and paler.
    const steps = [P.indigo[0], P.stone[0], P.stone[1], P.stone[2], P.stone[3], P.hairSilver[2]];
    for (const [i, color] of steps.entries()) {
      const [half, y] = [34 - i * 4.2, 132 - i * 10];
      f.tint(
        c(color),
        poly([58 - half, y], [58 + half, y], [58 + half - 3, y - 5], [58 - half + 3, y - 5]),
      );
    }
    f.tint(c(P.hairSilver[2]), oval(58, 66, 11, 13)).tint(
      c(P.hairSilver[3]),
      oval(58, 65, 7.6, 9.4),
    );
    f.tint(c(P.white), oval(58, 64, 4.2, 5.4));
    for (const [near, far] of [
      [20, 31],
      [96, 85],
    ] as const) {
      f.part(
        BOARD.slice(0, 3).concat([c(P.wood[2])]),
        [poly([near, 34], [far, 40], [far, 130], [near, 137])],
        { light: 1, shade: 1 },
      );
      const [left, right] = [Math.min(near, far), Math.max(near, far)];
      for (const y of [48, 88, 122])
        f.part(IRON, [box(left, y, right - left, 4)], { light: 1, shade: 1 });
    }
  } else
    for (const x of [22, 59]) {
      f.part(BOARD.slice(0, 3).concat([c(P.wood[2])]), [box(x, 34, 35, 103)], {
        light: 1,
        shade: 2,
      });
      for (let l = x + 8; l < x + 33; l += 9) f.tint(c(P.wood[0]), box(l, 35, 1, 101));
      for (const y of [46, 88, 124]) f.part(IRON, [box(x, y, 35, 5)], { light: 1, shade: 1 });
      for (const y of [48, 90, 126])
        for (let d = x + 4; d < x + 34; d += 9) f.dots(c(P.gold[0]), [d, y], [d + 1, y]);
    }
  if (how !== 'open') seal(f);
  f.part(
    ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]),
    [poly([0, 16], [14, 4], [102, 4], [116, 16], [112, 24], [4, 24])],
    { light: 2, shade: 4 },
  );
  f.part(VERMILION, [box(8, 24, 100, 8)], { light: 1, shade: 2 });
  f.part(GOLD, [oval(58, 14, 6.4, 6.4)], { light: 1, shade: 1 });
  f.tint(c(P.indigo[0]), both(oval(58, 14, 6.4, 6.4), oval(60.4, 13, 5, 5.2)));
  if (how === 'open') return f.outline().image;
  const straw = ramp(P.lines.gold, P.gold[2], P.wood[3], P.gold[0]);
  f.part(straw, [limb([14, 36], 3, [58, 46], 5), limb([58, 46], 5, [102, 36], 3)], {
    light: 1,
    shade: 1,
  });
  for (let x = 18; x < 100; x += 6) f.tint(c(P.gold[2]), limb([x, 36], 0.6, [x + 4, 48], 0.6));
  for (const [x, y] of [
    [30, 58],
    [78, 58],
    [54, 108],
    ...(more
      ? ([
          [42, 52],
          [66, 60],
          [24, 96],
          [86, 100],
          [38, 112],
          [70, 106],
        ] as const)
      : []),
  ] as const) {
    f.part(PAPER, [poly([x, y], [x + 9, y + (x > 50 ? 1 : -1)], [x + 9, y + 21], [x, y + 21])], {
      light: 0,
      shade: 1,
    });
    f.tint(
      c(P.vermilion[1]),
      oval(x + 4.5, y + 5, 2.4, 2.4),
      box(x + 4, y + 8, 1, 10),
      box(x + 2, y + 11, 5, 1),
    );
  }
  return f.outline().image;
}

function seal(f: Figure): void {
  const glow = c(P.water[2]);
  const deep = c(P.water[1]);
  f.tint(deep, both(oval(58, 82, 24, 24), not(oval(58, 82, 22.6, 22.6)))).tint(
    glow,
    both(oval(58, 82, 20.6, 20.6), not(oval(58, 82, 19.6, 19.6))),
  );
  const tips = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    return [58 + Math.cos(a) * 19, 82 + Math.sin(a) * 19] as const;
  });
  tips.forEach((from, i) => f.tint(glow, limb(from, 0.8, tips[(i + 1) % 5] ?? from, 0.8)));
  f.tint(c(P.white), oval(58, 82, 2.4, 2.4));
}

/** The kitchen's stove: rice steaming on two fires. */
export function stove(lit = true): Bitmap {
  const f = new Figure(64, 58, INK);
  f.part(PAPER, [poly([2, 57], [3, 26], [61, 26], [62, 57])], { light: 1, shade: 4 });
  f.part(BOARD, [box(1, 22, 62, 6)], { light: 1, shade: 1 });
  for (const x of [18, 46]) {
    f.part(IRON, [both(oval(x, 52, 9, 13), (_x, y) => y < 57)], { light: 0, shade: 0 });
    if (lit)
      f.tint(
        c(P.vermilion[2]),
        both(oval(x, 54, 6, 8), (_x, y) => y < 56),
      ).tint(
        c(P.gold[0]),
        both(oval(x, 55, 3.4, 5), (_x, y) => y < 56),
      );
    f.part(IRON, [oval(x, 20, 11, 6.6)], { light: 1, shade: 2 });
    f.part(BOARD, [oval(x, 13, 10.6, 3.8), box(x - 6, 9, 12, 3)], { light: 1, shade: 1 });
  }
  return f.outline().image;
}

/** A round red pillar on its stone. */
export function pillar(): Bitmap {
  const f = new Figure(26, 122, INK);
  f.part(ROCK, [poly([2, 121], [4, 111], [22, 111], [24, 121])], { light: 1, shade: 2 });
  f.part(VERMILION, [box(6, 8, 14, 104)], { light: 3, shade: 4 });
  f.part(GOLD, [box(5, 14, 16, 4), box(5, 102, 16, 4)], { light: 1, shade: 1 });
  f.part(BOARD, [box(2, 2, 22, 7)], { light: 1, shade: 2 });
  return f.outline().image;
}

/** A little pine in a glazed pot. */
export function bonsai(): Bitmap {
  const f = new Figure(32, 42, INK);
  f.part(TIMBER, [box(3, 34, 26, 7)], { light: 1, shade: 1 });
  f.part(
    ramp(P.lines.water, P.water[0], P.water[1], P.water[2]),
    [poly([6, 26], [26, 26], [23, 35], [9, 35])],
    { light: 1, shade: 1 },
  );
  f.part(BOARD, [limb([14, 27], 2.4, [19, 18], 2), limb([19, 18], 1.8, [13, 10], 1.4)], {
    light: 1,
    shade: 1,
  });
  const needles = ramp(P.green[0], P.green[1], P.green[2], P.meadow[3]);
  for (const [x, y, rx] of [
    [23, 17, 7],
    [8, 14, 6.4],
    [15, 7, 8],
  ] as const)
    f.part(needles, [oval(x, y, rx, 4.4)], { light: 2, shade: 2 });
  return f.outline().image;
}

/** A globe of the stars, on its stand. */
export function starGlobe(): Bitmap {
  const f = new Figure(32, 50, INK);
  f.part(BOARD, [poly([6, 49], [10, 40], [22, 40], [26, 49]), box(14, 30, 4, 12)], {
    light: 1,
    shade: 1,
  });
  f.part(GOLD, [both(oval(16, 18, 14.6, 14.6), not(oval(16, 18, 12, 12)))], { light: 1, shade: 1 });
  f.orb(ramp(...P.indigo), 16, 18, 11.4, 11.4);
  for (const [x, y] of [
    [12, 13],
    [19, 11],
    [22, 19],
    [15, 21],
    [10, 21],
    [18, 26],
  ] as const)
    f.dots(c(P.gold[0]), [x, y]);
  f.tint(c(P.gold[2]), limb([5, 20], 0.5, [27, 16], 0.5));
  return f.outline().image;
}

/** The founder's painted screen (docs/year-2.md): one man alone, a bare hill, the first stone, the moon. */
export function founderScreen(): Bitmap {
  const f = new Figure(62, 52, INK);
  const frame = ramp(P.ink, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
  const gold = ramp(P.gold[2], P.gold[1], P.gold[0]);
  for (const [i, x] of [2, 21, 40].entries()) {
    // Three leaves, folded: the middle one stands back.
    const top = i === 1 ? 3 : 5;
    f.part(frame, [box(x, top, 20, 44)], { light: 1, shade: 1 });
    f.fill((px, py) => {
      if (px < x + 2 || px >= x + 18 || py < top + 2 || py >= top + 41) return null;
      const hill = 34 - Math.sin(((px - 2) / 58) * Math.PI) * 13;
      if (py > hill + 1) return c(py > hill + 8 ? P.green[1] : P.green[2]);
      if (py > hill) return c(P.green[3]);
      const mist = noise(px * 0.5, py * 2, 7, 81);
      return mist > 0.62 ? c(P.washi[0]) : (gold[mist > 0.36 ? 2 : 1] ?? c(P.gold[0]));
    });
  }
  // The moon, then the man in white, a stone in his arms.
  f.tint(c(P.white), oval(49, 13, 4.4, 4.4));
  f.part(ramp(P.ink, P.stone[2], P.washi[0], P.white), [
    poly([27, 17], [34, 17], [37, 27], [24, 27]),
    oval(30.5, 18, 3.4, 2.6),
  ]);
  f.part(ramp(P.ink, P.skinTan[1], P.skinTan[2]), [oval(30.5, 13.5, 2.6, 2.6)], { light: 0 });
  f.dots(c(P.ink), [29, 11], [30, 10], [31, 10], [32, 11], [30, 11], [31, 11]);
  f.part(ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]), [box(27, 21, 7, 4)]);
  return f.outline().image;
}
