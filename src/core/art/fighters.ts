/**
 * Year 1's creatures as they stand in battle (#234, docs/bestiary.md): two
 * frames each, facing us and from behind, drawn at the world's own pixel. The
 * guardians of the shrine are the same species grown up: the same drawing,
 * smaller, with the marks of their age.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { both, Figure, limb, not, oval, poly, twins, type Point, type Shape } from './figure';
import { blit, createBitmap, parseHex, stamp, type Bitmap } from './pixels';
import { ramp } from './sculpt';
import { shinroFights } from './shinro';
import { miageroFights } from './miagero';
import { yurazuFights } from './yurazu';
import { okuro, tadoro, teruga, tsuzumo } from './fightersYear2';
import { LAST_STAGES, stageFrame } from '../world/farewell';
import { hamatsu, isabi, tsuyuma } from './fightersYear3';
import { obiko, taruhi, yudaki } from './fightersYear4';
import { hanobu, madeka, oboroga } from './fightersYear5';
import { YEAR_7_FIGHTERS } from './creaturesYear7';
import { ikunagi, kiriami, sagibi } from './fightersYear6';

type Pose = 'front' | 'back';
interface Scene {
  readonly f: Figure;
  readonly back: boolean;
  /** The guardian, not its young. */
  readonly elder: boolean;
  /**
   * A guardian's last evening (docs/year-5.md, step 5): 0 asleep, then how he
   * goes, up to `LAST_STAGES`. Nothing: awake.
   */
  readonly last?: number;
  /**
   * The last guardian (docs/year-6.md, step 10): `roused`, worn out and knowing nobody,
   * or `sealed`, himself again under a fresh ofuda, his eyes wide open for good.
   */
  readonly spell?: 'roused' | 'sealed';
  /** Drawn in two, the head lower than the body: a bow. */
  readonly only?: 'body' | 'head';
}
type Painter = (scene: Scene) => void;

const INK = parseHex(P.ink);
const c = parseHex;
const FUR = ramp(P.stone[2], P.stone[3], P.hairSilver[2], P.white);
const DUSK_LIT = ramp(P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
const MASK = ramp(P.lines.washi, P.washi[2], P.washi[0], P.white);
const RED = ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
const GOLD = ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]);

/** A blue flame that hangs in the air: outer blue, pale heart, no ink round it. */
function wisp(f: Figure, x: number, y: number, r: number, lean: number, white = false): void {
  const flame = (k: number, color: string): void => {
    const shape = [
      oval(x, y, r * k, r * k),
      poly(
        [x - r * k, y - r * 0.2 * k],
        [x + lean * k, y - r * 3 * k],
        [x + r * k, y - r * 0.2 * k],
      ),
      poly([x - r * 0.9 * k, y], [x - r * 1.1 * k, y - r * 1.7 * k], [x, y - r * 0.6 * k]),
    ];
    f.part([c(color), c(color), c(color)], shape, { light: 0, shade: 0, line: false });
  };
  flame(1.25, white ? P.stone[3] : P.water[0]);
  flame(0.95, white ? P.hairSilver[2] : P.water[1]);
  flame(0.62, white ? P.washi[0] : P.water[2]);
  flame(0.34, P.white);
}

/** A fresh ofuda, straight and very white, over the chest. */
function freshOfuda(f: Figure, x: number, y: number): void {
  f.part(MASK, [poly([x - 8, y], [x + 8, y], [x + 8, y + 26], [x - 8, y + 26])], {
    light: 1,
    shade: 1,
  });
  f.tint(
    c(P.vermilion[1]),
    oval(x, y + 6, 3, 3),
    limb([x, y + 10], 1, [x, y + 23], 1),
    limb([x - 4, y + 13], 0.9, [x + 4, y + 13], 0.9),
    limb([x - 4, y + 18], 0.9, [x + 4, y + 18], 0.9),
  );
}

