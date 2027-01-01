/**
 * Creatures drawn in code (src/core/art/creatures.ts, #220):
 * - writes each one's sheet to public/assets/gen/creatures/<id>.png;
 * - writes each one as it stands in battle, front and back, to fighters/ (#234);
 * - writes those one sees by the hundred in one image, crowd.png (ADR 0016);
 * - writes the guardians of the shrine, to guardians/, and their portraits.
 * scripts/gen-creatures.test.ts fails if a committed file is out of date.
 *
 * Usage: bun run creatures:gen
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Bitmap } from '../src/core/art/pixels';
import { creatureSheet, DRAWN } from '../src/core/art/creatures';
import { crowdSheet } from '../src/core/art/crowd';
import {
  FIGHTER_IDS,
  fighterSheet,
  guardianPortrait,
  GUARDIANS,
  guardianSheet,
  restSheet,
  rousedSheet,
  lastSheet,
  tallSheet,
} from '../src/core/art/fighters';
import { machiyoiFights, machiyoiSheet } from '../src/core/art/machiyoi';
import { encodePng } from './png';

const OUT = 'public/assets/gen';

/** Every file written, by path. */
export function drawnFiles(): Record<string, Bitmap> {
  return {
    [`${OUT}/crowd.png`]: crowdSheet(),
    ...Object.fromEntries(DRAWN.map((id) => [`${OUT}/creatures/${id}.png`, creatureSheet(id)])),
    ...Object.fromEntries(FIGHTER_IDS.map((id) => [`${OUT}/fighters/${id}.png`, fighterSheet(id)])),
    [`${OUT}/fighters/miageroTall.png`]: tallSheet(),
    [`${OUT}/machiyoi.png`]: machiyoiSheet(),
    [`${OUT}/fighters/machiyoi.png`]: machiyoiFights(),
    ...Object.fromEntries(GUARDIANS.map((id) => [`${OUT}/guardians/${id}.png`, guardianSheet(id)])),
    ...Object.fromEntries(GUARDIANS.map((id) => [`${OUT}/guardians/${id}Last.png`, lastSheet(id)])),
    ...Object.fromEntries(
      GUARDIANS.flatMap((id) => [
        [`${OUT}/guardians/${id}Roused.png`, guardianSheet(id, 'roused')],
        [`${OUT}/guardians/${id}Rest.png`, restSheet(id)],
        [`${OUT}/guardians/${id}Sealed.png`, guardianSheet(id, 'sealed')],
        [
          `${OUT}/fighters/guardian${id.charAt(0).toUpperCase()}${id.slice(1)}Roused.png`,
          rousedSheet(id),
        ],
      ]),
    ),
    ...Object.fromEntries(
      GUARDIANS.map((id) => [`${OUT}/portraits/${id}.png`, guardianPortrait(id)]),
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
