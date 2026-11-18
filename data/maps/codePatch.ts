import type { Patch } from '../../src/core/art/tiles';

/**
 * Code-drawn ground on the outdoor map, south of the starting road. Born in spike #12, kept on
 * purpose (#72, GAME_DESIGN.md §9.2) as provisional ground until a pack replaces it (Jalon 1, #75).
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
