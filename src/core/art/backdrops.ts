/**
 * The pictures behind the title and the fights (#243), drawn in code from what
 * stands on the maps: a sky, hills, trees, then night falls on them if it must.
 */
import { ARENA_ART, type ArenaId } from '../../../data/combat/arenas';
import { ART_PALETTE as P } from '../../../data/palette';
import { isDry, type Season } from '../../../data/seasons';
import { TITLE_ART, type TitleLook } from '../../../data/ui/titleArt';
import { hash, noise } from './noise';
import { blend, blit, createBitmap, parseHex, stamp, type Bitmap, type Rgb } from './pixels';
import { andon, banner, openDoor } from './scenery/indoors';
import { classrooms, dormitory, greatHall, type Drawn } from './scenery/buildings';
import { fieldHut, HARVEST_LANTERN_PANES, harvestLantern, scarecrow } from './scenery/fields';
import { COLD, driedMud, grass, sand, seabed, stillWater, water } from './scenery/ground';
import { bentPine, driftwood, seaRock, turnedBoat } from './scenery/coast';
import { anchor, kelp, ribs, wreck } from './scenery/seabed';
import { ice, icicleRock, nailStone, snowPole } from './scenery/pass';
import { bareTree, snowed, tuft } from './scenery/snow';
import {
  bamboo,
  bush,
  cedar,
  flowers,
  ginkgo,
  hydrangea,
  maple,
  reeds,
  sakura,
} from './scenery/plants';
import {
  boat,
  BOAT_PANES,
  gardenWall,
  ropedRock,
  stoneLantern,
  STONE_LANTERN_PANES,
  torii,
} from './scenery/stones';

const c = parseHex;
type Paint = (x: number, y: number) => Rgb | null;

function fill(image: Bitmap, from: number, to: number, paint: Paint): void {
  for (let y = Math.max(0, from); y < Math.min(image.height, to); y++) {
    for (let x = 0; x < image.width; x++) {
      const color = paint(x, y);
      if (color !== null) image.data.set([...color, 255], (y * image.width + x) * 4);
    }
  }
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;
/** Bands that melt into each other, a dot at a time. */
function bands(colors: readonly string[], t: number, x: number, y: number): Rgb {
  const at = Math.max(0, Math.min(0.999, t)) * (colors.length - 1);
  const dot = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16;
  return c(colors[Math.floor(at) + (at % 1 > dot ? 1 : 0)] ?? P.ink);
}

const NIGHT_SKY = ['#121428', P.indigo[0], '#222750', P.indigo[1], '#34407c', '#4a5898'] as const;
const DAY_SKY = [P.water[1], '#74b7d2', '#8ec9de', P.water[2], '#d0ebee', P.washi[0]] as const;

/** The rain that settles in, once the spring of year 5 has turned. */
const RAIN_SKY = ['#59646f', '#66727b', '#758087', '#858f93', '#959d9d', '#a5aba8'] as const;
const RAIN_NIGHT = ['#10121f', '#151829', '#1a1e33', '#1f243d', '#262c49', '#2d3453'] as const;

/** Low and pale: more snow is coming. */
const SNOW_SKY = ['#8fa3b8', '#a3b6c8', '#b7c8d6', '#cbd8e2', P.snow[2], P.washi[0]] as const;

/** Flat-bottomed clouds, in long drifts. */
function clouds(x: number, y: number, low: number, seed: number): number {
  const drift = noise(x, y * 3.2, 90, seed) * 0.62 + noise(x, y * 2.4, 26, seed + 1) * 0.38;
  return drift - 0.6 - Math.abs(y - low) / 420;
}

function stars(image: Bitmap, to: number): void {
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(hash(i, 1, 70) * image.width);
    const y = Math.floor(hash(i, 2, 70) * to);
    const bright = hash(i, 3, 70);
    const dots: readonly (readonly [number, number])[] =
      bright > 0.93
        ? [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]
        : [[0, 0]];
    for (const [dx, dy] of dots)
      blend(
        image,
        x + dx,
        y + dy,
        c(bright > 0.5 ? P.white : P.indigo[3]),
        dx === 0 && dy === 0 ? 1 : 0.5,
      );
  }
}

/** The full moon: its seas, and a ring of mist round it. */
function moon(image: Bitmap, cx: number, cy: number, r: number): void {
  for (let y = cy - r * 3; y < cy + r * 3; y++) {
    for (let x = cx - r * 3; x < cx + r * 3; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
      if (d < 1) {
        const sea = noise(x, y, r * 0.5, 71) * 0.7 + noise(x, y, r * 0.2, 72) * 0.3;
        blend(
          image,
          x,
          y,
          c(d > 0.95 ? P.gold[1] : sea > 0.6 ? '#e9c768' : sea < 0.36 ? '#fbe9a8' : P.gold[0]),
          1,
        );
      } else {
        const halo = Math.floor(Math.max(0, 1 - (d - 1) / 1.6) ** 2 * 6) / 6;
        if (halo > 0) blend(image, x, y, c(P.gold[0]), halo * 0.24);
      }
    }
  }
}

/** A line of mountains: its colour, its crest, the mist at its foot. */
function mountains(
  image: Bitmap,
  base: number,
  rise: number,
  size: number,
  seed: number,
  colors: readonly [string, string, string],
): void {
  const crest = (x: number): number =>
    base -
    rise * (0.35 + noise(x, 0, size, seed) * 0.65) -
    noise(x, 0, size / 5, seed + 1) * rise * 0.22;
  fill(image, 0, base, (x, y) => {
    const deep = (y - crest(x)) / rise;
    if (deep < 0) return null;
    // Mist gathers at the foot, in long shreds; the crest catches the light.
    if (deep > 0.5 + (noise(x, y * 4, 60, seed + 2) - 0.5) * 0.5) return c(colors[2]);
    return y - crest(x) < 2 ? c(colors[1]) : c(colors[0]);
  });
}

/** Stands a drawing on a point: the middle of its foot. */
const stand = (image: Bitmap, art: Bitmap, x: number, foot: number): void =>
  stamp(image, art, Math.round(x - art.width / 2), foot - art.height);

/** A drawing at half its size, for what is far away. */
function far(art: Bitmap): Bitmap {
  const half = createBitmap(art.width >> 1, art.height >> 1);
  for (let y = 0; y < half.height; y++) {
    for (let x = 0; x < half.width; x++) {
      const sum = [0, 0, 0, 0];
      for (const [i, j] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ] as const) {
        const at = ((y * 2 + j) * art.width + x * 2 + i) * 4;
        if ((art.data[at + 3] ?? 0) === 0) continue;
        for (let k = 0; k < 3; k++) sum[k] = (sum[k] ?? 0) + (art.data[at + k] ?? 0);
        sum[3] = (sum[3] ?? 0) + 1;
      }
      const n = sum[3] ?? 0;
      if (n >= 2)
        half.data.set(
          [(sum[0] ?? 0) / n, (sum[1] ?? 0) / n, (sum[2] ?? 0) / n, 255],
          (y * half.width + x) * 4,
        );
    }
  }
  return half;
}

