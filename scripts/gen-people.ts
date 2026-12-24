/**
 * People drawn in code (src/core/art/people.ts, #233), from data/people.ts:
 * - everyone's sheet, in public/assets/gen/people/<id>.png, and portrait, in portraits/;
 * - the player's sheets, one per silhouette and outfit (data/player.ts), in player/.
 * scripts/gen-people.test.ts fails if a committed file is out of date.
 *
 * Usage: bun run people:gen
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PORTRAIT_FILES } from '../data/characters';
import { PEOPLE, PERSON_IDS, playerLook } from '../data/people';
import { LOOKS, OUTFITS } from '../data/player';
import { personPortrait, personSheet } from '../src/core/art/people';
import type { Bitmap } from '../src/core/art/pixels';
import { encodePng } from './png';

const OUT = 'public/assets/gen';

/** Every file written, by path. */
export function peopleFiles(): Record<string, Bitmap> {
  const speaking = PERSON_IDS.filter((id) => Object.hasOwn(PORTRAIT_FILES, `portrait-${id}`));
  return {
    ...Object.fromEntries(
      PERSON_IDS.map((id) => [`${OUT}/people/${id}.png`, personSheet(PEOPLE[id])]),
    ),
    ...Object.fromEntries(
      speaking.map((id) => [`${OUT}/portraits/${id}.png`, personPortrait(PEOPLE[id])]),
    ),
    ...Object.fromEntries(
      LOOKS.flatMap((look) =>
        OUTFITS.map((outfit) => [
          `${OUT}/player/${look}-${outfit}.png`,
          personSheet(playerLook(look, outfit)),
        ]),
      ),
    ),
  };
}

if (import.meta.main) {
  for (const [path, image] of Object.entries(peopleFiles())) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, encodePng(image));
    console.log(path);
  }
}
