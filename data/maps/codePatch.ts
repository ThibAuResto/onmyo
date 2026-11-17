import type { Patch } from '../../src/core/art/tiles';

/**
 * Code-drawn ground on the outdoor map (spike #12), south of the starting road.
 * `bun run tiles:gen` writes it into data/maps/outdoor.tmj; the map tests check they agree.
 * Letters: g grass, p path, w wall.
 */
export const OUTDOOR_PATCH: Patch = {
  x: 19,
  y: 16,
  rows: [
    'ggppgwww', //
    'ggppgwww',
    'ggppgwww',
    'ggppgggg',
    'ggpppppp',
    'ggpppppp',
  ],
  // The path comes down from the road (whose tiles above it are plain road, no grass edge).
  openings: [
    { x: 21, y: 15 },
    { x: 22, y: 15 },
  ],
};

/** Name of the code-drawn tileset, in Tiled and as a texture key. */
export const CODE_TILESET = 'tileset-code';