/** Night over what is drawn: the colours of the world's own night (data/lighting.ts), a little lighter. */
function nightfall(image: Bitmap, from: number, to: number, tone = '#515a9e'): void {
  const tint = c(tone);
  const { data, width } = image;
  for (let i = from * width * 4; i < Math.min(to, image.height) * width * 4; i += 4) {
    for (let k = 0; k < 3; k++) data[i + k] = ((data[i + k] ?? 0) * (tint[k] ?? 255)) / 255;
  }
}

/** Light round a flame, in rings: it warms what is there. */
function glow(image: Bitmap, cx: number, cy: number, r: number, strength: number): void {
  for (let y = Math.floor(cy - r); y < cy + r; y++) {
    for (let x = Math.floor(cx - r); x < cx + r; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.25) / r;
      const step = Math.floor(Math.max(0, 1 - d) * 7) / 7;
      if (step > 0) blend(image, x, y, c('#ff9a3c'), step * strength);
    }
  }
}

function light(image: Bitmap, left: number, top: number, panes: Drawn['panes'], scale = 1): void {
  for (const [x, y, w, h] of panes) {
    const [x0, y0] = [Math.floor(left + x * scale), Math.floor(top + y * scale)];
    for (let j = 0; j < Math.max(1, Math.round(h * scale)); j++) {
      for (let i = 0; i < Math.max(1, Math.round(w * scale)); i++)
        blend(image, x0 + i, y0 + j, c('#ffd27a'), 1);
    }
  }
}

/** A row of cedars along the horizon, a gap in the middle if asked. */
function woodline(
  image: Bitmap,
  foot: number,
  seed: number,
  gap: number,
  half: boolean,
  season: Season = 'spring',
): void {
  const wood = [0, 1, 2, 3, 4].map((v) =>
    season === 'winter' ? snowed({ image: cedar(v, 'snow'), panes: [] }).image : cedar(v),
  );
  if (season === 'autumn') wood.push(cedar(1, 'larch'), cedar(4, 'larch'));
  const trees = half ? wood.map(far) : wood;
  const step = half ? 15 : 27;
  for (let i = 0; i * step < image.width + step * 2; i++) {
    const x = i * step + Math.round((hash(i, seed, 73) - 0.5) * step * 0.6) - step / 2;
    if (Math.abs(x - image.width / 2) < gap) continue;
    const tree = trees[Math.floor(hash(i, seed, 74) * trees.length)];
    if (tree !== undefined) stand(image, tree, x, foot + Math.floor(hash(i, seed, 75) * 5));
  }
}

/** Raked gravel that runs away from the eye: its lines draw apart as they come near. */
function raked(x: number, d: number): Rgb {
  const wave = Math.sin(x / 70) * 0.5 + noise(x, d, 120, 28) * 1.6;
  const at = Math.log(1 + d / 16) * 11 + wave;
  const thick = 1 / (1 + d / 16) / 1.4;
  const line = at - Math.floor(at);
  if (line < Math.max(0.12, thick)) return c(P.stone[3]);
  if (line < Math.max(0.2, thick * 2)) return c(P.white);
  return hash(x >> 1, d, 29) > 0.95 ? c(P.stone[3]) : c(P.hairSilver[2]);
}

/** Moss under the trees, needles on it, a path of bare earth worn down the middle. */
function forestFloor(x: number, d: number, season: Season): Rgb {
  const near = 0.35 + (d / 200) * 0.9;
  const u = (x - ARENA_ART.width / 2) / near + 1000;
  // Seen aslant, a patch is wider than it is deep.
  const v = Math.log(1 + d / 60) * 260;
  const path = Math.abs(x - ARENA_ART.width / 2 + Math.sin(d / 45) * 16) / (40 + d * 0.5);
  const edge = path + (noise(u, v, 26, 31) - 0.5) * 0.3 + (noise(u, v, 7, 37) - 0.5) * 0.12;
  const grain = noise(u, v, 34, 32) * 0.6 + noise(u, v, 11, 33) * 0.4;
  const fleck = hash(x >> 1, d, 34);
  if (season === 'winter') {
    // Trodden down the middle, whole on both sides.
    if (edge < 0.7) return c(grain > 0.62 ? P.earth[1] : grain > 0.36 ? P.snow[0] : P.snow[1]);
    if (edge < 0.94) return c(P.snow[grain > 0.5 ? 1 : 0]);
    return c(P.snow[fleck > 0.99 ? 3 : grain > 0.4 ? 2 : 1]);
  }
  if (edge < 0.86) {
    if (fleck > 0.985) return c(P.earth[0]);
    return c(P.earth[grain > 0.6 ? 2 : grain > 0.38 || edge < 0.7 ? 1 : 0]);
  }
  if (isDry(season))
    return c(
      fleck > 0.97 ? P.straw[2] : grain > 0.6 ? P.tea[1] : grain > 0.36 ? P.tea[0] : P.wood[0],
    );
  if (season === 'autumn') {
    // Moss under a bed of leaves.
    if (edge < 0.94) return c(P.tea[1]);
    if (hash(x >> 1, d >> 1, 38) > 0.95) return c(P.ginkgo[hash(x, d, 39) > 0.5 ? 1 : 2]);
    if (hash(x >> 1, d >> 1, 40) > 0.95) return c(P.autumn[hash(x, d, 39) > 0.5 ? 1 : 2]);
    return c(grain > 0.6 ? P.straw[1] : grain > 0.36 ? P.straw[0] : P.tea[1]);
  }
  if (edge < 0.94) return c(P.green[1]);
  if (fleck > 0.99) return c(P.meadow[2]);
  return c(grain > 0.6 ? P.meadow[1] : grain > 0.36 ? P.meadow[0] : P.green[1]);
}

/** The terraces: a bank of trodden earth down the middle, flooded fields and ripe rice either side. */
function terraces(x: number, d: number, meadow: Rgb, season: Season): Rgb {
  const winter = season === 'winter';
  const near = 0.35 + (d / 200) * 0.9;
  const across = (x - ARENA_ART.width / 2) / near;
  const deep = Math.log(1 + d / 34) * 100;
  const path = Math.abs(across) / 150 + (noise(across + 900, deep * 2, 26, 81) - 0.5) * 0.12;
  if (path < 0.86) {
    const grain = noise(across + 900, deep * 3, 30, 82) * 0.6 + noise(x, d, 9, 83) * 0.4;
    if (winter) return c(grain > 0.62 ? P.earth[2] : P.snow[grain > 0.36 ? 1 : 0]);
    if (hash(x >> 1, d, 84) > 0.985) return c(P.earth[3]);
    return c(P.earth[grain > 0.58 ? 3 : grain > 0.34 || path < 0.7 ? 2 : 1]);
  }
  if (path < 1.12) return meadow;
  const side = across < 0 ? 0 : 1;
  const row = Math.floor((deep + side * 26) / 62);
  const along = (deep + side * 26) / 62 - row;
  // Banks between the fields: a lip of grass, then wet mud.
  if (along < 0.1) return meadow;
  if (along < 0.15 || path < 1.16) return c(P.wood[1]);
  // Where the two fighters stand, the field is dry.
  const ripe = row % 3 === (side === 0 ? 1 : 0);
  if (winter) {
    // The rice is in; the flooded fields have frozen, and the snow lies on their ice.
    const lies = noise(across * 0.4 + 900, deep * 3, 30, 86);
    if (ripe) return c(P.snow[lies > 0.5 ? 2 : 1]);
    return lies > 0.55 ? c(P.snow[1]) : c(lies > 0.36 ? P.water[2] : P.sea[3]);
  }
  if (ripe) {
    const ear = hash(Math.floor(across / 3), Math.floor(d / Math.max(2, near * 6)), 85);
    if (ear > 0.72) return c(P.gold[0]);
    if (ear > 0.45) return c(P.gold[1]);
    return c(ear > 0.2 ? P.straw[2] : P.straw[0]);
  }
  if (isDry(season)) return driedMud(across + 900, deep * 2);
  const sky = noise(across * 0.4 + 900, deep * 3, 30, 86);
  if (along < 0.22) return c(P.sea[0]);
  if (
    hash(Math.floor(across / 9), Math.floor(deep / 7), 87) > 0.8 &&
    deep % 7 < 2 &&
    Math.abs(across) % 9 < 2
  )
    return c(P.straw[1]);
  return c(sky > 0.62 ? P.water[0] : sky > 0.38 ? P.sea[3] : P.sea[2]);
}

