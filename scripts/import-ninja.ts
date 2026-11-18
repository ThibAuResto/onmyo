/**
 * Copies the few Ninja Adventure files the game uses from the raw pack
 * (assets-src/, not in git) into public/assets/ninja/.
 * PNG heights are trimmed down to a multiple of 16 so every tileset is whole tiles
 * (UI images excepted).
 *
 * Usage: bun run assets:ninja
 * The pack is CC0 (Pixel-boy & AAA); its license travels with the files.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';
import { chunk } from './png';

/** The pack, unzipped with its top folder flattened: Actor/, Backgrounds/, Ui/… right here. */
const PACK = 'assets-src/ninja-adventure';
const OUT = 'public/assets/ninja';
const TILE = 16;

/** Destination (under OUT) → source (under PACK). */
const FILES: Record<string, string> = {
  'LICENSE.txt': 'LICENSE.txt',
  'tileset-floor.png': 'Backgrounds/Tilesets/TilesetFloor.png',
  'tileset-nature.png': 'Backgrounds/Tilesets/TilesetNature.png',
  'tileset-house.png': 'Backgrounds/Tilesets/TilesetHouse.png',
  'tileset-camp.png': 'Backgrounds/Tilesets/tileset_camp.png',
  'interior-floor.png': 'Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png',
  'interior-wall.png': 'Backgrounds/Tilesets/Interior/TilesetWallSimple.png',
  'boy.png': 'Actor/Character/Boy/SpriteSheet.png',
  'kappa.png': 'Actor/Monster/KappaGreen/SpriteSheet.png',
  'master.png': 'Actor/Character/Master/SpriteSheet.png',
  'bamboo.png': 'Actor/Monster/Bamboo/SpriteSheet.png',
  'dialog-box.png': 'Ui/Dialog/DialogueBoxSimple.png',
};

/** PNGs copied as they are, not trimmed to whole tiles. */
const UNTRIMMED = new Set(['dialog-box.png']);

if (!existsSync(PACK)) {
  console.error(
    `Pack not found: ${PACK}\nUnzip "Ninja Adventure - Asset Pack.zip" and move its contents (Actor/, Backgrounds/, Ui/…) there first.`,
  );
  process.exit(1);
}

for (const [dest, src] of Object.entries(FILES)) {
  const from = join(PACK, src);
  const to = join(OUT, dest);
  mkdirSync(dirname(to), { recursive: true });
  // UI images are not tile grids: keep them whole.
  if (to.endsWith('.png') && !UNTRIMMED.has(dest)) {
    const { png, trimmed } = trimPngHeight(readFileSync(from), TILE);
    writeFileSync(to, png);
    console.log(`${src} → ${to}${trimmed ? ` (trimmed ${trimmed} px)` : ''}`);
  } else if (to.endsWith('.txt')) {
    // The pack ships CRLF text; write LF so git (eol=lf) sees no change.
    writeFileSync(to, readFileSync(from, 'utf8').replace(/\r\n/g, '\n'));
    console.log(`${src} → ${to}`);
  } else {
    copyFileSync(from, to);
    console.log(`${src} → ${to}`);
  }
}

/**
 * Drops the bottom rows of a non-interlaced PNG so its height is a multiple of `step`.
 * PNG row filters only look at rows above, so cutting the tail of the image data is safe.
 */
function trimPngHeight(png: Buffer, step: number): { png: Buffer; trimmed: number } {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const [bitDepth, colorType, , , interlace] = png.subarray(24, 29);
  const keep = height - (height % step);
  if (keep === height) return { png, trimmed: 0 };
  if (interlace !== 0) throw new Error('Interlaced PNG: cannot trim');

  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType ?? -1];
  if (channels === undefined || bitDepth === undefined) throw new Error('Unknown PNG format');
  const rowBytes = 1 + Math.ceil((width * channels * bitDepth) / 8);

  const before: Buffer[] = [];
  const idat: Buffer[] = [];
  const after: Buffer[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    const chunk = png.subarray(at, at + 12 + length);
    const type = chunk.toString('latin1', 4, 8);
    if (type === 'IDAT') idat.push(chunk.subarray(8, 8 + length));
    else (idat.length ? after : before).push(chunk);
    at += 12 + length;
  }

  const ihdr = before[0];
  if (ihdr === undefined) throw new Error('PNG without IHDR');
  const ihdrData = Buffer.from(ihdr.subarray(8, 8 + 13));
  ihdrData.writeUInt32BE(keep, 4);
  const data = inflateSync(Buffer.concat(idat)).subarray(0, keep * rowBytes);
  return {
    png: Buffer.concat([
      png.subarray(0, 8),
      chunk('IHDR', ihdrData),
      ...before.slice(1),
      chunk('IDAT', deflateSync(data)),
      ...after,
    ]),
    trimmed: height - keep,
  };
}
