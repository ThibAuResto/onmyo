import Phaser from 'phaser';
import {
  DIALOGUE_BAND,
  FONTS,
  PAGE_ARROW,
  PANEL,
  WASHI_COLORS,
  type BadgeStyle,
  type PostsPanelStyle,
  type WashiFont,
} from '../../data/ui/washi';
import { crescent } from '../core/ui/crescent';
import type { UiRect } from '../core/ui/dialogueBand';
import type { Accent } from '../core/ui/accent';
import { badgeWidth } from '../core/ui/battleLayout';
import type { Translator } from '../core/i18n/Translator';
import { TYPES, type TypeId } from '../../data/combat/types';
import { reportLoadErrors } from './loadErrors';
import { showText } from './pixelText';

/** Loads the washi fonts once for the whole game (ADR 0009). */
export function preloadWashi(scene: Phaser.Scene): void {
  reportLoadErrors(scene);
  const loaded = new Set([...document.fonts].map((face) => face.family));
  for (const { key, url } of Object.values(FONTS)) {
    if (!loaded.has(key)) scene.load.font(key, url, 'woff2');
  }
}

/** A colour (0xrrggbb) as a CSS string, for text. */
export function cssColor(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

/** Ink colour as a CSS string, for text. */
export const INK = cssColor(WASHI_COLORS.ink);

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
  /**
   * The accent seal in the top-right corner: with its moon, or the cross that
   * closes a panel (#534), or small and plain on the battle's creature cards.
   */
  readonly seal?: 'moon' | 'cross' | 'plain';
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
  if (options.seal !== undefined) {
    // Over the corner, sharing the panel's border.
    const size = options.seal === 'plain' ? seal.plainSize : seal.size;
    drawSeal(g, { x: x + width - size, y, width: size, height: size }, accent, options.seal);
  }
}

/** A square of the accent, and what is on it. */
export function drawSeal(
  g: Phaser.GameObjects.Graphics,
  square: UiRect,
  accent: Accent,
  shows: 'moon' | 'cross' | 'plain',
): void {
  g.fillStyle(WASHI_COLORS.ink, 1).fillRect(square.x, square.y, square.width, square.height);
  const inside = inset(square, PANEL.border);
  g.fillStyle(accent.color, 1).fillRect(inside.x, inside.y, inside.width, inside.height);
  if (shows === 'moon') drawMoon(g, square, accent);
  if (shows === 'cross') drawCross(g, square, accent);
}

/** Two strokes, pixel by pixel, in the middle of a square. */
function drawCross(g: Phaser.GameObjects.Graphics, square: UiRect, accent: Accent): void {
  const { size, stroke } = PANEL.cross;
  const x = square.x + Math.round((square.width - size - stroke + 1) / 2);
  const y = square.y + Math.round((square.height - size) / 2);
  g.fillStyle(accent.moon, 1);
  for (let i = 0; i < size; i++) {
    g.fillRect(x + i, y + i, stroke, 1);
    g.fillRect(x + size - 1 - i, y + i, stroke, 1);
  }
}

/** A crescent moon in the accent's moon colour, centred on a square of the accent. */
function drawMoon(g: Phaser.GameObjects.Graphics, square: UiRect, accent: Accent): void {
  const { radius, ...cut } = PANEL.moon;
  const centre = { x: square.x + square.width / 2, y: square.y + square.height / 2 };
  const outline = crescent(centre, Math.min(square.width, square.height) * radius, cut);
  g.fillStyle(accent.moon, 1);
  g.fillPoints(
    outline.map(({ x, y }) => new Phaser.Math.Vector2(x, y)),
    true,
  );
}

/**
 * The ofuda's accent column, shared by the dialogue and the battle: an ink
 * edge on its right, the moon at its top, a thin line, a diamond at its foot.
 */