const aobi: Painter = ({ f, back, elder, last, spell }) => {
  const tail = (): void => {
    f.part(DUSK_LIT, [limb([60, 82], 5, [78, 66], 11), oval(80, 58, 11, 13, 0.3)], {
      light: 2,
      shade: 4,
    });
    f.part(FUR, [oval(83, 47, 7, 9, 0.35), poly([78, 44], [92, 30], [90, 50])], {
      light: 1,
      shade: 3,
    });
  };
  const legs = (): void => {
    for (const x of [35, 61]) {
      f.part(DUSK_LIT, [limb([x, 72], 7, [x, 87], 5)], { light: 1, shade: 3 });
      f.part(FUR, [oval(x, 88.5, 6, 3.6)], { light: 1, shade: 2 });
    }
  };
  if (!back) tail();
  f.orb(DUSK_LIT, 48, 74, 19, 17);
  if (!back) {
    f.part(FUR, [poly([36, 58], [60, 58], [57, 70], [53, 80], [48, 74], [43, 82], [39, 70])], {
      light: 1,
      shade: 3,
    });
    legs();
  } else {
    f.orb(DUSK_LIT, 34, 82, 8, 9).orb(DUSK_LIT, 62, 82, 8, 9);
    f.part(FUR, [oval(33, 90, 6, 3), oval(63, 90, 6, 3)], { shade: 1 });
    tail();
  }
  // Ears, wide at the foot and leaning out.
  for (const m of [-1, 1]) {
    const x = (d: number): number => 48 + m * d;
    f.part(DUSK_LIT, [poly([x(24), 34], [x(25), 5], [x(5), 24])], { light: 1, shade: 3 });
    if (!back)
      f.part(
        ramp(P.indigo[0], P.indigo[0], P.indigo[0]),
        [poly([x(20), 28], [x(21.5), 13], [x(11), 24])],
        { light: 0, shade: 0 },
      );
  }
  // Cheeks end in points of fur.
  f.part(DUSK_LIT, [twins(48, poly([26, 32], [14, 47], [22, 46], [18, 56], [36, 58]))], {
    light: 1,
    shade: 2,
  });
  f.orb(DUSK_LIT, 48, 38, 25, 20);
  if (back) {
    f.tint(
      c(P.indigo[1]),
      poly([44, 20], [48, 44], [52, 20]),
      poly([34, 26], [40, 42], [42, 24]),
      poly([62, 26], [56, 42], [54, 24]),
    );
    // The cord of the mask, knotted behind the head.
    f.part(
      RED,
      [
        limb([24, 40], 1.2, [48, 43], 1.2),
        limb([72, 40], 1.2, [48, 43], 1.2),
        oval(48, 43, 3.4, 2.6),
        limb([47, 44], 1.4, [42, 56], 1),
        limb([49, 44], 1.4, [55, 57], 1),
      ],
      { light: 0, shade: 1 },
    );
  } else {
    f.part(
      MASK,
      [
        poly(
          [28, 28],
          [40, 32],
          [48, 27],
          [56, 32],
          [68, 28],
          [68, 42],
          [60, 54],
          [48, 61],
          [36, 54],
          [28, 42],
        ),
      ],
      { light: 2, shade: 3 },
    );
    f.part(MASK, [oval(48, 52, 9, 7)], { light: 1, shade: 2 });
    // Long eyes, the fire of the forehead, the strokes of a brush on the cheeks.
    for (const m of [-1, 1]) {
      const x = (d: number): number => 48 + m * d;
      if (last === undefined) {
        f.tint(INK, poly([x(5), 44], [x(8), 39], [x(16), 35], [x(14), 42], [x(9), 45]));
        // Roused, there is nobody behind the mask; sealed, the eyes are wide open.
        if (spell === undefined) f.tint(c(P.gold[0]), oval(x(10), 41, 1.7, 2.1));
        else {
          f.tint(INK, oval(x(10.5), 41, 5, spell === 'sealed' ? 5 : 3.6));
          f.tint(
            c(P.white),
            oval(x(10.5), 41, spell === 'sealed' ? 2.6 : 1.4, spell === 'sealed' ? 3 : 1.4),
          );
        }
      } else {
        f.tint(INK, limb([x(5), 42], 0.9, [x(10), 44], 1), limb([x(10), 44], 1, [x(16), 40], 0.8));
      }
      f.tint(
        c(P.vermilion[1]),
        poly([x(17), 46], [x(10), 49], [x(18), 48.2]),
        poly([x(15), 50], [x(9), 52.4], [x(14), 52]),
      );
    }
    f.tint(
      c(P.vermilion[1]),
      oval(48, 36, 1.8, 3.2),
      poly([44, 36], [41, 30], [46, 33]),
      poly([52, 36], [55, 30], [50, 33]),
    );
    f.part([INK, INK, INK], [oval(48, 49.5, 2.8, 1.8)], { light: 0, shade: 0, line: false });
    f.tint(c(P.washi[2]), limb([48, 52], 0.5, [48, 55], 0.5)).tint(
      INK,
      limb([43, 56], 0.5, [48, 57], 0.5),
      limb([53, 56], 0.5, [48, 57], 0.5),
    );
    // A paper charm on a red cord.
    f.part(RED, [limb([35, 62], 1.6, [48, 66], 1.6), limb([61, 62], 1.6, [48, 66], 1.6)], {
      light: 0,
      shade: 1,
    });
    f.part(MASK, [poly([44, 66], [52, 66], [52, 79], [44, 79])], { light: 1, shade: 1 });
    f.tint(
      c(P.vermilion[1]),
      oval(48, 70, 1.8, 1.8),
      poly([47.5, 72], [48.5, 72], [48.5, 77], [47.5, 77]),
    );
    if (elder) f.orb(GOLD, 48, 59, 4.6, 4.6);
    if (spell === 'sealed') freshOfuda(f, 48, 64);
  }
  f.outline();
  // They go out one by one, like the lamps of a house.
  const lit = 4 - (last ?? 0);
  const white = spell === 'roused';
  if (lit > 2) wisp(f, 12, 26, white ? 6 : 4, 2, white);
  if (lit > 1) wisp(f, back ? 84 : 86, 22, white ? 6.4 : 4.6, -2, white);
  if (lit > 3) wisp(f, back ? 14 : 13, 72, white ? 5 : 3.2, -1, white);
  if (elder && lit > 0) wisp(f, 48, 12, white ? 4.4 : 3.4, 1, white);
};

