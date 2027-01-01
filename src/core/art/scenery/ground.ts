/**
 * The ground of a whole zone, drawn in one piece from its plan (#235): paths
 * with soft edges, paving, raked gravel, water. No tile repeats, so no grid shows.
 */
import { ART_PALETTE as P } from '../../../../data/palette';
import { TILE } from '../../scale';
import { isDry, type Season } from '../../../../data/seasons';
import type { Scenery, Terrain } from '../../world/scenery';
import { hash, noise } from '../noise';
import { createBitmap, parseHex, type Bitmap, type Rgb } from '../pixels';
import { ramp, type Ramp } from '../sculpt';
import { ice, spring } from './pass';

const c = parseHex;
const SNOW = ramp(...P.snow);
/** What grows on the ground, a season each. */
interface Turf {
  readonly meadow: Ramp;
  readonly moss: Ramp;
  readonly floor: Ramp;
}
const TURFS: Readonly<Record<Season, Turf>> = {
  spring: {
    meadow: ramp(...P.meadow),
    moss: ramp(P.green[1], P.meadow[0], P.meadow[1]),
    floor: ramp(P.cedar[1], P.cedar[2], P.green[1], P.meadow[0]),
  },
  // Deep and wet, in the rains.
  summer: {
    meadow: ramp(P.green[1], P.meadow[0], '#539146', P.meadow[2]),
    moss: ramp(P.green[1], P.green[1], P.meadow[0]),
    floor: ramp(P.cedar[0], P.cedar[1], P.cedar[2], P.green[1]),
  },
  // Beaten down by the rain.
  lateSpring: {
    meadow: ramp(P.green[1], '#48693f', '#5b7a49', '#728c5a'),
    moss: ramp(P.green[0], P.green[1], '#48693f'),
    floor: ramp(P.cedar[0], P.cedar[1], P.cedar[2], P.green[1]),
  },
  // Burnt by the sun: green only at the foot of the blades.
  drought: {
    meadow: ramp('#5d6538', '#7d7d44', '#979153', '#b0a765'),
    moss: ramp(P.tea[0], P.tea[1], P.straw[0]),
    floor: ramp(P.wood[0], P.tea[0], P.tea[1], P.tea[1]),
  },
  // The drought, once cold: grey grass, and earth the colour of old iron.
  heldAutumn: {
    meadow: ramp('#454c4d', '#575f5e', '#6b7270', '#828783'),
    moss: ramp('#33393c', '#454c4d', '#575f5e'),
    floor: ramp('#2a2430', '#38303a', '#463c44', '#554a4e'),
  },
  autumn: {
    meadow: ramp(...P.straw),
    moss: ramp(P.tea[1], P.straw[0], P.straw[1]),
    floor: ramp(P.hairCopper[0], P.wood[0], P.hairCopper[1], P.tea[1]),
  },
  winter: {
    meadow: SNOW,
    moss: ramp(P.snow[1], P.snow[2], P.snow[2]),
    floor: ramp(P.snow[0], P.snow[1], P.snow[1], P.snow[2]),
  },
};
/** The leaves each tree drops round its foot. */
const LITTER: Readonly<Partial<Record<string, readonly string[]>>> = {
  cherryDry: [P.tea[1], P.straw[1], P.straw[2]],
  oldCherryDry: [P.tea[1], P.straw[1], P.straw[2]],
  cherryBrown: P.withered.slice(2),
  oldCherryBrown: P.withered.slice(2),
  cherryRust: [P.hairCopper[2], P.hairCopper[3], P.autumn[3]],
  oldCherryRust: [P.hairCopper[2], P.hairCopper[3], P.autumn[3]],
  ginkgo: [P.ginkgo[2], P.ginkgo[3], P.ginkgo[4]],
  larch: [P.ginkgo[1], P.ginkgo[2]],
  youngLarch: [P.ginkgo[1], P.ginkgo[2]],
  maple: [P.autumn[1], P.autumn[2], P.autumn[3]],
};
const EARTH = ramp(...P.earth);
const PAVING = ramp(...P.paving);
const SEA = ramp(...P.sea);
const SAND = ramp(P.earth[2], P.washi[2], P.earth[3], P.washi[1]);
const GRAVEL = ramp(P.stone[3], P.hairSilver[2], P.washi[0]);
const WOOD = ramp(...P.wood);

const at = (colors: Ramp, i: number): Rgb =>
  colors[Math.max(0, Math.min(colors.length - 1, Math.floor(i)))] ?? [0, 0, 0];

/** The inside of a house. */
const INDOORS: ReadonlySet<Terrain> = new Set<Terrain>([
  'void',
  'plaster',
  'window',
  'screen',
  'tatami',
  'boards',
  'carpet',
]);
const BACK_WALL: ReadonlySet<Terrain> = new Set<Terrain>(['plaster', 'window', 'screen']);

/** Edges that are built, not worn: they stay straight. */
const BUILT: ReadonlySet<Terrain> = new Set<Terrain>([
  'sea',
  'quayWall',
  'terrace',
  'pier',
  'wall',
  'gravel',
  ...INDOORS,
]);
/** What the grass covers at its edges. */
const TURF: ReadonlySet<Terrain> = new Set<Terrain>([
  'grass',
  'tallGrass',
  'forest',
  'bamboo',
  'wall',
  'moss',
  'rice',
]);

/** Slabs of a pavement: courses of 16 px, each cut at its own places. Returns the slab and the joint. */
function slab(
  x: number,
  y: number,
): { readonly id: number; readonly joint: boolean; readonly lit: boolean } {
  const course = Math.floor(y / 16);
  const inY = y - course * 16;
  const offset = Math.floor(hash(course, 3, 5) * 24);
  const block = Math.floor((x + offset) / 48);
  const cut = 16 + Math.floor(hash(block, course, 6) * 17);
  const inX = x + offset - block * 48;
  const second = inX >= cut;
  const left = second ? inX - cut : inX;
  return {
    id: hash(block * 2 + (second ? 1 : 0), course, 7),
    joint: inY === 15 || left === 0,
    lit: inY === 0 || left === 1,
  };
}

