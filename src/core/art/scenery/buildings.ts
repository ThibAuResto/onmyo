/**
 * The buildings of the island, drawn in code (#235): curved roofs of tiles on
 * vermilion posts, paper windows, a veranda. A door is one tile wide and opens
 * on the building's bottom edge; the panes glow by themselves at night.
 */
import { ART_PALETTE as P } from '../../../../data/palette';
import { both, Figure, limb, not, oval, poly } from '../figure';
import { noise } from '../noise';
import { parseHex, type Bitmap, type Rgb } from '../pixels';
import { ramp, type Ramp } from '../sculpt';
import { PAPER, ROCK, TIMBER, VERMILION } from './stones';

const INK = parseHex(P.ink);
const c = parseHex;
const GOLD = ramp(P.lines.gold, P.gold[2], P.gold[1], P.gold[0]);

export type Pane = readonly [x: number, y: number, width: number, height: number];
export interface Drawn {
  readonly image: Bitmap;
  /** Lit windows. */
  readonly panes: readonly Pane[];
}

const SLATE = ramp(P.ink, P.indigo[0], P.indigo[1], P.indigo[2], P.indigo[3]);
const COPPER = ramp(P.cedar[0], P.green[0], P.green[1], P.green[2], P.meadow[3]);
const THATCH = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2], P.wood[3]);
const SHINGLE = ramp(
  P.lines.vermilion,
  P.lines.vermilion,
  P.vermilion[0],
  P.vermilion[1],
  P.vermilion[2],
);

/** Any roof under the snow: only the hollows between its tiles still show. */
const SNOWY = ramp(P.indigo[1], P.snow[0], P.snow[1], P.snow[2], P.snow[3]);
const cover = (colors: Ramp, snow: boolean): Ramp => (snow ? SNOWY : colors);

const tone = (colors: Ramp, i: number): Rgb =>
  colors[Math.max(0, Math.min(colors.length - 1, i))] ?? INK;

interface Roof {
  readonly cx: number;
  /** The ridge, then the eaves at the middle of the roof. */
  readonly top: number;
  readonly eaves: number;
  /** Half the ridge, and half the eaves. */
  readonly ridge: number;
  readonly half: number;
  /** How far the corners curl up. */
  readonly curl: number;
  readonly colors: Ramp;
  /** Half the width of the small gable on the front; 0 for none. */
  readonly gable?: number;
  readonly thatch?: boolean;
  /** A lower roof meets the wall of the floor above: no ridge. */
  readonly lower?: boolean;
}