/** How far the sea comes down under the horizon, on the coast: its edge, and the wet sand after it. */
const TIDE = 26;
function shore(x: number, d: number, winter: boolean): Rgb {
  const near = 0.35 + (d / 200) * 0.9;
  const edge = TIDE + Math.sin(x / 74) * 5 + (noise(x, 0, 36, 140) - 0.5) * 10;
  if (d < edge - 9) return water(Math.floor(x / 0.5), Math.floor(d / 0.4), true);
  if (d < edge - 3) return c(P.water[hash(x >> 2, d, 141) > 0.4 ? 1 : 2]);
  if (d < edge) return c(P.white);
  if (d < edge + 6) return c(P.earth[1]);
  if (d < edge + 11) return c(P.earth[2]);
  const [u, v] = [Math.floor((x - ARENA_ART.width / 2) / near + 1000), Math.floor(d / near ** 1.1)];
  if (!winter) return sand(u, v);
  const lies = noise(u, v * 2, 40, 142) * 0.65 + noise(u, v * 2, 12, 143) * 0.35;
  return lies > 0.56 ? c(P.snow[2]) : lies > 0.42 || d < edge + 20 ? c(P.snow[0]) : c(P.snow[1]);
}

/** The same shore without a tide: the sea stopped far off, flat, and what it left has split. */
function bareShore(x: number, d: number): Rgb {
  const near = 0.35 + (d / 200) * 0.9;
  const edge = 12 + Math.sin(x / 74) * 3 + (noise(x, 0, 36, 140) - 0.5) * 6;
  if (d < edge) return stillWater(x * 2, d * 4);
  if (d < edge + 2) return c(P.washi[1]);
  const [u, v] = [Math.floor((x - ARENA_ART.width / 2) / near + 1000), Math.floor(d / near ** 1.1)];
  return d < 62 + (noise(x, 0, 50, 144) - 0.5) * 14 ? driedMud(u, v * 1.6) : sand(u, v);
}

/** The pass: the lake under its ice from bank to bank, then a slope of deep snow the wind has combed. */
const LAKE = 34;
function snowfield(x: number, d: number): Rgb {
  const near = 0.35 + (d / 200) * 0.9;
  const edge = LAKE + Math.sin(x / 90 + 1) * 5 + (noise(x, 0, 40, 430) - 0.5) * 9;
  const [u, v] = [Math.floor((x - ARENA_ART.width / 2) / near + 1000), Math.floor(d / near ** 1.1)];
  if (d < edge - 2) return ice(Math.floor(x / 0.6), Math.floor(d / 0.28));
  if (d < edge) return c(P.snow[3]);
  if (d < edge + 4) return c(P.snow[0]);
  // Long low waves, their lee in the shade.
  const wave = noise(u * 0.5, v * 2, 34, 431) * 0.7 + noise(u, v * 3, 9, 432) * 0.3;
  if (hash(x >> 1, d, 433) > 0.994) return c(P.white);
  return c(P.snow[wave > 0.68 ? 3 : wave > 0.38 ? 2 : 1]);
}

/** The same sea, gone out as far as one sees: its bed bare to the horizon, the moon in what is left of it. */
function bareBed(x: number, d: number): Rgb {
  if (d < 5) return d < 4 ? water(x * 2, d * 4, true) : c(P.white);
  const near = 0.35 + (d / 200) * 0.9;
  return seabed(
    Math.floor((x - ARENA_ART.width / 2) / near + 1000),
    Math.floor((d / near ** 1.1) * 1.4),
  );
}

/** The same bed a year and a half later, with no sea at all: plates of mud as far as one sees, salt in the hollows. */
function dryBed(x: number, d: number): Rgb {
  const near = 0.35 + (d / 200) * 0.9;
  const u = Math.floor((x - ARENA_ART.width / 2) / near + 1000);
  const v = Math.floor((d / near ** 1.1) * 1.4);
  // Too far to tell the plates apart.
  if (d < 7) return c(noise(x, 0, 24, 630) > 0.5 ? P.earth[0] : P.earth[1]);
  return noise(u, v * 1.6, 34, 631) > 0.7 ? c(P.washi[1]) : driedMud(u, v * 1.6, 30);
}

/** The academy's alley: slabs that narrow towards the great hall, grass either side. */
function alley(x: number, d: number, meadow: Rgb): Rgb {
  const { width } = ARENA_ART;
  const near = 0.35 + (d / 200) * 0.9;
  const across = (x - width / 2) / near;
  const HALF = 132;
  const side = Math.abs(across);
  if (side > HALF + 8) return meadow;
  if (side > HALF) return c(side > HALF + 6 ? P.stone[0] : P.stone[2]);
  const row = Math.log(1 + d / 30) * 8;
  const line = row - Math.floor(row);
  const slab = across / 44 + (Math.floor(row) % 2) * 0.5 + 100;
  const joint = slab - Math.floor(slab);
  if (line < Math.min(0.3, 0.9 / near / 9) || joint < 0.035) return c(P.paving[0]);
  const tone = hash(Math.floor(slab), Math.floor(row), 35);
  return c(P.paving[tone > 0.55 ? 2 : 1]);
}

/**
 * What stands in a place, drawn from the back to the front: a drawing, its middle, its foot
 * under the horizon. Where the wild creature stands, right of the middle, the ground stays clear.
 */
type Stands = readonly (readonly [x: number, art: Bitmap, foot: number])[];

/** What gives light at night there: the middle and the foot of a stone lantern. */
const LANTERNS: Readonly<Record<Place, readonly (readonly [x: number, foot: number])[]>> = {
  academy: [
    [196, 26],
    [444, 26],
  ],
  woods: [[438, 22]],
  fields: [],
  coast: [[438, 58]],
  strand: [],
  pass: [],
  valley: [
    [214, 20],
    [426, 20],
  ],
  lake: [],
  seabed: [],
  shrine: [
    [236, 16],
    [404, 16],
  ],
};

type Place =
  | 'academy'
  | 'woods'
  | 'fields'
  | 'coast'
  | 'strand'
  | 'shrine'
  | 'pass'
  | 'lake'
  | 'valley'
  | 'seabed';