export function grass(x: number, y: number, season: Season = 'spring'): Rgb {
  const { meadow } = TURFS[season];
  // Broad patches of light and shade, then blades: short strokes that lean the same way.
  const patch = noise(x, y, 46, 1) * 0.65 + noise(x, y, 17, 2) * 0.35;
  const base = patch < 0.4 ? 1 : 2;
  const blade = hash(Math.floor((x + Math.floor(y / 3)) / 2), Math.floor(y / 4), 4);
  if (blade > 0.93) return at(meadow, base + 1);
  if (blade < 0.075) return at(meadow, base - 1);
  return at(meadow, base);
}

function earth(x: number, y: number): Rgb {
  const worn = noise(x, y, 30, 8) * 0.6 + noise(x, y, 9, 9) * 0.4;
  const grain = hash(x >> 1, y >> 1, 10);
  if (grain > 0.985) return at(EARTH, 0);
  if (grain > 0.965) return at(EARTH, 3);
  return at(EARTH, worn > 0.56 ? 2 : worn > 0.36 ? 1.9 : 1);
}

/** Sand the wind combs: long low ripples, a grain of shell here and there. */
export function sand(x: number, y: number): Rgb {
  const lies = noise(x, y, 40, 121) * 0.65 + noise(x, y * 1.8, 13, 122) * 0.35;
  const ripple = (y + Math.round(noise(x, y, 34, 123) * 14)) % 9;
  const grain = hash(x, y, 124);
  if (grain > 0.992) return c(P.white);
  if (ripple === 0 && noise(x, y, 18, 125) > 0.52) return at(SAND, 1);
  if (grain < 0.03) return at(SAND, 1);
  return at(SAND, lies > 0.6 ? 3 : 2);
}

/** What the great tide leaves bare: dark sand in long ribs, a film of sea still lying between them. */
export function seabed(x: number, y: number): Rgb {
  const rib = (((y + noise(x, y, 60, 150) * 16 + noise(x, y, 12, 151) * 6) % 9) + 9) % 9;
  const film = noise(x * 0.35, y * 1.7, 22, 152) * 0.8 + noise(x, y * 2, 7, 153) * 0.2;
  if (film > 0.6) return rib < 1 ? c(P.water[1]) : c(film > 0.68 ? P.sea[3] : P.sea[2]);
  // Each rib dies out here and there, and starts again.
  const long = noise(x, y * 2, 17, 157);
  if (rib < 1 && long > 0.4) return c(P.earth[0]);
  if (rib < 2.2 && long > 0.55) return c(P.earth[2]);
  // Darker near the film: the sand there has only just come out.
  return c(film > 0.53 || noise(x, y, 26, 154) > 0.68 ? P.earth[0] : P.earth[1]);
}

/** Calm water: broad bands of light, and short crests that lie flat. */
export function water(x: number, y: number, deep: boolean): Rgb {
  const swell = noise(x * 0.5, y * 2, 24, 12) * 0.75 + noise(x, y * 3, 12, 13) * 0.25;
  // Crests sit on rows of 6 px, each as long as its own roll of the dice.
  const row = Math.floor(y / 6);
  const cell = Math.floor((x + hash(row, 1, 14) * 40) / 40);
  const from = hash(cell, row, 15) * 22;
  const inX = x + hash(row, 1, 14) * 40 - cell * 40 - from;
  const long = 5 + hash(cell, row, 16) * 13;
  if (hash(cell, row, 17) > 0.6 && inX >= 0 && inX < long) {
    const edge = inX < 2 || inX > long - 3;
    if (y % 6 === (edge ? 3 : 2)) return hash(cell, row, 18) > 0.7 ? c(P.water[1]) : c(P.sea[3]);
  }
  return at(SEA, swell < 0.42 ? (deep ? 0.9 : 1) : swell < 0.6 ? 1 : 2);
}

/** Nothing moves it any more: one flat sheet, a long pale band here and there where it holds the sky. */
export function stillWater(x: number, y: number): Rgb {
  const sheet = noise(x * 0.12, y * 0.9, 30, 160);
  if (sheet > 0.66 && noise(x * 0.06, y * 2, 9, 161) > 0.55) return at(SEA, 2);
  return at(SEA, sheet < 0.4 ? 0 : 1);
}

const DRIED = ramp('#5b4c3e', '#7f6d55', '#958265', '#ab987a');
/** Mud the sun has split in plates, their edges curling up: `size` across. */
export function driedMud(x: number, y: number, size = 24): Rgb {
  // The plate one stands on, and how far the next one is.
  const [u, v] = [x / size, (y * 1.35) / size];
  let [first, second, id] = [9, 9, 0];
  for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
    for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
      const d = Math.hypot(
        i + 0.12 + hash(i, j, 162) * 0.76 - u,
        j + 0.12 + hash(i, j, 163) * 0.76 - v,
      );
      if (d < first) [first, second, id] = [d, first, hash(i, j, 164)];
      else if (d < second) second = d;
    }
  }
  const edge = (second - first) * size;
  if (edge < 1.7) return at(DRIED, 0);
  if (edge < 3.4) return at(DRIED, 3);
  if (hash(x >> 1, y >> 1, 165) > 0.985) return at(DRIED, 1);
  return at(DRIED, id > 0.5 ? 2 : id > 0.2 ? 1.9 : 1);
}

/** A flooded field: a skin of water over mud, the sky in it, the stubble of last month's rice in rows. */
export function paddy(x: number, y: number): Rgb {
  const sky = noise(x * 0.4, y * 1.6, 26, 90);
  const color = sky > 0.6 ? c(P.sea[3]) : sky > 0.36 ? c(P.sea[2]) : c(P.sea[1]);
  const row = Math.floor(y / 12);
  const inX = (x + Math.floor(hash(row, 2, 91) * 6)) % 14;
  const inY = y % 12;
  const stub = Math.floor((x + Math.floor(hash(row, 2, 91) * 6)) / 14);
  if (hash(stub, row, 92) < 0.62) {
    if (inX < 2 && inY < 3) return c(inX === 0 ? P.straw[2] : P.straw[0]);
    if (inX < 2 && inY < 6) return c(P.sea[0]);
  }
  // A thread of light where the wind passes.
  if (inY === 9 && hash(Math.floor(x / 9), row, 93) > 0.86) return c(P.water[1]);
  return color;
}