/** One roof, seen from the front, its corners lifted; what is under its eaves falls in shadow. */
function roof(f: Figure, r: Roof): void {
  const { cx, top, eaves, ridge, half, curl, colors } = r;
  const widthAt = (y: number): number => {
    const t = Math.max(0, Math.min(1, (y - top) / (eaves - top)));
    return ridge + (half - ridge) * t ** 1.55;
  };
  const edgeAt = (x: number): number => eaves - curl * (Math.abs(x + 0.5 - cx) / half) ** 4;
  const inside = (x: number, y: number): boolean =>
    y >= top &&
    y <= edgeAt(x) &&
    Math.abs(x + 0.5 - cx) <= widthAt(y + curl * (Math.abs(x + 0.5 - cx) / half) ** 4);
  // The shadow the eaves throw on the wall.
  f.fill((x, y) => (f.opaque(x, y) && !inside(x, y) && inside(x, y - 7) ? c(P.wood[0]) : null));
  f.fill((x, y) => {
    if (!inside(x, y)) return null;
    const dx = x + 0.5 - cx;
    const under = edgeAt(x) - y;
    const right = dx > half * 0.45 ? 1 : 0;
    if (r.thatch === true) {
      if (under < 3) return tone(colors, 1);
      const grain = noise(x * 1.6, y * 0.35, 3, 5);
      const layer = Math.floor(under) % 13 < 2 ? 1 : 0;
      return tone(
        colors,
        2 + (grain > 0.62 ? 1 : 0) + (dx < -half * 0.2 && grain > 0.45 ? 1 : 0) - layer - right,
      );
    }
    // Round tiles run down the slope, spreading as the roof widens.
    const run = (dx / widthAt(y)) * (half / 7);
    const rib = run - Math.floor(run);
    if (under < 4)
      return rib < 0.62 ? (under < 1 ? tone(colors, 0) : tone(colors, 4 - right)) : tone(colors, 0);
    const course = Math.floor(under) % 7 === 0;
    if (rib < 0.16) return tone(colors, 4 - right);
    if (rib < 0.5) return tone(colors, (course ? 2 : 3) - right);
    if (rib < 0.62) return tone(colors, 1);
    return tone(colors, (course ? 0 : 2) - right);
  });
  const crest =
    r.thatch === true
      ? ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2])
      : ramp(P.ink, P.indigo[0], P.indigo[1], P.stone[3]);
  if (r.gable !== undefined && r.gable > 0) {
    // The front gable, its boards golden, the academy's moon on it.
    const g = r.gable;
    const foot = top + (eaves - top) * 0.62;
    f.part(
      colors.slice(0, 4),
      [
        poly(
          [cx - g - 9, foot + 5],
          [cx - g * 0.45, top + 8],
          [cx, top - 6],
          [cx + g * 0.45, top + 8],
          [cx + g + 9, foot + 5],
          [cx + g, foot + 7],
          [cx - g, foot + 7],
        ),
      ],
      { light: 2, shade: 2 },
    );
    f.part(PAPER, [poly([cx - g + 1, foot + 2], [cx, top + 5], [cx + g - 1, foot + 2])], {
      light: 0,
      shade: 2,
    });
    f.part(
      VERMILION,
      [
        poly(
          [cx - g + 1, foot + 1],
          [cx + g - 1, foot + 1],
          [cx + g - 1, foot + 4],
          [cx - g + 1, foot + 4],
        ),
        limb([cx, top + 6], 1, [cx, foot], 1),
      ],
      { light: 0, shade: 1 },
    );
    const my = top + (foot - top) * 0.66;
    f.part(GOLD, [oval(cx, my, 5.4, 5.4)], { light: 1, shade: 1 });
    f.tint(c(P.indigo[0]), both(oval(cx, my, 5.4, 5.4), oval(cx + 2, my - 0.8, 4.2, 4.4)));
  } else if (r.lower !== true) {
    f.part(
      crest,
      [
        poly(
          [cx - ridge - 5, top - 5],
          [cx + ridge + 5, top - 5],
          [cx + ridge + 3, top + 3],
          [cx - ridge - 3, top + 3],
        ),
      ],
      { light: 1, shade: 1 },
    );
    for (const m of [-1, 1])
      f.part(
        crest,
        [
          poly(
            [cx + m * (ridge + 1), top + 3],
            [cx + m * (ridge + 1), top - 8],
            [cx + m * (ridge + 8), top - 13],
            [cx + m * (ridge + 7), top + 3],
          ),
        ],
        { light: 1, shade: 1 },
      );
  }
}

/** A stretch of wall: plaster between posts. */
function wall(
  f: Figure,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  posts: readonly number[],
  red = true,
): void {
  f.part(PAPER, [poly([x0, y0], [x1, y0], [x1, y1], [x0, y1])], { light: 0, shade: 3 });
  f.fill((x, y) =>
    x >= x0 && x < x1 - 3 && y >= y0 && y < y1 && noise(x, y, 7, 3) > 0.74 ? c(P.washi[1]) : null,
  );
  const post = red ? VERMILION : TIMBER;
  f.part(
    post,
    [
      poly([x0, y1 - 4], [x1, y1 - 4], [x1, y1], [x0, y1]),
      poly([x0, y0], [x1, y0], [x1, y0 + 4], [x0, y0 + 4]),
    ],
    { light: 1, shade: 1 },
  );
  for (const x of posts)
    f.part(post, [poly([x - 2.5, y0], [x + 2.5, y0], [x + 2.5, y1], [x - 2.5, y1])], {
      light: 1,
      shade: 2,
    });
}

