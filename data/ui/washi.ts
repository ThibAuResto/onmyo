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
  /** Cream under ink: the gesture rail, empty trust boxes, the « weak » icon. */
  rail: 0xe6d6b3,
  /** Moon gold: trust boxes and the « strong » icon. */
  gold: 0xe0b04a,
  /** HP bar, and the vermilion trail it leaves as it drops. */
  hp: 0x4f8a4b,
  hpTrail: 0xc23b22,
  /** A save slot that cannot be read. */
  damaged: 0x8c1c13,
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
  seal: { size: 20, plainSize: 11 },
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
  /**
   * The speaker's portrait (#42), in a paper frame standing on the band's left
   * end, over the column: `pad` px of paper round it, the name tab `gap` px on
   * its right.
   */
  portrait: { pad: 2, gap: 4 },
  /** The triangle at the bottom right once the line is whole: it fades and sinks a little, then back. */
  more: { width: 11, height: 8, right: 15, bottom: 11, periodSeconds: 1.2, faint: 0.55, sink: 2 },
  /**
   * The answers, on a paper panel at the band's right, above the name tab
   * (#110): one per row, the cursor diamond left of the one picked.
   */
  choices: {
    font: 'text',
    size: 12,
    rowHeight: 20,
    padX: 12,
    padY: 7,
    cursor: 6,
    cursorGap: 8,
    /** Space between the panel and the name tab under it. */
    gap: 6,
  },
} as const;

/** A type badge (GAME_DESIGN.md §5.2): a tinted square with the kanji, then the name on white. */
export interface BadgeStyle {
  /** Height, and width of the kanji square, border included. */
  readonly height: number;
  /** The kanji, in Shippori Mincho 700. */
  readonly kanjiSize: number;
  /** The name, in Zen Maru Gothic 700, with this much white either side. */
  readonly nameSize: number;
  readonly padX: number;
}

/**
 * The battle screen, from the #130 mockup (« Menus washi d'onmyo », drawn at
 * ×2: values are half of it). The bottom band follows layout A (#134): the
 * message on one line at the top, the attack grid and the spells under it,
 * across the band, so that a 480 px interface still holds 2 × 2 attacks.
 */
export const BATTLE_BAND = {
  /** From the sides and from the bottom of the screen. */
  side: 20,
  bottom: 12,
  /** In the menu; and for a message or a gesture, as high as the dialogue's band. */
  height: 124,
  messageHeight: 84,
  /** The band slides from one height to the other in this long, instead of jumping. */
  slideMs: 120,
  /** The accent column, as in the dialogue. */
  column: 28,
  /** Room around the content, inside the band. */
  pad: { left: 14, right: 14, top: 9, bottom: 10 },
  /** Sentences: the menu's one line, the messages, the gesture's instruction. */
  text: { font: 'text', size: 12, lineHeight: 18 },
  /** Lines a message may take, and a gesture's instruction above its bar. */
  messageLines: 3,
  gestureLines: 2,
  /** Between the menu's line and the grid. */
  promptGap: 6,
  grid: { columnGap: 8, rowGap: 5, cellHeight: 38, padX: 6, padY: 5 },
  /** An attack's name, its effectiveness icon on the right. */
  attack: { font: 'strong', size: 10.5, lineHeight: 13 },
  /** Its badge and gesture under it. */
  badge: { height: 12, kanjiSize: 8, nameSize: 8, padX: 4 } satisfies BadgeStyle,
  gestureTag: { font: 'strong', size: 8, gap: 4 },
  /** The effectiveness icon: a square with a triangle, up (strong) or down (weak). */
  icon: { size: 11, gap: 4, triangle: { width: 6, height: 5 } },
  /** The capture spells, right of the grid past a dotted line. */
  spells: {
    width: 85,
    gap: 11,
    padLeft: 10,
    title: { font: 'title', size: 8.5, height: 13 },
    row: { font: 'strong', size: 10.5, height: 16, gap: 4, padX: 3 },
  },
  /** The cursor's diamond, centred on the left edge of the chosen item. */
  cursor: 7,
  /** Dashes of the dotted lines: the empty cells, the spells' separator. */
  dash: { length: 3, gap: 2, alpha: 0.35 },
  /** The timing bar, under the instruction: rail, accent zone, ink cursor. */
  gestureBar: { gap: 12, height: 17, cursorWidth: 3, cursorOver: 4, burst: 3, burstAlpha: 0.55 },
} as const;

