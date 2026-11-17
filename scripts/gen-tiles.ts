/**
 * Code-drawn tiles (src/core/art/tiles.ts):
 * - writes the tileset to public/assets/gen/tileset-code.png;
 * - writes OUTDOOR_PATCH (data/maps/codePatch.ts) into data/maps/outdoor.tmj, with the tileset's
 *   entry (size, colliding tiles), so the map follows any change of layout;
 * - writes a ×4 preview of each texture tiled 2×2 to docs/spikes/12-code-tiles.png.
 * The tests (scripts/gen-tiles.test.ts, src/core/world/maps.test.ts) fail if one is out of date.
 *
 * Usage: bun run tiles:gen
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CODE_TILESET, OUTDOOR_PATCH } from '../data/maps/codePatch';
import { blit, createBitmap, resizeNearest } from '../src/core/art/pixels';
import {
  buildTileset,
  COLLIDING,
  grassTexture,
  pathTexture,
  placePatch,
  TILE,
  TILE_COUNT,
  TILESET_COLUMNS,
  TILESET_ROWS,
  wallTexture,
} from '../src/core/art/tiles';
import { encodePng } from './png';

const TILESET_PNG = `public/assets/gen/${CODE_TILESET}.png`;
const MAP = 'data/maps/outdoor.tmj';
const PREVIEW = 'docs/spikes/12-code-tiles.png';

interface TiledTileset {
  firstgid: number;
  name: string;
  [key: string]: unknown;
}
interface TiledLayer {
  name: string;
  data?: number[];
}
interface TiledMap {
  width: number;
  layers: TiledLayer[];
  tilesets: TiledTileset[];
}

function writeTileset(): void {
  mkdirSync('public/assets/gen', { recursive: true });
  writeFileSync(TILESET_PNG, encodePng(buildTileset()));
  console.log(TILESET_PNG);
}

function writeMap(): void {
  const raw = readFileSync(MAP, 'utf8');
  const map = JSON.parse(raw) as TiledMap;
  let tileset = map.tilesets.find((t) => t.name === CODE_TILESET);
  if (!tileset) {
    // New tilesets go after the last one.
    const last = map.tilesets.reduce(
      (end, t) => Math.max(end, t.firstgid + Number(t['tilecount'] ?? 0)),
      1,
    );
    tileset = { firstgid: last, name: CODE_TILESET };
    map.tilesets.push(tileset);
  }
  Object.assign(tileset, {
    image: `../../${TILESET_PNG}`,
    imagewidth: TILESET_COLUMNS * TILE,
    imageheight: TILESET_ROWS * TILE,
    columns: TILESET_COLUMNS,
    tilecount: TILE_COUNT,
    tilewidth: TILE,
    tileheight: TILE,
    margin: 0,
    spacing: 0,
    tiles: COLLIDING.map((id) => ({
      id,
      properties: [{ name: 'collides', type: 'bool', value: true }],
    })),
  });

  const layer = (name: string): number[] => {
    const data = map.layers.find((l) => l.name === name)?.data;
    if (!data) throw new Error(`${MAP}: no tile layer "${name}"`);
    return data;
  };
  const ground = layer('ground');
  const deco = layer('deco');
  for (const cell of placePatch(OUTDOOR_PATCH)) {
    const i = cell.y * map.width + cell.x;
    ground[i] = tileset.firstgid + cell.ground;
    deco[i] = cell.deco === null ? 0 : tileset.firstgid + cell.deco;
  }
  writeFileSync(MAP, JSON.stringify(map) + (raw.endsWith('\n') ? '\n' : ''));
  console.log(MAP);
}

function writePreview(): void {
  const textures = [grassTexture(), pathTexture(), wallTexture()];
  const preview = createBitmap(128 * textures.length, 128);
  textures.forEach((texture, i) => {
    for (const [dx, dy] of [
      [0, 0],
      [64, 0],
      [0, 64],
      [64, 64],
    ] as const) {
      blit(preview, texture, i * 128 + dx, dy);
    }
  });
  writeFileSync(PREVIEW, encodePng(resizeNearest(preview, preview.width * 4, preview.height * 4)));
  console.log(PREVIEW);
}

writeTileset();
writeMap();
writePreview();