const kawaro: Painter = ({ f, back, elder, last, only, spell }) => {
  // Out of water, his skin has dried.
  const skin =
    spell === 'roused'
      ? ramp(P.earth[0], P.stone[1], P.stone[2], P.stone[3])
      : ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const belly = ramp(P.green[1], P.washi[2], P.washi[1], P.washi[0]);
  const hair = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
  const water = ramp(P.lines.water, P.water[0], P.water[1], P.water[2]);
  if (only !== 'head') {
    // Webbed feet, thin legs.
    f.part(skin, [twins(48, limb([40, 74], 5, [37, 87], 3.6))], { light: 1, shade: 2 });
    f.part(
      skin,
      [twins(48, poly([33, 85], [41, 85], [43, 92], [38, 90.4], [34, 92.6], [31, 90], [26, 91]))],
      { light: 1, shade: 1 },
    );
    if (back) f.part(skin, [twins(48, limb([36, 58], 4, [27, 72], 3.4))], { light: 1, shade: 2 });
    f.orb(skin, 48, 68, 14, 17);
    if (back) {
      // The ridge of a river thing: scales down the spine, never a shell.
      for (let i = 0; i < 5; i++)
        f.part(water, [oval(48, 60 + i * 5, 3.6 - i * 0.4, 2.6)], { light: 1, shade: 1 });
    } else {
      f.orb(belly, 48, 70, 9.5, 13);
      f.tint(c(P.washi[2]), limb([41, 70], 0.5, [55, 70], 0.5), limb([41, 75], 0.5, [55, 75], 0.5));
      // One arm on the hip, the other holding a reed over the shoulder.
      f.part(
        ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]),
        [limb([74, 88], 1.4, [70, 30], 1.1)],
        {
          light: 0,
          shade: 1,
        },
      );
      f.part(
        ramp(P.wood[0], P.wood[0], P.wood[1], P.wood[2]),
        [limb([70, 29], 2.8, [69.4, 18], 2.4)],
        { light: 1, shade: 2 },
      );
      f.part(skin, [limb([36, 58], 4, [26, 66], 3.4), limb([26, 66], 3.4, [35, 74], 3.2)], {
        light: 1,
        shade: 2,
      });
      f.part(skin, [limb([60, 58], 4, [71, 62], 3.4), oval(72, 61, 4.4, 4.2)], {
        light: 1,
        shade: 2,
      });
      f.tint(
        c(P.green[0]),
        limb([70, 60], 0.5, [74, 60], 0.5),
        limb([70, 62.6], 0.5, [74, 62.6], 0.5),
      );
    }
    // A band of water weed round the hips.
    f.part(
      ramp(P.green[0], P.green[0], P.green[1], P.green[2]),
      [
        poly(
          [35, 77],
          [61, 77],
          [60, 82],
          [55, 88],
          [52, 82],
          [47, 89],
          [44, 82],
          [39, 87],
          [36, 82],
        ),
      ],
      { light: 1, shade: 1 },
    );
  }
  if (only === 'body') {
    f.outline();
    return;
  }
  if (!back)
    f.part(
      hair,
      [twins(48, poly([26, 24], [38, 20], [30, 40], [29, 56], [24, 48], [21, 52], [21, 36]))],
      { light: 1, shade: 2 },
    );
  f.part(skin, [twins(48, poly([26, 38], [17, 33], [21, 45], [28, 46]))], { light: 1, shade: 2 });
  f.orb(skin, 48, 38, 23, 18);
  if (back) {
    f.part(
      hair,
      [
        both(oval(48, 38, 24, 21), not(oval(48, 72, 30, 14))),
        poly(
          [26, 40],
          [30, 60],
          [36, 52],
          [42, 63],
          [48, 53],
          [54, 63],
          [60, 52],
          [66, 60],
          [70, 40],
        ),
      ],
      { light: 2, shade: 4 },
    );
    f.tint(
      c(P.indigo[0]),
      limb([38, 30], 0.6, [35, 52], 0.6),
      limb([48, 30], 0.6, [48, 50], 0.6),
      limb([58, 30], 0.6, [61, 52], 0.6),
    );
  } else {
    f.tint(c(spell === 'roused' ? P.stone[3] : P.green[3]), oval(48, 48, 13, 6.4));
    f.part(
      hair,
      [
        poly(
          [24, 34],
          [28, 20],
          [48, 16],
          [68, 20],
          [72, 34],
          [66, 28],
          [62, 34],
          [56, 27],
          [50, 32],
          [44, 27],
          [38, 33],
          [33, 27],
        ),
      ],
      { light: 1, shade: 2 },
    );
    // Sly eyes, half shut, one brow up; a grin to one side.
    for (const m of [-1, 1]) {
      const x = (d: number): number => 48 + m * d;
      if (spell !== undefined) {
        const wide = spell === 'sealed';
        f.tint(c(P.white), oval(x(10), 41, 6, wide ? 6 : 4.4));
        f.tint(INK, oval(x(10), 41, wide ? 1.8 : 1, wide ? 2.6 : 1));
      } else if (last === undefined) {
        f.tint(
          c(P.white),
          both(oval(x(10), 40, 6, 5), (_x, py) => py > 37.5),
        );
        f.tint(
          c(P.gold[1]),
          both(oval(x(9), 40.6, 3.4, 4.2), (_x, py) => py > 37.5),
        );
        f.tint(INK, oval(x(9), 41, 1.3, 2.6), limb([x(3.6), 38], 0.9, [x(16), 36.4], 0.9));
      } else {
        f.tint(INK, limb([x(4), 40], 0.9, [x(9), 42], 1), limb([x(9), 42], 1, [x(15), 40], 0.8));
      }
      if (spell !== 'roused') f.tint(c(P.vermilion[3]), oval(x(17), 45, 2.2, 1.4));
    }
    f.tint(
      INK,
      ...(spell === undefined
        ? [limb([39, 49], 0.7, [48, 52], 0.8), limb([48, 52], 0.8, [58, 47], 0.7)]
        : [limb([41, 51], 0.7, [55, 51], 0.7)]),
      oval(46, 45.4, 0.8, 0.8),
      oval(50, 45.4, 0.8, 0.8),
    );
    if (spell === undefined) f.tint(c(P.white), poly([52, 50.6], [55, 49.4], [54, 53]));
    if (elder)
      f.part(FUR, [poly([39, 53], [48, 55], [57, 53], [55, 66], [48, 80], [41, 66])], {
        light: 1,
        shade: 3,
      });
    if (spell === 'sealed') freshOfuda(f, 48, 62);
  }
  // The dish of water on its head.
  f.part(MASK, [oval(48, 18, 17, 6)], { light: 1, shade: 2 });
  // Bowed low enough, it pours out: then only its bottom shows.
  if (last === LAST_STAGES || spell === 'roused') {
    f.tint(c(P.washi[2]), oval(48, 16.6, 13, 3.6));
    // Dry since the spring: it has cracked.
    if (spell === 'roused')
      f.tint(INK, limb([42, 14.6], 0.6, [47, 17], 0.6), limb([47, 17], 0.6, [45, 19.6], 0.5));
    f.outline();
    return;
  }
  f.part(water, [oval(48, 16.6, 13, 3.6)], { light: 0, shade: 0, line: false });
  f.tint(c(P.water[2]), oval(45, 15.8, 7, 1.4)).tint(
    c(P.white),
    limb([38, 16], 0.6, [43, 15], 0.6),
  );
  f.outline();
  f.dots(c(P.water[2]), [66, 12], [67, 11], [70, 14], [28, 11], [27, 13]).dots(
    c(P.white),
    [67, 10],
    [28, 10],
  );
};

/** Where a bamboo flowers, all at once: a few buds, then everywhere. */
const FLOWERS: readonly Point[] = [
  [28, 14],
  [68, 12],
  [14, 26],
  [84, 20],
  [40, 8],
  [56, 7],
  [20, 40],
  [78, 38],
  [34, 30],
  [62, 30],
  [12, 60],
  [84, 58],
  [36, 68],
  [60, 72],
  [48, 16],
  [26, 54],
  [72, 50],
  [16, 78],
  [80, 76],
  [44, 80],
  [8, 20],
  [90, 12],
  [30, 84],
  [66, 84],
  [22, 22],
  [74, 26],
];
const FLOWERING = [0, 5, 14, FLOWERS.length, FLOWERS.length] as const;

