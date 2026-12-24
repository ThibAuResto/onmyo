/**
 * Ground tiles drawn in code (spike #12, GAME_DESIGN.md §9.2): grass, a dirt path and a stone wall.
 *
 * Each material is one seamless 64×64 texture, cut into a period of 4×4 tiles: the tile at map cell
 * (x, y) is the texture's cell (x mod 4, y mod 4), so the pattern only repeats every 4 tiles and a
 * stone crossing a tile edge goes on whole in the next tile. Same seed, same pixels, on every machine.
 * Overlays add what depends on neighbors: grass growing over the path's edges, the wall's top.
 * Idea taken from the cobbles of sofianedjerbi/megastructure-demo (pavement.js); no code copied.
 */
import { SPIKE_PALETTE } from '../../../data/palette';
import { seeded } from '../random';
import { blit, type Bitmap, createBitmap, parseHex, resizeNearest, type Rgb } from './pixels';

export const TILE = 16;

/** How many times larger the tileset is written, to fill the game's 32 px grid (ADR 0010). */
export const ART_SCALE = 2;
/** Tiles before a texture repeats, each way. */
export const PERIOD = 4;
const SPAN = TILE * PERIOD;

/** A color of the palette: anything else, or a palette change that drops it, fails to compile. */
type PaletteHex = (typeof SPIKE_PALETTE)[number];
const color = (hex: PaletteHex): Rgb => parseHex(hex);

/** Colors used, by role. */
export const COLORS = {
  grass: color('#3e8948'),
  grassLight: color('#63c74d'),
  grassDark: color('#265c42'),
  flower: color('#fee761'),
  petal: color('#ffffff'),
  dirt: color('#c28569'),
  dirtLight: color('#e8b796'),
  dirtDark: color('#b86f50'),
  dirtShadow: color('#733e39'),
  stone: color('#8b9bb4'),
  stoneAlt: color('#5a6988'),
  stoneLight: color('#c0cbdc'),
  stoneShadow: color('#3a4466'),
  mortar: color('#181425'),
  lanternLight: color('#fee761'),
  flame: color('#feae34'),
  sea: color('#124e89'),
  seaLight: color('#0099db'),
  seaDark: color('#262b44'),
  foam: color('#c0cbdc'),
  plank: color('#b86f50'),
  plankLight: color('#e4a672'),
  sail: color('#ead4aa'),
} as const;

/** Small seeded generator: returns integers in [0, n). */
export function dice(seed: number): (n: number) => number {
  const random = seeded(seed);
  return (n) => Math.floor(random() * n);
}

/** Sets a pixel, wrapping around the edges: what leaves one side comes back on the other. */
function plot(image: Bitmap, x: number, y: number, rgb: Rgb): void {
  const wx = ((x % image.width) + image.width) % image.width;
  const wy = ((y % image.height) + image.height) % image.height;
  image.data.set([rgb[0], rgb[1], rgb[2], 255], (wy * image.width + wx) * 4);
}

function filled(width: number, height: number, rgb: Rgb): Bitmap {
  const image = createBitmap(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) plot(image, x, y, rgb);
  return image;
}

export function grassTexture(seed = 1): Bitmap {
  const roll = dice(seed);
  const image = filled(SPAN, SPAN, COLORS.grass);
  // Tufts: a little "v" of dark blades with a light tip.
  for (let k = 0; k < 70; k++) {
    const x = roll(SPAN);
    const y = roll(SPAN);
    plot(image, x, y + 1, COLORS.grassDark);
    plot(image, x + 2, y + 1, COLORS.grassDark);
    plot(image, x + 1, y + 2, COLORS.grassDark);
    if (roll(2) === 0) plot(image, x + 1, y + 1, COLORS.grassLight);
  }
  // Loose light blades.
  for (let k = 0; k < 90; k++) plot(image, roll(SPAN), roll(SPAN), COLORS.grassLight);
  // A few flowers.
  for (let k = 0; k < 4; k++) {
    const x = roll(SPAN);
    const y = roll(SPAN);
    plot(image, x, y, COLORS.flower);
    for (const [dx, dy] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ] as const) {
      plot(image, x + dx, y + dy, COLORS.petal);
    }
  }
  return image;
}

