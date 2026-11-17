import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CODE_TILESET } from '../data/maps/codePatch';
import { buildTileset } from '../src/core/art/tiles';
import { decodePng, encodePng } from './png';

describe('code-drawn tileset', () => {
  it('the committed PNG is what the code draws (run `bun run tiles:gen` if not)', () => {
    const committed = decodePng(readFileSync(`public/assets/gen/${CODE_TILESET}.png`));
    const drawn = buildTileset();
    expect([committed.width, committed.height]).toEqual([drawn.width, drawn.height]);
    expect(Buffer.from(committed.data).equals(Buffer.from(drawn.data))).toBe(true);
  });
});

describe('png', () => {
  it('reads back what it writes', () => {
    const image = buildTileset();
    const back = decodePng(encodePng(image));
    expect(Buffer.from(back.data).equals(Buffer.from(image.data))).toBe(true);
  });
});
