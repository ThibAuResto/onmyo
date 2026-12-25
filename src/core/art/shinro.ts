/**
 * Shinro (docs/bestiary.md), the great clam of the strand: more a place than a
 * beast. One sees a hill, with its pines, then it breathes. One drawing for the
 * map and the fight, larger on the map: as large as a house (docs/year-3.md).
 * No pearl, no face in the shell, no tongue: only the dark, and what she dreams.
 */
import { ART_PALETTE as P } from '../../../data/palette';
import { BLINK, breathOf, INK, type Painter } from './creaturePose';
import { both, Figure, limb, oval, type Point, type Shape } from './figure';
import { hash, noise } from './noise';
import { blit, parseHex, type Bitmap, type Rgb } from './pixels';
import { leaves, type Blob } from './scenery/plants';
import { ramp } from './sculpt';

const c = parseHex;
/** The side of her drawing; the map shows it that much larger. */
const SIDE = 128;
const ON_MAP = 192;

const SHELL = [P.indigo[0], P.sea[0], P.paving[0], P.paving[1], P.paving[2], P.snow[1]].map(c);
const PINE = ramp(P.cedar[0], P.cedar[1], P.green[1], P.green[2], P.meadow[3]);
const BARK = ramp(P.lines.wood, P.wood[0], P.wood[1], P.wood[2]);
const WEED = [P.cedar[0], P.cedar[1], P.green[1], P.green[2]].map(c);
const tone = (list: readonly Rgb[], k: number): Rgb =>
  list[Math.max(0, Math.min(list.length - 1, Math.floor(k)))] ?? INK;

/** Where the two halves of the shell meet: it goes up and down with the ribs. */
const LIP = 86;
const FOLDS = 7;
const HALF = 60;
const lip = (x: number): number => {
  const u = (x - 64) / HALF;
  return LIP + Math.cos(u * FOLDS * Math.PI) * 4.4 * (1 - u * u * 0.6) - u * u * 7;
};
/** The hill: steeper on one side, its top a little off the middle. */
const crest = (x: number): number => {
  const u = (x - 60) / (x < 60 ? 57 : 65);
  return u * u >= 1 ? 999 : 80 - 46 * (1 - u * u) ** 0.62;
};

/** Which rib one is on, and how far across it: they fan out from the hinge, behind the top. */
function rib(x: number, y: number): readonly [index: number, across: number] {
  const angle = Math.atan2(x - 61, y - 22);
  const at = (angle / 2.5 + 0.5) * 13;
  return [Math.floor(at), at - Math.floor(at)];
}

function pine(f: Figure, zoom: number, x: number, foot: number, high: number, lean: number): void {
  const top: Point = [x + lean, foot - high];
  const knee: Point = [x - lean * 0.4, foot - high * 0.5];
  f.part(BARK, [limb([x, foot + 2], 2, knee, 1.5), limb(knee, 1.5, top, 1)], {
    light: 1,
    shade: 1,
  });
  const pad = (dx: number, dy: number, rx: number, ry: number): Blob => [
    (x + dx) * zoom,
    (foot - dy) * zoom,
    rx * zoom,
    ry * zoom,
  ];
  const side = Math.sign(lean);
  leaves(f, [pad(-side * 6, high * 0.52, 7, 3)], PINE, 300 + x, 3);
  leaves(f, [pad(side * 8, high * 0.72, 8, 3.2)], PINE, 301 + x, 3);
  leaves(f, [pad(lean, high + 1, 9, 4)], PINE, 302 + x, 3);
}