export function pathTexture(seed = 2): Bitmap {
  const roll = dice(seed);
  const image = filled(SPAN, SPAN, COLORS.dirt);
  for (let k = 0; k < 120; k++) plot(image, roll(SPAN), roll(SPAN), COLORS.dirtDark);
  for (let k = 0; k < 60; k++) plot(image, roll(SPAN), roll(SPAN), COLORS.dirtLight);
  // Pebbles: two light pixels with a shadow under them.
  for (let k = 0; k < 14; k++) {
    const x = roll(SPAN);
    const y = roll(SPAN);
    plot(image, x, y, COLORS.dirtLight);
    plot(image, x + 1, y, COLORS.dirtLight);
    plot(image, x, y + 1, COLORS.dirtShadow);
    plot(image, x + 1, y + 1, COLORS.dirtShadow);
  }
  return image;
}

/** Height of a course of stones, mortar included. */
export const COURSE = 8;
const MIN_STONE = 6;
const MAX_STONE = 12;

/**
 * Widths of the stones of one course, mortar included, summing to exactly `span`
 * so the course closes on itself and the texture tiles.
 */
export function courseWidths(span: number, roll: (n: number) => number): number[] {
  const widths: number[] = [];
  let left = span;
  while (left > 0) {
    let w = MIN_STONE + roll(MAX_STONE - MIN_STONE + 1);
    // Never leave a gap too small for a stone: take it into this one instead.
    if (left - w < MIN_STONE) w = left;
    widths.push(w);
    left -= w;
  }
  return widths;
}

export function wallTexture(seed = 3): Bitmap {
  const roll = dice(seed);
  const image = filled(SPAN, SPAN, COLORS.mortar);
  for (let course = 0; course < SPAN / COURSE; course++) {
    const top = course * COURSE;
    let x = roll(SPAN); // each course starts somewhere else: no joint lines up with the one above
    for (const w of courseWidths(SPAN, roll)) {
      const body = roll(3) === 0 ? COLORS.stoneAlt : COLORS.stone;
      // The stone, one px of mortar right and below; rounded corners.
      for (let dy = 0; dy < COURSE - 1; dy++) {
        for (let dx = 0; dx < w - 1; dx++) {
          const corner = (dx === 0 || dx === w - 2) && (dy === 0 || dy === COURSE - 2);
          if (corner) continue;
          const rgb = dy === 0 ? COLORS.stoneLight : dy === COURSE - 2 ? COLORS.stoneShadow : body;
          plot(image, x + dx, top + dy, rgb);
        }
      }
      x += w;
    }
  }
  return image;
}

/** Which texture cell a map cell takes: its place in the 4×4 period. */
export function periodIndex(x: number, y: number): number {
  const m = (v: number): number => ((v % PERIOD) + PERIOD) % PERIOD;
  return m(y) * PERIOD + m(x);
}

/** Sides of a path cell that touch grass, as bits. */
export const SIDE = { north: 1, east: 2, south: 4, west: 8 } as const;

/** Bits of `SIDE` for the neighbors of (x, y) that are not path. */
export function edgeMask(isPath: (x: number, y: number) => boolean, x: number, y: number): number {
  return (
    (isPath(x, y - 1) ? 0 : SIDE.north) |
    (isPath(x + 1, y) ? 0 : SIDE.east) |
    (isPath(x, y + 1) ? 0 : SIDE.south) |
    (isPath(x - 1, y) ? 0 : SIDE.west)
  );
}

/** Variants of each fringe: the cell (x, y) takes variant (x + y) mod 4, so a long edge only repeats every 4 tiles. */
export const FRINGE_VARIANTS = PERIOD;

/**
 * Overlay for a path cell: grass reaching 1 to 3 px over each side in `mask`, with a darker
 * line where it meets the dirt. Transparent elsewhere. Each `variant` has its own edge profile.
 */