/** The two creature cards: the wild one top left, the shiki right, above the band. */
export const BATTLE_CARD = {
  width: 210,
  /** From the screen's side and top (wild card), and above the band (shiki). */
  side: 20,
  top: 16,
  aboveBand: 8,
  pad: { x: 11, top: 8, bottom: 9 },
  /** Name in Shippori Mincho, its badge beside it. */
  name: { font: 'title', size: 14 },
  nameGap: 7,
  badge: { height: 15, kanjiSize: 9.5, nameSize: 8, padX: 5 } satisfies BadgeStyle,
  /** HP: the bar under the name; the shiki's numbers on its right. */
  hp: { gap: 6, barHeight: 7, rowHeight: 12, text: { font: 'strong', size: 10 }, textGap: 7 },
  /** Trust, once taming has begun: a label, boxes of moon gold, « 1/3 ». */
  trust: {
    gap: 6,
    rowHeight: 8,
    boxes: 3,
    box: { width: 22, height: 6, gap: 2 },
    text: { font: 'strong', size: 8 },
    textGap: 5,
  },
} as const;

/**
 * Where the creatures stand, around the cards, in interface pixels: the wild
 * one just above the shiki's card, the shiki under the wild one's card,
 * its back a little into the band, as seen from behind it.
 */
export const BATTLE_ARENA = {
  /** Between the wild creature's feet and the shiki's card. */
  wildAboveCard: 2,
  /** Between the wild creature's card (trust row shown) and the shiki's head. */
  shikiBelowCard: 2,
  /**
   * Share of the shiki the band hides when there is room, and at most, on
   * the smallest interfaces, where it must clear the wild creature's card.
   */
  shikiInBand: 0.1,
  shikiInBandMax: 0.25,
  /**
   * The parry cue: the wild creature lunges across towards the shiki, this
   * share of the way, but stops `lungeClear` px short of the wild card, which
   * would hide it.
   */
  lungeShare: 0.6,
  lungeClear: 2,
  /** The grass starts this far above the wild creature's feet. */
  groundAboveFeet: 8,
} as const;

/**
 * The save menu, from the #130 mockup (« Menus washi d'onmyo », drawn at ×2:
 * values are half of it). A panel centred on the world: the title, the 3 slots
 * on the left, export, import and close on the right, a message line at the foot.
 */
export const SAVE_PANEL = {
  width: 400,
  height: 250,
  /** Room from the panel's sides to its content. */
  padX: 20,
  /** The title, in Shippori Mincho, in a header closed by a faint ink line. */
  header: {
    height: 48,
    /** The title stops `sealGap` px short of the seal. */
    title: { font: 'title', size: 16, height: 22, sealGap: 6 },
    lineAlpha: 0.3,
  },
  /** Between the header's line and the slots and buttons. */
  bodyTop: 13,
  /** The slots: the name in Shippori Mincho, the detail under it. */
  slot: {
    height: 42,
    gap: 7,
    padX: 10,
    name: { font: 'title', size: 11, top: 7, height: 14 },
    detail: { font: 'text', size: 9.5, top: 22, height: 13 },
  },
  /** Between the slots and the right column's dotted line. */
  columnGap: 14,
  /** Settings, export, import, erase, close: right of a dotted line, their border faint until chosen. */
  buttons: {
    width: 100,
    padLeft: 12,
    height: 24,
    gap: 5,
    padX: 8,
    label: { font: 'strong', size: 10.5 },
    borderAlpha: 0.35,
  },
  /**
   * The message line, under a faint ink line: a sentence, so 12 px Zen Maru
   * Gothic 500 as in §9.1 (the mockup drew it smaller). A diamond marks the
   * import's question.
   */
  footer: { height: 30, text: { font: 'text', size: 12, height: 18 }, mark: 6, markGap: 7 },
  /** The cursor's diamond, centred on the left edge of the chosen item. */
  cursor: 7,
  /** Dashes of the right column's dotted line. */
  dash: { length: 3, gap: 2, alpha: 0.35 },
} as const;

/**
 * The key help on the map (#50): on a small sheet of paper, a keycap with the
 * key's name, then what it does.
 */
