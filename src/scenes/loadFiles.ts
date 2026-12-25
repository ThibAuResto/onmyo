import type Phaser from 'phaser';
import type { GameFile } from '../story/files';

/** Asks for the files not here yet: a zone loads only what it adds. To call from `preload`. */
export function loadFiles(scene: Phaser.Scene, files: readonly GameFile[]): void {
  for (const file of files) {
    const { key, url } = file;
    if (file.kind === 'map') {
      if (!scene.cache.tilemap.exists(key)) scene.load.tilemapTiledJSON(key, url);
      continue;
    }
    if (scene.textures.exists(key)) continue;
    if (file.kind === 'image') scene.load.image(key, url);
    else scene.load.spritesheet(key, url, { frameWidth: file.size, frameHeight: file.size });
  }
}