const takoro: Painter = ({ f, back, elder, last, spell }) => {
  // It flowers once, then the cane goes pale.
  // The last of the three dried where he stood, a whole summer.
  const gone = last === LAST_STAGES || spell === 'roused';
  const cane = gone
    ? ramp(P.withered[0], P.withered[1], P.withered[2], P.withered[3])
    : ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const shine = c(gone ? P.withered[4] : P.green[4]);
  const leafy = gone
    ? ramp(P.withered[0], P.withered[1], P.withered[3], P.withered[4])
    : ramp(P.green[0], P.green[1], P.green[3], P.green[4]);
  const root = ramp(P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
  const leaf = ([x, y]: Point, dx: number, dy: number, wide = 0.2): void => {
    const nx = -dy * wide;
    const ny = dx * wide;
    f.part(
      leafy,
      [
        poly(
          [x, y],
          [x + dx * 0.35 + nx, y + dy * 0.35 + ny],
          [x + dx, y + dy],
          [x + dx * 0.35 - nx, y + dy * 0.35 - ny],
        ),
      ],
      { light: 1, shade: 1 },
    );
    f.tint(c(P.green[1]), limb([x, y], 0.5, [x + dx * 0.8, y + dy * 0.8], 0.4));
  };
  const segment = (x: number, top: number, bottom: number, w: number): void => {
    f.part(
      cane,
      [
        poly(
          [x - w, top],
          [x + w, top],
          [x + w - 1, (top + bottom) / 2],
          [x + w, bottom],
          [x - w, bottom],
          [x - w + 1, (top + bottom) / 2],
        ),
      ],
      { light: 2, shade: Math.max(2, Math.round(w / 3)) },
    );
    f.tint(
      shine,
      poly(
        [x - w * 0.62, top + 3],
        [x - w * 0.4, top + 3],
        [x - w * 0.42, bottom - 3],
        [x - w * 0.64, bottom - 3],
      ),
    );
    f.part(
      gone
        ? ramp(P.withered[0], P.withered[1], P.withered[4])
        : ramp(P.green[0], P.green[1], P.green[4]),
      [
        poly(
          [x - w - 1, bottom - 1.6],
          [x + w + 1, bottom - 1.6],
          [x + w + 1, bottom + 1],
          [x - w - 1, bottom + 1],
        ),
      ],
      { light: 0, shade: 0 },
    );
  };
  if (elder) {
    // A guardian is a whole grove.
    for (const [x, top] of [
      [18, 26],
      [78, 18],
      [28, 12],
    ] as const) {
      segment(x, top, top + 24, 4.4);
      segment(x, top + 25, 88, 4.8);
      leaf([x, top], -11, -7);
      leaf([x, top], 11, -9);
    }
  }
  // Roots for feet.
  f.part(
    root,
    [twins(48, poly([36, 84], [46, 84], [44, 92], [38, 90.5], [33, 93], [31, 90], [25, 91.5]))],
    { light: 1, shade: 2 },
  );
  leaf([48, 21], -31, -2, 0.18);
  leaf([48, 21], 31, -4, 0.18);
  segment(48, 63, 87, 16);
  if (!back)
    f.tint(c(P.green[1]), limb([44, 70], 0.6, [44, 78], 0.5), limb([54, 74], 0.6, [54, 82], 0.5));
  segment(48, 34, 62, 17);
  segment(48, 21, 33, 15);
  // A cut cane is hollow, and paler inside.
  f.part(cane, [oval(48, 21, 15, 4.6)], { light: 0, shade: 0 });
  f.tint(c(P.washi[1]), oval(48, 21, 12.4, 3)).tint(c(P.washi[2]), oval(48, 21.8, 9, 1.8));
  leaf([47, 21], -20, -17);
  leaf([49, 21], 19, -18);
  leaf([48, 21], -3, -20, 0.22);
  leaf([32, 66], -20, 9 - (back ? 4 : 0), 0.3);
  leaf([64, 66], 21, back ? 6 : -9, 0.3);
  if (!back) {
    // The face lives in a hollow of the cane, lit from inside like a lantern.
    f.part(ramp(P.green[0], P.lines.gold, P.gold[1]), [oval(48, 48, 13.4, 11.4)], {
      light: 0,
      shade: 0,
    });
    f.part(MASK, [oval(48, 48.6, 11.6, 9.8)], { light: 0, shade: 0, line: false });
    f.tint(c(P.gold[0]), both(oval(48, 48.6, 11.6, 9.8), not(oval(48, 47.4, 10.4, 8.8))));
    for (const m of [-1, 1]) {
      const x = (d: number): number => 48 + m * d;
      f.tint(
        INK,
        spell !== undefined
          ? oval(x(5), 47, spell === 'sealed' ? 3.6 : 3, spell === 'sealed' ? 4 : 2.2)
          : last === undefined
            ? oval(x(5), 47, 1.7, 2.8)
            : both(oval(x(5), 47, 2.8, 2), not(oval(x(5), 46, 2.8, 2))),
      ).tint(c(P.vermilion[3]), oval(x(8), 52, 1.8, 1.1));
      f.tint(c(P.green[1]), limb([x(3), 41.6], 0.6, [x(7), 41], 0.6));
    }
    if (last === undefined) f.dots(c(P.white), [42, 45], [52, 45]);
    // It creaks at every step: the cane has split.
    if (spell === 'roused')
      f.tint(
        INK,
        limb([57, 24], 0.8, [54, 34], 0.8),
        limb([54, 34], 0.8, [59, 44], 0.6),
        limb([39, 64], 0.8, [43, 74], 0.7),
        limb([43, 74], 0.7, [38, 84], 0.6),
      );
    if (spell === 'sealed') freshOfuda(f, 48, 61);
    if (spell === undefined)
      f.tint(INK, limb([45.6, 53], 0.5, [48, 54], 0.5), limb([50.4, 53], 0.5, [48, 54], 0.5));
    else f.tint(INK, limb([45, 54], 0.5, [51, 54], 0.5));
  } else {
    f.tint(
      c(P.green[0]),
      limb([54, 38], 0.6, [54, 50], 0.5),
      limb([42, 48], 0.6, [42, 58], 0.5),
      limb([52, 68], 0.6, [52, 80], 0.5),
    );
    leaf([48, 62], 13, 14, 0.24);
  }
  f.outline();
  FLOWERS.slice(0, FLOWERING[last ?? 0]).forEach(([x, y], i) => {
    f.tint(c(P.white), oval(x - 2, y, 2.2, 1.7), oval(x + 2, y, 2.2, 1.7), oval(x, y - 2, 1.7, 2.2))
      .tint(c(P.washi[1]), oval(x, y + 2, 1.7, 2))
      .tint(c(i % 2 === 0 ? P.gold[0] : P.gold[1]), oval(x, y, 1.1, 1.1));
  });
};

const hayute: Painter = ({ f, back }) => {
  const coat = ramp(P.wood[1], P.wood[2], P.wood[3], P.washi[2]);
  const pale = ramp(P.wood[2], P.washi[2], P.washi[0], P.white);
  const band = ramp(P.wood[0], P.wood[0], P.wood[1], P.wood[2]);
  const wind = ramp(P.water[0], P.water[1], P.water[2], P.white);
  const tail = (): void => {
    // The tail turns into a gust, curling on itself.
    const curl = Array.from({ length: 12 }, (_, i): readonly [number, number, number] => {
      const a = Math.PI * (0.62 - i * 0.145);
      const reach = 22 - i * 0.9;
      return [
        70 + Math.cos(a) * reach,
        60 + Math.sin(a) * reach,
        5 + 3.4 * Math.sin((i / 11) * 2.6),
      ];
    });
    const along = (shift: number, width: number): Shape[] =>
      curl.slice(1).map(([x, y, r], i) => {
        const [px, py, pr] = curl[i] ?? [x, y, r];
        const off = (cx: number, cy: number, cr: number): Point => {
          const d = Math.hypot(cx - 70, cy - 60) || 1;
          return [cx + ((cx - 70) / d) * cr * shift, cy + ((cy - 60) / d) * cr * shift];
        };
        return limb(off(px, py, pr), width || pr, off(x, y, r), width || r);
      });
    f.part(wind, along(0, 0), { light: 2, shade: 3 });
    f.tint(c(P.white), ...along(-0.35, 0.8)).tint(c(P.water[0]), ...along(0.5, 0.5));
  };
  if (!back) tail();
  f.part(coat, [twins(48, limb([39, 82], 7, [36, 90], 4))], { light: 1, shade: 2 });
  // A long body, sat up straight, swaying.
  f.part(coat, [limb([48, 46], 11, [45, 62], 12), limb([45, 62], 12, [48, 80], 15)], {
    light: 2,
    shade: 5,
  });
  if (!back) {
    f.part(pale, [limb([48, 48], 6, [45.6, 62], 7), limb([45.6, 62], 7, [48, 80], 9)], {
      light: 0,
      shade: 3,
    });
    f.part(coat, [limb([37, 58], 4, [42, 70], 3), limb([57, 58], 4, [51, 70], 3)], {
      light: 1,
      shade: 2,
    });
    f.part(band, [oval(42.4, 71, 3, 2.6), oval(51, 71, 3, 2.6)], { light: 0, shade: 1 });
  } else {
    f.tint(c(P.wood[2]), limb([48, 50], 1.4, [45, 64], 1.6), limb([45, 64], 1.6, [47, 80], 1.2));
    tail();
  }
  f.part(coat, [twins(48, oval(31.5, 20, 7, 7.4))], { light: 1, shade: 2 });
  if (!back)
    f.part(ramp(P.wood[2], P.skinPale[1], P.skinPale[1]), [twins(48, oval(32, 21, 3.8, 4.4))], {
      light: 0,
      shade: 0,
    });
  f.part(coat, [twins(48, poly([28, 34], [20, 42], [30, 46]))], { light: 1, shade: 1 });
  f.orb(coat, 48, 34, 22, 17);
  if (!back) {
    f.part(band, [twins(48, poly([27, 30], [38, 25], [46, 33], [42, 39], [33, 40]))], {
      light: 0,
      shade: 1,
      line: false,
    });
    f.part(pale, [oval(48, 42, 10.6, 7.4), poly([45, 20], [48, 38], [51, 20], [48, 17])], {
      light: 1,
      shade: 2,
      line: false,
    });
    for (const m of [-1, 1]) {
      const x = (d: number): number => 48 + m * d;
      f.tint(INK, oval(x(11), 33, 3.6, 4)).tint(c(P.water[1]), oval(x(11), 34.6, 2.2, 1.6));
      f.tint(c(P.washi[1]), oval(x(9), 26, 2.4, 1.2));
      f.dots(c(P.wood[1]), [x(12) - 0.5, 43], [x(14) - 0.5, 42], [x(13) - 0.5, 45]);
    }
    f.dots(c(P.white), [35, 31], [36, 31], [35, 32], [57, 31], [58, 31], [57, 32]);
    f.part([INK, INK, INK], [oval(48, 38.6, 2.8, 1.9)], { light: 0, shade: 0, line: false });
    f.tint(
      INK,
      limb([48, 41], 0.5, [48, 43], 0.5),
      limb([44, 45], 0.5, [48, 43.4], 0.5),
      limb([52, 45], 0.5, [48, 43.4], 0.5),
    );
    f.tint(c(P.white), poly([46, 45], [48, 45], [47, 47.4]), poly([49, 45], [51, 45], [50, 47.4]));
  } else f.tint(c(P.washi[2]), poly([44, 18], [48, 40], [52, 18]));
  // A scarf of wind.
  f.part(
    wind,
    [
      limb([33, 51], 3.6, [48, 54], 4.4),
      limb([48, 54], 4.4, [63, 51], 3.6),
      limb([35, 52], 3.4, [20, 60], 3),
      limb([20, 60], 3, [10, 55], 1.2),
    ],
    { light: 1, shade: 2 },
  );
  f.tint(c(P.white), limb([38, 51.6], 0.6, [52, 53], 0.6), limb([18, 58.6], 0.6, [28, 54.4], 0.6));
  f.outline();
  const streak = c(P.water[2]);
  for (const [x, y, w] of [
    [4, 84, 14],
    [10, 88, 8],
    [6, 24, 10],
    [76, 16, 12],
    [84, 20, 7],
  ] as const) {
    for (let i = 0; i < w; i++)
      f.dots(i < 2 ? c(P.white) : streak, [x + i, y - (i > w - 3 ? 1 : 0)]);
  }
};

const iwabe: Painter = ({ f, back }) => {
  const rock = ramp(P.stone[0], P.stone[1], P.stone[2], P.stone[3]);
  const warm = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
  const dim = ramp(P.ink, P.stone[0], P.stone[1], P.stone[2]);
  const moss = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const stone = (colors: typeof rock, ...points: Point[]): void => {
    f.part(colors, [poly(...points)], { light: 2, shade: 5 });
  };
  // The feet, then the arms: paving stones that never quite touch.
  stone(dim, [16, 82], [36, 80], [42, 86], [40, 92], [15, 92], [11, 88]);
  stone(warm, [56, 81], [76, 80], [84, 87], [82, 92], [56, 92], [53, 87]);
  stone(warm, [4, 56], [13, 51], [20, 57], [20, 74], [12, 79], [3, 72]);
  stone(rock, [78, 57], [87, 52], [94, 60], [93, 74], [84, 80], [77, 74]);
  stone(rock, [18, 58], [40, 54], [66, 56], [80, 62], [82, 78], [70, 85], [28, 85], [16, 77]);
  f.tint(
    c(P.stone[1]),
    limb([44, 58], 0.8, [47, 68], 0.8),
    limb([47, 68], 0.8, [43, 77], 0.6),
    limb([47, 68], 0.7, [56, 71], 0.5),
  );
  f.tint(c(P.ink), poly([18, 54], [78, 54], [76, 61], [20, 61]));
  stone(warm, [14, 32], [30, 25], [47, 29], [49, 46], [42, 55], [20, 56], [11, 46]);
  stone(rock, [50, 31], [66, 25], [83, 32], [86, 47], [77, 57], [56, 55], [48, 45]);
  stone(dim, [30, 13], [48, 7], [64, 12], [69, 22], [60, 30], [37, 30], [27, 23]);
  // The wear of many feet, and lichen.
  f.tint(c(P.stone[3]), oval(62, 34, 6, 2), oval(30, 63, 7, 2), oval(44, 13, 6, 2));
  f.tint(c(P.washi[2]), oval(24, 33, 6, 1.8));
  f.tint(
    c(P.gold[1]),
    oval(68, 72, 3, 2),
    oval(72, 70, 1.4, 1.4),
    oval(9, 68, 1.8, 2.4),
    oval(64, 88, 2.4, 1.4),
  );
  f.tint(c(P.green[4]), oval(26, 76, 2.6, 1.6), oval(88, 68, 1.6, 2.4));
  // Moss hangs over every edge that sees the sky.
  f.part(
    moss,
    [
      poly(
        [27, 15],
        [36, 7],
        [50, 3],
        [62, 7],
        [68, 15],
        [64, 20],
        [60, 15],
        [56, 21],
        [50, 14],
        [45, 19],
        [40, 14],
        [35, 21],
        [31, 17],
      ),
    ],
    { light: 2, shade: 2 },
  );
  f.part(
    moss,
    [
      poly([66, 27], [78, 27], [88, 36], [87, 45], [82, 37], [77, 40], [73, 32]),
      poly([12, 36], [16, 29], [26, 25], [24, 31], [18, 33], [15, 42]),
    ],
    { light: 1, shade: 2 },
  );
  f.dots(
    c(P.green[4]),
    [40, 8],
    [46, 6],
    [54, 7],
    [58, 10],
    [36, 12],
    [50, 10],
    [76, 30],
    [82, 34],
    [18, 30],
  );
  f.part(ramp(P.wood[1], P.vermilion[2], P.vermilion[3]), [oval(60, 5, 2, 1.6)], { shade: 0 });
  if (!back) {
    // Two lights in the dark between the stones.
    f.part([INK, INK, INK], [oval(33, 45, 8, 5.4), oval(65, 45, 8, 5.4)], {
      light: 0,
      shade: 0,
      line: false,
    });
    f.part(
      [c(P.lines.gold), c(P.gold[1]), c(P.gold[1])],
      [oval(34, 45.4, 4.2, 3.2), oval(64, 45.4, 4.2, 3.2)],
      { light: 0, shade: 0 },
    );
    f.tint(c(P.gold[0]), oval(34.6, 45, 2.4, 1.9), oval(63.4, 45, 2.4, 1.9)).dots(
      c(P.white),
      [34, 44],
      [63, 44],
    );
  } else {
    f.tint(c(P.stone[1]), limb([60, 38], 0.7, [68, 48], 0.6), limb([26, 38], 0.7, [32, 50], 0.6));
  }
  f.outline();
};

/** On a frame of 128: twice as wide as the others, in a cloud of its own. */
const kuromoya: Painter = ({ f, back }) => {
  const cloud = ramp(P.ink, P.ink, P.indigo[0], P.indigo[1]);
  const fur = ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]);
  const mane = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2]);
  const face = ramp(P.lines.vermilion, P.vermilion[0], P.vermilion[1], P.vermilion[2]);
  const pale = ramp(P.lines.washi, P.washi[2], P.washi[1], P.washi[0]);
  const snake = ramp(P.green[0], P.green[1], P.green[2], P.green[3]);
  const claw = ramp(P.stone[1], P.stone[3], P.white);
  const stripe = (...spots: readonly [Point, Point][]): void => {
    f.tint(INK, ...spots.map(([a, b]) => limb(a, 2.2, b, 0.4)));
  };
  // The cloud behind it: one bank, billowing.
  const bank = [
    oval(22, 104, 21, 13),
    oval(106, 102, 20, 14),
    oval(64, 106, 34, 14),
    oval(14, 90, 10, 8),
    oval(114, 88, 10, 8),
    oval(34, 92, 14, 11),
    oval(96, 90, 12, 10),
  ];
  f.part(cloud, bank, { light: 2, shade: 0 });
  for (const [x, y, r] of [
    [18, 100, 9],
    [34, 108, 8],
    [108, 98, 9],
    [92, 108, 8],
    [12, 92, 5],
  ] as const) {
    f.tint(c(P.indigo[1]), both(oval(x, y, r, r * 0.8), not(oval(x + 1.4, y + 1.6, r, r * 0.8))));
  }
  // The snake that is its tail, reared, watching on its own.
  f.part(
    snake,
    [
      limb([92, 88], 7, [108, 74], 7),
      limb([108, 74], 7, [104, 54], 6.4),
      limb([104, 54], 6.4, [112, 38], 6),
    ],
    { light: 2, shade: 3 },
  );
  for (let i = 0; i < 6; i++)
    f.tint(c(P.green[4]), oval(110 - (i % 2) * 4 + (i > 3 ? 2 : 0), 78 - i * 7, 2.2, 1.6));
  f.part(snake, [oval(112, 32, 9.5, 7.4, -0.3), poly([104, 30], [118, 26], [122, 38], [108, 40])], {
    light: 1,
    shade: 2,
  });
  f.tint(c(P.gold[0]), oval(109, 31, 1.8, 1.6), oval(117, 30, 1.6, 1.6)).dots(
    INK,
    [108, 31],
    [109, 31],
    [116, 30],
    [117, 30],
  );
  f.part(
    RED,
    [
      limb([113, 39], 0.9, [113, 46], 0.7),
      limb([113, 45], 0.7, [110, 49], 0.4),
      limb([113, 45], 0.7, [116, 49], 0.4),
    ],
    { light: 0, shade: 0 },
  );
  // A tiger's body and legs.
  f.orb(fur, 64, 82, 32, 24);
  stripe(
    [
      [33, 78],
      [48, 84],
    ],
    [
      [34, 88],
      [47, 92],
    ],
    [
      [95, 78],
      [80, 84],
    ],
    [
      [94, 88],
      [81, 92],
    ],
    [
      [38, 68],
      [50, 74],
    ],
    [
      [90, 68],
      [78, 74],
    ],
  );
  for (const m of [-1, 1]) {
    const x = (d: number): number => 64 + m * d;
    f.part(fur, [limb([x(22), 80], 10.5, [x(26), 108], 8), oval(x(27), 113, 11, 6.5)], {
      light: 2,
      shade: 4,
    });
    stripe(
      [
        [x(33), 86],
        [x(22), 90],
      ],
      [
        [x(34), 95],
        [x(23), 98],
      ],
      [
        [x(35), 104],
        [x(25), 106],
      ],
    );
    if (!back)
      f.part(
        claw,
        [18, 25, 32].map((d) => poly([x(d - 1.6), 115], [x(d + 1.6), 115], [x(d), 122])),
        { light: 0, shade: 0 },
      );
  }
  // A mane of smoke.
  const spike = (a: number, r: number): Point => [
    64 + Math.cos(a) * r,
    46 + Math.sin(a) * r * 0.96,
  ];
  for (const [n, long, short, colors] of [
    [17, 45, 26, cloud],
    [15, 38, 24, mane],
  ] as const) {
    f.part(
      colors,
      Array.from({ length: n }, (_, i) => {
        const a = Math.PI * (0.72 + (i / (n - 1)) * 1.56);
        return poly(
          spike(a - 0.17, short),
          spike(a + 0.07, long - (i % 3) * 3.5),
          spike(a + 0.2, short),
        );
      }).concat(oval(64, 46, 29, 27)),
      { light: 1, shade: 3 },
    );
  }
  if (back) {
    for (let i = 0; i < 7; i++)
      f.tint(
        c(P.indigo[0]),
        limb(
          [46 + i * 6, 30 + Math.abs(i - 3) * 3],
          1.2,
          [44 + i * 6.6, 58 - Math.abs(i - 3) * 2],
          0.5,
        ),
      );
  } else {
    f.part(fur, [twins(64, oval(41, 38, 6.5, 7.5))], { light: 1, shade: 2 });
    f.orb(face, 64, 49, 21.5, 20.5);
    f.part(
      face,
      [
        poly(
          [44, 38],
          [58, 40],
          [64, 45],
          [70, 40],
          [84, 38],
          [80, 33],
          [68, 34],
          [64, 38],
          [60, 34],
          [48, 33],
        ),
      ],
      { light: 1, shade: 1 },
    );
    f.orb(pale, 64, 61, 14, 9.5);
    for (const m of [-1, 1]) {
      const x = (d: number): number => 64 + m * d;
      f.tint(INK, poly([x(3.4), 49], [x(8), 43.4], [x(17.6), 41.6], [x(15.6), 49.4], [x(9), 52]));
      f.tint(c(P.gold[1]), oval(x(10.4), 46.8, 4, 3))
        .tint(c(P.gold[0]), oval(x(10.8), 46.2, 2.6, 1.8))
        .tint(INK, oval(x(10), 46.8, 0.8, 2.6));
      f.tint(
        c(P.vermilion[0]),
        limb([x(17), 52], 1, [x(12), 58], 0.6),
        limb([x(3), 54], 0.8, [x(6), 58], 0.6),
      );
      f.tint(INK, oval(x(2.6), 56, 1.4, 1));
    }
    // An open mouth, a monkey's fangs.
    f.tint(INK, poly([52, 60.6], [64, 62.6], [76, 60.6], [72, 67.6], [64, 69.6], [56, 67.6]));
    f.tint(c(P.vermilion[0]), oval(64, 67.6, 5, 1.8));
    f.tint(
      c(P.white),
      poly([54, 61], [58.4, 61.8], [56.6, 66.6]),
      poly([74, 61], [69.6, 61.8], [71.4, 66.6]),
      poly([59, 69], [61, 66], [62, 69.4]),
      poly([69, 69], [67, 66], [66, 69.4]),
    );
  }
  f.outline();
  // Mist over its feet, and wisps that leave it.
  const mist = [
    oval(34, 119, 15, 5),
    oval(66, 121, 20, 5.4),
    oval(98, 119, 15, 5),
    oval(10, 114, 9, 4.6),
    oval(118, 113, 8, 4.6),
  ];
  f.part(cloud, mist, { light: 1, shade: 0, line: false });
  f.part(
    cloud,
    [
      oval(12, 60, 4, 2.4),
      oval(8, 70, 3, 1.8),
      oval(20, 34, 3, 2),
      oval(92, 10, 4, 2.2),
      oval(28, 14, 3.4, 2),
    ],
    { light: 1, shade: 0, line: false },
  );
};