/** A paper window on its wooden lattice: its panes are what glows at night. */
function shoji(f: Figure, x: number, y: number, w: number, h: number, panes: Pane[]): void {
  f.part(TIMBER, [poly([x, y], [x + w, y], [x + w, y + h], [x, y + h])], { light: 0, shade: 0 });
  const cols = Math.max(2, Math.round((w - 2) / 8));
  const rows = Math.max(2, Math.round((h - 2) / 9));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const left = Math.round(x + 2 + (i * (w - 2)) / cols);
      const right = Math.round(x + 2 + ((i + 1) * (w - 2)) / cols) - 2;
      const top = Math.round(y + 2 + (j * (h - 2)) / rows);
      const low = Math.round(y + 2 + ((j + 1) * (h - 2)) / rows) - 2;
      f.tint(c(P.washi[0]), poly([left, top], [right, top], [right, low], [left, low]));
      f.tint(c(P.white), poly([left, top], [right, top], [left, low]));
      panes.push([left, top, right - left, low - top]);
    }
  }
}

/** The way in: a dark opening a tile wide, under a split curtain with the moon on it. */
function doorway(f: Figure, x: number, top: number, bottom: number, cloth: Ramp): void {
  f.part(TIMBER, [poly([x - 4, top - 4], [x + 36, top - 4], [x + 36, bottom], [x - 4, bottom])], {
    light: 1,
    shade: 1,
  });
  f.fill((px, py) => {
    if (px < x || px >= x + 32 || py < top || py >= bottom) return null;
    // A warm floor goes on into the dark.
    const t = (py - top) / (bottom - top);
    return t > 0.86 ? c(P.wood[1]) : t > 0.72 ? c(P.wood[0]) : INK;
  });
  const low = top + (bottom - top) * 0.46;
  f.part(
    cloth,
    [
      poly([x, top], [x + 15.5, top], [x + 15, low], [x + 0.6, low - 1]),
      poly([x + 16.5, top], [x + 32, top], [x + 31.4, low - 1], [x + 17, low]),
    ],
    { light: 1, shade: 2 },
  );
  const y = (top + low) / 2;
  f.tint(c(P.white), both(oval(x + 16, y, 5.6, 5.6), not(oval(x + 18.6, y - 1, 4.8, 4.8))));
}

/** Stone footing, with steps before the door. */
function footing(f: Figure, x0: number, x1: number, y0: number, y1: number, door: number): void {
  f.part(ROCK, [poly([x0, y0], [x1, y0], [x1 + 2, y1], [x0 - 2, y1])], { light: 1, shade: 1 });
  for (let x = x0 + 9; x < x1; x += 13)
    f.tint(c(P.stone[1]), poly([x, y0 + 1], [x + 1, y0 + 1], [x + 1, y1], [x, y1]));
  f.part(
    ramp(P.paving[0], P.paving[1], P.paving[2], P.paving[3]),
    [poly([door - 5, y0 - 2], [door + 37, y0 - 2], [door + 38, y1], [door - 6, y1])],
    { light: 1, shade: 1 },
  );
  f.tint(
    c(P.paving[0]),
    poly([door - 5, y0 + 3], [door + 37, y0 + 3], [door + 37, y0 + 4], [door - 5, y0 + 4]),
  );
}

/** The rail and the boards of a veranda. */
function veranda(
  f: Figure,
  x0: number,
  x1: number,
  y: number,
  skip: readonly [number, number],
  red: boolean,
): void {
  const post = red ? VERMILION : TIMBER;
  f.part(THATCH.slice(1), [poly([x0, y], [x1, y], [x1, y + 5], [x0, y + 5])], {
    light: 1,
    shade: 1,
  });
  for (const [a, b] of [
    [x0, skip[0]],
    [skip[1], x1],
  ] as const) {
    if (b - a < 8) continue;
    f.part(
      post,
      [
        poly([a, y - 13], [b, y - 13], [b, y - 10.6], [a, y - 10.6]),
        poly([a, y - 6], [b, y - 6], [b, y - 4.6], [a, y - 4.6]),
      ],
      { light: 0, shade: 0 },
    );
    for (
      let x = a;
      x <= b - 2;
      x += Math.max(10, (b - a - 3) / Math.max(1, Math.round((b - a) / 14)))
    )
      f.part(post, [poly([x, y - 15], [x + 3, y - 15], [x + 3, y + 1], [x, y + 1])], {
        light: 1,
        shade: 1,
      });
  }
}

