import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isPerson, PORTRAIT_FILES, PORTRAIT_SIZE, SHEETS, sheetSize } from '../data/characters';
import { PERSON_POSES, PERSON_CYCLES, POSE } from '../data/gait';
import { ART_PALETTE } from '../data/palette';
import { PERSON_IDS } from '../data/people';
import { lanternHand, PLAYER_SHEETS } from '../data/player';
import { PERSON_FRAME } from '../src/core/art/people';
import { hexesOf } from '../src/testing/palette';
import { peopleFiles } from './gen-people';
import { decodePng } from './png';

const files = peopleFiles();

describe('code-drawn people (#233)', () => {
  it('the committed files are what the code draws (run `bun run people:gen` if not)', () => {
    for (const [path, image] of Object.entries(files)) {
      const committed = decodePng(readFileSync(path));
      expect([committed.width, committed.height], path).toEqual([image.width, image.height]);
      expect(Buffer.from(committed.data).equals(Buffer.from(image.data)), path).toBe(true);
    }
  });

  it('draws every sheet the game loads for them, at the size it cuts them', () => {
    const drawn = Object.keys(files).map((path) => path.replace('public/', ''));
    for (const id of PERSON_IDS) {
      expect(drawn).toContain(SHEETS[id]);
      expect(sheetSize(id)).toBe(PERSON_FRAME);
    }
    for (const [key, path] of Object.entries(PLAYER_SHEETS)) {
      expect(drawn).toContain(path);
      expect(sheetSize(key as keyof typeof PLAYER_SHEETS)).toBe(PERSON_FRAME);
    }
  });

  it('has every pose of the walk and of the rest, for people only (#329)', () => {
    for (const [key, path] of Object.entries(SHEETS)) {
      const image = files[`public/${path}`];
      expect(isPerson(key as keyof typeof SHEETS), key).toBe(image !== undefined);
      if (image !== undefined) expect(image.height).toBe(PERSON_POSES * PERSON_FRAME);
    }
  });

  it('moves at each step, however they face, and at rest too', () => {
    for (const [path, image] of Object.entries(files)) {
      if (path.includes('portraits')) continue;
      const cell = (row: number, column: number): string => {
        let pixels = '';
        for (let y = 0; y < PERSON_FRAME; y++) {
          const at = ((row * PERSON_FRAME + y) * image.width + column * PERSON_FRAME) * 4;
          pixels += Buffer.from(image.data.subarray(at, at + PERSON_FRAME * 4)).toString('latin1');
        }
        return pixels;
      };
      for (let column = 0; column < 4; column++) {
        for (const { rows } of Object.values(PERSON_CYCLES)) {
          // A long robe hides which leg passes: two far apart may match, never two in a row.
          const poses = rows.map((row) => cell(row, column));
          poses.forEach((pose, i) =>
            expect(pose, `${path} ${String(column)}`).not.toBe(poses[(i + 1) % poses.length]),
          );
        }
        expect(cell(POSE.breath, column)).not.toBe(cell(POSE.stand, column));
      }
    }
  });

  it('has a hand where the lantern is held, at every step of every player (#251)', () => {
    const columns = { down: 0, up: 1, left: 2, right: 3 } as const;
    // Skin has a hue the clothes, all blue, green or yellow, do not come near: any of its tones will do.
    const skins = Object.entries(ART_PALETTE)
      .filter(([name]) => name.startsWith('skin'))
      .flatMap(([, tones]) => tones as readonly string[]);
    for (const path of Object.values(PLAYER_SHEETS)) {
      const image = files[`public/${path}`];
      if (image === undefined) throw new Error(`${path} is not drawn`);
      for (const [facing, column] of Object.entries(columns)) {
        for (const row of [POSE.stand, ...PERSON_CYCLES.walk.rows, ...PERSON_CYCLES.run.rows]) {
          const [x, y] = lanternHand(facing as keyof typeof columns, row).at;
          let hand = false;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const px = column * PERSON_FRAME + x + dx;
              const at = ((row * PERSON_FRAME + y + dy) * image.width + px) * 4;
              const hex = [...image.data.subarray(at, at + 3)]
                .map((v) => v.toString(16).padStart(2, '0'))
                .join('');
              hand ||= skins.includes(`#${hex}`);
            }
          expect(hand, `${path}, ${facing}, row ${String(row)}`).toBe(true);
        }
      }
    }
  });

  it('draws portraits at the size of the dialogue frame', () => {
    const paths = Object.values(PORTRAIT_FILES).map((path) => `public/${path}`);
    const portraits = Object.entries(files).filter(([path]) => paths.includes(path as never));
    expect(portraits.length).toBeGreaterThan(0);
    for (const [path, image] of portraits) {
      expect([image.width, image.height], path).toEqual([PORTRAIT_SIZE, PORTRAIT_SIZE]);
    }
  });

  it('uses the palette only', () => {
    const palette = hexesOf(ART_PALETTE);
    for (const [path, { data }] of Object.entries(files)) {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        const hex = `#${[0, 1, 2].map((c) => (data[i + c] ?? 0).toString(16).padStart(2, '0')).join('')}`;
        if (!palette.has(hex)) throw new Error(`${path} uses ${hex}`);
      }
    }
  });

  it('keeps everyone inside their frames, on their feet, all four ways', () => {
    for (const [path, image] of Object.entries(files)) {
      if (path.includes('portraits')) continue;
      const opaque = (x: number, y: number) => (image.data[(y * image.width + x) * 4 + 3] ?? 0) > 0;
      for (let row = 0; row < PERSON_POSES; row++) {
        for (let column = 0; column < 4; column++) {
          const left = column * PERSON_FRAME;
          const top = row * PERSON_FRAME;
          const all = Array.from({ length: PERSON_FRAME }, (_, i) => i);
          const where = `${path} ${column},${row}`;
          expect(
            all.some((i) => opaque(left + i, top)),
            `${where} cut at the top`,
          ).toBe(false);
          expect(
            all.some((i) => opaque(left, top + i)),
            `${where} cut left`,
          ).toBe(false);
          expect(
            all.some((i) => opaque(left + 63, top + i)),
            `${where} cut right`,
          ).toBe(false);
          // Between two steps of a run, both feet are off the ground, by 2 px at most.
          const ground = row < POSE.run ? [60, 61, 62] : [58, 59, 60, 61, 62];
          const feet = ground.some((y) => all.some((i) => opaque(left + i, top + y)));
          expect(feet, `${where} on the ground`).toBe(true);
        }
      }
    }
  });
});