/** Each fighter: its painter and the side of a frame. */
export const FIGHTERS = {
  aobi: { paint: aobi, size: 96 },
  kawaro: { paint: kawaro, size: 96 },
  takoro: { paint: takoro, size: 96 },
  hayute: { paint: hayute, size: 96 },
  iwabe: { paint: iwabe, size: 96 },
  kuromoya: { paint: kuromoya, size: 128 },
  tadoro: { paint: tadoro, size: 96 },
  teruga: { paint: teruga, size: 96 },
  tsuzumo: { paint: tsuzumo, size: 96 },
  isabi: { paint: isabi, size: 96 },
  tsuyuma: { paint: tsuyuma, size: 96 },
  hamatsu: { paint: hamatsu, size: 96 },
  okuro: { paint: okuro, size: 128 },
  shinro: { paint: shinroFights, size: 128 },
  taruhi: { paint: taruhi, size: 128 },
  obiko: { paint: obiko, size: 96 },
  yudaki: { paint: yudaki, size: 128 },
  hanobu: { paint: hanobu, size: 96 },
  oboroga: { paint: oboroga, size: 128 },
  madeka: { paint: madeka, size: 128 },
  sagibi: { paint: sagibi, size: 128 },
  ikunagi: { paint: ikunagi, size: 128 },
  kiriami: { paint: kiriami, size: 128 },
  yurazu: { paint: yurazuFights, size: 128 },
  ...YEAR_7_FIGHTERS,
} as const satisfies Record<string, { paint: Painter; size: number }>;
export type FighterId = keyof typeof FIGHTERS;
export const FIGHTER_IDS = Object.keys(FIGHTERS) as FighterId[];