/** Round paper lanterns under the eaves. */
function lanterns(
  f: Figure,
  y: number,
  xs: readonly number[],
  panes: Pane[],
  color: Ramp = VERMILION,
): void {
  for (const x of xs) {
    f.part(
      TIMBER,
      [
        poly([x - 3, y], [x + 3, y], [x + 3, y + 2], [x - 3, y + 2]),
        poly([x - 3, y + 15], [x + 3, y + 15], [x + 3, y + 17], [x - 3, y + 17]),
      ],
      { light: 0, shade: 0 },
    );
    f.part(color, [oval(x, y + 8.5, 6, 7)], { light: 1, shade: 2 });
    f.tint(c(P.gold[0]), oval(x - 0.5, y + 8.5, 2.6, 4));
    panes.push([x - 3, y + 5, 5, 7]);
  }
}

/** Closes a building, and keeps only the panes a roof or a rail does not hide. */
function finish(f: Figure, panes: readonly Pane[]): Drawn {
  const { data, width } = f.outline().image;
  const bright = new Set([P.washi[0], P.white, P.gold[0]].map((hex) => c(hex).join()));
  const shines = (x: number, y: number): boolean => {
    const at = (y * width + x) * 4;
    return bright.has(`${data[at]},${data[at + 1]},${data[at + 2]}`);
  };
  const rowShines = ([x, , w]: Pane, y: number): boolean =>
    [x + 1, x + (w >> 1), x + w - 2].every((px) => shines(px, y));
  const seen = panes.flatMap((pane): Pane[] => {
    const [x, y, w, h] = pane;
    let top = y;
    let low = y + h;
    while (top < low && !rowShines(pane, top)) top++;
    while (low > top && !rowShines(pane, low - 1)) low--;
    return low - top > 1 ? [[x, top, w, low - top]] : [];
  });
  return { image: f.image, panes: seen };
}

/** The great hall: wide roofs of slate, one over the other, the moon in gold at the top. */
export function greatHall(snow = false): Drawn {
  const W = 288;
  const H = 224;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  const door = cx - 16;
  footing(f, 34, W - 34, 204, 222, door);
  wall(f, 40, 122, W - 40, 206, [42, 74, 108, 124, 164, 180, 214, 246]);
  shoji(f, 78, 148, 26, 40, panes);
  shoji(f, 184, 148, 26, 40, panes);
  shoji(f, 47, 148, 23, 40, panes);
  shoji(f, 218, 148, 23, 40, panes);
  doorway(f, door, 150, 204, SLATE.slice(1));
  veranda(f, 34, W - 34, 200, [door - 8, door + 40], true);
  wall(f, 68, 46, W - 68, 84, [70, 100, 128, 160, 188, 218]);
  for (const x of [77, 105, 134, 165, 193]) shoji(f, x, 58, x === 134 ? 20 : 18, 16, panes);
  roof(f, {
    cx,
    top: 76,
    eaves: 130,
    ridge: 72,
    half: 138,
    curl: 20,
    colors: cover(SLATE, snow),
    lower: true,
  });
  roof(f, {
    cx,
    top: 14,
    eaves: 52,
    ridge: 48,
    half: 108,
    curl: 16,
    colors: cover(SLATE, snow),
    gable: 30,
  });
  lanterns(f, 130, [60, 112, 176, 228], panes);
  return finish(f, panes);
}

