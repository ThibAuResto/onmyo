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
import { trimPngHeight } from './png';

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
