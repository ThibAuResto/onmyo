import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SPECIES } from '../data/combat/creatures';
import { CREATURE_POSES, CREATURE_REST } from '../data/gait';
import { ART_PALETTE } from '../data/palette';
import { fighterArt, sheetSize } from '../data/characters';
import { CREATURES, creatureSheet, DRAWN } from '../src/core/art/creatures';
import { hexesOf } from '../src/testing/palette';
import { FIGHTER_IDS, FIGHTERS } from '../src/core/art/fighters';
import { drawnFiles } from './gen-creatures';
import { decodePng } from './png';

const files = drawnFiles();
const sheets = new Map(DRAWN.map((id) => [id, creatureSheet(id)] as const));

/** Sat, laid down or grown tall, no species: another drawing of one. */
const isPose = (
  id: string,
): id is 'okuroSit' | 'aobiLies' | 'kawaroLies' | 'takoroLies' | 'miageroTall' =>
  /(Sit|Lies|Tall)$/.test(id);
const SPECIES_DRAWN = DRAWN.filter((id) => !isPose(id));

describe('code-drawn creatures (#220)', () => {
  it('the committed files are what the code draws (run `bun run creatures:gen` if not)', () => {
    for (const [path, image] of Object.entries(files)) {
      const committed = decodePng(readFileSync(path));
      expect([committed.width, committed.height], path).toEqual([image.width, image.height]);
      expect(Buffer.from(committed.data).equals(Buffer.from(image.data)), path).toBe(true);
    }
  });

  it('draws every species of the game, at the size the game cuts its sheet', () => {
    expect(Object.keys(SPECIES).sort()).toEqual([...SPECIES_DRAWN].sort());
    for (const id of SPECIES_DRAWN)
      expect(sheetSize(SPECIES[id].sheet), id).toBe(CREATURES[id].size);
  });

  it('uses the palette only, and leaves no frame empty', () => {
    const palette = hexesOf(ART_PALETTE);
    for (const [id, sheet] of sheets) {
      const { width, data } = sheet;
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
      expect(filled.size, id).toBe(4 * CREATURE_POSES);
    }
  });

  it('moves on its own at rest, whichever way it faces, and shuts its eyes from the front (#333)', () => {
    for (const [id, sheet] of sheets) {
      const { size } = CREATURES[id];
      const cell = (row: number, column: number): string => {
        let pixels = '';
        for (let y = 0; y < size; y++) {
          const at = ((row * size + y) * sheet.width + column * size) * 4;
          pixels += Buffer.from(sheet.data.subarray(at, at + size * 4)).toString('latin1');
        }
        return pixels;
      };
      const { first, blink } = CREATURE_REST;
      for (let column = 0; column < 4; column++)
        expect(cell(first + 1, column), `${id} ${String(column)}`).not.toBe(cell(first, column));
      // One laid down has its eyes shut already.
      if (!id.endsWith('Lies')) expect(cell(blink, 0), id).not.toBe(cell(first, 0));
    }
  });

  it('draws every species for battle too, at the size the game cuts it', () => {
    const drawn = Object.keys(files);
    expect([...FIGHTER_IDS].sort()).toEqual([...SPECIES_DRAWN].sort());
    for (const id of FIGHTER_IDS) {
      const { url, size } = fighterArt(SPECIES[id].sheet);
      expect(size, id).toBe(FIGHTERS[id].size);
      expect(drawn).toContain(`public/${url}`);
    }
  });

  it('uses the palette only for the battle drawings, the guardians and their portraits', () => {
    const palette = hexesOf(ART_PALETTE);
    for (const [path, { data }] of Object.entries(files)) {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        const hex = `#${[0, 1, 2].map((c) => (data[i + c] ?? 0).toString(16).padStart(2, '0')).join('')}`;
        if (!palette.has(hex)) throw new Error(`${path} uses ${hex}`);
      }
    }
  });
});
