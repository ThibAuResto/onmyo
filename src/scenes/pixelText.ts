import Phaser from 'phaser';

/** m5x7 by Daniel Linssen (managore.itch.io): the debug panel's pixel font (ADR 0009). */
export const FONT = { key: 'm5x7', url: 'assets/fonts/m5x7.ttf' };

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

/** Phaser keeps fonts in `document.fonts`, not in a cache: load it only once. */
export function loadFont(scene: Phaser.Scene): void {
  const loaded = [...document.fonts].some((face) => face.family === FONT.key);
  if (!loaded) scene.load.font(FONT.key, FONT.url, 'truetype');
}

/** Sets a text only when it changed: each `setText` redraws its canvas. */
export function showText(object: Phaser.GameObjects.Text, text: string): void {
  if (object.text !== text) object.setText(text);
}

/** Sets a text's colour only when it changed: each `setColor` redraws its canvas. */
export function tint(object: Phaser.GameObjects.Text, color: string): void {
  if (object.style.color !== color) object.setColor(color);
}
