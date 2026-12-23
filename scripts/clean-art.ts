/**
 * AI art cleanup (spike #12, GAME_DESIGN.md §9.2): turns generator output from
 * assets-src/ai/ (not in git) into 16×16 pixel art. Only the creature goes in the game
 * (public/assets/ai/fox.png); the tiles are compared, the game draws its own in code.
 *
 * Steps: background removal (creatures) → crop → 16×16 reduction → palette.
 * Two reductions are compared:
 * - nearest: reduce with nearest neighbor, then map to the palette (the §9.2 recipe);
 * - majority: map to the palette at full size, then keep each block's commonest color.
 * Tiles are also tried whole (the full seamless texture) and cropped (one corner).
 * Every variant lands in docs/spikes/12-ai-art-compare.png, scaled up ×8.
 *
 * Usage: bun run art:clean
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SPIKE_PALETTE } from '../data/palette';
import {
  blit,
  type Bitmap,
  createBitmap,
  crop,
  opaqueBounds,
  parseHex,
  removeBackground,
  resizeMajority,
  resizeNearest,
  squareAround,
  toPalette,
} from '../src/core/art/pixels';
import { decodePng, encodePng } from './png';

const SRC = 'assets-src/ai';
const OUT = 'public/assets/ai';
const COMPARE = 'docs/spikes/12-ai-art-compare.png';
const COMPARE_32 = 'docs/spikes/12-ai-art-creature-32.png';
const TILE = 16;
/** Corner kept by the "crop" variant: 1/4 of a 512 px texture, about 16 of its fake pixels. */
const CROP = 128;
/** RGB distance under which a border pixel counts as background. */
const BACKGROUND_TOLERANCE = 60;
const ZOOM = 8;

const palette = SPIKE_PALETTE.map(parseHex);

type Reduce = 'nearest' | 'majority';
type Variant = `${'whole' | 'crop'}-${Reduce}`;
const VARIANTS: readonly Variant[] = [
  'whole-nearest',
  'whole-majority',
  'crop-nearest',
  'crop-majority',
];

const ASSETS = ['creature', 'grass', 'path', 'wall'] as const;
type Asset = (typeof ASSETS)[number];
/**
 * What goes in the game. Only the creature: the AI tiles are kept in the comparison,
 * but the game uses the code-drawn ones (bun run tiles:gen).
 */
const CHOSEN = { creature: 'whole-majority' } as const satisfies Partial<Record<Asset, Variant>>;

function reduce(image: Bitmap, how: Reduce): Bitmap {
  return how === 'nearest'
    ? toPalette(resizeNearest(image, TILE, TILE), palette)
    : resizeMajority(toPalette(image, palette), TILE, TILE);
}

/** The square around the creature, background removed: computed once, used by every variant. */
function creatureArea(source: Bitmap): Bitmap {
  const cut = removeBackground(source, BACKGROUND_TOLERANCE);
  const bounds = opaqueBounds(cut);
  if (!bounds) throw new Error('Creature: nothing left after background removal');
  return crop(cut, squareAround(bounds));
}

/** The source regions each kind of variant reduces; `crop` is null when it does not apply. */
function regions(asset: Asset, source: Bitmap): { whole: Bitmap; crop: Bitmap | null } {
  if (asset === 'creature') return { whole: creatureArea(source), crop: null };
  return { whole: source, crop: crop(source, { x: 0, y: 0, width: CROP, height: CROP }) };
}

if (!existsSync(SRC)) {
  console.error(`No sources in ${SRC}: put creature.png, grass.png, path.png, wall.png there.`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });
mkdirSync('docs/spikes', { recursive: true });

const cell = TILE * ZOOM;
// One row per asset: the source (scaled to a cell), then each variant.
const compare = createBitmap(cell * (1 + VARIANTS.length), cell * ASSETS.length);
let creature: Bitmap | null = null;
let creatureWhole: Bitmap | null = null;

for (const [row, asset] of ASSETS.entries()) {
  const source = decodePng(readFileSync(join(SRC, `${asset}.png`)));
  const area = regions(asset, source);
  if (asset === 'creature') creatureWhole = area.whole;
  blit(compare, resizeNearest(source, cell, cell), 0, row * cell);
  for (const [col, variant] of VARIANTS.entries()) {
    const [kind, how] = variant.split('-') as ['whole' | 'crop', Reduce];
    const from = area[kind];
    if (!from) continue;
    const out = reduce(from, how);
    blit(compare, resizeNearest(out, cell, cell), (col + 1) * cell, row * cell);
    if (asset === 'creature' && variant === CHOSEN.creature) creature = out;
  }
}
writeFileSync(COMPARE, encodePng(compare));
console.log(`${COMPARE}: columns = source, ${VARIANTS.join(', ')}`);

if (!creature || !creatureWhole) throw new Error('No creature variant chosen');

// For the write-up only: the creature at 32×32, to see what a larger sprite would keep.
const big = resizeMajority(toPalette(creatureWhole, palette), TILE * 2, TILE * 2);
writeFileSync(COMPARE_32, encodePng(resizeNearest(big, cell, cell)));
console.log(`${COMPARE_32}: creature at 32×32, majority`);

// Creature sheet: same 4×4 layout as the Ninja Adventure sheets (one column per facing,
// walk cycle down the rows). We only have a front view, so it fills every cell.
const sheet = createBitmap(TILE * 4, TILE * 4);
for (let i = 0; i < 16; i++) blit(sheet, creature, (i % 4) * TILE, Math.floor(i / 4) * TILE);
// Twice as large: the game's grid is 32 px (ADR 0010).
writeFileSync(
  join(OUT, 'fox.png'),
  encodePng(resizeNearest(sheet, sheet.width * 2, sheet.height * 2)),
);
console.log(`${OUT}/fox.png (${CHOSEN.creature})`);