/** The bottom of the sea once it has dried: plates of mud, sand in long drifts over them, a crust of salt. */
function seaFloor(x: number, y: number): Rgb {
  const drift = noise(x * 0.5, y * 1.3, 48, 620) * 0.75 + noise(x, y, 14, 621) * 0.25;
  if (drift > 0.6)
    return drift < 0.62 ? c(P.earth[0]) : mixed(seabed(x, y + 4000), c(P.earth[2]), 0.45);
  const salt = noise(x, y * 1.2, 30, 622) * 0.7 + noise(x, y, 5, 623) * 0.3;
  const mud = driedMud(x, y, 32);
  return salt > 0.68 ? mixed(mud, c(P.washi[0]), 0.6) : mud;
}

/** The last of the sea, off the port (docs/year-6.md): its edge dries, then a line of salt, then flat water. */
export function lastSea(): Bitmap {
  const [width, height] = [30 * TILE, 4 * TILE];
  const sea = createBitmap(width, height);
  for (let x = 0; x < width; x++) {
    const edge = Math.round(
      8 + noise(x, 0, 70, 626) * 20 + noise(x, 0, 17, 627) * 7 - noise(x, 0, 5, 628) * 2,
    );
    for (let y = edge; y < height; y++) {
      const out = y - edge;
      const wet = out < 7 ? at(DRIED, hash(x >> 1, y, 170) > 0.8 ? 1 : 0) : null;
      const salt = out < 9 && hash(x >> 2, y >> 1, 171) > 0.3 ? c(P.washi[1]) : null;
      sea.data.set([...(wet ?? salt ?? stillWater(x, y)), 255], (y * width + x) * 4);
    }
  }
  return sea;
}

/** What is left of the water: flat, with the sky in it. */
const saltPool = (x: number, y: number): Rgb =>
  noise(x * 0.3, y * 2.2, 26, 624) > 0.6 ? c(P.water[1]) : stillWater(x, y);

/** Bare earth between the stalks of ripe rice. */
function stubble(x: number, y: number): Rgb {
  const n = noise(x, y, 8, 94) * 0.6 + hash(x >> 1, y >> 1, 95) * 0.4;
  return c(n > 0.62 ? P.gold[2] : n > 0.36 ? P.straw[1] : P.straw[0]);
}

/** A field left to itself: wet mud, cracked where it dries, puddles that shine. */
function mud(x: number, y: number): Rgb {
  const wet = noise(x * 0.7, y * 1.2, 20, 96) * 0.7 + noise(x, y, 7, 97) * 0.3;
  if (wet > 0.66) return wet > 0.7 ? c(P.sea[1]) : c(P.wood[0]);
  const crack = Math.abs(noise(x, y, 13, 98) - 0.5) < 0.018;
  if (crack && wet < 0.45) return c(P.wood[0]);
  if (hash(x >> 1, y >> 1, 99) > 0.985) return c(P.straw[2]);
  return c(wet > 0.5 ? P.wood[0] : wet > 0.36 ? P.lines.wood : P.wood[1]);
}

/** The low wall that holds a terrace up: dry stones, grass that hangs over its top. */
function terraceWall(x: number, y: number, meadow: Ramp): Rgb {
  const v = y % TILE;
  const lip = 5 + Math.floor(hash(x >> 1, 3, 101) * 6);
  if (v < lip) return at(meadow, v < 2 ? 2 : hash(x, y, 102) > 0.7 ? 2 : 1);
  const course = Math.floor(v / 9);
  const shift = Math.floor(hash(course, Math.floor(y / TILE), 103) * 17);
  const block = Math.floor((x + shift) / 19);
  const cut = Math.floor(hash(block, course, 104) * 5);
  const inX = x + shift - block * 19;
  if (v % 9 === 8 || inX === cut) return c(P.stone[0]);
  if (v % 9 === 0 || inX === cut + 1) return at(PAVING, 2.4);
  if (hash(x >> 1, y >> 1, 105) > 0.95) return c(P.green[1]);
  return at(PAVING, hash(block, course, 106) > 0.5 ? 1 : 0.4);
}

/** Straw mats of 2 tiles by 1, laid in turn along and across, bound in green cloth. */
function tatami(x: number, y: number): Rgb {
  const block = { x: Math.floor(x / 64), y: Math.floor(y / 64) };
  const across = (block.x + block.y) % 2 === 0;
  const [u, v] = across ? [x % 64, y % 32] : [y % 64, x % 32];
  if (v === 0 || u === 0) return c(P.tea[0]);
  if (v < 4 || v > 28) return (u >> 1) % 6 === 0 ? c(P.green[2]) : c(P.green[1]);
  const straw = ramp(P.tea[2], P.tea[3], P.washi[2], P.washi[1]);
  const mat = hash(block.x * 2 + (across ? y >> 5 : x >> 5), block.y * 2, 50) * 0.5;
  return at(straw, (v % 3 === 0 ? 1.2 : 1.6) + mat + (hash(u >> 3, v, 51) > 0.82 ? -0.5 : 0));
}

/** Planks along the room. */
function boards(x: number, y: number): Rgb {
  const row = Math.floor(y / 12);
  const joint = (x + Math.floor(hash(row, 1, 52) * 96)) % 96 === 0;
  if (y % 12 === 11 || joint) return c(P.wood[0]);
  if (y % 12 === 0) return c(P.wood[3]);
  const grain = noise(x * 0.25, y * 2, 5, 53);
  return grain > 0.7
    ? c(P.earth[1])
    : at(WOOD, 2 + (hash(row, Math.floor(x / 96), 54) - 0.5) * 0.6 + 0.3);
}

