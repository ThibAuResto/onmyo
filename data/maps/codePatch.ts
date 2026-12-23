import type { Patch } from '../../src/core/art/tiles';

/**
 * Code-drawn ground on the outdoor map: the academy's walled garden, south of the road, open
 * north and south. Born in spike #12, kept on purpose (#72, GAME_DESIGN.md §9.2) as provisional
 * ground until the final art. `bun run tiles:gen` writes it into data/maps/outdoor.tmj; the map
 * tests check they agree. Letters: g grass, p path, w wall.
 */
export const OUTDOOR_PATCH: Patch = {
  x: 17,
  y: 16,
  rows: [
    'wwwwppwwww', //
    'wgggppgggw',
    'wgggppgggw',
    'wgggppgggw',
    'wgggppgggw',
    'wwwwppwwww',
  ],
  // The path goes on as plain road outside both gates.
  openings: [
    { x: 21, y: 15 },
    { x: 22, y: 15 },
    { x: 21, y: 22 },
    { x: 22, y: 22 },
  ],
};

/** Name of the code-drawn tileset, in Tiled and as a texture key. */
export const CODE_TILESET = 'tileset-code';
