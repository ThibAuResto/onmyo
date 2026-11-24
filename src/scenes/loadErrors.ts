import Phaser from 'phaser';

/** Logs which file failed and from where: without it, a missing asset is a silent blank. */
function logLoadError(file: Phaser.Loader.File): void {
  console.error(`Asset failed to load: ${file.key} (${String(file.url)})`);
}

/**
 * Reports every file `scene` fails to load. Call in `preload`: the loader drops
 * its listeners at each shutdown, and a second call in the same run adds nothing.
 */
export function reportLoadErrors(scene: Phaser.Scene): void {
  const event = Phaser.Loader.Events.FILE_LOAD_ERROR;
  if (!scene.load.listeners(event).includes(logLoadError)) scene.load.on(event, logLoadError);
}