/** `open` is how far the shell stands ajar, in px: it goes up and down as she breathes. */
function shell(f: Figure, zoom: number, open: number, back: boolean): void {
  const up = -open;
  const edge = (x: number): number => lip(x) + up;
  const hill: Shape = (x, y) =>
    y > crest(x) + up &&
    y < (back ? 104 + Math.sqrt(Math.max(0, 1 - ((x - 63) / 62) ** 2)) * 9 : edge(x));
  // Below, the half that lies in the sand: a shallow bowl, its rim folded as the other's.
  const bowl: Shape = (x, y) => {
    const u = (x - 63) / 60;
    return u * u < 1 && y > lip(x) + 5 && y < LIP + 28 * (1 - u * u) ** 0.45;
  };
  if (!back) {
    f.part([INK, c(P.sea[0]), c(P.sea[0]), c(P.paving[0])], [bowl], { light: 0, shade: 0 });
    f.fill((ix, iy) => {
      const [x, y] = [(ix + 0.5) / zoom, (iy + 0.5) / zoom];
      if (!bowl(x, y)) return null;
      const across = ((((x - 64) / HALF) * FOLDS) / 2 + 20) % 1;
      const rim = y - lip(x) < 8;
      return tone(
        SHELL,
        1.6 +
          (rim ? 2 : 0) +
          Math.cos((across - 0.42) * 2 * Math.PI) * 0.9 -
          (y - LIP) / 14 +
          noise(ix, iy, 4, 310) * 0.8,
      );
    });
    // Between the two, the dark, and nothing to be seen in it.
    const gap: Shape = (x, y) =>
      Math.abs(x - 63) < 57 && y >= edge(x) - 1 && y <= lip(x) + 5.5 && y > crest(x);
    f.fill((ix, iy) =>
      gap((ix + 0.5) / zoom, (iy + 0.5) / zoom)
        ? c(hash(ix, iy, 311) > 0.93 ? P.indigo[0] : P.ink)
        : null,
    );
  }
  f.part([INK, c(P.paving[0]), c(P.paving[1]), c(P.snow[1])], [hill], { light: 0, shade: 0 });
  f.fill((ix, iy) => {
    const [x, y] = [(ix + 0.5) / zoom, (iy + 0.5) / zoom];
    if (!hill(x, y)) return null;
    const top = crest(x) + up;
    const [index, across] = rib(x, y - up);
    const deep = (y - top) / 50;
    // What grows on her: turf at the top, that runs down between the ribs.
    const down = 11 + noise(ix, index * 9, 10, 312) * 13 + (across < 0.3 ? 9 : 0) + (back ? 12 : 0);
    const light = 0.62 - (x - 60) / 190 - deep * 0.42;
    if (y - top < down) {
      const blade = (noise(ix, iy, 3, 313) - 0.5) * 1.5 + (noise(ix, iy, 11, 314) - 0.5) * 1.4;
      return tone(PINE, 0.9 + light * 3.2 + blade - (y - top > down - 2 ? 1.2 : 0));
    }
    // Growth rings go round with the lip.
    const ring = Math.floor((edge(x) - y) / 1.4) % 6 === 2 ? -0.9 : 0;
    const groove = across < 0.13 ? -1.7 : Math.sin(across * Math.PI) * 1.2;
    const rim = !back && edge(x) - y < 2.4 ? 1 : 0;
    const stain = noise(ix, iy, 9, 315) > 0.7 ? -0.8 : 0;
    return tone(SHELL, 1.9 + light * 1.9 + groove + ring + rim + stain);
  });
  // Weed the tide left on her, combed down.
  for (const [i, x] of [16, 27, 41, 58, 78, 90, 104, 112].entries()) {
    const from = back ? 78 + hash(i, 1, 316) * 14 : edge(x) - 5 - hash(i, 1, 316) * 12;
    for (let k = 0; k < 4; k++) {
      const at = x + k * 2.7 - 4;
      const start = from + (hash(i, k, 325) - 0.7) * 9;
      const long = 9 + hash(i, k, 317) * 13;
      f.tint(
        tone(WEED, 1 + hash(i, k, 318) * 3),
        limb([at, start], 1, [at + (hash(k, i, 319) - 0.5) * 3, start + long], 0.3),
      );
    }
  }
}

