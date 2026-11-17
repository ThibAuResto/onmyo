import Phaser from 'phaser';

/** Ninja Adventure UI: the box under every text panel, and its pixel font. */
export const BOX = {
  key: 'dialog-box',
  url: 'assets/ninja/dialog-box.png',
  width: 316,
  height: 60,
};
export const FONT = { key: 'normal-font', url: 'assets/ninja/normal-font.ttf' };

export const TEXT_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: FONT.key,
  // The font is drawn on a 9 px grid: any other size blurs or breaks its pixels.
  fontSize: '9px',
  color: '#3e2731',
};

/** Loads the box and the font once for the whole game. */
export function preloadPixelUi(scene: Phaser.Scene): void {
  if (!scene.textures.exists(BOX.key)) {
    scene.load.image(BOX.key, BOX.url);
    scene.load.font(FONT.key, FONT.url, 'truetype');
  }
}

/** The font's space is 1 px wide, too thin to read words apart: draw three. */
export const WIDE_SPACE = '   ';

export function widenSpaces(text: string): string {
  return text.replaceAll(' ', WIDE_SPACE);
}

/** Sets a text only when it changed: each `setText` redraws its canvas. */
export function showText(object: Phaser.GameObjects.Text, text: string): void {
  if (object.text !== text) object.setText(text);
}