const PLACES: Readonly<
  Record<
    Exclude<ArenaId, 'hall' | 'threshold' | 'whiteHill'>,
    readonly [place: Place, dark: boolean, season: Season]
  >
> = {
  academy: ['academy', false, 'spring'],
  academyNight: ['academy', true, 'spring'],
  academySummer: ['academy', false, 'summer'],
  academySummerNight: ['academy', true, 'summer'],
  academyAutumn: ['academy', false, 'autumn'],
  academyAutumnNight: ['academy', true, 'autumn'],
  woods: ['woods', false, 'spring'],
  woodsNight: ['woods', true, 'spring'],
  woodsAutumn: ['woods', false, 'autumn'],
  woodsAutumnNight: ['woods', true, 'autumn'],
  fields: ['fields', false, 'autumn'],
  fieldsNight: ['fields', true, 'autumn'],
  coast: ['coast', false, 'summer'],
  coastNight: ['coast', true, 'summer'],
  strand: ['strand', true, 'summer'],
  shrine: ['shrine', true, 'spring'],
  academyLate: ['academy', false, 'lateSpring'],
  academyLateNight: ['academy', true, 'lateSpring'],
  academyWinter: ['academy', false, 'winter'],
  academyWinterNight: ['academy', true, 'winter'],
  woodsWinter: ['woods', false, 'winter'],
  woodsWinterNight: ['woods', true, 'winter'],
  fieldsWinter: ['fields', false, 'winter'],
  fieldsWinterNight: ['fields', true, 'winter'],
  coastWinter: ['coast', false, 'winter'],
  coastWinterNight: ['coast', true, 'winter'],
  pass: ['pass', false, 'winter'],
  passNight: ['pass', true, 'winter'],
  lake: ['lake', true, 'winter'],
  valley: ['valley', false, 'spring'],
  valleyNight: ['valley', true, 'spring'],
  valleyLate: ['valley', false, 'lateSpring'],
  valleyLateNight: ['valley', true, 'lateSpring'],
  academyDry: ['academy', false, 'drought'],
  academyDryNight: ['academy', true, 'drought'],
  woodsDry: ['woods', false, 'drought'],
  woodsDryNight: ['woods', true, 'drought'],
  fieldsDry: ['fields', false, 'drought'],
  fieldsDryNight: ['fields', true, 'drought'],
  coastDry: ['coast', false, 'drought'],
  coastDryNight: ['coast', true, 'drought'],
  shrineDry: ['shrine', true, 'drought'],
  academyHeld: ['academy', false, 'heldAutumn'],
  academyHeldNight: ['academy', true, 'heldAutumn'],
  woodsHeld: ['woods', false, 'heldAutumn'],
  woodsHeldNight: ['woods', true, 'heldAutumn'],
  fieldsHeld: ['fields', false, 'heldAutumn'],
  fieldsHeldNight: ['fields', true, 'heldAutumn'],
  coastHeld: ['coast', false, 'heldAutumn'],
  coastHeldNight: ['coast', true, 'heldAutumn'],
  shrineHeld: ['shrine', true, 'heldAutumn'],
  seabed: ['seabed', false, 'drought'],
  seabedNight: ['seabed', true, 'drought'],
};

/** The harvest lanterns of the fields: their middle and their foot. */
const HARVEST = [
  [226, 18],
  [430, 24],
] as const;

/** The seasons' cherry trees: the winter's has lost its leaves. */
const cherry = (season: Season): Bitmap =>
  season === 'winter' ? bareTree(96, 92, 3) : sakura(false, season);

function standing(place: Place, season: Season): Stands {
  const autumn = season === 'autumn';
  const winter = season === 'winter';
  // In winter, a crust of snow on whatever stands there.
  const on = (image: Bitmap): Bitmap => (winter ? snowed({ image, panes: [] }).image : image);
  const dry = isDry(season);
  const shrub = on(
    bush(
      winter
        ? 'snow'
        : autumn
          ? 'bronze'
          : season === 'heldAutumn'
            ? 'held'
            : dry
              ? 'dry'
              : 'plain',
    ),
  );
  const azalea = winter
    ? shrub
    : season === 'summer'
      ? hydrangea('blue')
      : bush(autumn ? 'red' : season === 'heldAutumn' ? 'held' : dry ? 'dry' : 'azalea');
  const tree = winter ? bareTree(80, 84, 8) : maple(season === 'heldAutumn');
  if (place === 'shrine') {
    return [
      [320, torii(), 12],
      [6, cherry(season), 22],
      [634, cherry(season), 22],
    ];
  }
  if (place === 'valley') {
    // One torii after another, up between the cherry trees.
    return [
      [320, far(torii()), 4],
      [176, far(cherry(season)), 8],
      [268, far(cherry(season)), 3],
      [380, far(cherry(season)), 3],
      [470, far(cherry(season)), 8],
      [320, torii(), 22],
      [96, sakura(true, season === 'winter' ? 'spring' : season), 30],
      [560, sakura(true, season === 'winter' ? 'spring' : season), 24],
      [2, cherry(season), 52],
      [640, cherry(season), 56],
    ];
  }
  if (place === 'fields') {
    return [
      [92, far(on(fieldHut(winter))), 8],
      [150, on(scarecrow()), 40],
      [500, on(scarecrow()), 26],
      [20, tree, 18],
      [HARVEST[0][0], on(harvestLantern()), HARVEST[0][1]],
      [HARVEST[1][0], on(harvestLantern()), HARVEST[1][1]],
      [628, tree, 26],
    ];
  }
  if (place === 'coast') {
    return [
      [196, far(on(turnedBoat())), 40],
      [560, on(seaRock()), 34],
      [604, on(seaRock()), 52],
      [24, on(bentPine(false, winter)), 62],
      [110, on(driftwood()), 60],
      [622, on(bentPine(false, winter)), 84],
    ];
  }
  if (place === 'lake') {
    return [
      [214, far(icicleRock()), 4],
      [462, far(icicleRock()), 3],
      [96, nailStone(true), 34],
    ];
  }
  if (place === 'pass') {
    return [
      [214, far(icicleRock()), 12],
      [430, far(icicleRock()), 9],
      [236, snowPole(), 34],
      [40, icicleRock(), 46],
      [8, on(cedar(1, 'snow')), 40],
      [606, on(cedar(3, 'snow')), 26],
      [634, on(cedar(0, 'snow')), 44],
      [566, snowPole(), 60],
    ];
  }
  if (place === 'strand') {
    return [
      [226, far(on(seaRock())), 14],
      [118, on(seaRock()), 34],
      [30, on(seaRock()), 58],
      [590, on(seaRock()), 40],
      [626, on(driftwood()), 92],
    ];
  }
  if (place === 'seabed') {
    return [
      [250, far(on(kelp(0))), 6],
      [276, far(on(kelp(1))), 8],
      [404, far(on(wreck())), 10],
      [48, far(on(ribs())), 12],
      [150, on(kelp(1)), 26],
      [20, on(kelp(0)), 40],
      [612, on(kelp(0)), 30],
      [576, on(kelp(2)), 44],
      [92, on(anchor()), 60],
    ];
  }
  if (place === 'woods') {
    return [
      [30, on(bamboo(0)), 14],
      [52, on(bamboo(1)), 18],
      [8, on(bamboo(2)), 20],
      [226, shrub, 12],
      [206, on(ropedRock()), 20],
      [632, on(bamboo(1)), 18],
      [414, shrub, 12],
    ];
  }
  return [
    [84, tree, 14],
    [8, autumn ? ginkgo() : cherry(season), 22],
    [634, cherry(season), 22],
    [140, azalea, 18],
    [500, azalea, 18],
  ];
}