function carpet(x: number, y: number): Rgb {
  const motif = Math.abs((x % 32) - 16) + Math.abs((y % 32) - 16);
  if (motif === 9 || motif === 5) return c(P.gold[1]);
  if (motif < 3) return c(P.gold[0]);
  return (x + y) % 2 === 0 && hash(x, y, 55) > 0.6 ? c(P.vermilion[0]) : c(P.vermilion[1]);
}

/** The back wall, 2 tiles high: `v` counts from its top. */
function backWall(kind: Terrain, x: number, v: number): Rgb {
  if (v < 7) return v === 0 || v === 6 ? c(P.lines.wood) : v < 3 ? c(P.wood[2]) : c(P.wood[1]);
  if (v > 57) return v === 58 ? c(P.wood[2]) : c(P.wood[0]);
  const post = x % 32;
  if (post < 2 || post > 29) return post === 0 || post === 29 + 1 ? c(P.wood[2]) : c(P.wood[0]);
  if (v >= 17 && v <= 20) return v === 17 ? c(P.wood[2]) : c(P.wood[1]);
  if (v < 17 || kind === 'plaster')
    return noise(x, v, 8, 56) > 0.68 ? c(P.washi[1]) : c(P.washi[0]);
  if (kind === 'window') {
    // Paper on a lattice, the day behind it.
    if ((post - 2) % 9 === 0 || (v - 21) % 9 === 0) return c(P.wood[1]);
    return v < 40 ? c(P.white) : c(P.washi[0]);
  }
  // A painted screen: mountains over a gold mist, drawn across its panels.
  const ridge = 33 + noise(x, 0, 26, 57) * 16;
  const near = 43 + noise(x, 0, 18, 58) * 12;
  if (v > near) return c(P.indigo[1]);
  if (v > ridge) return v - ridge < 3 ? c(P.white) : c(P.indigo[3]);
  return noise(x * 0.5, v * 2, 9, 59) > 0.56 ? c(P.gold[0]) : c(P.gold[1]);
}

/** White grass under the moon, combed one way: long waves, and a blade here and there. */
function whiteGrass(x: number, y: number): Rgb {
  for (let up = 0; up < 7; up++) {
    // A blade stands on its foot, and leans as it rises.
    const [fx, fy] = [x - (up >> 1), y + up];
    if (hash(fx, fy, 141) > 0.988) return c(up > 3 ? P.white : up === 0 ? P.snow[0] : P.snow[2]);
  }
  const wave =
    noise(x * 0.5, y * 1.5, 26, 142) + Math.sin((y + noise(x, 0, 40, 143) * 30) / 9) * 0.07;
  return c(wave > 0.52 ? P.snow[2] : wave > 0.27 ? P.snow[1] : P.snow[0]);
}

/** The sky, all round the hill and under it. */
function nightSky(x: number, y: number): Rgb {
  const star = hash(x, y, 144);
  if (star > 0.9993) return c(P.white);
  if (star > 0.9982) return c(P.indigo[3]);
  return noise(x * 0.5, y, 60, 145) > 0.56 ? c(P.indigo[1]) : c(P.indigo[0]);
}

/** Where the hill stops: no cliff, the grass thins out over nothing. */
function hillEdge(
  x: number,
  y: number,
  color: Rgb,
  kindAt: (x: number, y: number) => Terrain,
): Rgb {
  const bite = 3 + noise(x, y, 13, 146) * 20;
  const beyond = (d: number): boolean =>
    [
      [d, 0],
      [-d, 0],
      [0, d],
      [0, -d],
      [d * 0.7, d * 0.7],
      [-d * 0.7, d * 0.7],
      [d * 0.7, -d * 0.7],
      [-d * 0.7, -d * 0.7],
    ].some(([dx = 0, dy = 0]) => kindAt(Math.round(x + dx), Math.round(y + dy)) === 'night');
  if (beyond(bite)) return nightSky(x, y);
  if (beyond(bite + 2)) return c(P.white);
  return beyond(bite + 7) && hash(x >> 1, y >> 1, 147) > 0.4 ? c(P.snow[0]) : color;
}

/** Raked gravel. */
function gravel(x: number, y: number): Rgb {
  // Raked in long lines, that part slowly round nothing.
  const line = (y + Math.round(Math.sin(x / 38) * 5 + noise(x, y, 60, 28) * 10)) % 8;
  return line === 0
    ? at(GRAVEL, 0)
    : line === 1
      ? at(GRAVEL, 2)
      : hash(x, y, 29) > 0.93
        ? at(GRAVEL, 0)
        : at(GRAVEL, 1);
}

