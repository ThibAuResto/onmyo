/**
 * The washi interface: paper laid over the world (GAME_DESIGN.md §9.1,
 * « Interface : les écrans »). Sizes are in interface pixels (640×360 frame).
 */

/** Colours that never change with the years. */
export const WASHI_COLORS = {
  paper: 0xf4ead5,
  /** The chosen item's background. */
  white: 0xfbf8f0,
  ink: 0x121018,
  /** Secondary text. */
  stone: 0x4a4a52,
} as const;

/** The accent: seal, ofuda column, cursor, gesture zone. Only it changes with the years. */
export const ACCENTS = {
  /** Year 1, warm vermilion. Years 2 to 6 sit between it and year 7. */
  firstYear: 0xc23b22,
  /** Year 7, dark red. */
  lastYear: 0x8c1c13,
  /** After the light ending: moon gold, with an ink moon on the seal. */
  light: 0xf6d77a,
  /** After the dark ending: night indigo. */
  darkness: 0x1b1f3b,
} as const;

/** The paper panel shared by every screen. */
export const PANEL = {
  /** Ink border width. */
  border: 1,
  /** The inner ink line, this much paper inside the border… */
  innerLineInset: 3,
  /** …at this share of ink. */
  innerLineAlpha: 0.28,
  /** Short shadow, down and to the right, with no blur. */
  shadow: { x: 2, y: 3, alpha: 0.4 },
  /** The accent seal over the top-right corner, ink-bordered, with a cream crescent moon. */
  seal: { size: 20 },
  /** The crescent: a moon disc (`radius`, a share of its square), cut by an accent disc (shares of that radius). */
  moon: { radius: 0.4, cutX: 0.55, cutY: -0.3, cutRadius: 0.85 },
} as const;

/** The washi fonts (ADR 0009): one family per weight, loaded by `this.load.font`. */
export const FONTS = {
  /** Zen Maru Gothic 500: sentences. */
  text: { key: 'zen-maru-500', url: 'assets/fonts/zen-maru-gothic-500.woff2' },
  /** Zen Maru Gothic 700: choices and numbers. */
  strong: { key: 'zen-maru-700', url: 'assets/fonts/zen-maru-gothic-700.woff2' },
  /** Shippori Mincho 700: titles, names and type kanji. */
  title: { key: 'shippori-mincho-700', url: 'assets/fonts/shippori-mincho-700.woff2' },
} as const;

export type WashiFont = keyof typeof FONTS;

/** Readability (GAME_DESIGN.md §9.1): no text under this size, multi-line text at least this spaced. */
export const READABILITY = { minSize: 8, minLineHeight: 1.5 } as const;

/**
 * The ofuda band of the dialogue, as in the #130 mockup (« Menus washi
 * d'onmyo », drawn at ×2: every value here is half of it).
 */
export const DIALOGUE_BAND = {
  /** From the sides and from the bottom of the screen. */
  side: 20,
  bottom: 16,
  height: 84,
  /** The accent column on the left: the moon at its top, a thin line, a diamond at its foot. */
  column: 28,
  columnMarks: {
    moonSize: 14,
    moonTop: 7,
    lineGap: 6,
    lineAlpha: 0.55,
    diamond: 5,
    diamondBottom: 7,
  },
  /** Space around the text: from the column, from the right edge, from the top. */
  padLeft: 16,
  padRight: 18,
  padTop: 13,
  /** The line, in Zen Maru Gothic 500. */
  text: { font: 'text', size: 12, lineHeight: 18, maxLines: 3 },
  /** The speaker's paper tab, above the band, in Shippori Mincho 700, `left` px right of the column. */
  name: { font: 'title', size: 11, left: 8, padX: 9, height: 20, overlap: 8, maxWidth: 220 },
  /** The triangle at the bottom right once the line is whole: it fades and sinks a little, then back. */
  more: { width: 11, height: 8, right: 15, bottom: 11, periodSeconds: 1.2, faint: 0.55, sink: 2 },
} as const;