/** The great hall across the end of the alley, the school's wall on both sides. */
function schoolFront(land: Bitmap, horizon: number, winter: boolean): void {
  const wall = winter ? snowed({ image: gardenWall(0b1010), panes: [] }).image : gardenWall(0b1010);
  for (let x = 0; x < land.width; x += wall.width) stamp(land, wall, x, horizon + 6 - wall.height);
  const hall = winter ? snowed(greatHall(true)).image : greatHall().image;
  stand(land, hall, land.width / 2, horizon + 10);
}

/** How much sea shows over the line the ground starts at. */
const SEA_RISE = 30;

/** The great hall, the door open at the end of it: boards that run away from the eye, and the red carpet. */
function hallArt(): Bitmap {
  const { width, height, horizon } = ARENA_ART;
  const image = createBitmap(width, height);
  const mid = width / 2;
  const DADO = 44;
  fill(image, 0, horizon, (x, y) => {
    const up = horizon - y;
    const beam = (x - mid + 4000) % 128;
    if (up < 7) return c(P.wood[0]);
    if (beam < 9) return c(beam < 2 || beam > 7 ? P.wood[0] : P.wood[1]);
    if (up < DADO)
      return c((x + 3) % 16 === 0 ? P.wood[0] : hash(x >> 4, 3, 7) > 0.5 ? P.wood[1] : P.wood[2]);
    if (up < DADO + 7 || (up > 168 && up < 180)) return c(up % 7 === 1 ? P.wood[0] : P.wood[1]);
    if (up >= 180) return c(hash(x >> 2, y >> 2, 9) > 0.92 ? P.wood[0] : P.lines.wood);
    // Plaster, and the paper of the windows between two posts.
    const pane = beam > 30 && beam < 108 && up > 74 && up < 152;
    if (!pane) return c(hash(x >> 2, y >> 1, 5) > 0.9 ? P.washi[2] : P.washi[1]);
    const grid = (beam - 31) % 19 === 0 || (up - 75) % 19 === 0;
    return c(grid ? P.wood[1] : P.washi[0]);
  });
  fill(image, horizon, height, (x, y) => {
    const d = y - horizon;
    const near = 0.35 + (d / 200) * 0.9;
    const across = (x - mid) / near;
    const row = Math.log(1 + d / 30) * 7;
    const side = Math.abs(across);
    if (side < 104) {
      if (side > 94) return c(P.gold[side > 101 ? 2 : 1]);
      const at = [Math.floor((across + 1000) / 40), Math.floor(row * 0.8)] as const;
      const [u, v] = [((across + 1000) / 40) % 1, (row * 0.8) % 1];
      if (Math.abs(u - 0.5) + Math.abs(v - 0.5) < 0.13) return c(P.gold[0]);
      return c(hash(x >> 1, y >> 1, at[0] + at[1]) > 0.8 ? P.vermilion[0] : P.vermilion[1]);
    }
    const plank = Math.floor(row * 1.6);
    const joint = (across / 120 + hash(plank, 1, 4) + 100) % 1;
    if ((row * 1.6) % 1 < 0.08 || joint < 0.012) return c(P.wood[0]);
    return c(
      P.wood[hash(plank, Math.floor(across / 120 + hash(plank, 1, 4) + 100), 6) > 0.5 ? 2 : 1],
    );
  });
  for (const [x, art, up] of [
    [mid - 128 - 64, banner('flame'), 78],
    [mid + 128 + 64, banner('leaf'), 78],
    [mid - 256, banner('wave'), 78],
  ] as const)
    stand(image, art, x, horizon - up);
  stand(image, openDoor(), mid, horizon + 12);
  for (const x of [mid - 92, mid + 92]) stand(image, andon(), x, horizon + 14);
  chill(image, 0.2);
  for (const x of [mid - 92, mid + 92]) glow(image, x, horizon, 70, 0.3);
  return image;
}

/** The hill of dreams, behind the door (docs/year-7.md, step 11): white grass, and the moon shut in with her. */
function hillArt(): Bitmap {
  const { width, height, horizon } = ARENA_ART;
  const image = createBitmap(width, height);
  const mid = width / 2;
  const crest = (x: number): number =>
    horizon - 26 + Math.round(((x - mid) / 74) ** 2 * 1.5 + Math.sin(x / 31) * 2);
  fill(image, 0, height, (x, y) => bands(NIGHT_SKY, 1 - Math.max(0, horizon - y) / 270, x, y));
  stars(image, horizon - 30);
  moon(image, mid, horizon - 104, 62);
  fill(image, 0, height, (x, y) => {
    const d = y - crest(x);
    if (d < 0) return null;
    if (d < 2) return c(P.white);
    // The wind left it lying in long soft waves.
    const wave = noise(x, d * 3, 70, 41) + Math.sin(d / 17) * 0.08;
    return c(wave > 0.56 ? '#c3c9df' : wave > 0.44 ? '#b4bbd6' : '#a3abcb');
  });
  // Tufts, row after row towards the eye, each blade bent the same way.
  for (let d = 4; d < height - horizon + 40; d += 3 + d / 14) {
    const long = 3 + d / 11;
    for (
      let x = hash(Math.round(d), 1, 12) * 20;
      x < width;
      x += 9 + d / 7 + hash(x | 0, d | 0, 13) * 30
    )
      for (let blade = -2; blade <= 2; blade++) {
        const tall = long * (1 - Math.abs(blade) * 0.17);
        const tone = blade < 0 ? '#8792ba' : blade === 2 ? P.hairSilver[2] : P.white;
        for (let up = 0; up < tall; up++) {
          const at = Math.round(
            x + blade * (1 + d / 120) + (up / long) ** 2 * (long * 0.4 + blade),
          );
          const y = Math.round(crest(x) + d) - up;
          if (at >= 0 && at < width && y >= 0 && y < height) blend(image, at, y, c(tone), 1);
        }
      }
  }
  return image;
}