function surface(kind: Terrain, x: number, y: number, season: Season): Rgb {
  const turf = TURFS[season];
  switch (kind) {
    case 'grass':
    case 'tallGrass':
    case 'wall':
      return grass(x, y, season);
    case 'forest':
    case 'bamboo': {
      const n = noise(x, y, 11, 21) * 0.6 + hash(x >> 1, y >> 1, 22) * 0.4;
      return hash(x >> 2, y, 23) > 0.985 ? c(P.wood[1]) : at(turf.floor, n * 4);
    }
    case 'moss':
      return at(turf.moss, (noise(x, y, 8, 24) * 0.7 + hash(x >> 1, y >> 1, 25) * 0.3) * 3);
    case 'earth':
      return earth(x, y);
    case 'paving': {
      const stone = slab(x, y);
      if (stone.joint) return hash(x >> 2, y >> 2, 26) > 0.72 ? at(turf.meadow, 0) : at(PAVING, 0);
      if (stone.lit) return at(PAVING, 3);
      return hash(x >> 1, y, 27) > 0.965
        ? at(PAVING, 1)
        : at(PAVING, stone.id < 0.24 ? 1.5 : stone.id > 0.82 ? 2.6 : 2);
    }
    case 'gravel':
      return gravel(x, y);
    case 'tatami':
      return tatami(x, y);
    case 'boards':
      return boards(x, y);
    case 'carpet':
      return carpet(x, y);
    case 'whiteGrass':
      return whiteGrass(x, y);
    case 'night':
      return nightSky(x, y);
    case 'void':
    case 'plaster':
    case 'window':
    case 'screen':
      // Drawn by groundImage: it depends on what is next to them.
      return c(P.ink);
    case 'paddy':
      return paddy(x, y);
    case 'rice':
      return stubble(x, y);
    case 'mud':
      return mud(x, y);
    case 'terrace':
      return terraceWall(x, y, turf.meadow);
    case 'pond':
      return water(x, y, false);
    case 'sea':
    case 'surf':
      return water(x, y, true);
    case 'sand':
      return sand(x, y);
    case 'seabed':
      return seabed(x, y);
    case 'seaFloor':
      return seaFloor(x, y);
    case 'kelp':
      return mixed(driedMud(x, y, 32), c(P.wood[0]), 0.35 + noise(x, y, 12, 625) * 0.4);
    case 'saltPool':
      return saltPool(x, y);
    case 'chasm':
    case 'span':
      return INK_BELOW;
    case 'ice':
      return ice(x, y);
    case 'hotSpring':
      return spring(x, y);
    case 'pier': {
      const board = y % 11;
      if (board === 10) return c(P.lines.wood);
      const joint = (x + Math.floor(y / 11) * 23) % 64 === 0;
      if (joint) return at(WOOD, 0);
      return at(WOOD, board === 0 ? 3 : 1.6 + noise(x * 0.3, y * 3, 5, 30) * 1.3);
    }
    case 'quayWall': {
      const course = Math.floor((y % TILE) / 11);
      const inX = (x + course * 13) % 27;
      const inY = (y % TILE) % 11;
      if (inY === 10 || inX === 0) return c(P.stone[0]);
      if (inY === 0 || inX === 1) return at(PAVING, 2);
      return at(
        PAVING,
        hash(Math.floor((x + course * 13) / 27), Math.floor(y / 11), 31) > 0.5 ? 1 : 0.5,
      );
    }
  }
}

/** Snow on what is not turf: trodden on the ways, blown into the corners of the paving; still water takes. */
function underSnow(kind: Terrain, x: number, y: number, color: Rgb): Rgb {
  const lies = noise(x, y, 26, 78) * 0.6 + noise(x, y, 7, 79) * 0.4;
  switch (kind) {
    case 'earth':
      return lies > 0.44 ? at(SNOW, lies > 0.56 ? 2 : 1) : mixed(color, at(SNOW, 1), 0.35);
    case 'paving':
      return lies > 0.55 ? at(SNOW, lies > 0.62 ? 2 : 1) : color;
    case 'gravel':
      return mixed(color, at(SNOW, 2), 0.7);
    case 'pond':
      return mixed(color, at(SNOW, 1), 0.4);
    case 'paddy':
      return lies > 0.5 ? at(SNOW, lies > 0.6 ? 2 : 1) : mixed(color, at(SNOW, 1), 0.5);
    case 'rice':
    case 'mud':
      return lies > 0.4 ? at(SNOW, lies > 0.55 ? 2 : 1) : mixed(color, at(SNOW, 0), 0.3);
    case 'sand':
      return lies > 0.4 ? at(SNOW, lies > 0.52 ? 2 : 1) : mixed(color, at(SNOW, 1), 0.45);
    case 'pier':
      return lies > 0.58 ? at(SNOW, 2) : color;
    default:
      return color;
  }
}

/** How far the sea has drawn back from the quay, in px: out of sight, whoever stands there. */
const DRAWN_BACK = 40 * TILE;
/** How far up its own shore, on the coast. */
const BARE_SHORE = 44;

/**
 * No rain, no tide: cracks run over the ways, the pond and the fields have shrunk,
 * and the sea lies flat a good way out, its old bed bare.
 */
function inDrought(
  kind: Terrain,
  x: number,
  y: number,
  color: Rgb,
  kindAt: (x: number, y: number) => Terrain,
): Rgb {
  if (kind === 'earth') {
    const cracked = noise(x, y, 44, 166);
    return cracked > 0.56 ? mixed(color, driedMud(x, y, 20), 0.45) : color;
  }
  if (kind === 'paddy' || kind === 'mud') return driedMud(x, y);
  if (kind === 'pond') {
    const reach = 15 + Math.round(noise(x, y, 18, 167) * 16);
    const near = [
      [reach, 0],
      [-reach, 0],
      [0, reach],
      [0, -reach],
    ].some(([ox = 0, oy = 0]) => kindAt(x + ox, y + oy) !== 'pond');
    return near ? driedMud(x, y, 16) : stillWater(x, y);
  }
  if (kind !== 'sea' && kind !== 'surf') return color;
  const wander = Math.round((noise(x, 0, 60, 168) - 0.5) * 40 + (noise(x, 0, 13, 169) - 0.5) * 8);
  const out = (kind === 'sea' ? DRAWN_BACK : BARE_SHORE) + wander;
  /** Dry land that far up, whatever stands in the water between. */
  const bare = (d: number): boolean => {
    const above = kindAt(x, y - d);
    return (above === 'pier' ? kindAt(x - 3 * TILE, y - d) : above) !== kind;
  };
  if (bare(out - 14)) return driedMud(x, y, kind === 'sea' ? 30 : 24);
  // Wet still, then the white line the salt has left.
  if (bare(out - 4)) return at(DRIED, hash(x >> 1, y, 170) > 0.8 ? 1 : 0);
  if (bare(out)) return c(hash(x >> 2, y >> 1, 171) > 0.3 ? P.washi[1] : P.stone[3]);
  return stillWater(x, y);
}

/** Year 7 is the coldest: what is not grass goes towards the blue of the stones. */
export const COLD = c('#4c5670');
const inTheCold = (kind: Terrain, color: Rgb): Rgb =>
  TURF.has(kind) || INDOORS.has(kind) ? color : mixed(color, COLD, 0.5);

