import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PROPS } from '../data/maps/props';
import atlas from '../data/maps/scenery.json';
import { TILE } from '../src/core/scale';
import { decodePng } from './png';
import { sceneryFiles } from './gen-scenery';

const files = sceneryFiles();

describe('code-drawn scenery (#235)', () => {
  it('the committed files are what the code draws (run `bun run scenery:gen` if not)', () => {
    for (const [path, bytes] of files) {
      const committed = readFileSync(path);
      // Two zlibs pack the same pixels differently: compare the pixels.
      const same = path.endsWith('.png')
        ? Buffer.from(decodePng(committed).data).equals(Buffer.from(decodePng(bytes).data))
        : committed.equals(bytes);
      expect(same, path).toBe(true);
    }
  });

  it('draws everything a plan may name, as wide as the ground it takes', () => {
    for (const [key, { foot }] of Object.entries(PROPS)) {
      const frame = (atlas as Record<string, { width: number }>)[key];
      expect(frame, key).toBeDefined();
      const wide = foot[0].length;
      expect(frame?.width ?? 0, key).toBeGreaterThan((wide - 0.5) * TILE - TILE);
    }
  });
});