/** The pines behind the top, then the hill, then those before it. */
function whole(f: Figure, zoom: number, open: number, back: boolean): void {
  const m = back ? -1 : 1;
  const at = (x: number): number => (back ? 128 - x : x);
  const ground = (x: number): number => crest(at(x)) - open;
  pine(f, zoom, at(46), ground(46) + 3, 25, -5 * m);
  pine(f, zoom, at(78), ground(78) + 3, 20, 6 * m);
  shell(f, zoom, open, back);
  pine(f, zoom, at(61), ground(61) + 6, 24, 5 * m);
  pine(f, zoom, at(97), ground(97) + 6, 15, 5 * m);
  pine(f, zoom, at(26), ground(26) + 6, 13, -4 * m);
  f.outline();
  // The sand has come up round her: she has lain there longer than the village.
  const sand: Shape = (x, y) => {
    const u = (x - 64) / 63;
    return y > 105 + Math.sin(x / 7) * 1.6 + noise(x, 0, 9, 320) * 5 - u * u * 9 && u * u < 1;
  };
  // It thins out into the sand of the strand.
  const till: Shape = (x, y) =>
    oval(64, 104, 63, 17)(x, y) &&
    (oval(64, 103, 58, 13)(x, y) ||
      hash(Math.floor(x * zoom) >> 1, Math.floor(y * zoom), 326) > 0.45);
  f.fill((ix, iy) => {
    const [x, y] = [(ix + 0.5) / zoom, (iy + 0.5) / zoom];
    if (!both(sand, till)(x, y)) return null;
    const rib = (iy + Math.floor(noise(ix, 0, 30, 321) * 9)) % 8;
    return c(
      rib === 0
        ? P.wood[1]
        : rib < 3
          ? P.earth[2]
          : noise(ix, iy, 9, 322) > 0.5
            ? P.earth[1]
            : P.earth[0],
    );
  });
}

/** Her breath: a pale film that lies along the opening and runs out over the sand, its edges in a weave. */
function breath(f: Figure, zoom: number, k: number): void {
  f.fill((ix, iy) => {
    const [x, y] = [(ix + 0.5) / zoom, (iy + 0.5) / zoom];
    const u = (x - 63) / 58;
    if (u * u >= 1 || !f.opaque(ix, iy)) return null;
    const lies = noise(x * 0.6 + k * 5, y * 1.9, 9, 323) * 0.7 + noise(x, y * 2, 4, 324) * 0.3;
    const from = lip(x) + 1;
    const away = y < from ? (from - y) / 3 : (y - from) / (9 + k * 7);
    const much = (1 - away) * (1 - u * u) + (lies - 0.5) * 1.3;
    if (away >= 1.3 || much <= 0.34) return null;
    if (much > 0.8) return c(P.snow[2]);
    return much > 0.55 || (ix + iy) % 2 === 0 ? c(P.snow[1]) : null;
  });
}

/** On the map: the same from every side, as a hill is. She has no eye to blink with: she starts, and shuts a little. */
export const shinro: Painter = (s, _view, step) => {
  const zoom = ON_MAP / SIDE;
  const f = new Figure(ON_MAP, ON_MAP, INK, false, { zoom, x: 0, y: 0 });
  const open = step === BLINK ? 1 : 2 + breathOf(step) * 1.4;
  whole(f, zoom, open, false);
  breath(f, zoom, breathOf(step));
  blit(s.image, f.image, 0, 0);
};

/** Shut, by the seal: no breath, no dark between the two halves. It stands on the map as a rock would. */
export function shinroShut(): Bitmap {
  const f = new Figure(ON_MAP, ON_MAP, INK, false, { zoom: ON_MAP / SIDE, x: 0, y: 0 });
  whole(f, ON_MAP / SIDE, -4, false);
  return f.image;
}

/** In battle, awake: the shell stands wider. From behind, its hinge, and the hill whole. */
export const shinroFights = ({ f, back }: { readonly f: Figure; readonly back: boolean }): void => {
  const drawn = new Figure(SIDE, SIDE, INK);
  whole(drawn, 1, back ? 0 : 6, back);
  if (!back) breath(drawn, 1, 1);
  // Down to where every fighter has its feet.
  blit(f.image, drawn.image, 0, 5);
};