/** The rains of summer: the ways are darker, and puddles lie on them with the sky inside. */
function afterRain(kind: Terrain, x: number, y: number, color: Rgb): Rgb {
  if (kind !== 'earth' && kind !== 'paving' && kind !== 'pier') return color;
  const wet = shaded(color, 0.12);
  if (kind === 'pier') return wet;
  // Flat pools: wider than they are deep.
  const lies = noise(x * 0.6, y * 1.5, 24, 83) * 0.8 + noise(x, y * 2, 7, 84) * 0.2;
  const edge = kind === 'earth' ? 0.69 : 0.74;
  if (lies < edge) return wet;
  if (lies < edge + 0.018) return shaded(color, 0.34);
  const sky = noise(x * 0.5, y * 2.4, 14, 85);
  return mixed(wet, c(sky > 0.62 ? P.water[2] : sky > 0.4 ? P.water[1] : P.sea[3]), 0.55);
}

const mixed = ([r, g, b]: Rgb, [tr, tg, tb]: Rgb, k: number): Rgb => [
  Math.round(r + (tr - r) * k),
  Math.round(g + (tg - g) * k),
  Math.round(b + (tb - b) * k),
];

/** Darkens towards the night blue: shadows are never grey (docs/art-direction.md). */
const shaded = (color: Rgb, k: number): Rgb => mixed(color, c(P.indigo[0]), k);

/**
 * Sand or sea, where only the two meet: the waves round every corner of the tiles.
 * Null where something else is near.
 */
function beach(scenery: Scenery, x: number, y: number): Terrain | null {
  const [u, v] = [(x + 0.5) / TILE - 0.5, (y + 0.5) / TILE - 0.5];
  const [x0, y0] = [Math.floor(u), Math.floor(v)];
  let wet = 0;
  let bare = false;
  // A tile further on each side, less the farther it is.
  for (let j = y0 - 1; j <= y0 + 2; j++) {
    for (let i = x0 - 1; i <= x0 + 2; i++) {
      const kind = scenery.terrain(
        Math.max(0, Math.min(scenery.width - 1, i)),
        Math.max(0, Math.min(scenery.height - 1, j)),
      );
      if (kind !== 'sand' && kind !== 'surf' && kind !== 'seabed') return null;
      const weight = Math.max(0, 1 - Math.abs(i - u) / 2) * Math.max(0, 1 - Math.abs(j - v) / 2);
      if (kind === 'surf') wet += weight / 4;
      if (kind === 'seabed') bare = true;
    }
  }
  if (wet + (noise(x, y, 30, 128) - 0.5) * 0.12 > 0.5) return 'surf';
  // Where the dry sand ends is a line of the tide too: it wanders.
  const wander = (seed: number): number => (noise(x, y, 40, seed) - 0.5) * 1.6;
  const kind = scenery.terrain(
    Math.max(0, Math.min(scenery.width - 1, Math.round(u + wander(155)))),
    Math.max(0, Math.min(scenery.height - 1, Math.round(v + wander(156)))),
  );
  if (kind === 'seabed') return kind;
  // Under the edge of a pool, what it lies in.
  return kind === 'surf' && bare ? 'seabed' : 'sand';
}

/** What lies at each px of the ground, its worn edges wandering: the same in every season. */
export function groundKinds(scenery: Scenery): readonly Terrain[] {
  const width = scenery.width * TILE;
  const height = scenery.height * TILE;
  const kinds: Terrain[] = new Array<Terrain>(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const straight = scenery.terrain(Math.floor(x / TILE), Math.floor(y / TILE));
      if (BUILT.has(straight)) {
        kinds[y * width + x] = straight;
        continue;
      }
      if (straight === 'sand' || straight === 'surf' || straight === 'seabed') {
        const wave = beach(scenery, x, y);
        if (wave !== null) {
          kinds[y * width + x] = wave;
          continue;
        }
      }
      // Worn edges wander: the place asked for moves by a few px.
      const dx = (noise(x, y, 22, 40) - 0.5) * 20 + (noise(x, y, 5, 41) - 0.5) * 5;
      const dy = (noise(x, y, 22, 42) - 0.5) * 20 + (noise(x, y, 5, 43) - 0.5) * 5;
      const near = scenery.terrain(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE));
      const kind = BUILT.has(near) ? straight : near;
      // Whatever is laid across it, the crack is the same.
      kinds[y * width + x] = kind === 'span' ? 'chasm' : kind;
    }
  }
  return kinds;
}