/** The dormitory: wide, low and warm, under a thick roof of thatch. */
export function dormitory(snow = false): Drawn {
  const W = 256;
  const H = 192;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  const door = cx - 16;
  footing(f, 22, W - 22, 176, 190, door);
  wall(f, 26, 104, W - 26, 178, [28, 62, 104, 152, 194, 228], false);
  shoji(f, 34, 128, 24, 32, panes);
  shoji(f, 67, 124, 33, 38, panes);
  shoji(f, 156, 124, 33, 38, panes);
  shoji(f, 199, 128, 24, 32, panes);
  doorway(f, door, 124, 176, VERMILION);
  veranda(f, 20, W - 20, 171, [door - 8, door + 40], false);
  roof(f, {
    cx,
    top: 24,
    eaves: 112,
    ridge: 62,
    half: 122,
    curl: 6,
    colors: cover(THATCH, snow),
    thatch: true,
  });
  // Smoke louvre, and crossed beams on the ridge.
  for (let x = cx - 48; x <= cx + 48; x += 24)
    f.part(TIMBER, [limb([x - 5, 12], 2, [x + 5, 30], 2), limb([x + 5, 12], 2, [x - 5, 30], 2)], {
      light: 1,
      shade: 1,
    });
  // A dormer with a round window.
  f.part(
    cover(THATCH, snow).slice(0, 4),
    [poly([cx - 32, 84], [cx - 20, 62], [cx, 54], [cx + 20, 62], [cx + 32, 84])],
    { light: 2, shade: 3 },
  );
  f.part(PAPER, [poly([cx - 17, 84], [cx - 13, 68], [cx, 62], [cx + 13, 68], [cx + 17, 84])], {
    light: 0,
    shade: 2,
  });
  f.part(TIMBER, [oval(cx, 75, 8, 8)], { light: 0, shade: 0 });
  f.tint(c(P.washi[0]), oval(cx, 75, 6.4, 6.4));
  f.tint(
    c(P.wood[0]),
    limb([cx, 68], 0.5, [cx, 82], 0.5),
    limb([cx - 7, 75], 0.5, [cx + 7, 75], 0.5),
  );
  panes.push([cx - 5, 71, 4, 3], [cx + 1, 71, 4, 3], [cx - 5, 76, 4, 3], [cx + 1, 76, 4, 3]);
  lanterns(f, 113, [cx - 26, cx + 26], panes);
  // Firewood by the wall.
  for (let i = 0; i < 9; i++)
    f.part(
      ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]),
      [oval(42 + (i % 5) * 7 + (i > 4 ? 3.5 : 0), i > 4 ? 164 : 170, 3.6, 3.4)],
      { light: 1, shade: 1 },
    );
  return finish(f, panes);
}

/** The classrooms: green copper roofs and tall windows; the star of the five natures over the door. */
export function classrooms(snow = false): Drawn {
  const W = 256;
  const H = 208;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  const door = cx - 16;
  footing(f, 24, W - 24, 192, 206, door);
  wall(f, 28, 112, W - 28, 194, [30, 66, 104, 152, 190, 226]);
  shoji(f, 35, 136, 26, 42, panes);
  shoji(f, 71, 136, 28, 42, panes);
  shoji(f, 157, 136, 28, 42, panes);
  shoji(f, 195, 136, 26, 42, panes);
  doorway(f, door, 140, 192, ramp(P.plum[0], P.plum[1], P.plum[2], P.plum[3]));
  wall(f, 64, 62, W - 64, 88, [66, 96, 160, 190]);
  for (const x of [73, 103, 135, 167]) shoji(f, x, 68, 18, 15, panes);
  roof(f, {
    cx,
    top: 82,
    eaves: 122,
    ridge: 54,
    half: 122,
    curl: 16,
    colors: cover(COPPER, snow),
    lower: true,
  });
  roof(f, {
    cx,
    top: 18,
    eaves: 60,
    ridge: 34,
    half: 84,
    curl: 13,
    colors: cover(COPPER, snow),
    gable: 27,
  });
  lanterns(f, 122, [cx - 26, cx + 26], panes, PAPER);
  // Charms of paper along the beam.
  for (const x of [48, 82, 172, 206]) {
    f.part(PAPER, [poly([x, 122], [x + 7, 122], [x + 7, 135], [x, 135])], { light: 0, shade: 1 });
    f.tint(
      c(P.vermilion[1]),
      oval(x + 3.5, 126, 1.6, 1.6),
      poly([x + 3, 128], [x + 4, 128], [x + 4, 133], [x + 3, 133]),
    );
  }
  return finish(f, panes);
}

