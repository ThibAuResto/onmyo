/**
 * Draws the pictures behind the title and the fights (#243), into
 * public/assets/gen/backdrops/, and the notebooks of the title (#582), into notebooks/.
 * Usage: bun run backdrops:gen
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ARENA_IDS, ARENA_FILES } from '../data/combat/arenas';
import {
  COVERS,
  DESK_FILE,
  EDGE_FILES,
  HOUSE_COVERS,
  NOTEBOOK_FILES,
  OPEN_FILES,
} from '../data/ui/notebookArt';
import { TITLE_FILES, TITLE_LOOKS } from '../data/ui/titleArt';
import { arenaArt, titleArt } from '../src/core/art/backdrops';
import {
  deskImage,
  notebookEdgeImage,
  notebookImage,
  openNotebookImage,
} from '../src/core/art/notebooks';
import type { Bitmap } from '../src/core/art/pixels';
import { encodePng } from './png';

/** Every file this script writes, by path. */
export function backdropFiles(): Record<string, Bitmap> {
  return {
    ...Object.fromEntries(
      TITLE_LOOKS.map((look) => [`public/${TITLE_FILES[look]}`, titleArt(look)]),
    ),
    ...Object.fromEntries(
      COVERS.map((cover) => [`public/${NOTEBOOK_FILES[cover]}`, notebookImage(cover)]),
    ),
    [`public/${DESK_FILE}`]: deskImage(),
    ...Object.fromEntries(
      HOUSE_COVERS.flatMap((cover) => [
        [`public/${OPEN_FILES[cover]}`, openNotebookImage(cover)],
        [`public/${EDGE_FILES[cover]}`, notebookEdgeImage(cover)],
      ]),
    ),
    ...Object.fromEntries(ARENA_IDS.map((id) => [`public/${ARENA_FILES[id]}`, arenaArt(id)])),
  };
}

if (import.meta.main) {
  for (const [path, image] of Object.entries(backdropFiles())) {
    mkdirSync(dirname(path), { recursive: true });
    const png = encodePng(image);
    writeFileSync(path, png);
    console.log(`${path}: ${(png.length / 1024).toFixed(0)} kB`);
  }
}
