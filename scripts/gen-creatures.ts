/**
 * Creatures drawn in code (src/core/art/creatures.ts, #220):
 * - writes each one's sheet to public/assets/gen/creatures/<id>.png;
 * - writes the portraits of the guardians and of Kuromoya, their heads close up.
 * scripts/gen-creatures.test.ts fails if a committed file is out of date.
 *
 * Usage: bun run creatures:gen
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Bitmap } from '../src/core/art/pixels';
import { creaturePortrait, creatureSheet, DRAWN, PORTRAYED } from '../src/core/art/creatures';
import { encodePng } from './png';

const OUT = 'public/assets/gen';

/** Every file written, by path. */
export function drawnFiles(): Record<string, Bitmap> {
  return {
    ...Object.fromEntries(DRAWN.map((id) => [`${OUT}/creatures/${id}.png`, creatureSheet(id)])),
    ...Object.fromEntries(
      PORTRAYED.map((id) => [`${OUT}/portraits/${id}.png`, creaturePortrait(id)]),
    ),
  };
}

if (import.meta.main) {
  for (const [path, image] of Object.entries(drawnFiles())) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, encodePng(image));
    console.log(path);
  }
}