/** The shrine's hall, at the end of the path: a steep vermilion roof, a great rope across the front. */
export function shrineHall(snow = false): Drawn {
  const W = 256;
  const H = 176;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  footing(f, 30, W - 30, 158, 174, cx - 16);
  wall(f, 36, 90, W - 36, 160, [38, 70, 100, 156, 186, 218]);
  shoji(f, 44, 112, 22, 34, panes);
  shoji(f, 75, 112, 21, 34, panes);
  shoji(f, 160, 112, 21, 34, panes);
  shoji(f, 191, 112, 22, 34, panes);
  // The doors of the inner room stay shut, sealed with paper.
  f.part(TIMBER, [poly([104, 104], [152, 104], [152, 158], [104, 158])], { light: 1, shade: 2 });
  f.tint(c(P.lines.wood), poly([127.4, 104], [128.6, 104], [128.6, 158], [127.4, 158]));
  for (const [x, y] of [
    [112, 126],
    [138, 126],
  ] as const)
    f.part(GOLD, [oval(x + 3, y + 3, 3, 3)], { shade: 1 });
  f.part(PAPER, [poly([123, 116], [133, 116], [133, 142], [123, 142])], { light: 0, shade: 1 });
  f.tint(
    c(P.vermilion[1]),
    oval(128, 122, 2.8, 2.8),
    poly([127.4, 126], [128.8, 126], [128.8, 139], [127.4, 139]),
  );
  veranda(f, 28, W - 28, 154, [98, 158], true);
  roof(f, {
    cx,
    top: 26,
    eaves: 98,
    ridge: 44,
    half: 122,
    curl: 24,
    colors: cover(SHINGLE, snow),
    gable: 38,
  });
  const straw = ramp(P.lines.gold, P.gold[2], P.wood[3], P.gold[0]);
  f.part(straw, [limb([76, 99], 3, [cx, 107], 6), limb([cx, 107], 6, [180, 99], 3)], {
    light: 1,
    shade: 2,
  });
  for (let x = 80; x < 178; x += 6) f.tint(c(P.gold[2]), limb([x, 98], 0.6, [x + 4, 111], 0.6));
  lanterns(f, 100, [54, 202], panes, PAPER);
  return finish(f, panes);
}

/** A storehouse of the port: thick white plaster, a lattice of tiles round its foot. */
export function storehouse(snow = false): Drawn {
  const W = 144;
  const H = 128;
  const f = new Figure(W, H, INK);
  const panes: Pane[] = [];
  f.part(PAPER, [poly([14, 48], [130, 48], [130, 126], [14, 126])], { light: 0, shade: 4 });
  f.fill((x, y) => {
    if (x < 14 || x >= 130 || y < 96 || y >= 126) return null;
    return (x + y) % 12 === 0 || (x - y + 600) % 12 === 0 ? c(P.washi[1]) : c(P.indigo[0]);
  });
  shoji(f, 24, 60, 22, 18, panes);
  shoji(f, 98, 60, 22, 18, panes);
  f.part(TIMBER, [poly([52, 74], [92, 74], [92, 126], [52, 126])], { light: 1, shade: 2 });
  f.tint(
    c(P.wood[2]),
    poly([56, 78], [71, 78], [71, 126], [56, 126]),
    poly([73, 78], [88, 78], [88, 126], [73, 126]),
  );
  for (const y of [90, 108]) f.tint(c(P.wood[0]), poly([56, y], [88, y], [88, y + 2], [56, y + 2]));
  f.part(GOLD, [oval(68, 102, 2, 2), oval(76, 102, 2, 2)], { light: 0, shade: 0 });
  roof(f, {
    cx: W / 2,
    top: 14,
    eaves: 56,
    ridge: 42,
    half: 69,
    curl: 7,
    colors: cover(SLATE, snow),
  });
  return finish(f, panes);
}

/** The harbour's noodle stall: a counter, stools, a red curtain. */
export function noodleStall(snow = false): Drawn {
  const W = 112;
  const H = 112;
  const f = new Figure(W, H, INK);
  const panes: Pane[] = [];
  f.part(
    TIMBER,
    [
      poly([12, 40], [17, 40], [17, 110], [12, 110]),
      poly([95, 40], [100, 40], [100, 110], [95, 110]),
    ],
    { shade: 1 },
  );
  f.fill((x, y) =>
    x >= 17 && x < 95 && y >= 40 && y < 84 ? (y < 62 ? c(P.wood[0]) : c(P.wood[1])) : null,
  );
  for (const [i, x] of [26, 40, 54, 68, 82].entries())
    f.part(
      i % 2 === 0 ? PAPER : ramp(P.lines.water, P.water[0], P.water[1], P.water[2]),
      [oval(x, 72, 4.6, 4)],
      { light: 1, shade: 1 },
    );
  f.part(THATCH.slice(1), [poly([10, 78], [102, 78], [102, 86], [10, 86])], { light: 1, shade: 1 });
  f.part(TIMBER, [poly([14, 86], [98, 86], [98, 109], [14, 109])], { light: 0, shade: 2 });
  for (let x = 24; x < 96; x += 10)
    f.tint(c(P.wood[0]), poly([x, 87], [x + 1, 87], [x + 1, 108], [x, 108]));
  for (const x of [30, 56, 82])
    f.part(VERMILION, [poly([x - 7, 98], [x + 7, 98], [x + 5, 111], [x - 5, 111])], {
      light: 2,
      shade: 2,
    });
  for (let i = 0; i < 5; i++)
    f.part(
      VERMILION,
      [
        poly(
          [17 + i * 15.6, 44],
          [32 + i * 15.6, 44],
          [31.6 + i * 15.6, 61],
          [17.6 + i * 15.6, 61],
        ),
      ],
      { light: 1, shade: 1 },
    );
  // A bowl on the curtain: no letters, so nothing to translate.
  f.tint(
    c(P.white),
    both(oval(56, 50, 9, 8), (_x, y) => y > 50),
    poly([46, 48.6], [66, 48.6], [66, 50], [46, 50]),
    limb([52, 46], 0.7, [60, 43], 0.7),
  );
  roof(f, {
    cx: W / 2,
    top: 14,
    eaves: 46,
    ridge: 28,
    half: 53,
    curl: 8,
    colors: cover(SHINGLE, snow),
  });
  lanterns(f, 48, [7, 105], panes);
  return finish(f, panes);
}

