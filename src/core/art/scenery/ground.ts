/**
 * The ground of a whole zone, drawn in one piece from its plan (#235): paths
 * with soft edges, paving, raked gravel, water. No tile repeats, so no grid shows.
 */
import { ART_PALETTE as P } from '../../../../data/palette';
import { TILE } from '../../scale';
import type { Scenery, Terrain } from '../../world/scenery';
import { hash, noise } from '../noise';
import { createBitmap, parseHex, type Bitmap, type Rgb } from '../pixels';
import { ramp, type Ramp } from '../sculpt';

const c = parseHex;
const MEADOW = ramp(...P.meadow);
const EARTH = ramp(...P.earth);
const PAVING = ramp(...P.paving);
const SEA = ramp(...P.sea);
const GRAVEL = ramp(P.stone[3], P.hairSilver[2], P.washi[0]);
const MOSS = ramp(P.green[1], P.meadow[0], P.meadow[1]);
const FLOOR = ramp(P.cedar[1], P.cedar[2], P.green[1], P.meadow[0]);
const WOOD = ramp(...P.wood);

const at = (colors: Ramp, i: number): Rgb =>
  colors[Math.max(0, Math.min(colors.length - 1, Math.floor(i)))] ?? [0, 0, 0];

/** Edges that are built, not worn: they stay straight. */
const BUILT: ReadonlySet<Terrain> = new Set<Terrain>(['sea', 'quayWall', 'pier', 'wall', 'gravel']);
/** What the grass covers at its edges. */
const TURF: ReadonlySet<Terrain> = new Set<Terrain>([
  'grass',
  'tallGrass',
  'forest',
  'bamboo',
  'wall',
  'moss',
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

function grass(x: number, y: number): Rgb {
  // Broad patches of light and shade, then blades: short strokes that lean the same way.
  const patch = noise(x, y, 46, 1) * 0.65 + noise(x, y, 17, 2) * 0.35;
  const base = patch < 0.4 ? 1 : 2;
  const blade = hash(Math.floor((x + Math.floor(y / 3)) / 2), Math.floor(y / 4), 4);
  if (blade > 0.93) return at(MEADOW, base + 1);
  if (blade < 0.075) return at(MEADOW, base - 1);
  return at(MEADOW, base);
}

function earth(x: number, y: number): Rgb {
  const worn = noise(x, y, 30, 8) * 0.6 + noise(x, y, 9, 9) * 0.4;
  const grain = hash(x >> 1, y >> 1, 10);
  if (grain > 0.985) return at(EARTH, 0);
  if (grain > 0.965) return at(EARTH, 3);
  return at(EARTH, worn > 0.56 ? 2 : worn > 0.36 ? 1.9 : 1);
}

/** Calm water: broad bands of light, and short crests that lie flat. */
function water(x: number, y: number, deep: boolean): Rgb {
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

function surface(kind: Terrain, x: number, y: number): Rgb {
  switch (kind) {
    case 'grass':
    case 'tallGrass':
    case 'wall':
      return grass(x, y);
    case 'forest':
    case 'bamboo': {
      const n = noise(x, y, 11, 21) * 0.6 + hash(x >> 1, y >> 1, 22) * 0.4;
      return hash(x >> 2, y, 23) > 0.985 ? c(P.wood[1]) : at(FLOOR, n * 4);
    }
    case 'moss':
      return at(MOSS, (noise(x, y, 8, 24) * 0.7 + hash(x >> 1, y >> 1, 25) * 0.3) * 3);
    case 'earth':
      return earth(x, y);
    case 'paving': {
      const stone = slab(x, y);
      if (stone.joint) return hash(x >> 2, y >> 2, 26) > 0.72 ? c(P.meadow[0]) : at(PAVING, 0);
      if (stone.lit) return at(PAVING, 3);
      return hash(x >> 1, y, 27) > 0.965
        ? at(PAVING, 1)
        : at(PAVING, stone.id < 0.24 ? 1.5 : stone.id > 0.82 ? 2.6 : 2);
    }
    case 'gravel': {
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
    case 'pond':
      return water(x, y, false);
    case 'sea':
      return water(x, y, true);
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

/** Darkens towards the night blue: shadows are never grey (docs/art-direction.md). */
function shaded([r, g, b]: Rgb, k: number): Rgb {
  const [nr, ng, nb] = c(P.indigo[0]);
  return [Math.round(r + (nr - r) * k), Math.round(g + (ng - g) * k), Math.round(b + (nb - b) * k)];
}

export function groundImage(scenery: Scenery): Bitmap {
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
      // Worn edges wander: the place asked for moves by a few px.
      const dx = (noise(x, y, 22, 40) - 0.5) * 20 + (noise(x, y, 5, 41) - 0.5) * 5;
      const dy = (noise(x, y, 22, 42) - 0.5) * 20 + (noise(x, y, 5, 43) - 0.5) * 5;
      const near = scenery.terrain(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE));
      kinds[y * width + x] = BUILT.has(near) ? straight : near;
    }
  }
  const kindAt = (x: number, y: number): Terrain =>
    kinds[Math.max(0, Math.min(height - 1, y)) * width + Math.max(0, Math.min(width - 1, x))] ??
    'grass';

  const image = createBitmap(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const kind = kindAt(x, y);
      let color = surface(kind, x, y);
      const turf = TURF.has(kind);
      if (!turf && kind !== 'sea' && kind !== 'pier' && kind !== 'quayWall') {
        // Blades lean over what they edge, and throw a line of shadow on it.
        const blade = 1 + Math.floor(hash(x >> 1, 0, 44) * 4);
        if (TURF.has(kindAt(x, y - blade)) || TURF.has(kindAt(x, y + (blade >> 1))))
          color = at(MEADOW, hash(x, y, 45) > 0.6 ? 1 : 0);
        else if (TURF.has(kindAt(x, y - blade - 3)) || TURF.has(kindAt(x - 3, y)))
          color = shaded(color, 0.22);
      }
      if (kind === 'pond') {
        const bank = [2, 5, 8].findIndex((d) =>
          [
            [d, 0],
            [-d, 0],
            [0, d],
            [0, -d],
          ].some(([ox = 0, oy = 0]) => kindAt(x + ox, y + oy) !== 'pond'),
        );
        // A ring of stones, then foam-pale shallows.
        if (bank === 0 || bank === 1)
          color =
            hash(Math.floor(x / 9), Math.floor(y / 7), 46) > 0.5
              ? at(PAVING, bank === 0 ? 1 : 2.4)
              : at(PAVING, bank === 0 ? 0 : 1);
        else if (bank === 2) color = shaded(c(P.sea[1]), 0.2);
      }
      if (kind === 'sea') {
        const up = (d: number): Terrain => kindAt(x, y - d);
        if (up(5) === 'quayWall')
          color = hash(x >> 2, y >> 1, 47) > 0.45 ? c(P.water[2]) : c(P.water[1]);
        else if (up(16) === 'quayWall') color = shaded(color, 0.35);
        // The pier's shadow, its posts.
        if (kindAt(x - 9, y) === 'pier') color = shaded(color, 0.4);
        if ((kindAt(x - 5, y) === 'pier' || kindAt(x + 5, y) === 'pier') && y % TILE < 14)
          color = y % TILE < 3 ? at(WOOD, 2) : at(WOOD, 1);
      }
      image.data.set([...color, 255], (y * width + x) * 4);
    }
  }
  castShadows(image, scenery);
  return image;
}

/** What stands throws a soft shadow at its foot, away from the light. */
function castShadows(image: Bitmap, scenery: Scenery): void {
  const { width, height, data } = image;
  const dark = new Uint8Array(width * height);
  for (const p of scenery.placed) {
    if (p.depth === 0 || p.frame.startsWith('reeds') || p.frame === 'boat') continue;
    const foot = p.y + p.height;
    const wide = Math.min(p.width * 0.42, p.width > 130 ? p.width * 0.41 : 40);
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
