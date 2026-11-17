import Phaser from 'phaser';
import { bottomCentre, type Size } from '../core/scale';

/** Ninja Adventure UI: the box under every text panel. */
export const BOX = {
  key: 'dialog-box',
  url: 'assets/ninja/dialog-box.png',
  width: 316,
  height: 60,
};

/** m5x7 by Daniel Linssen (managore.itch.io): a pixel font for French and English. */
export const FONT = { key: 'm5x7', url: 'assets/fonts/m5x7.ttf' };

/** Top-left corner of the box, centred at the bottom of the interface, in interface pixels. */
export function boxAt(ui: Size): { left: number; top: number } {
  return bottomCentre(ui, BOX, 2);
}

export const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: FONT.key,
  // One font pixel per interface pixel at 16 px: any other size blurs or breaks its pixels.
  fontSize: '16px',
  color: '#3e2731',
};

/**
 * Where the font's letters sit in a text object, from its top, in interface
 * pixels: capitals start at `top`, stand on `baseline`, descenders end at `bottom`.
 * Bars and badges line up on these, not on the text's line box.
 */
export const GLYPHS = { top: 4, baseline: 11, bottom: 13 };

/**
 * Added to the font's 13 px line box in wrapped texts: 10 px from line to
 * line, so the 60 px box holds 4 lines as it did with the old font.
 */
export const LINE_SPACING = -3;

/** Loads the box and the font once for the whole game. */
export function preloadPixelUi(scene: Phaser.Scene): void {
  if (!scene.textures.exists(BOX.key)) scene.load.image(BOX.key, BOX.url);
  loadFont(scene);
}

/** Phaser keeps fonts in `document.fonts`, not in a cache: load it only once. */
export function loadFont(scene: Phaser.Scene): void {
  const loaded = [...document.fonts].some((face) => face.family === FONT.key);
  if (!loaded) scene.load.font(FONT.key, FONT.url, 'truetype');
}

/** Sets a text only when it changed: each `setText` redraws its canvas. */
export function showText(object: Phaser.GameObjects.Text, text: string): void {
  if (object.text !== text) object.setText(text);
}