/** The harbour office and inn: two floors, a balcony over the quay. */
export function inn(snow = false): Drawn {
  const W = 144;
  const H = 160;
  const f = new Figure(W, H, INK);
  const panes: Pane[] = [];
  const door = 56;
  footing(f, 12, W - 12, 148, 158, door);
  wall(f, 16, 96, W - 16, 150, [18, 50, 94, 126], false);
  shoji(f, 23, 112, 22, 26, panes);
  shoji(f, 99, 112, 22, 26, panes);
  doorway(f, door, 108, 148, ramp(P.lines.water, P.water[0], P.water[1], P.water[2]));
  roof(f, {
    cx: W / 2,
    top: 78,
    eaves: 102,
    ridge: 50,
    half: 70,
    curl: 8,
    colors: cover(SLATE, snow),
    lower: true,
  });
  wall(f, 24, 48, W - 24, 82, [26, 56, 88, 118], false);
  for (const x of [32, 61, 93]) shoji(f, x, 56, 20, 20, panes);
  veranda(f, 22, W - 22, 80, [22, 22], false);
  f.part(TIMBER, [poly([22, 67], [122, 67], [122, 69.4], [22, 69.4])], { light: 0, shade: 0 });
  for (let x = 24; x < 122; x += 12)
    f.part(TIMBER, [poly([x, 66], [x + 2.4, 66], [x + 2.4, 82], [x, 82])], { light: 0, shade: 0 });
  roof(f, {
    cx: W / 2,
    top: 16,
    eaves: 52,
    ridge: 34,
    half: 68,
    curl: 9,
    colors: cover(SLATE, snow),
  });
  lanterns(f, 101, [48, 96], panes);
  return finish(f, panes);
}