export function drawOfudaColumn(
  g: Phaser.GameObjects.Graphics,
  column: UiRect,
  accent: Accent,
): void {
  const { moonSize, moonTop, lineGap, lineAlpha, diamond, diamondBottom } =
    DIALOGUE_BAND.columnMarks;
  const { border } = PANEL;
  const inside = {
    x: column.x + border,
    y: column.y + border,
    height: column.height - 2 * border,
  };
  g.fillStyle(accent.color, 1);
  g.fillRect(inside.x, inside.y, column.width - border, inside.height);
  g.fillStyle(WASHI_COLORS.ink, 1);
  g.fillRect(column.x + column.width, inside.y, border, inside.height);

  const centre = column.x + Math.round(column.width / 2);
  const moon = {
    x: centre - moonSize / 2,
    y: column.y + moonTop,
    width: moonSize,
    height: moonSize,
  };
  drawMoon(g, moon, accent);
  const diamondTop = column.y + column.height - diamondBottom - diamond;
  const lineTop = moon.y + moonSize + lineGap;
  g.fillStyle(accent.moon, lineAlpha);
  g.fillRect(centre, lineTop, 1, diamondTop - lineGap - lineTop);
  g.fillStyle(accent.moon, 1);
  fillDiamond(g, centre, diamondTop + diamond / 2, diamond);
}

/** A diamond `size` px across, centred on (x, y), in the current fill. */
function fillDiamond(g: Phaser.GameObjects.Graphics, x: number, y: number, size: number): void {
  const half = size / 2;
  g.fillTriangle(x - half, y, x + half, y, x, y - half);
  g.fillTriangle(x - half, y, x + half, y, x, y + half);
}

/** The menu cursor (GAME_DESIGN.md §9.1): a diamond of the accent with an ink border, centred on (x, y). */
export function drawCursor(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  size: number,
  accent: Accent,
): void {
  g.fillStyle(WASHI_COLORS.ink, 1);
  fillDiamond(g, x, y, size + 2 * PANEL.border * Math.SQRT2);
  g.fillStyle(accent.color, 1);
  fillDiamond(g, x, y, size);
}

/** At a compact panel's side, level with `y`: more is that way (#137). */
export function drawPageArrow(
  g: Phaser.GameObjects.Graphics,
  panel: UiRect,
  y: number,
  to: 'left' | 'right',
  accent: Accent,
): void {
  const { width, height, inset } = PAGE_ARROW;
  const sign = to === 'left' ? 1 : -1;
  const tip = to === 'left' ? panel.x + inset : panel.x + panel.width - inset;
  const back = tip + sign * width;
  g.fillStyle(accent.color, 1);
  g.fillTriangle(back, y - height / 2, back, y + height / 2, tip, y);
}

/** The chosen item (GAME_DESIGN.md §9.1): white washi inside an ink border. */
export function drawChosen(g: Phaser.GameObjects.Graphics, rect: UiRect): void {
  g.fillStyle(WASHI_COLORS.white, 1);
  g.fillRect(rect.x, rect.y, rect.width, rect.height);
  frame(g, rect, WASHI_COLORS.ink, 1);
}

/** A button filled with the accent (#530): its moon and `label` in the middle, a thin line round them. */
export function drawSealButton(
  g: Phaser.GameObjects.Graphics,
  label: Phaser.GameObjects.Text,
  box: UiRect,
  { button, buttonLineAlpha }: Pick<PostsPanelStyle, 'button' | 'buttonLineAlpha'>,
  accent: Accent,
  chosen: boolean,
): void {
  const { moon, gap, line, text } = button;
  g.fillStyle(WASHI_COLORS.ink, 1).fillRect(box.x, box.y, box.width, box.height);
  const inside = inset(box, PANEL.border);
  g.fillStyle(accent.color, 1).fillRect(inside.x, inside.y, inside.width, inside.height);
  frame(g, inset(box, line), accent.moon, chosen ? 1 : buttonLineAlpha);
  label.setFontSize(text.size).setColor(cssColor(accent.moon));
  const left = box.x + Math.round((box.width - moon - gap - label.width) / 2);
  const top = box.y + (box.height - moon) / 2;
  drawMoon(g, { x: left, y: top, width: moon, height: moon }, accent);
  label.setPosition(left + moon + gap, centred(box.y, box.height, label));
}

