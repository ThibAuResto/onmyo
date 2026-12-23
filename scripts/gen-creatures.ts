/**
 * Creatures drawn in code (src/core/art/creatures.ts, #220):
 * - writes each one's sheet to public/assets/gen/creatures/<id>.png;
 * - writes the portraits of the guardians and of Kuromoya, their heads close up;
 * - writes Ren's sheet and portrait: the boy of the pack (CC0), with other colours.
 * - writes the player's sheets the same way, one per silhouette and outfit (data/player.ts).
 * scripts/gen-creatures.test.ts fails if a committed file is out of date.
 *
 * Usage: bun run creatures:gen
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Bitmap } from '../src/core/art/pixels';
import { creaturePortrait, creatureSheet, DRAWN, PORTRAYED } from '../src/core/art/creatures';
import { LOOKS, OUTFITS } from '../data/player';
import { LOOK_SOURCES, playerColors, REN_COLORS, recolor } from '../src/core/art/recolor';
import { decodePng, encodePng } from './png';

const OUT = 'public/assets/gen';
const PACK = 'public/assets/ninja';

/** Every file written, by path. */
export function drawnFiles(): Record<string, Bitmap> {
  const read = (path: string): Bitmap => decodePng(readFileSync(path));
  return {
    ...Object.fromEntries(DRAWN.map((id) => [`${OUT}/creatures/${id}.png`, creatureSheet(id)])),
    ...Object.fromEntries(
      PORTRAYED.map((id) => [`${OUT}/portraits/${id}.png`, creaturePortrait(id)]),
    ),
    ...Object.fromEntries(
      LOOKS.flatMap((look) =>
        OUTFITS.map((outfit) => [
          `${OUT}/player/${look}-${outfit}.png`,
          recolor(read(`${PACK}/${LOOK_SOURCES[look]}`), playerColors(look, outfit)),
        ]),
      ),
    ),
    [`${OUT}/ren.png`]: recolor(read(`${PACK}/boy.png`), REN_COLORS),
    [`${OUT}/portraits/ren.png`]: recolor(read(`${PACK}/portraits/boy.png`), REN_COLORS),
  };
}

if (import.meta.main) {
  for (const [path, image] of Object.entries(drawnFiles())) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, encodePng(image));
    console.log(path);
  }
}