export function fringeTile(mask: number, variant = 0): Bitmap {
  const roll = dice(4 + variant * 101);
  const image = createBitmap(TILE, TILE);
  // Depth of the grass at each step along a side; one profile per side and variant.
  const sides = [SIDE.north, SIDE.east, SIDE.south, SIDE.west];
  const depth = sides.map(() => Array.from({ length: TILE }, () => 1 + roll(3)));
  sides.forEach((side, s) => {
    if (!(mask & side)) return;
    for (let i = 0; i < TILE; i++) {
      const d = depth[s]?.[i] ?? 1;
      for (let k = 0; k <= d; k++) {
        // (x, y) for step i along the side, k px in from the edge.
        const [x, y] =
          side === SIDE.north
            ? [i, k]
            : side === SIDE.south
              ? [i, TILE - 1 - k]
              : side === SIDE.west
                ? [k, i]
                : [TILE - 1 - k, i];
        const at = (y * TILE + x) * 4;
        // Grass wins over the edge line of another side at a corner.
        if (k === d && image.data[at + 3] !== 0) continue;
        plot(image, x, y, k === d ? COLORS.dirtShadow : k === 0 ? COLORS.grass : COLORS.grassDark);
      }
    }
  });
  return image;
}

/** Overlay for the top row of a wall: a lit cap, transparent below. */
export function wallCapTile(): Bitmap {
  const image = createBitmap(TILE, TILE);
  for (let x = 0; x < TILE; x++) {
    plot(image, x, 0, COLORS.mortar);
    plot(image, x, 1, COLORS.stoneLight);
    plot(image, x, 2, COLORS.stone);
    plot(image, x, 3, COLORS.mortar);
  }
  return image;
}

/**
 * A stone lantern (tōrō) of the shrine, for the ceremony (#110), drawn on the
 * game's own 32 px grid (#75): a jewel on a wide roof with upturned eaves, moss
 * on the stone, and a crescent of flame in the paper window. Its left half; the
 * right one mirrors it, a shade darker, as the light comes from the left. One
 * letter a pixel: o ink, l light stone, s stone, d shadow, m moss, . nothing;
 * the window is LANTERN_PAPER's.
 */
const LANTERN = [
  '..............oo',
  '.............oll',
  '............olll',
  '............osll',
  '.............oss',
  '..o.........oooo',
  '.olo......oollll',
  '.olmoo..oolllsss',
  '.osmmmoollmmslls',
  '..ossmmmmllsssss',
  '...oossssssssddd',
  '.....ooddddddddd',
  '.......ooooooooo',
  '.........olsssss',
  '.........ols....',
  '.........ols....',
  '.........ols....',
  '.........ols....',
  '.........ols....',
  '.........ols....',
  '.........osddddd',
  '......oooooooooo',
  '.....ollllllllll',
  '.....osddddddddd',
  '......oooolsssss',
  '.........olsssss',
  '.........olsssss',
  '.........omsssss',
  '.......oommmssss',
  '.....oolllssssss',
  '....omllmsssssss',
  '....oooooooooooo',
] as const;

/** The lantern's rows down to the foot of its roof. */
const ROOF_ROWS = 12;

/** The lit paper: y paper, f the crescent of flame. */
const LANTERN_PAPER = [
  'yyyyyyyy',
  'yyffyyyy',
  'yffyyyyy',
  'yffyyyfy',
  'yyfffffy',
  'yyyyyyyy',
] as const;

/** Where the lantern's window is in its tile, in the game's px: it glows by itself at night. */
export const LANTERN_WINDOW = { x: 12, y: 14, width: 8, height: 6 } as const;

const LANTERN_INK: Readonly<Record<string, Rgb>> = {
  o: COLORS.mortar,
  l: COLORS.stoneLight,
  s: COLORS.stone,
  d: COLORS.stoneShadow,
  m: COLORS.grass,
  n: COLORS.grassDark,
  y: COLORS.lanternLight,
  f: COLORS.flame,
};
/** The right half's inks: one shade darker. */
const SHADED: Readonly<Record<string, string>> = { o: 'o', l: 's', s: 'd', d: 'd', m: 'n' };