function draw(
  id: FighterId,
  pose: Pose,
  elder: boolean,
  side: number,
  zoom: number,
  left = 0,
  top = 0,
  state: Pick<Scene, 'last' | 'only' | 'spell'> = {},
): Bitmap {
  const f = new Figure(side, side, INK, false, { zoom, x: left, y: top });
  FIGHTERS[id].paint({ f, back: pose === 'back', elder, ...state });
  return f.image;
}

/** Two frames side by side: facing us, then from behind. */
export function fighterSheet(id: FighterId): Bitmap {
  const { size } = FIGHTERS[id];
  const sheet = createBitmap(2 * size, size);
  blit(sheet, draw(id, 'front', false, size, 1), 0, 0);
  blit(sheet, draw(id, 'back', false, size, 1), size, 0);
  return sheet;
}

/** The shadow at the head of the parade, as tall as everyone's fear: facing us, then from behind. */
export function tallSheet(): Bitmap {
  const side = 128;
  const sheet = createBitmap(2 * side, side);
  [false, true].forEach((back, i) => {
    const f = new Figure(side, side, INK);
    miageroFights({ f, back });
    blit(sheet, f.image, i * side, 0);
  });
  return sheet;
}

/** The three who hand over their young at the ceremony. */
export const GUARDIANS = ['aobi', 'kawaro', 'takoro'] as const satisfies readonly FighterId[];
export type GuardianId = (typeof GUARDIANS)[number];
const GUARDIAN_FRAME = 64;