/** At the foot of the stairs: the same hill, through a round door in the rock. */
function thresholdArt(): Bitmap {
  const { width, height, horizon } = ARENA_ART;
  const image = hillArt();
  const mid = width / 2;
  const [cy, r] = [horizon - 92, 112];
  fill(image, 0, horizon, (x, y) => {
    const away = Math.hypot(x - mid, y - cy);
    if (away < r) return null;
    if (away < r + 3) return c(P.indigo[0]);
    if (away < r + 22) {
      const turn = ((Math.atan2(y - cy, x - mid) / Math.PI + 1) * 13) % 1;
      if (turn < 0.05 || away > r + 20) return c(P.indigo[0]);
      return c(
        away < r + 6 ? P.indigo[3] : hash(x >> 1, y >> 1, 3) > 0.85 ? '#35407a' : P.indigo[2],
      );
    }
    const row = Math.floor(y / 26);
    const along = x + row * 29 + Math.floor(hash(row, 2, 3) * 40);
    if (y % 26 < 2 || along % 58 < 2) return c(P.indigo[0]);
    if (y % 26 < 4) return c('#35407a');
    return c(hash((along / 58) | 0, row, 8) > 0.55 ? P.indigo[1] : '#232950');
  });
  fill(image, horizon, height, (x, y) => {
    const d = y - horizon;
    const near = 0.35 + (d / 200) * 0.9;
    const across = (x - mid) / near;
    const row = Math.log(1 + d / 30) * 4;
    const slab = Math.floor(row);
    const along = across / 96 + (slab % 2) / 2 + 100;
    if (row % 1 < 0.05 || along % 1 < 0.02) return c(P.indigo[0]);
    // What the moon lays on the floor.
    const lit = Math.abs(across) < 150 - d * 0.2;
    const tone = hash(slab, Math.floor(along), 6) > 0.5;
    if (lit) return c(tone ? P.indigo[3] : '#5263a4');
    return c(tone ? P.indigo[2] : '#34407c');
  });
  return image;
}

export function arenaArt(kind: ArenaId): Bitmap {
  if (kind === 'hall') return hallArt();
  if (kind === 'threshold') return thresholdArt();
  if (kind === 'whiteHill') return hillArt();
  return placeArt(...PLACES[kind]);
}

/** Where the moon hangs over a place, and how large. */
const MOON = { x: 448, up: 178, r: 30 } as const;

/** What the title changes of a night: no moon in the sky, or one lost in a cloud over a school gone dark. */
type Night = 'moonless' | 'stayed';

function placeArt(place: Place, dark: boolean, season: Season, night?: Night): Bitmap {
  const autumn = season === 'autumn';
  const winter = season === 'winter';
  const rain = season === 'lateSpring';
  const dry = isDry(season);
  const { width, height, horizon } = ARENA_ART;
  const image = createBitmap(width, height);
  fill(image, 0, horizon, (x, y) => {
    const clear = dark ? NIGHT_SKY : winter ? SNOW_SKY : DAY_SKY;
    const sky = rain ? (dark ? RAIN_NIGHT : RAIN_SKY) : clear;
    const away = Math.hypot((x - MOON.x) / 170, (y - horizon + MOON.up) / 60);
    // Behind a cloud that will not go away.
    const veil = night === 'stayed' ? Math.max(0, 0.5 - away * 0.5) : 0;
    const cloud = clouds(x, y, horizon - 120, dark ? 80 : 84) + veil;
    const hidden = Math.hypot(x - MOON.x, y - horizon + MOON.up) < MOON.r * 1.5;
    if (veil > 0.34 && cloud > 0.3 && hidden) return c('#5a68a4');
    // Rain clouds hang lower and darker than the sky they fill.
    if (rain && cloud > -0.12)
      return c(dark ? (cloud > 0 ? '#141726' : '#1a1e30') : cloud > 0 ? '#56616b' : '#68737b');
    if (cloud > 0 && dark) return c(cloud > 0.07 ? '#3d4a8a' : '#2f3a70');
    if (cloud > 0) return c(cloud > 0.05 ? P.white : '#dcf0f0');
    return bands(sky, 1 - (horizon - y) / 270, x, y);
  });
  if (dark && !rain) {
    stars(image, horizon - 60);
    // Behind the hall's roof or the trees, it would be lost: higher there, off the middle.
    // No moon rises on the dry summer (docs/year-6.md).
    if (dry) stars(image, horizon - 20);
    else if (place === 'shrine') moon(image, width / 2, horizon - 96, 34);
    else if (night === undefined) moon(image, MOON.x, horizon - MOON.up, MOON.r);
  }
  // Off the coast, there is only the sea, and far away a cape.
  const sea = place === 'coast' || place === 'strand';
  // From the pass, the peaks are near.
  const open = sea ? 0.4 : place === 'pass' || place === 'lake' ? 1.75 : 1;
  mountains(
    image,
    horizon - (sea ? SEA_RISE : 0),
    84 * open,
    120,
    90,
    dark
      ? ['#2a3160', winter ? '#7f8cc0' : '#34407c', '#252b56']
      : winter
        ? ['#b9c9d8', '#eef3f8', '#c9d6e2']
        : rain
          ? ['#7f8c90', '#8a979a', '#8d9997']
          : ['#7fb0b8', '#96c4c4', '#8fbfb0'],
  );
  if (!sea)
    mountains(
      image,
      horizon,
      48,
      90,
      94,
      dark
        ? ['#1f2a4c', '#26345a', '#1b2444']
        : autumn
          ? ['#b07a4a', '#c99a5c', '#a87848']
          : winter
            ? ['#93a9b4', '#dfe8ef', '#a5b8c2']
            : rain
              ? ['#566f66', '#62796d', '#5d736b']
              : dry
                ? ['#8d9465', '#a3a673', '#878c5e']
                : ['#5f9a7a', '#74ad84', '#5a9470'],
    );

  // What is near on its own layer: night falls on it alone, the sky keeps its own.
  const land = createBitmap(width, height);
  if (place === 'woods') {
    // The wood climbs behind: rows of cedars, each higher than the one before it.
    for (const [up, seed] of [
      [74, 10],
      [60, 11],
      [46, 12],
      [32, 13],
      [16, 14],
    ] as const)
      woodline(land, horizon - up, seed, 0, true, season);
  }
  if (sea)
    fill(land, horizon - SEA_RISE, horizon, (x, y) =>
      y === horizon - SEA_RISE
        ? c(P.water[1])
        : dry
          ? stillWater(x * 2, y * 4)
          : water(x * 2, y * 4, true),
    );
  else if (place !== 'pass' && place !== 'lake' && place !== 'seabed')
    woodline(land, horizon + 2, 1, 0, true, season);
  fill(land, horizon, height, (x, y) => {
    // The ground runs away from the eye: its grain widens as it comes near.
    const d = y - horizon;
    const near = 0.35 + (d / 200) * 0.9;
    const u = Math.floor((x - width / 2) / near + 1000);
    const v = Math.floor(d / near ** 1.1 + 40);
    if (place === 'shrine') return raked(x, d);
    if (place === 'coast') return dry ? bareShore(x, d) : shore(x, d, winter);
    if (place === 'strand') return bareBed(x, d);
    if (place === 'seabed') return dryBed(x, d);
    if (place === 'pass') return snowfield(x, d);
    if (place === 'lake') return ice(u, Math.floor(v * 1.7));
    if (place === 'fields') return terraces(x, d, grass(u, v, season), season);
    return place === 'woods' || place === 'valley'
      ? forestFloor(x, d, season)
      : alley(x, d, grass(u, v, season));
  });
  if (place === 'academy') schoolFront(land, horizon, winter);
  if (place === 'woods') {
    woodline(land, horizon - 14, 5, 40, false, season);
    woodline(land, horizon + 4, 4, 66, false, season);
  }
  if (place === 'shrine') woodline(land, horizon + 8, 3, 104, false);
  for (const [x, art, foot] of standing(place, season)) stand(land, art, x, horizon + foot);
  for (const [x, foot] of LANTERNS[place])
    stand(
      land,
      winter ? snowed({ image: stoneLantern(), panes: [] }).image : stoneLantern(),
      x,
      horizon + foot,
    );
  if (place === 'academy' || place === 'woods') growth(land, place, season);
  if (season === 'heldAutumn') {
    chill(land, 0.42);
    // The sky of the day is as cold as the ground, and its clouds do not move.
    if (!dark) chill(image, 0.55);
  }
  if (dark) nightfall(land, 0, height, dry ? '#434a88' : undefined);
  stamp(image, land, 0, 0);
  if (night === 'stayed') oneWindow(image);
  else if (dark) nightLights(image, place, season);
  return image;
}