/** The stone lantern, on a transparent 32 px tile: it stands on any ground. */
export function lanternTile(): Bitmap {
  const size = TILE * ART_SCALE;
  const image = createBitmap(size, size);
  const put = (x: number, y: number, letter: string | undefined): void => {
    const ink = letter === undefined ? undefined : LANTERN_INK[letter];
    if (ink !== undefined) plot(image, x, y, ink);
  };
  LANTERN.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      put(x, y, letter);
      // Under the roof, no light reaches the right side: no pale edge there.
      put(size - 1 - x, y, letter === 'l' && y > ROOF_ROWS ? 'd' : SHADED[letter]);
    });
  });
  LANTERN_PAPER.forEach((row, y) => {
    [...row].forEach((letter, x) => put(LANTERN_WINDOW.x + x, LANTERN_WINDOW.y + y, letter));
  });
  return image;
}

/**
 * The sea of the port (#220): long, broken wave crests on deep water, in the
 * manner of a woodblock print. Rows of crests are staggered so none lines up.
 */
export function seaTexture(seed = 5): Bitmap {
  const roll = dice(seed);
  const image = filled(SPAN, SPAN, COLORS.sea);
  for (let row = 0; row < SPAN; row += 8) {
    let x = roll(SPAN);
    for (let k = 0; k < 3; k++) {
      const length = 5 + roll(9);
      const y = row + roll(5);
      for (let i = 0; i < length; i++) {
        // The crest bends down by a pixel at both ends.
        const end = i === 0 || i === length - 1 ? 1 : 0;
        plot(image, x + i, y + end, i % 5 === 2 ? COLORS.foam : COLORS.seaLight);
        plot(image, x + i, y + end + 1, COLORS.seaDark);
      }
      x += length + 6 + roll(8);
    }
  }
  return image;
}

/** Overlay for a sea cell under a quay: the wall's shadow on the water, then broken foam. */
export function quayFoamTile(variant = 0): Bitmap {
  const roll = dice(60 + variant);
  const image = createBitmap(TILE, TILE);
  for (let x = 0; x < TILE; x++) {
    for (let y = 0; y < 3; y++) plot(image, x, y, COLORS.seaDark);
    if (roll(4) > 0) plot(image, x, 3 + roll(2), COLORS.foam);
  }
  return image;
}

/** One half of the pier, 2 cells wide: planks across, a post on its outer side every tile. */
export function pierTile(side: 'left' | 'right'): Bitmap {
  const image = filled(TILE, TILE, COLORS.plank);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      if (y % 4 === 3) plot(image, x, y, COLORS.dirtShadow);
      else if (y % 4 === 0) plot(image, x, y, COLORS.plankLight);
    }
  }
  const mirror = (x: number): number => (side === 'left' ? x : TILE - 1 - x);
  // A nail on each plank, near the edge.
  for (let y = 1; y < TILE; y += 4) plot(image, mirror(5), y, COLORS.dirtShadow);
  for (let y = 0; y < TILE; y++) plot(image, mirror(0), y, COLORS.mortar);
  for (let y = 2; y < 9; y++) {
    for (let x = 0; x < 4; x++) {
      const edge = y === 2 || y === 8 || x === 0 || x === 3;
      plot(image, mirror(x), y, edge ? COLORS.mortar : COLORS.plankLight);
    }
  }
  return image;
}

/** The boat that brought the player, 3×2 tiles, moored: one letter a pixel, as the lantern. */
const BOAT = [
  '................................................',
  '.......................oo.......................',
  '.......................op.......................',
  '.......................op.......................',
  '.............ooooooooooopoooooooooo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............ovvvvvvvvvvpvvvvvvvvvo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............ovvvvvvvvvvpvvvvvvvvvo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............owwwwwwwwwwpwwwwwwwwwo.............',
  '.............ooooooooooopoooooooooo.............',
  '.......................op.......................',
  '.oo....................op....................oo.',
  '.opoo..................op..................oopo.',
  '.oplloo................op................oolldo.',
  '..oplllooooooooooooooooooooooooooooooooooollddo.',
  '..oppllllllllllllllllllllllllllllllllllllllldo..',
  '...oppppppppppppppppppppppppppppppppppppppddo...',
  '...oddddddddddddddddddddddddddddddddddddddddo...',
  '....opppppppppppppppppppppppppppppppppppppdo....',
  '.....oppppppppppppppppppppppppppppppppppddo.....',
  '......oddddddddddddddddddddddddddddddddddo......',
  '.......oppppppppppppppppppppppppppppppddo.......',
  '........ooooooooooooooooooooooooooooooo.........',
  '......ff...fffff..ffffffff...fffff..fff.ff......',
  '....fff.fff....fff.......ffff....fff...f..ff....',
  '................................................',
  '................................................',
  '................................................',
] as const;
export const BOAT_SIZE = { width: 3, height: 2 } as const;

