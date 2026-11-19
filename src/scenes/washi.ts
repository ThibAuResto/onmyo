import Phaser from 'phaser';
import { FONTS, PANEL, WASHI_COLORS, type WashiFont } from '../../data/ui/washi';
import type { UiRect } from '../core/ui/dialogueBand';
import type { Accent } from '../core/ui/accent';

/** Loads the washi fonts once for the whole game (ADR 0009). */
export function preloadWashi(scene: Phaser.Scene): void {
  const loaded = new Set([...document.fonts].map((face) => face.family));
  for (const { key, url } of Object.values(FONTS)) {
    if (!loaded.has(key)) scene.load.font(key, url, 'woff2');
  }
}

/** Ink colour as a CSS string, for text. */
export const INK = `#${WASHI_COLORS.ink.toString(16).padStart(6, '0')}`;

/** A text in a washi font, drawn at `resolution` device pixels per interface pixel. */
export function washiText(
  scene: Phaser.Scene,
  font: WashiFont,
  size: number,
  resolution: number,
): Phaser.GameObjects.Text {
  return scene.add.text(0, 0, '', {
    fontFamily: FONTS[font].key,
    fontSize: `${size}px`,
    color: INK,
    resolution,
  });
}

/** What to draw on a paper panel besides the paper itself. */
export interface PaperOptions {
  /** The accent seal with its moon, in the top-right corner. */
  readonly seal?: boolean;
  /** The ink line just inside the border. */
  readonly innerLine?: boolean;
}

/**
 * A sheet of washi (GAME_DESIGN.md §9.1): short shadow, cream paper, ink
 * border, faint inner line, and the accent seal. Square corners, no blur.
 * Every edge is a filled rectangle on whole interface pixels: crisp at any zoom.
 */
export function drawPaper(
  g: Phaser.GameObjects.Graphics,
  rect: UiRect,
  accent: Accent,
  options: PaperOptions = {},
): void {
  const { x, y, width, height } = rect;
  const { border, innerLineInset, innerLineAlpha, shadow, seal } = PANEL;
  g.fillStyle(WASHI_COLORS.ink, shadow.alpha);
  g.fillRect(x + shadow.x, y + height, width, shadow.y);
  g.fillRect(x + width, y + shadow.y, shadow.x, height - shadow.y);
  g.fillStyle(WASHI_COLORS.ink, 1);
  g.fillRect(x, y, width, height);
  g.fillStyle(WASHI_COLORS.paper, 1);
  g.fillRect(x + border, y + border, width - 2 * border, height - 2 * border);
  if (options.innerLine ?? true) {
    frame(g, inset(rect, border + innerLineInset), WASHI_COLORS.ink, innerLineAlpha);
  }
  if (options.seal) {
    // Over the corner, sharing the panel's border.
    const square = { x: x + width - seal.size, y, width: seal.size, height: seal.size };
    g.fillStyle(WASHI_COLORS.ink, 1);
    g.fillRect(square.x, square.y, square.width, square.height);
    g.fillStyle(accent.color, 1);
    g.fillRect(
      square.x + border,
      square.y + border,
      seal.size - 2 * border,
      seal.size - 2 * border,
    );
    drawMoon(g, square, accent);
  }
}

/** A crescent moon in the accent's moon colour, centred on a square of the accent. */
export function drawMoon(g: Phaser.GameObjects.Graphics, square: UiRect, accent: Accent): void {
  const { radius, cutX, cutY, cutRadius } = PANEL.moon;
  const r = Math.min(square.width, square.height) * radius;
  const centreX = square.x + square.width / 2;
  const centreY = square.y + square.height / 2;
  g.fillStyle(accent.moon, 1);
  g.fillCircle(centreX, centreY, r);
  g.fillStyle(accent.color, 1);
  g.fillCircle(centreX + r * cutX, centreY + r * cutY, r * cutRadius);
}

/** A 1 px rectangle outline. */
export function frame(
  g: Phaser.GameObjects.Graphics,
  rect: UiRect,
  color: number,
  alpha: number,
): void {
  const { x, y, width, height } = rect;
  g.fillStyle(color, alpha);
  g.fillRect(x, y, width, 1);
  g.fillRect(x, y + height - 1, width, 1);
  g.fillRect(x, y + 1, 1, height - 2);
  g.fillRect(x + width - 1, y + 1, 1, height - 2);
}

function inset(rect: UiRect, by: number): UiRect {
  return {
    x: rect.x + by,
    y: rect.y + by,
    width: rect.width - 2 * by,
    height: rect.height - 2 * by,
  };
}