export function groundImage(
  scenery: Scenery,
  season: Season = 'spring',
  kinds: readonly Terrain[] = groundKinds(scenery),
): Bitmap {
  const width = scenery.width * TILE;
  const height = scenery.height * TILE;
  const kindAt = (x: number, y: number): Terrain =>
    kinds[Math.max(0, Math.min(height - 1, y)) * width + Math.max(0, Math.min(width - 1, x))] ??
    'grass';

  const image = createBitmap(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const kind = kindAt(x, y);
      let color = surface(kind, x, y, season);
      if (season === 'winter') color = underSnow(kind, x, y, color);
      if (season === 'summer' || season === 'lateSpring') color = afterRain(kind, x, y, color);
      if (isDry(season)) color = inDrought(kind, x, y, color, kindAt);
      if (season === 'heldAutumn') color = inTheCold(kind, color);
      const turf = TURF.has(kind);
      if (
        !turf &&
        kind !== 'sea' &&
        kind !== 'surf' &&
        kind !== 'pier' &&
        kind !== 'quayWall' &&
        kind !== 'terrace'
      ) {
        // Blades lean over what they edge, and throw a line of shadow on it.
        const blade = 1 + Math.floor(hash(x >> 1, 0, 44) * 4);
        if (TURF.has(kindAt(x, y - blade)) || TURF.has(kindAt(x, y + (blade >> 1))))
          color = at(TURFS[season].meadow, hash(x, y, 45) > 0.6 ? 1 : 0);
        else if (TURF.has(kindAt(x, y - blade - 3)) || TURF.has(kindAt(x - 3, y)))
          color = shaded(color, 0.22);
      }
      if (kind === 'whiteGrass') color = hillEdge(x, y, color, kindAt);
      if (INDOORS.has(kind)) color = indoors(kind, x, y, color, kindAt);
      if (kind === 'pond' || kind === 'hotSpring') {
        const bank = [2, 5, 8].findIndex((d) =>
          [
            [d, 0],
            [-d, 0],
            [0, d],
            [0, -d],
          ].some(([ox = 0, oy = 0]) => kindAt(x + ox, y + oy) !== kind),
        );
        // A ring of stones, then foam-pale shallows.
        if (bank === 0 || bank === 1)
          color =
            hash(Math.floor(x / 9), Math.floor(y / 7), 46) > 0.5
              ? at(PAVING, bank === 0 ? 1 : 2.4)
              : at(PAVING, bank === 0 ? 0 : 1);
        else if (bank === 2 && !isDry(season))
          color = shaded(c(kind === 'pond' ? P.sea[1] : P.water[0]), 0.2);
      }
      if (kind === 'paddy') {
        const bank = [2, 4, 7].findIndex((d) =>
          [
            [d, 0],
            [-d, 0],
            [0, d],
            [0, -d],
          ].some(([ox = 0, oy = 0]) => kindAt(x + ox, y + oy) !== 'paddy'),
        );
        // A bank of packed mud, then its shade in the water.
        if (bank === 0) color = c(hash(x >> 2, y >> 2, 107) > 0.4 ? P.wood[1] : P.wood[2]);
        else if (bank === 1) color = c(P.wood[0]);
        else if (bank === 2) color = shaded(color, 0.3);
      }
      if ((kind === 'surf' || kind === 'sand' || kind === 'seabed') && !isDry(season))
        color = shoreline(kind, x, y, color, kindAt);
      if (kind === 'saltPool' || kind === 'chasm') color = edgeOf(kind, x, y, color, kindAt);
      if (kindAt(x, y - 4) === 'terrace' && kind !== 'terrace') color = shaded(color, 0.3);
      if (kind === 'sea') {
        const up = (d: number): Terrain => kindAt(x, y - d);
        if (up(5) === 'quayWall' && !isDry(season))
          color = hash(x >> 2, y >> 1, 47) > 0.45 ? c(P.water[2]) : c(P.water[1]);
        else if (up(16) === 'quayWall') color = shaded(color, 0.35);
        // The pier's shadow, its posts.
        if (kindAt(x - 9, y) === 'pier') color = shaded(color, 0.4);
        if ((kindAt(x - 5, y) === 'pier' || kindAt(x + 5, y) === 'pier') && y % TILE < 14)
          color = y % TILE < 3 ? at(WOOD, 2) : at(WOOD, 1);
      }
      const px = (y * width + x) * 4;
      image.data[px] = color[0];
      image.data[px + 1] = color[1];
      image.data[px + 2] = color[2];
      image.data[px + 3] = 255;
    }
  }
  if (season === 'autumn' || season === 'lateSpring' || season === 'drought')
    fallenLeaves(image, scenery, kindAt);
  castShadows(image, scenery);
  return image;
}

const INK_BELOW = c(P.hairInk[0]);
/** The rim of a pool: salt, then wet mud. The wall of the crack, seen from the south, down to where no light goes. */
function edgeOf(
  kind: 'saltPool' | 'chasm',
  x: number,
  y: number,
  color: Rgb,
  kindAt: (x: number, y: number) => Terrain,
): Rgb {
  if (kind === 'saltPool') {
    const rim = [3, 7, 12].findIndex((d) =>
      [
        [d, 0],
        [-d, 0],
        [0, d],
        [0, -d],
      ].some(([ox = 0, oy = 0]) => kindAt(x + ox, y + oy) !== kind),
    );
    if (rim === 0) return c(hash(x >> 1, y >> 1, 626) > 0.25 ? P.washi[0] : P.washi[2]);
    return rim === 1 ? c(P.wood[1]) : rim === 2 ? c(P.sea[2]) : color;
  }
  let down = 1;
  while (down < 60 && kindAt(x, y - down) === kind) down++;
  if (kindAt(x, y + 2) !== kind) return c(P.wood[2]);
  if (down >= 60) return color;
  if (down < 3) return c(P.earth[2]);
  // Layers, each older than the one above.
  const layer = Math.floor((down + noise(x, y, 20, 627) * 10) / 8);
  const stone = c([P.earth[0], P.wood[1], P.wood[2], P.wood[1]][layer % 4] ?? P.wood[1]);
  return mixed(stone, INK_BELOW, Math.min(1, down / 52));
}

/** Where the sea comes and goes: wet sand, a lip of foam, then shallows one sees the sand through. */
function shoreline(
  kind: Terrain,
  x: number,
  y: number,
  color: Rgb,
  kindAt: (x: number, y: number) => Terrain,
): Rgb {
  const others: readonly Terrain[] = kind === 'surf' ? ['sand', 'seabed'] : ['surf'];
  // The last wave went further here than there.
  const reach = Math.floor(noise(x, y, 26, 126) * 7);
  const near = (d: number): boolean =>
    [
      [d, 0],
      [-d, 0],
      [0, d],
      [0, -d],
    ].some(([ox = 0, oy = 0]) => others.includes(kindAt(x + ox, y + oy)));
  if (kind === 'seabed') return near(3 + (reach >> 1)) ? c(P.wood[2]) : color;
  if (kind === 'sand') {
    if (near(4) || near(6 + reach)) return c(P.earth[1]);
    return near(12 + reach) ? c(P.earth[2]) : color;
  }
  if (near(2) || (near(4) && hash(x >> 1, y >> 1, 127) > 0.35)) return c(P.white);
  if (near(8 + reach)) return c(P.water[2]);
  if (near(17 + reach)) return near(16 + reach) ? c(P.water[1]) : c(P.water[2]);
  return near(30 + reach) ? c(P.sea[3]) : color;
}