/** The kanji and the name of a type badge. */
export interface BadgeTexts {
  readonly kanji: Phaser.GameObjects.Text;
  readonly name: Phaser.GameObjects.Text;
}

/**
 * A type badge (GAME_DESIGN.md §5.2): the kanji on its tint, then the name
 * on white, in an ink border. Returns where it ends.
 */
export function drawBadge(
  g: Phaser.GameObjects.Graphics,
  texts: BadgeTexts,
  style: BadgeStyle,
  type: string,
  words: Translator,
  x: number,
  y: number,
  named = true,
): number {
  const def = TYPES[type as TypeId];
  showText(texts.kanji, def.kanji);
  // `setColor` redraws the text: only when the colour changes.
  const color = cssColor(WASHI_COLORS[def.kanjiColor]);
  if (texts.kanji.style.color !== color) texts.kanji.setColor(color);
  showText(texts.name, words.t(def.name));
  const h = style.height;
  const width = named ? badgeWidth(style, texts.name.width) : h;
  g.fillStyle(WASHI_COLORS.ink, 1);
  g.fillRect(x, y, width, h);
  g.fillStyle(def.color, 1);
  g.fillRect(x + 1, y + 1, h - 2, h - 2);
  if (named) {
    g.fillStyle(WASHI_COLORS.white, 1);
    g.fillRect(x + h, y + 1, width - h - 1, h - 2);
  } else {
    texts.name.setVisible(false);
  }
  texts.kanji.setPosition(x + Math.round((h - texts.kanji.width) / 2), centred(y, h, texts.kanji));
  texts.name.setPosition(x + h + style.padX, centred(y, h, texts.name));
  return x + width;
}

/** Top of `text` so that it sits centred on a row `height` px high starting at `top`. */
export function centred(top: number, height: number, text: Phaser.GameObjects.Text): number {
  return top + Math.round((height - text.height) / 2);
}

/** Dashes of a dotted line: `length` px of ink, then `gap` px of nothing. */
export interface Dash {
  readonly length: number;
  readonly gap: number;
  readonly alpha: number;
}

/** Fills a box whose corners round off in whole pixels, in the current fill style. */
export function pebble(g: Phaser.GameObjects.Graphics, rect: UiRect, radius: number): void {
  const { x, y, width, height } = rect;
  for (let row = 0; row < height; row++) {
    const fromEdge = Math.min(row, height - 1 - row) + 0.5;
    const rise = Math.max(0, radius - fromEdge);
    const cut = Math.round(radius - Math.sqrt(radius ** 2 - rise ** 2));
    g.fillRect(x + cut, y + row, width - 2 * cut, 1);
  }
}

/** A 1 px dotted line, across (`horizontal`) or down from (x, y), `length` px long. */
export function dottedLine(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  length: number,
  horizontal: boolean,
  dash: Dash,
): void {
  g.fillStyle(WASHI_COLORS.ink, dash.alpha);
  for (let at = 0; at < length; at += dash.length + dash.gap) {
    const piece = Math.min(dash.length, length - at);
    if (horizontal) g.fillRect(x + at, y, piece, 1);
    else g.fillRect(x, y + at, 1, piece);
  }
}

/** A 1 px dotted rectangle outline: an empty cell. */
export function dottedFrame(g: Phaser.GameObjects.Graphics, rect: UiRect, dash: Dash): void {
  const { x, y, width, height } = rect;
  dottedLine(g, x, y, width, true, dash);
  dottedLine(g, x, y + height - 1, width, true, dash);
  dottedLine(g, x, y + 1, height - 2, false, dash);
  dottedLine(g, x + width - 1, y + 1, height - 2, false, dash);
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
