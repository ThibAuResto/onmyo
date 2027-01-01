import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ARENA_ART, ARENA_FILES, ARENA_IDS } from '../data/combat/arenas';
import { TITLE_ART, TITLE_FILES, TITLE_LOOKS } from '../data/ui/titleArt';
import { COVERS, DESK, DESK_FILE, NOTEBOOK, NOTEBOOK_FILES } from '../data/ui/notebookArt';
import { backdropFiles } from './gen-backdrops';
import { decodePng } from './png';

const files = backdropFiles();

describe('the pictures behind the title and the fights (#243)', () => {
  it('the committed files are what the code draws (run `bun run backdrops:gen` if not)', () => {
    for (const [path, image] of Object.entries(files)) {
      const committed = decodePng(readFileSync(path));
      expect(Buffer.from(committed.data).equals(Buffer.from(image.data)), path).toBe(true);
    }
  });

  it('draws each at the size its scene lays out', () => {
    for (const id of ARENA_IDS) {
      const { width, height } = files[`public/${ARENA_FILES[id]}`] ?? {};
      expect({ width, height }).toEqual({ width: ARENA_ART.width, height: ARENA_ART.height });
    }
    for (const look of TITLE_LOOKS) {
      const { width, height } = files[`public/${TITLE_FILES[look]}`] ?? {};
      expect({ width, height }).toEqual({ width: TITLE_ART.width, height: TITLE_ART.height });
    }
    for (const cover of COVERS) {
      const { width, height } = files[`public/${NOTEBOOK_FILES[cover]}`] ?? {};
      expect({ width, height }).toEqual({ width: NOTEBOOK.width, height: NOTEBOOK.height });
    }
    const { width, height } = files[`public/${DESK_FILE}`] ?? {};
    expect({ width, height }).toEqual({ width: DESK.width, height: DESK.height });
  });
});