/** A house of Asanagi: planks grey with salt, a roof of boards held by stones. Its door is shut against the mist. */
export function fisherHouse(variant: 0 | 1, snow = false): Drawn {
  const W = 152;
  const H = 122;
  const f = new Figure(W, H, INK);
  const panes: Pane[] = [];
  const salted = ramp(P.lines.wood, P.wood[0], P.stone[1], P.stone[2], P.stone[3]);
  f.part(salted.slice(1), [poly([14, 56], [138, 56], [138, 118], [14, 118])], {
    light: 0,
    shade: 3,
  });
  f.fill((x, y) => {
    if (x < 15 || x >= 137 || y < 58 || y >= 118) return null;
    if (x % 9 === 0) return c(P.wood[0]);
    return noise(x * 3, y, 9, 150 + variant) > 0.72 ? c(P.stone[1]) : null;
  });
  f.part(
    TIMBER,
    [14, 74, 134].map((x) => poly([x, 56], [x + 4, 56], [x + 4, 118], [x, 118])),
    {
      light: 1,
      shade: 1,
    },
  );
  f.part(ROCK, [poly([10, 114], [142, 114], [144, 121], [8, 121])], { light: 1, shade: 1 });
  const door = variant === 0 ? 86 : 30;
  f.part(TIMBER, [poly([door, 72], [door + 34, 72], [door + 34, 117], [door, 117])], {
    light: 1,
    shade: 2,
  });
  f.tint(
    c(P.wood[2]),
    poly([door + 3, 75], [door + 15.5, 75], [door + 15.5, 116], [door + 3, 116]),
    poly([door + 18, 75], [door + 31, 75], [door + 31, 116], [door + 18, 116]),
  );
  shoji(f, variant === 0 ? 30 : 92, 78, 32, 22, panes);
  roof(f, {
    cx: W / 2,
    top: 16,
    eaves: 64,
    ridge: 52,
    half: 73,
    curl: 2,
    colors: cover(
      variant === 0 ? ramp(P.wood[0], P.stone[0], P.stone[1], P.stone[2], P.stone[3]) : THATCH,
      snow,
    ),
    thatch: variant === 1,
  });
  // The stones that keep it down when the wind comes from the sea.
  if (variant === 0)
    for (const [x, y] of [
      [38, 30],
      [66, 27],
      [94, 31],
      [118, 29],
      [28, 48],
      [58, 46],
      [86, 49],
      [122, 47],
    ] as const)
      f.part(ROCK, [oval(x, y, 5, 3.6)], { light: 1, shade: 1 });
  // Floats of glass, in their nets, on the wall.
  const x = variant === 0 ? 22 : 80;
  for (const dy of [0, 10])
    f.part(ramp(P.lines.water, P.water[0], P.water[1], P.water[2]), [oval(x, 80 + dy, 4, 4.4)], {
      light: 1,
      shade: 1,
    });
  return finish(f, panes);
}

/** Toki's, the last before the sea: thatch, a blue curtain, a lantern on each side that never goes out. */
export function tokiHouse(snow = false): Drawn {
  const W = 192;
  const H = 156;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  const door = cx - 16;
  footing(f, 16, W - 16, 142, 154, door);
  wall(f, 20, 80, W - 20, 144, [22, 58, 134, 170], false);
  shoji(f, 28, 98, 25, 30, panes);
  shoji(f, 139, 98, 25, 30, panes);
  doorway(f, door, 96, 142, SLATE.slice(1));
  roof(f, {
    cx,
    top: 18,
    eaves: 90,
    ridge: 48,
    half: 92,
    curl: 4,
    colors: cover(THATCH, snow),
    thatch: true,
  });
  for (let x = cx - 36; x <= cx + 36; x += 24)
    f.part(TIMBER, [limb([x - 5, 7], 2, [x + 5, 24], 2), limb([x + 5, 7], 2, [x - 5, 24], 2)], {
      light: 1,
      shade: 1,
    });
  lanterns(f, 91, [cx - 26, cx + 26], panes);
  // Wood, always more than one winter's.
  for (let i = 0; i < 11; i++)
    f.part(
      ramp(P.lines.wood, P.wood[1], P.wood[2], P.wood[3]),
      [oval(26 + (i % 6) * 7 + (i > 5 ? 3.5 : 0), i > 5 ? 133 : 139, 3.6, 3.4)],
      { light: 1, shade: 1 },
    );
  return finish(f, panes);
}

/** The house across the water (docs/year-6.md, step 11): one window, that looks at the school. Nobody has lit it for a long time. */
export function farHouse(): Drawn {
  const W = 176;
  const H = 146;
  const f = new Figure(W, H, INK);
  const cx = W / 2;
  const panes: Pane[] = [];
  const door = cx - 16;
  footing(f, 16, W - 16, 132, 144, door);
  wall(f, 20, 74, W - 20, 134, [22, 54, 122, 154], false);
  shoji(f, 28, 90, 24, 28, panes);
  doorway(f, door, 88, 132, SLATE.slice(1));
  roof(f, {
    cx,
    top: 18,
    eaves: 84,
    ridge: 42,
    half: 84,
    curl: 3,
    colors: cover(THATCH, false),
    thatch: true,
  });
  // Weed the wind has dried on the thatch, and the salt of all those storms.
  f.fill((x, y) => {
    if (!f.opaque(x, y) || y > 88) return null;
    const n = noise(x, y, 8, 619);
    return n > 0.74 ? parseHex(P.hairSilver[1]) : n < 0.2 ? parseHex(P.tea[0]) : null;
  });
  return finish(f, panes);
}