const BOAT_INK: Readonly<Record<string, Rgb>> = {
  o: COLORS.mortar,
  p: COLORS.plank,
  l: COLORS.plankLight,
  d: COLORS.dirtShadow,
  w: COLORS.sail,
  v: COLORS.dirtLight,
  f: COLORS.foam,
};

export function boatImage(): Bitmap {
  const image = createBitmap(BOAT_SIZE.width * TILE, BOAT_SIZE.height * TILE);
  BOAT.forEach((row, y) => {
    if (row.length !== image.width) throw new Error(`Boat row ${y} is ${row.length} px`);
    [...row].forEach((letter, x) => {
      const ink = BOAT_INK[letter];
      if (ink !== undefined) plot(image, x, y, ink);
    });
  });
  return image;
}

const PERIOD_TILES = PERIOD * PERIOD;
/** The first tiles, up to the lantern: a map drawn before the port keeps their numbers. */
const PORT = 3 * PERIOD_TILES + 15 * FRINGE_VARIANTS + 2;
/** Where each kind of tile starts in the tileset (tile index, 0-based, 4 tiles a row). */
export const LAYOUT = {
  grass: 0,
  path: PERIOD_TILES,
  wall: 2 * PERIOD_TILES,
  /** Fringe for mask m (1–15), variant v: fringe + (m - 1) × FRINGE_VARIANTS + v. */
  fringe: 3 * PERIOD_TILES,
  wallCap: 3 * PERIOD_TILES + 15 * FRINGE_VARIANTS,
  lantern: 3 * PERIOD_TILES + 15 * FRINGE_VARIANTS + 1,
  sea: PORT,
  /** Foam under a quay, by variant (x mod 4). */
  quayFoam: PORT + PERIOD_TILES,
  pierLeft: PORT + PERIOD_TILES + PERIOD,
  pierRight: PORT + PERIOD_TILES + PERIOD + 1,
  /** 3×2 tiles, row by row. */
  boat: PORT + PERIOD_TILES + PERIOD + 2,
} as const;
export const TILESET_COLUMNS = PERIOD;
export const TILE_COUNT = LAYOUT.boat + BOAT_SIZE.width * BOAT_SIZE.height;
export const TILESET_ROWS = Math.ceil(TILE_COUNT / TILESET_COLUMNS);
/** Tiles that block the way: the wall, the lantern, the sea and the boat. */
export const COLLIDING: readonly number[] = [
  ...Array.from({ length: PERIOD_TILES }, (_, i) => LAYOUT.wall + i),
  LAYOUT.lantern,
  ...Array.from({ length: PERIOD_TILES }, (_, i) => LAYOUT.sea + i),
  ...Array.from({ length: BOAT_SIZE.width * BOAT_SIZE.height }, (_, i) => LAYOUT.boat + i),
];

/** Copies a 16×16 tile from (sx, sy) in `image` to slot `index` of the tileset. */
function paste(sheet: Bitmap, image: Bitmap, sx: number, sy: number, index: number): void {
  const tx = (index % TILESET_COLUMNS) * TILE;
  const ty = Math.floor(index / TILESET_COLUMNS) * TILE;
  blit(sheet, image, tx, ty, { x: sx, y: sy, width: TILE, height: TILE });
}

/**
 * The whole tileset as the game loads it, TILESET_COLUMNS tiles wide (see
 * LAYOUT): the 16 px tiles, enlarged, then those drawn on the 32 px grid.
 */
export function buildTileset(): Bitmap {
  const small = buildSmallTiles();
  const sheet = resizeNearest(small, small.width * ART_SCALE, small.height * ART_SCALE);
  const size = TILE * ART_SCALE;
  const x = (LAYOUT.lantern % TILESET_COLUMNS) * size;
  const y = Math.floor(LAYOUT.lantern / TILESET_COLUMNS) * size;
  blit(sheet, lanternTile(), x, y, { x: 0, y: 0, width: size, height: size });
  return sheet;
}