export const KEY_PROMPT = {
  height: 21,
  padX: 6,
  cap: { height: 13, padX: 4, font: 'strong', size: 8.5 },
  /** Between a keycap and its label, then between two items. */
  capGap: 5,
  itemGap: 12,
  label: { font: 'strong', size: 10.5 },
  /** Over the head of who the player faces; or from the bottom of the screen. */
  above: 3,
  bottom: 14,
  /** The least room to the screen's edges. */
  margin: 4,
} as const;

/** What the story asks for next (#220): a small paper in the top left corner of the map. */
export const OBJECTIVE_NOTE = {
  margin: 8,
  padX: 8,
  padY: 4,
  font: 'strong',
  size: 10.5,
  lineHeight: 14,
  /** Longer texts wrap; the tests keep them to `maxLines`. */
  maxWidth: 210,
  maxLines: 3,
} as const;

/**
 * The settings (#40), in the save menu's style: a panel centred on the world,
 * one row per setting with its value between two arrows, then « close ».
 */
export const SETTINGS_PANEL = {
  width: 320,
  padX: 20,
  header: {
    height: 48,
    title: { font: 'title', size: 16, height: 22, sealGap: 6 },
    lineAlpha: 0.3,
  },
  /** Between the header's line and the rows, and under the last row. */
  bodyTop: 13,
  bodyBottom: 16,
  row: { height: 26, gap: 7, padX: 10, borderAlpha: 0.35 },
  label: { font: 'strong', size: 10.5 },
  /** The value, centred between its arrows, at the right of its row. */
  value: { font: 'text', size: 10.5, width: 110, arrow: { width: 5, height: 8 } },
  cursor: 7,
} as const;

/** The team and the walled garden, side by side (GAME_DESIGN.md §5.4, #219). */
export const TEAM_PANEL = {
  width: 460,
  padX: 20,
  columnGap: 28,
  headerHeight: 34,
  title: { font: 'title', size: 16 },
  headerAlpha: 0.3,
  /** Above each column, its name. */
  headHeight: 22,
  head: { font: 'strong', size: 10.5 },
  teamRows: 4,
  /** What the garden shows at once: the list scrolls past them. */
  gardenRows: 5,
  row: { height: 32, gap: 2, iconX: 6, icon: 32, textX: 46, padRight: 6 },
  rowAlpha: 0.35,
  name: { font: 'strong', size: 10.5 },
  how: { font: 'text', size: 9.5 },
  bodyBottom: 6,
  footHeight: 28,
  foot: { font: 'text', size: 10.5 },
  cursor: 7,
} as const;

/**
 * The time skip at the end of a year (docs/story.md, #118): a few words on
 * black, one after the other, each faded in, held, then faded out.
 */
export const INTERLUDE = {
  text: { font: 'title', size: 20 },
  fadeMs: 700,
  holdMs: 1600,
} as const;

/** The title screen (#220): the game's name in the sky, its entries under the gate. */
export const TITLE = {
  /** Where the ground starts, as a share of the screen's height. */
  horizon: 0.62,
  /** Its top is a share of the screen's height too. Smaller where it would not leave its margins. */
  name: { font: 'title', size: 52, top: 0.05, height: 64, margin: 16 },
  saved: { font: 'strong', size: 10.5 },
  entry: { font: 'strong', size: 12, width: 190, height: 30, gap: 10, bottom: 34 },
  cursor: 7,
  fadeMs: 350,
} as const;

/** The panel where the player names and dresses their character (GAME_DESIGN.md §4). */
export const AVATAR_PANEL = {
  width: 470,
  padX: 20,
  padY: 10,
  columnGap: 20,
  headerHeight: 34,
  bodyHeight: 192,
  footHeight: 30,
  title: { font: 'title', size: 16 },
  headerAlpha: 0.3,
  rowAlpha: 0.35,
  /** The character walks on the spot, drawn this many times its size. */
  figure: { width: 130, height: 174 },
  zoom: 3,
  stepMs: 180,
  row: {
    height: 36,
    gap: 10,
    padX: 14,
    valueX: 104,
    arrow: 14,
    label: { font: 'strong', size: 11 },
  },
  written: { font: 'strong', size: 16, height: 24 },
  letter: { font: 'strong', size: 12, pitch: 27, gap: 3 },
  foot: { font: 'text', size: 10.5 },
  cursor: 7,
} as const;