/** A guardian's sheet, in the layout of every character sheet. It never walks: it faces us, or away. */
export function guardianSheet(id: GuardianId, spell?: Scene['spell']): Bitmap {
  const zoom = GUARDIAN_FRAME / FIGHTERS[id].size;
  const sheet = createBitmap(4 * GUARDIAN_FRAME, 4 * GUARDIAN_FRAME);
  for (let column = 0; column < 4; column++) {
    const image = draw(id, column === 1 ? 'back' : 'front', true, GUARDIAN_FRAME, zoom, 0, 0, {
      ...(spell && { spell }),
    });
    for (let row = 0; row < 4; row++)
      blit(sheet, image, column * GUARDIAN_FRAME, row * GUARDIAN_FRAME);
  }
  return sheet;
}

/** The last guardian as he is fought: a head taller than his young, and whole on the smallest screen, facing us, then from behind. */
export const ROUSED_SIZE = 112;
export function rousedSheet(id: GuardianId): Bitmap {
  const zoom = ROUSED_SIZE / FIGHTERS[id].size;
  const sheet = createBitmap(2 * ROUSED_SIZE, ROUSED_SIZE);
  (['front', 'back'] as const).forEach((pose, i) => {
    const image = draw(id, pose, true, ROUSED_SIZE, zoom, 0, 0, { spell: 'roused' });
    blit(sheet, image, i * ROUSED_SIZE, 0);
  });
  return sheet;
}