/** The cold of year 7 lies on everything but the leaves, dark red; `share` of it. */
function chill(image: Bitmap, share: number): void {
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const color: Rgb = [data[i] ?? 0, data[i + 1] ?? 0, data[i + 2] ?? 0];
    const leaf = color[0] > color[1] * 1.9 && color[0] < 145;
    if (data[i + 3] === 0 || leaf) continue;
    COLD.forEach((to, k) => (data[i + k] = Math.round((color[k] ?? 0) * (1 - share) + to * share)));
  }
}

/** Flowers and tufts scattered over the ground, off the path. */
function growth(land: Bitmap, place: 'academy' | 'woods', season: Season): void {
  const { width, horizon } = ARENA_ART;
  const autumn = season === 'autumn' || isDry(season);
  const kinds = isDry(season)
    ? (['bronzeFern', 'bronzeFern', 'bronzeFern'] as const)
    : autumn
      ? (['bronzeFern', place === 'woods' ? 'bronzeFern' : 'mum', 'spiderlily'] as const)
      : place === 'woods'
        ? (['fern', 'fern', 'spiderlily'] as const)
        : (['daisy', 'bellflower', 'fern'] as const);
  for (let i = 0; i < 34; i++) {
    const d = 44 + Math.floor(hash(i, 2, 76) * 200);
    const x = hash(i, 1, 76) * width;
    // The path widens as it comes near: nothing grows on it.
    const path = place === 'woods' ? 40 + d * 0.5 : 142 * (0.35 + (d / 200) * 0.9);
    if (Math.abs(x - width / 2) < path + 14) continue;
    const art =
      season === 'winter'
        ? tuft()
        : i % 4 === 0
          ? reeds(i, autumn ? 'susuki' : 'grass')
          : flowers(kinds[i % 3] ?? 'fern');
    if (season === 'winter' && i % 3 > 0) continue;
    stand(land, art, x, horizon + d);
  }
}

/** The whole school is dark but for one window, for whoever listens under it. */
function oneWindow(image: Bitmap): void {
  const { width, horizon } = ARENA_ART;
  const { image: hall, panes } = greatHall();
  const [pane] = panes;
  if (pane === undefined) return;
  const [left, top] = [Math.round((width - hall.width) / 2), horizon + 10 - hall.height];
  glow(image, left + pane[0] + pane[2] / 2, top + pane[1] + pane[3] / 2, 46, 0.55);
  light(image, left, top, [pane]);
}

/** The lanterns lit, the hall's windows, and fireflies where there is grass. */
function nightLights(image: Bitmap, place: Place, season: Season): void {
  const winter = season === 'winter';
  const { width, horizon } = ARENA_ART;
  if (place === 'academy') {
    const { image: hall, panes } = greatHall();
    glow(image, width / 2, horizon - 24, 120, 0.3);
    light(image, Math.round(width / 2 - hall.width / 2), horizon + 10 - hall.height, panes);
  }
  const { width: w, height: h } = stoneLantern();
  for (const [x, foot] of LANTERNS[place]) {
    glow(image, x, horizon + foot - 24, 62, 0.55);
    light(image, Math.round(x - w / 2), horizon + foot - h, STONE_LANTERN_PANES);
  }
  if (place === 'fields') {
    const { width: lw, height: lh } = harvestLantern();
    for (const [x, foot] of HARVEST) {
      glow(image, x, horizon + foot - 36, 66, 0.55);
      light(image, Math.round(x - lw / 2), horizon + foot - lh, HARVEST_LANTERN_PANES);
    }
    // The same moon in every field, but under the ice, or where there is no water, and no moon.
    if (winter || isDry(season)) return;
    for (const [x, d, r] of [
      [548, 30, 7],
      [60, 16, 6],
      [604, 96, 15],
      [72, 142, 18],
    ] as const) {
      for (let y = -r; y <= r; y++) {
        const half = Math.sqrt(Math.max(0, 1 - (y / r) ** 2)) * r * 1.5;
        if ((y + r) % 5 === 3) continue;
        const pull = Math.round((hash(y, r, 88) - 0.5) * r * 0.5);
        for (let i = -Math.floor(half); i <= half; i++)
          blend(image, x + i + pull, horizon + d + Math.round(y * 0.7), c(P.gold[0]), 0.8);
      }
    }
  }
  // No firefly comes out in the cold, in the rain, nor in the drought.
  if (
    winter ||
    season === 'lateSpring' ||
    isDry(season) ||
    place === 'shrine' ||
    place === 'coast' ||
    place === 'strand' ||
    place === 'seabed'
  )
    return;
  for (let i = 0; i < 24; i++) {
    const [x, y] = [
      Math.floor(hash(i, 5, 77) * width),
      horizon - 14 + Math.floor(hash(i, 6, 77) * 150),
    ];
    glow(image, x, y, 5, 0.5);
    blend(image, x, y, c('#f6f0a0'), 1);
  }
}

/** The door of a hut, lit from inside. */
const HUT_PANES: Drawn['panes'] = [[48, 80, 20, 18]];

/** She who was behind the door, on the face of the moon: one looks for her, and there she is. */
function hareOn(image: Bitmap, cx: number, cy: number, r: number): void {
  const at = (x: number, y: number): boolean => {
    const inside = (ox: number, oy: number, rx: number, ry: number): boolean =>
      ((x - ox) / rx) ** 2 + ((y - oy) / ry) ** 2 < 1;
    return (
      inside(0.12, 0.3, 0.36, 0.26) ||
      inside(-0.28, 0.02, 0.19, 0.17) ||
      inside(-0.1, -0.34, 0.09, 0.3) ||
      inside(0.12, -0.28, 0.1, 0.3)
    );
  };
  for (let y = -r; y < r; y++)
    for (let x = -r; x < r; x++)
      if (at(x / r, y / r)) blend(image, cx + x, cy + y, c(P.gold[1]), 0.6);
}

/** Behind the title: the school's court at night, or the island seen from the sea. */
export function titleArt(look: TitleLook): Bitmap {
  if (look === 'arrival' || look === 'freed') return seaArt(look === 'freed');
  const { width, height, court } = TITLE_ART;
  const whole = placeArt('academy', true, 'spring', look === 'first' ? undefined : look);
  const image = createBitmap(width, height);
  blit(image, whole, 0, 0, { x: 0, y: court, width, height });
  return image;
}

/**
 * The boat comes in at night, the academy lit on its island, a gate standing in
 * the sea; or, `after` the end, the beach where they build again, and the moon back.
 */
