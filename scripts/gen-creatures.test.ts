import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SPECIES } from '../data/combat/creatures';
import { ART_PALETTE } from '../data/palette';
import { sheetSize } from '../data/characters';
import { CREATURES, creatureSheet, DRAWN } from '../src/core/art/creatures';
import { hexesOf } from '../src/testing/palette';
import { drawnFiles } from './gen-creatures';
import { decodePng } from './png';

describe('code-drawn creatures (#220)', () => {
  it('the committed files are what the code draws (run `bun run creatures:gen` if not)', () => {
    for (const [path, image] of Object.entries(drawnFiles())) {
      const committed = decodePng(readFileSync(path));
      expect([committed.width, committed.height], path).toEqual([image.width, image.height]);
      expect(Buffer.from(committed.data).equals(Buffer.from(image.data)), path).toBe(true);
    }
  });

  it('draws every species of the game, at the size the game cuts its sheet', () => {
    expect(Object.keys(SPECIES).sort()).toEqual([...DRAWN].sort());
    for (const id of DRAWN) expect(sheetSize(SPECIES[id].sheet), id).toBe(CREATURES[id].size);
  });

  it('uses the palette only, and leaves no frame empty', () => {
    const palette = hexesOf(ART_PALETTE);
    for (const id of DRAWN) {
      const { width, data } = creatureSheet(id);
      const { size } = CREATURES[id];
      const filled = new Set<number>();
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        const hex = `#${[0, 1, 2].map((c) => (data[i + c] ?? 0).toString(16).padStart(2, '0')).join('')}`;
        if (!palette.has(hex)) throw new Error(`${id} uses ${hex}`);
        const x = (i / 4) % width;
        const y = Math.floor(i / 4 / width);
        filled.add(Math.floor(y / size) * 4 + Math.floor(x / size));
      }
      expect(filled.size, id).toBe(16);
    }
  });
});
