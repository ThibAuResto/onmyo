import Phaser from 'phaser';

/** m5x7 by Daniel Linssen (managore.itch.io): the debug panel's pixel font (ADR 0009). */
const FONT = { key: 'm5x7', url: 'assets/fonts/m5x7.ttf' };

export const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: FONT.key,
  // One font pixel per interface pixel at 16 px: any other size blurs or breaks its pixels.
  fontSize: '16px',
  color: '#3e2731',
};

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

/** Writes lines one under the other, each as high as its style says. */
export function spread(
  text: Phaser.GameObjects.Text,
  lines: readonly string[],
  { size, height }: { readonly size: number; readonly height: number },
): void {
  text.setFontSize(size).setLineSpacing(0);
  showText(text, lines.join('\n'));
  const gaps = lines.length - 1;
  if (gaps > 0) text.setLineSpacing(Math.floor((lines.length * height - text.height) / gaps));
}