/** How low he bows at each stage, in units of his drawing. */
const BOWS = [0, 5, 10, 14, 14] as const;

/** One drawing of a guardian's last evening. */
function lastImage(id: GuardianId, last: number): Bitmap {
  const zoom = GUARDIAN_FRAME / FIGHTERS[id].size;
  const part = (only?: Scene['only'], top = 0): Bitmap =>
    draw(id, 'front', true, GUARDIAN_FRAME, zoom, 0, top, { last, ...(only && { only }) });
  if (id !== 'kawaro') return part();
  const image = part('body');
  stamp(image, part('head', -(BOWS[last] ?? 0)), 0, 0);
  return image;
}

/** Once he is gone, sitting where he slept. */
export const goneImage = (id: GuardianId): Bitmap => lastImage(id, LAST_STAGES);

/** A guardian's last evening (src/core/world/farewell.ts): asleep, then how he goes. */
export function lastSheet(id: GuardianId): Bitmap {
  const sheet = createBitmap(4 * GUARDIAN_FRAME, 4 * GUARDIAN_FRAME);
  const at = (frame: number, image: Bitmap): void =>
    blit(sheet, image, (frame % 4) * GUARDIAN_FRAME, Math.floor(frame / 4) * GUARDIAN_FRAME);
  const asleep = lastImage(id, 0);
  for (let column = 0; column < 4; column++) at(column, asleep);
  for (let stage = 1; stage <= LAST_STAGES; stage++) at(stageFrame(stage), lastImage(id, stage));
  return sheet;
}

/** The same, on his back, head to the left: he had time to lie down where he liked (docs/year-6.md, step 10). */
export function restSheet(id: GuardianId): Bitmap {
  const from = lastSheet(id);
  const size = GUARDIAN_FRAME;
  const sheet = createBitmap(from.width, from.height);
  const laid = Array.from({ length: 4 + LAST_STAGES }, (_, frame) => {
    const [x0, y0] = [(frame % 4) * size, Math.floor(frame / 4) * size];
    const lying = createBitmap(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++)
        blit(lying, from, y, size - 1 - x, { x: x0 + x, y: y0 + y, width: 1, height: 1 });
    }
    return { lying, x0, y0 };
  });
  // Down to the ground again, by as much each time: measured without his flames, at the end.
  const last = laid.at(-1)?.lying ?? from;
  let under = 0;
  while (under < size && isRowEmpty(last, size - 1 - under)) under++;
  for (const { lying, x0, y0 } of laid)
    blit(sheet, lying, x0, y0 + under, { x: 0, y: 0, width: size, height: size - under });
  return sheet;
}

const isRowEmpty = ({ width, data }: Bitmap, y: number): boolean => {
  for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3] !== 0) return false;
  return true;
};

/** Where a guardian's face is, for its portrait. */
const FACES: Readonly<Record<GuardianId, Point>> = {
  aobi: [48, 38],
  kawaro: [48, 38],
  takoro: [48, 40],
};
const PORTRAIT = 38;

/** A guardian's portrait: its face, close up, on night blue. */
export function guardianPortrait(id: GuardianId): Bitmap {
  const [x, y] = FACES[id];
  const zoom = 0.68;
  const reach = PORTRAIT / 2 / zoom;
  const head = draw(id, 'front', true, PORTRAIT, zoom, x - reach, y - reach);
  const night = parseHex(P.indigo[0]);
  for (let i = 0; i < head.data.length; i += 4) {
    if ((head.data[i + 3] ?? 0) === 0) head.data.set([...night, 255], i);
  }
  return head;
}