function seaArt(after: boolean): Bitmap {
  const { width, height, sea, gate, ship, shore: island, beach } = TITLE_ART;
  const m = after ? TITLE_ART.moonBack : TITLE_ART.moon;
  const image = createBitmap(width, height);
  fill(image, 0, sea, (x, y) => {
    const cloud = clouds(x, y, sea - 80, 80);
    if (cloud > 0) return c(cloud > 0.07 ? '#3d4a8a' : '#2c356a');
    return bands(NIGHT_SKY, y / sea, x, y);
  });
  stars(image, sea - 40);
  moon(image, m.x, m.y, m.r);
  if (after) hareOn(image, m.x, m.y, m.r);
  mountains(image, sea, 58, 130, 97, ['#2a3160', '#34407c', '#252b56']);

  // The island on its own layer: night falls on it alone.
  const land = createBitmap(width, height);
  const top = (x: number): number => {
    const t = (x - island.x) / island.half;
    return Math.abs(t) >= 1 ? sea + 1 : sea - island.rise * (1 - t ** 4) - noise(x, 0, 26, 98) * 7;
  };
  fill(land, 0, sea + 2, (x, y) => {
    const t = top(x);
    if (y < t) return null;
    return y - t < 7 + noise(x, 0, 9, 99) * 6
      ? c(P.meadow[1])
      : c(noise(x, y, 8, 100) > 0.5 ? P.stone[2] : P.stone[1]);
  });
  const school = [
    { art: greatHall(), x: island.x + 4, foot: sea - island.rise + 10 },
    { art: dormitory(), x: island.x - 116, foot: sea - island.rise + 14 },
    { art: classrooms(), x: island.x + 122, foot: sea - island.rise + 14 },
  ];
  // Fallen with the hill: they build again, elsewhere, smaller.
  const houses = after
    ? [
        {
          art: { image: fieldHut(), panes: HUT_PANES },
          x: island.x + 34,
          foot: sea - island.rise + 15,
        },
        {
          art: { image: fieldHut(), panes: HUT_PANES },
          x: island.x + 78,
          foot: sea - island.rise + 13,
        },
      ]
    : school;
  const trees = [0, 1, 2, 3, 4].map((v) => far(cedar(v)));
  const plant = (i: number, x: number, foot: number): void => {
    const pink = hash(i, 8, 101) > 0.86;
    stand(land, pink ? far(sakura(false)) : (trees[i % trees.length] ?? far(maple())), x, foot);
  };
  for (let i = 0; i < 60; i++) {
    const x = island.x + (hash(i, 7, 101) * 2 - 1) * island.half * 0.93;
    plant(i, x, Math.round(top(x)) + 6);
  }
  for (const { art, x, foot } of houses) stand(land, far(art.image), x, foot);
  for (let i = 60; i < 84; i++) {
    const x = island.x + (hash(i, 7, 101) * 2 - 1) * island.half * 0.95;
    const foot = Math.round(top(x)) + 16;
    if (houses.some((h) => Math.abs(h.x - x) < 26)) continue;
    plant(i, x, foot);
  }
  nightfall(land, 0, height);
  stamp(image, land, 0, 0);
  for (const { art, x, foot } of houses) {
    glow(image, x, foot - 22, 54, 0.32);
    light(
      image,
      Math.round(x - art.image.width / 4),
      foot - (art.image.height >> 1),
      art.panes,
      0.5,
    );
  }

  const shoreline = createBitmap(width, sea);
  shoreline.data.set(image.data.subarray(0, width * sea * 4));
  fill(image, sea, height, (x, y) => {
    // The sea gives the sky and the shore back, broken by its swell.
    const d = y - sea;
    const sway = Math.round((noise(x * 0.4, y * 5, 9, 102) - 0.5) * (4 + d * 0.16));
    const from =
      (Math.max(0, sea - 1 - Math.round(d * 1.15)) * width +
        Math.max(0, Math.min(width - 1, x + sway))) *
      4;
    const seen: Rgb = [
      shoreline.data[from] ?? 0,
      shoreline.data[from + 1] ?? 0,
      shoreline.data[from + 2] ?? 0,
    ];
    const own = water(x, Math.round(y * 1.4), true);
    const k = 0.5 - Math.min(0.3, d / 420);
    const deep: Rgb = [own[0] * 0.42, own[1] * 0.46, own[2] * 0.72];
    return [
      Math.round(deep[0] * (1 - k) + seen[0] * k),
      Math.round(deep[1] * (1 - k) + seen[1] * k),
      Math.round(deep[2] * (1 - k) + seen[2] * k),
    ];
  });
  // The moon's road on the water.
  for (let y = sea + 2; y < height; y += 3) {
    const spread = 9 + (y - sea) * 0.24;
    for (let i = 0; i < 4; i++) {
      const x = m.x + (hash(i, y, 103) * 2 - 1) * spread;
      const long = 4 + hash(i, y, 104) * 14;
      for (let dx = 0; dx < long; dx++)
        blend(image, Math.floor(x + dx - long / 2), y, c(P.gold[0]), 0.62);
    }
  }
  for (const { art, x, foot, panes } of [
    { art: torii(), x: gate.x, foot: gate.y, panes: [] },
    // Ren took it.
    ...(after ? [] : [{ art: boat(), x: ship.x, foot: ship.y, panes: BOAT_PANES }]),
  ]) {
    const layer = createBitmap(art.width, art.height);
    stamp(layer, art, 0, 0);
    nightfall(layer, 0, layer.height);
    const left = Math.round(x - art.width / 2);
    reflect(image, layer, left, foot);
    stamp(image, layer, left, foot - art.height);
    light(image, left, foot - art.height, panes);
    for (const [px, py] of panes) glow(image, left + px + 3, foot - art.height + py + 3, 46, 0.5);
    for (let dx = -4; dx < art.width + 4; dx++)
      if (hash(dx >> 2, x, 105) > 0.4)
        blend(image, left + dx, foot + (dx % 9 === 0 ? 1 : 0), c(P.indigo[3]), 0.5);
  }
  if (after) {
    // The beach, for those who come back to it.
    const sandy = createBitmap(width, height);
    fill(sandy, beach, height, (x, y) => {
      const edge = beach + 8 + Math.sin(x / 74) * 4 + (noise(x, 0, 36, 140) - 0.5) * 8;
      if (y < edge - 3) return null;
      if (y < edge) return c(P.white);
      if (y < edge + 6) return c(P.earth[1]);
      return y < edge + 10 ? c(P.earth[2]) : sand(x, y * 2);
    });
    nightfall(sandy, 0, height);
    stamp(image, sandy, 0, 0);
  }
  return image;
}

/** A drawing upside down in the water under it, fading, cut by the waves. */
function reflect(image: Bitmap, art: Bitmap, left: number, foot: number): void {
  for (let d = 0; d < Math.min(70, art.height); d++) {
    if (hash(d >> 1, 1, 106) > 0.72) continue;
    const sway = Math.round(Math.sin(d * 0.9) * (1 + d * 0.05));
    for (let x = 0; x < art.width; x++) {
      const at = ((art.height - 1 - Math.floor(d * 1.3)) * art.width + x) * 4;
      if ((art.data[at + 3] ?? 0) === 0) continue;
      blend(
        image,
        left + x + sway,
        foot + d,
        [art.data[at] ?? 0, art.data[at + 1] ?? 0, art.data[at + 2] ?? 0],
        0.5 * (1 - d / 74),
      );
    }
  }
}