/** The tiles still drawn on the old 16 px grid, at their place in the sheet. */
function buildSmallTiles(): Bitmap {
  const sheet = createBitmap(TILESET_COLUMNS * TILE, TILESET_ROWS * TILE);
  const textures = [
    [LAYOUT.grass, grassTexture()],
    [LAYOUT.path, pathTexture()],
    [LAYOUT.wall, wallTexture()],
    [LAYOUT.sea, seaTexture()],
  ] as const;
  for (const [start, texture] of textures) {
    for (let i = 0; i < PERIOD_TILES; i++) {
      paste(sheet, texture, (i % PERIOD) * TILE, Math.floor(i / PERIOD) * TILE, start + i);
    }
  }
  for (let mask = 1; mask < 16; mask++) {
    for (let v = 0; v < FRINGE_VARIANTS; v++) {
      paste(sheet, fringeTile(mask, v), 0, 0, LAYOUT.fringe + (mask - 1) * FRINGE_VARIANTS + v);
    }
  }
  paste(sheet, wallCapTile(), 0, 0, LAYOUT.wallCap);
  for (let v = 0; v < PERIOD; v++) paste(sheet, quayFoamTile(v), 0, 0, LAYOUT.quayFoam + v);
  paste(sheet, pierTile('left'), 0, 0, LAYOUT.pierLeft);
  paste(sheet, pierTile('right'), 0, 0, LAYOUT.pierRight);
  const boat = boatImage();
  for (let i = 0; i < BOAT_SIZE.width * BOAT_SIZE.height; i++) {
    const row = Math.floor(i / BOAT_SIZE.width);
    paste(sheet, boat, (i % BOAT_SIZE.width) * TILE, row * TILE, LAYOUT.boat + i);
  }
  return sheet;
}

export type Ground = 'grass' | 'path' | 'wall';
const GROUNDS: Readonly<Record<string, Ground>> = { g: 'grass', p: 'path', w: 'wall' };

/** A rectangle of code-drawn ground on a map, as data (see data/maps/codePatch.ts). */
export interface Patch {
  /** Top-left map cell. */
  readonly x: number;
  readonly y: number;
  /** One string per row, one letter per cell: g grass, p path, w wall. */
  readonly rows: readonly string[];
  /** Cells outside the patch that count as path, where it joins another road: no fringe there. */
  readonly openings: readonly { readonly x: number; readonly y: number }[];
}

/** A map cell of a patch and its tiles: tileset indexes, `deco` null when there is no overlay. */
export interface PlacedTile {
  readonly x: number;
  readonly y: number;
  readonly ground: number;
  readonly deco: number | null;
}

/** The tiles to put on the map for a patch: textures by period, fringes and wall caps by neighbors. */
export function placePatch(patch: Patch): PlacedTile[] {
  const groundAt = (x: number, y: number): Ground | null => {
    const letter = patch.rows[y - patch.y]?.[x - patch.x];
    if (letter === undefined) return null;
    const ground = GROUNDS[letter];
    if (!ground) throw new Error(`Patch: unknown ground "${letter}" at (${x}, ${y})`);
    return ground;
  };
  const isPath = (x: number, y: number): boolean =>
    groundAt(x, y) === 'path' || patch.openings.some((o) => o.x === x && o.y === y);

  const placed: PlacedTile[] = [];
  patch.rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const x = patch.x + dx;
      const y = patch.y + dy;
      const ground = groundAt(x, y) ?? 'grass';
      let deco: number | null = null;
      if (ground === 'path') {
        const mask = edgeMask(isPath, x, y);
        const variant = (((x + y) % FRINGE_VARIANTS) + FRINGE_VARIANTS) % FRINGE_VARIANTS;
        if (mask) deco = LAYOUT.fringe + (mask - 1) * FRINGE_VARIANTS + variant;
      } else if (ground === 'wall' && groundAt(x, y - 1) !== 'wall') {
        deco = LAYOUT.wallCap;
      }
      placed.push({ x, y, ground: LAYOUT[ground] + periodIndex(x, y), deco });
    }
  });
  return placed;
}
