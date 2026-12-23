/**
 * Copies the few Ninja Adventure files the game uses from the raw pack
 * (assets-src/, not in git) into public/assets/ninja/.
 * PNG heights are trimmed down to a multiple of 16 so every tileset is whole tiles
 * (portraits excepted: 38×38 images, copied as they are), then drawn twice as large:
 * the game's grid is 32 px (ADR 0010).
 *
 * Usage: bun run assets:ninja
 * The pack is CC0 (Pixel-boy & AAA); its license travels with the files.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { resizeNearest } from '../src/core/art/pixels';
import { decodePng, encodePng, trimPngHeight } from './png';

/** The pack, unzipped with its top folder flattened: Actor/, Backgrounds/, Ui/… right here. */
const PACK = 'assets-src/ninja-adventure';
const OUT = 'public/assets/ninja';
/** The pack's own tile, and how many times larger the game draws it. */
const TILE = 16;
const SCALE = 2;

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
  'woman.png': 'Actor/Character/Woman/SpriteSheet.png',
  'princess.png': 'Actor/Character/Princess/SpriteSheet.png',
  'sorcerer.png': 'Actor/Character/SorcererBlack/SpriteSheet.png',
  'villager3.png': 'Actor/Character/Villager3/SpriteSheet.png',
  'villager4.png': 'Actor/Character/Villager4/SpriteSheet.png',
  'monk.png': 'Actor/Character/Monk/SpriteSheet.png',
  'bamboo.png': 'Actor/Monster/Bamboo/SpriteSheet.png',
  'racoon.png': 'Actor/Monster/GoldRacoon/SpriteSheet.png',
  'mole.png': 'Actor/Monster/Mole2/Mole2.png',
  'beast.png': 'Actor/Monster/Beast2/Beast2.png',
  'portraits/boy.png': 'Actor/Character/Boy/Faceset.png',
  'portraits/master.png': 'Actor/Character/Master/Faceset.png',
  'portraits/kappa.png': 'Actor/Monster/KappaGreen/Faceset.png',
  'portraits/bamboo.png': 'Actor/Monster/Bamboo/Faceset.png',
  'portraits/woman.png': 'Actor/Character/Woman/Faceset.png',
  'portraits/villager3.png': 'Actor/Character/Villager3/Faceset.png',
  'portraits/villager4.png': 'Actor/Character/Villager4/Faceset.png',
  'portraits/sorcerer.png': 'Actor/Character/SorcererBlack/Faceset.png',
  'portraits/monk.png': 'Actor/Character/Monk/Faceset.png',
  'portraits/princess.png': 'Actor/Character/Princess/Faceset.png',
};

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
  if (to.endsWith('.png') && !dest.startsWith('portraits/')) {
    const { png, trimmed } = trimPngHeight(readFileSync(from), TILE);
    const image = decodePng(png);
    writeFileSync(to, encodePng(resizeNearest(image, image.width * SCALE, image.height * SCALE)));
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