/** The house round a room: its frame, its back wall, the light of its windows on the floor. */
function indoors(
  kind: Terrain,
  x: number,
  y: number,
  color: Rgb,
  kindAt: (x: number, y: number) => Terrain,
): Rgb {
  if (kind === 'void') {
    // A beam runs round the room; beyond it, the dark.
    const beside = (d: number): boolean =>
      [
        [d, 0],
        [-d, 0],
        [0, d],
        [0, -d],
        [d, d],
        [-d, d],
        [d, -d],
        [-d, -d],
      ].some(([dx = 0, dy = 0]) => kindAt(x + dx, y + dy) !== 'void');
    if (beside(1)) return c(P.lines.wood);
    if (beside(3)) return c(P.wood[2]);
    if (beside(9)) return c(P.wood[1]);
    return beside(10) ? c(P.lines.wood) : c(P.ink);
  }
  if (BACK_WALL.has(kind)) {
    let v = 0;
    while (v < 2 * TILE && BACK_WALL.has(kindAt(x, y - v - 1)) && y - v - 1 >= 0) v++;
    return backWall(kind, x, v);
  }
  // The wall's shadow, then the light that falls from the windows, slanting.
  for (let d = 1; d <= 62; d++) {
    const above = kindAt(x, y - d);
    if (!BACK_WALL.has(above)) continue;
    if (d < 6) return shaded(color, 0.35);
    const source = x - Math.round(d * 0.35);
    const lit = kindAt(source, y - d) === 'window' && source % 32 > 3 && source % 32 < 29 && d > 10;
    return lit
      ? [Math.min(255, color[0] + 24), Math.min(255, color[1] + 21), Math.min(255, color[2] + 10)]
      : color;
  }
  if (kind === 'carpet') {
    const edge = [2, 5].findIndex(
      (d) => kindAt(x - d, y) !== 'carpet' || kindAt(x + d, y) !== 'carpet',
    );
    if (edge >= 0) return edge === 0 ? c(P.vermilion[0]) : c(P.gold[1]);
  }
  return kindAt(x - 4, y) === 'void' ? shaded(color, 0.25) : color;
}

/** Leaves on the ground: thick round the foot of the trees that drop them, a few blown further. */
function fallenLeaves(
  image: Bitmap,
  scenery: Scenery,
  kindAt: (x: number, y: number) => Terrain,
): void {
  const drop = (x: number, y: number, color: string, roll: number): void => {
    if (x < 1 || y < 1 || x >= image.width - 2 || y >= image.height - 1) return;
    const kind = kindAt(x, y);
    if (
      kind === 'sea' ||
      kind === 'surf' ||
      kind === 'quayWall' ||
      kind === 'wall' ||
      kind === 'terrace'
    )
      return;
    const dots =
      roll < 0.4
        ? ([
            [0, 0],
            [1, 0],
          ] as const)
        : roll < 0.8
          ? ([
              [0, 0],
              [1, 0],
              [1, -1],
            ] as const)
          : ([[0, 0]] as const);
    for (const [dx, dy] of dots)
      image.data.set([...c(color), 255], ((y + dy) * image.width + x + dx) * 4);
  };
  for (const p of scenery.placed) {
    const colors = LITTER[p.frame];
    if (colors === undefined) continue;
    const [cx, foot] = [p.x + p.width / 2, p.y + p.height - 6];
    // Every petal of a tree at once, stuck to the wet ground.
    const count = Math.round(p.width * (p.frame.endsWith('Brown') ? 3.4 : 1.5));
    for (let i = 0; i < count; i++) {
      const angle = hash(i, foot, cx) * Math.PI * 2;
      const far = Math.sqrt(hash(i, foot + 1, cx)) * p.width * (i % 7 === 0 ? 1.1 : 0.62);
      drop(
        Math.round(cx + Math.cos(angle) * far),
        Math.round(foot + Math.sin(angle) * far * 0.55),
        colors[i % colors.length] ?? P.autumn[3],
        hash(i, foot + 2, cx),
      );
    }
  }
}

/** What stands throws a soft shadow at its foot, away from the light. */
function castShadows(image: Bitmap, scenery: Scenery): void {
  const { width, height, data } = image;
  const dark = new Uint8Array(width * height);
  for (const p of scenery.placed) {
    if (
      p.depth === 0 ||
      p.frame.startsWith('reeds') ||
      p.frame === 'snowTuft' ||
      p.frame.startsWith('susuki') ||
      p.frame.startsWith('rice0') ||
      p.frame.startsWith('rice1') ||
      p.frame === 'boat'
    )
      continue;
    const foot = p.y + p.height;
    const wide = Math.min(p.width * 0.42, p.width > 130 ? p.width * 0.41 : 40);
    if (
      INDOORS.has(scenery.terrain(Math.floor((p.x + p.width / 2) / TILE), p.row)) &&
      BACK_WALL.has(scenery.terrain(Math.floor((p.x + p.width / 2) / TILE), p.row))
    )
      continue;
    const cx = p.x + p.width / 2 + (p.width > 130 ? 0 : 7);
    const tall = p.width > 130 ? 13 : 9;
    for (let y = Math.max(0, foot - tall * 2); y < Math.min(height, foot + tall); y++) {
      for (let x = Math.max(0, Math.floor(cx - wide)); x < Math.min(width, cx + wide); x++) {
        const u = (x - cx) / wide;
        const v = (y - foot + 4) / tall;
        const inside = p.width > 130 ? Math.abs(u) < 1 && v < 0.8 : u * u + v * v < 1;
        if (inside) dark[y * width + x] = 1;
      }
    }
  }
  for (let i = 0; i < dark.length; i++) {
    if (dark[i] === 0) continue;
    const j = i * 4;
    data.set(shaded([data[j] ?? 0, data[j + 1] ?? 0, data[j + 2] ?? 0], 0.3), j);
  }
}
