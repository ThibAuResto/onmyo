/**
 * The washi interface: paper laid over the world (GAME_DESIGN.md §9.1,
 * « Interface : les écrans »). Sizes are in interface pixels (640×360 frame).
 */

/** Behind everything, and between two screens (#595): red, green, blue. `index.html` has it too, for while the page loads. */
export const DARK = [0x1a, 0x14, 0x23] as const;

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

/** The tiles behind « Actions », by family (#604): `lit` under the cursor, `spent` when it cannot be used now. */
export const ACTION_TILES = {
  capture: { rest: 0x5e2f5c, lit: 0x8a4a80 },
  support: { rest: 0x2f5a3a, lit: 0x4f8a4b },
  team: { rest: 0x2a3160, lit: 0x3d4a8a },
  spent: { tile: 0xa8a8b0, iconAlpha: 0.45 },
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
  /** The crescent: a moon disc (`radius`, a share of its square), cut by another disc (shares of that radius). */
  moon: { radius: 0.4, cutX: 0.55, cutY: -0.3, cutRadius: 0.85 },
  /** The cross that closes a panel with the mouse (#534): its side, and how thick. */
  cross: { size: 9, stroke: 2 },
} as const;

/** The ink of a button's frame at rest: 3 to 1 on the paper at least (#539). */
const REST_ALPHA = 0.5;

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
   * (#110): a button each (#539), the cursor on the one picked.
   */
  choices: {
    font: 'text',
    size: 12,
    rowHeight: 22,
    rowGap: 3,
    /** From a button's side to its text, then from the paper's edge to the buttons. */
    padX: 12,
    pad: 7,
    borderAlpha: REST_ALPHA,
    cursor: 7,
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
 * message on one line at the top; under it the attacks and « Actions », that opens
 * the spells and the team in their place, by family (#604).
 */
export const BATTLE_BAND = {
  /** From the sides and from the bottom of the screen. */
  side: 20,
  bottom: 12,
  /**
   * With two rows in it, for the team or two answers; for the menu, a message or a gesture,
   * as high as the dialogue's band.
   */
  height: 108,
  menuHeight: 84,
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
  /** Under that line, what there is to pick: `height` in two rows, for the team or two answers. */
  grid: { columnGap: 6, rowGap: 5, height: 65, padX: 5, padY: 5 },
  /** An attack's name, its effectiveness icon on the right. */
  attack: { font: 'strong', size: 10.5, lineHeight: 13 },
  /** Its badge and gesture under it. */
  badge: { height: 12, kanjiSize: 8, nameSize: 8.5, padX: 4 } satisfies BadgeStyle,
  gestureTag: { font: 'strong', size: 8.5, gap: 4 },
  /** The effectiveness icon: a square with a triangle, up (strong) or down (weak). */
  icon: { size: 11, gap: 4, triangle: { width: 6, height: 5 } },
  /**
   * What « Actions » opens: the spells, then the team, a card each (#604): its drawing on a tile
   * of its family's colour, its name under it. In a row, a dotted line in `familyGap` between two
   * families; compact, a row a family, the tile left of the name.
   */
  spells: {
    font: 'strong',
    size: 10.5,
    gap: 4,
    familyGap: 11,
    rowGap: 3,
    padX: 5,
    tile: { at: 'top' as 'top' | 'left', size: 24 },
  },
  /** The button itself, right of the attacks; a triangle after its name says that it opens. */
  actions: { width: 74, gap: 5, triangle: { width: 4, height: 7 } },
  /** The cursor's diamond, centred on the left edge of the chosen item. */
  cursor: 7,
  /** Dashes of the dotted lines: the team's empty places, between two families. */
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
  badge: { height: 15, kanjiSize: 9.5, nameSize: 8.5, padX: 5 } satisfies BadgeStyle,
  /** HP: the bar under the name; the shiki's numbers on its right. */
  hp: { gap: 6, barHeight: 7, rowHeight: 12, text: { font: 'strong', size: 10 }, textGap: 7 },
  /** Trust, once taming has begun: a label, boxes of moon gold, « 1/3 ». */
  trust: {
    gap: 6,
    rowHeight: 8,
    boxes: 3,
    box: { width: 22, height: 6, gap: 2 },
    text: { font: 'strong', size: 8.5 },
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
  /** Compact, how much of both creatures a message's band may hide, in px. */
  compactInBand: 8,
  /** The grass starts this far above the wild creature's feet. */
  groundAboveFeet: 8,
} as const;

/**
 * The key help on the map (#50, #245): a slip of paper with a tail to what it
 * is about, its corners barely softened (#328); in it, a pill with the key's name, then what it does.
 */
export const KEY_PROMPT = {
  height: 20,
  radius: 3,
  /** Room left of the first pill, and right of the last label. */
  padX: 5,
  padEnd: 8,
  colors: {
    edge: 0xc9b48a,
    paper: 0xf4ead5,
    light: 0xfbf8f0,
    pill: 0xe6d6b3,
    shadow: 0x3b2418,
    shadowAlpha: 0.22,
    key: '#6b4226',
    label: '#3b2418',
  },
  cap: { height: 12, padX: 5, radius: 2, font: 'strong', size: 8.5 },
  /** Between a pill and its label, then between two items. */
  capGap: 6,
  itemGap: 12,
  label: { font: 'strong', size: 10.5 },
  /** The tail: rows under the paper, from its widest to its 1 px tip. */
  tail: 4,
  /** Between the tail and the head of who the player faces; or from the bottom of the screen. */
  above: 2,
  bottom: 14,
  /** The least room to the screen's edges. */
  margin: 4,
  fadeMs: 140,
  /**
   * The spell of the map, in the top right corner once learned (#335): its key
   * is dim while the ink dries, a line of ink filling under it, and a press too
   * early shakes the paper. A second spell has its own under it (#45).
   */
  spell: { gauge: 2, dimmed: 0.4, ink: 0x3b2418, shakeMs: 280, shakePx: 3, gap: 4 },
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
  /** Under it, why the story asks for it: lighter, and only where it stays clear of the player. */
  why: { font: 'text', gap: 3, maxLines: 3, alpha: 0.78, clear: 24 },
} as const;

/** Where the player is (#338): a paper under the objective, for a while. The save (#341) keeps its times. */
export const SIGN = {
  /** Between the objective's paper and it. */
  gap: 5,
  padX: 8,
  padY: 3,
  font: 'title',
  size: 11,
  lineHeight: 14,
  fadeMs: 250,
  shownMs: 2800,
  /** The save is said again only after as long, however many are written. */
  savedRestMs: 120_000,
} as const;

/**
 * The game is saved (#481): a scroll in the bottom right corner, written line
 * by line, then sealed. Alone, but for the first time of a game: SIGN says it.
 */
export const SAVED_SCROLL = {
  width: 20,
  height: 20,
  /** How thick its two rods are. */
  rod: 4,
  sheet: { inset: 2, textX: 5, textY: 6, lineGap: 2 },
  /** How long each line of writing is. */
  lines: [10, 8, 10, 5],
  seal: { x: 12, y: 10, size: 5 },
  /** The first line starts, each takes that long, then the seal waits and falls from `fall` px. */
  startMs: 250,
  lineMs: 140,
  sealMs: 90,
  fallMs: 110,
  fall: 5,
  /** To the words beside it, or to the keys under it on a view narrower than `roomy`. */
  gap: 5,
  roomy: 600,
  /** On the menu, to the title. */
  titleGap: 7,
} as const;

/**
 * The settings (#40), in the same style: a panel centred on the world,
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
  row: { height: 26, gap: 7, padX: 10, borderAlpha: REST_ALPHA },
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
  /** Where a list goes on (#539): two arrows level with its name, and a bar at its right. */
  turn: { box: 20, width: 9, height: 5, faint: 0.3 },
  bar: { gap: 4, width: 3, alpha: 0.18 },
  teamRows: 4,
  /** What the garden shows at once: the list scrolls past them. */
  gardenRows: 5,
  row: { height: 32, gap: 2, iconX: 6, icon: 32, textX: 46, padRight: 6 },
  rowAlpha: REST_ALPHA,
  name: { font: 'strong', size: 10.5 },
  how: { font: 'text', size: 9.5 },
  bodyBottom: 6,
  footHeight: 28,
  foot: { font: 'text', size: 10.5 },
  cursor: 7,
} as const;

/**
 * Who watches where, the night of a vigil (#533): a card for each post, every
 * creature on a tray under them, and the button that lets the night fall.
 */
export const POSTS_PANEL = {
  width: 460,
  padX: 20,
  headerHeight: 28,
  title: { font: 'title', size: 16 },
  /** From the top of a card: the post, who stands there, their name, what they will do. */
  card: { height: 98, gap: 9, nameTop: 3, iconTop: 18, icon: 48, whoTop: 67, line: 14 },
  name: { font: 'strong', size: 10.5 },
  how: { font: 'text', size: 9.5 },
  /** Under the cards, two lines: what the creature does, or what to do. */
  noteTop: 2,
  noteHeight: 28,
  note: { font: 'text', size: 10.5 },
  /** Creatures shown at once: the arrows turn to the others. */
  slots: 9,
  slot: { width: 44, height: 40, gap: 3, icon: 36 },
  /** One at a post, or resting. */
  awayAlpha: 0.3,
  lineAlpha: REST_ALPHA,
  buttonTop: 7,
  /** Filled with the accent, unlike all the rest (#530). */
  button: { width: 196, height: 30, text: { font: 'strong', size: 12 }, moon: 20, gap: 4, line: 3 },
  /** The button's thin line: faint, then full under the cursor. */
  buttonLineAlpha: 0.45,
  bottom: 9,
  cursor: 7,
  /** What the mouse or the finger carries, and how far it goes before it does. */
  held: { icon: 52, from: 4 },
} as const;

/**
 * The types as taught in class (#149, docs/types.md): the pentagram of nature
 * and the circle of the soul, side by side, what the chosen type does under them.
 */
export const TYPE_PANEL = {
  width: 460,
  padX: 20,
  headerHeight: 32,
  title: { font: 'title', size: 16 },
  headerAlpha: 0.3,
  /** Under the header's line and over the foot's. */
  bodyPad: 5,
  /** From a circle's middle to the middle of its types. */
  radius: { nature: 58, soul: 46 },
  /** Where the circles' middles stand, as shares of the panel's width. */
  middle: { nature: 0.31, soul: 0.76 },
  node: 22,
  /** Round the chosen type: white, then the accent, each this wide. */
  ring: 1.5,
  kanji: { font: 'title', size: 13 },
  name: { font: 'strong', size: 10.5, height: 15, width: 62, gap: 3 },
  arrow: { faint: 0.22, width: 1.5, head: 7, gap: 3 },
  footHeight: 32,
  foot: { font: 'text', size: 10.5 },
} as const;

/**
 * The time skip at the end of a year (docs/story.md, #118): a few words on
 * black, one after the other, each faded in, held, then faded out.
 */
export const INTERLUDE = {
  text: { font: 'title', size: 20, margin: 16 },
  fadeMs: 700,
  /** Held as long as it takes to read: a start, then so much a letter, and never less than `leastMs`. */
  hold: { startMs: 1400, letterMs: 65, leastMs: 2600 },
} as const;

/**
 * The title screen (#220, #582): the game's name and its entries on the left,
 * the player and their team on the right, before the school. What is drawn in
 * art px keeps the zoom of the picture behind it.
 */
export const TITLE = {
  /** Smaller where it would not leave its margins. */
  name: { font: 'title', size: 32, top: 14, height: 44, margin: 30 },
  entry: {
    font: 'title',
    size: 17,
    x: 30,
    padX: 16,
    width: 170,
    height: 29,
    top: 104,
    alpha: 0.82,
  },
  /** Whose game « Continue » takes up, and where they stand; or what went wrong. */
  saved: {
    who: { font: 'strong', size: 11, height: 15 },
    where: { font: 'text', size: 9.5, height: 14 },
    bottom: 22,
  },
  /** With no game yet, the entries lie on the sea, under the island: a share of the screen's height. */
  atSea: 0.57,
  /** Under the texts, darker towards the edge of the screen: shares of its width, and how dark. */
  shade: { width: 0.44, alpha: 0.62, step: 4 },
  /** Where they stand in the picture, in art px: a step back for every other one. */
  team: {
    x: 440,
    y: 346,
    pitch: 74,
    /** Half of what each takes. */
    half: 44,
    back: 10,
    /** Of the player's sheet: the creatures, as they stand in battle, are drawn at the picture's own. */
    zoom: 2,
    /** From the bottom of their frame up to their feet, in the picture's px. */
    feet: 4,
    /** `width`, a share of their frame. */
    shadow: { width: { player: 0.38, creature: 0.68 }, height: 9, alpha: 0.32 },
    /** They rise by a pixel as they breathe, not all at once. */
    breathMs: 1400,
    staggerMs: 530,
  },
  cursor: 7,
  fadeMs: 350,
} as const;

/** « My notebooks » (#582): one per game, on a table, and what can be done with the one chosen. */
export const NOTEBOOKS = {
  title: { font: 'title', size: 20, x: 50, top: 8, height: 30 },
  /** In art px, as the picture of the table: where the books lie, and how far up the chosen one comes. */
  book: { x: 50, y: 50, pitch: 182, lift: 5, dimmed: 0xc6c0cc },
  /** What is on a book's slip of paper, one under the other. */
  name: { font: 'title', size: 13, least: 7, height: 15 },
  line: { font: 'strong', size: 9.5, height: 12 },
  house: { font: 'text', size: 9.5, height: 12 },
  message: { font: 'text', size: 11.5, height: 20, padX: 10, alpha: 0.72 },
  bar: {
    x: 50,
    bottom: 22,
    height: 38,
    pad: 7,
    gap: 6,
    label: { font: 'strong', size: 10.5 },
    borderAlpha: REST_ALPHA,
  },
  /** How long a game just deleted can be put back (#246). */
  undoMs: 10_000,
  /** The chosen book's diamond, over it. */
  cursor: 8,
} as const;

/**
 * The menu of the map (#584): the edge of the notebook, pulled out on the right
 * from top to bottom. Who plays, what the story asks, then where to go; the map
 * stays in sight on the left.
 */
export const SIDE_MENU = {
  width: 236,
  /** From the page's sides to its content. */
  padX: 15,
  /** The player's bust, as on their notebook; 0 wide, none. */
  head: {
    top: 13,
    height: 46,
    bust: 42,
    gap: 12,
    name: { font: 'title', size: 17, least: 10, height: 23 },
    detail: { font: 'text', size: 10.5, height: 17 },
  },
  lineAlpha: 0.3,
  /** Round what the story asks, then why; or what is wrong with the save, in its place. */
  wordsGap: 9,
  objective: { font: 'strong', size: 11, height: 15 },
  why: { font: 'text', size: 10.5, height: 14, gap: 4 },
  /** Each entry has a tab of its own colour, as the page it opens. */
  row: {
    height: 22,
    /** As high, with more entries than usual. */
    least: 20,
    gap: 4,
    tab: 7,
    padX: 9,
    label: { font: 'strong', size: 11 },
    borderAlpha: REST_ALPHA,
  },
  bottom: 14,
  cursor: 7,
} as const;

/** The colour of each page's tab. */
export const TAB_COLORS = {
  export: 0x4a4a52,
  take: 0x4a4a52,
  team: 0x8c1c13,
  story: 0x24607e,
  keys: 0x2f5a3a,
  settings: 0x6b4226,
  home: 0x3d4a8a,
} as const;

/** The open notebook (#584, #586): a tab for each of its pages on its right edge; compact, across its top. */
export const BOOK = {
  /** Over the map, behind the book. */
  veil: 0.5,
  /** From the page's edge, and from the fold; `body`, from the title's line to what the page says. */
  pad: { side: 14, top: 9, fold: 20, bottom: 8, body: 8 },
  title: { font: 'title', size: 16, height: 26 },
  lineAlpha: 0.3,
  /** Beside a page longer than its place (#594), in its margin. */
  bar: { gap: 3, width: 3, alpha: 0.18, slack: 4 },
  tab: { width: 58, top: 36, height: 30, gap: 6, label: { font: 'strong', size: 10.5 } },
} as const;

/** The story's page (#586): what is asked now and the years on the left, the one chosen told on the right. */
export const STORY_PAGE = {
  objective: { font: 'strong', size: 11, height: 15 },
  why: { font: 'text', size: 10.5, height: 14, gap: 4 },
  years: {
    height: 20,
    padX: 7,
    numberWidth: 14,
    label: { font: 'text', size: 10.5 },
    head: { font: 'strong', size: 11, height: 20 },
  },
  detail: { font: 'text', size: 10.5, height: 20 },
  /** One sentence after the other; no gap, they make one paragraph. */
  told: { font: 'text', size: 11, height: 15, gap: 7 },
  cursor: 7,
} as const;

/** The keys' page (#586): on the island on the left, in a fight on the right; compact, one at a time. */
export const KEYS_PAGE = {
  row: { height: 24, label: { font: 'text', size: 10.5 } },
  cap: { font: 'strong', size: 9, height: 16, padX: 6, gap: 4 },
  /** The caps stand in a column this wide. */
  capWidth: 80,
  note: { font: 'text', size: 10.5, height: 16 },
  /** `beside`: the text starts that far right of its name; 0, under it. */
  fight: {
    name: { font: 'strong', size: 11, height: 15 },
    text: { font: 'text', size: 10.5, height: 14 },
    gap: 8,
    beside: 0,
  },
} as const;

/** The team's page (#584): everyone before the school on the left, each of them on the right. */
export const TEAM_PAGE = {
  /** The picture, in its own px: a part of the title's, as high as `height`; they stand on `floor`. */
  picture: { height: 140, cut: { x: 320, y: 222 }, floor: 10, pitch: 44 },
  /** Under it, the one chosen: who, how they came, what they can do. */
  name: { font: 'title', size: 14, height: 24 },
  how: { font: 'text', size: 10.5, height: 16 },
  /** « Their attacks », then each of them. */
  can: { font: 'strong', size: 10.5, height: 20 },
  attack: { height: 22, gap: 3, padX: 8, label: { font: 'strong', size: 10.5 } },
  badge: { height: 14, kanjiSize: 9, nameSize: 8.5, padX: 5 } satisfies BadgeStyle,
  row: {
    height: 64,
    gap: 4,
    icon: 64,
    padX: 4,
    textX: 76,
    name: { font: 'title', size: 13, height: 22 },
    how: { font: 'text', size: 10.5, height: 16 },
    /** How they came stands under the type, not beside it. */
    howBelow: false as boolean,
  },
  rowAlpha: REST_ALPHA,
  cursor: 7,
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
  rowAlpha: REST_ALPHA,
  /** The character walks on the spot, drawn this many times its size. */
  figure: { width: 130, height: 174 },
  /** The middle of the drawn body in its frame, from the top: heads leave room for tall hats. */
  figureMiddle: 0.59,
  zoom: 3,
  stepMs: 90,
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

/** A style of the interface: the same shape, whatever its numbers. */
type Style<T> = T extends number
  ? number
  : T extends boolean | string
    ? T
    : { readonly [K in keyof T]: Style<T[K]> };

/**
 * At the largest text size (#137), the interface is 320 × 180 px: the texts
 * keep their size in interface pixels, so twice it on screen, and the paper
 * round them shrinks. What no longer fits side by side is shown one part at a
 * time. Every screen under this width takes its compact style.
 */
const COMPACT_BELOW = 440;

export type InterfaceWidth = { readonly width: number };

export const isCompact = (ui: InterfaceWidth): boolean => ui.width < COMPACT_BELOW;

export type DialogueBandStyle = Style<typeof DIALOGUE_BAND>;
const DIALOGUE_BAND_COMPACT: DialogueBandStyle = {
  ...DIALOGUE_BAND,
  side: 4,
  bottom: 5,
  column: 20,
  padLeft: 9,
  choices: { ...DIALOGUE_BAND.choices, rowHeight: 19, rowGap: 2, padX: 8, pad: 5, gap: 2 },
};
export const dialogueStyle = (ui: InterfaceWidth): DialogueBandStyle =>
  isCompact(ui) ? DIALOGUE_BAND_COMPACT : DIALOGUE_BAND;

export type BattleBandStyle = Style<typeof BATTLE_BAND>;
/** The spells take the grid's place once the cursor goes to them. */
const BATTLE_BAND_COMPACT: BattleBandStyle = {
  ...BATTLE_BAND,
  side: 4,
  bottom: 5,
  height: 98,
  menuHeight: 98,
  messageHeight: 86,
  column: 20,
  pad: { left: 9, right: 12, top: 5, bottom: 5 },
  messageLines: 4,
  gestureLines: 3,
  promptGap: 2,
  grid: { ...BATTLE_BAND.grid, rowGap: 4, height: 68, padY: 3 },
  spells: { ...BATTLE_BAND.spells, gap: 6, tile: { at: 'left', size: 20 } },
  gestureBar: { ...BATTLE_BAND.gestureBar, gap: 4 },
};
export const battleBandStyle = (ui: InterfaceWidth): BattleBandStyle =>
  isCompact(ui) ? BATTLE_BAND_COMPACT : BATTLE_BAND;

export type BattleCardStyle = Style<typeof BATTLE_CARD>;
/** Both cards at the top, the player's on the left, each over its creature. */
const BATTLE_CARD_COMPACT: BattleCardStyle = {
  ...BATTLE_CARD,
  width: 153,
  side: 4,
  top: 3,
  pad: { x: 6, top: 4, bottom: 5 },
  nameGap: 4,
  badge: { ...BATTLE_CARD.badge, padX: 3 },
  hp: { ...BATTLE_CARD.hp, gap: 3, textGap: 4 },
  trust: { ...BATTLE_CARD.trust, gap: 3 },
};
export const battleCardStyle = (ui: InterfaceWidth): BattleCardStyle =>
  isCompact(ui) ? BATTLE_CARD_COMPACT : BATTLE_CARD;

export type SettingsPanelStyle = Style<typeof SETTINGS_PANEL>;
const SETTINGS_PANEL_COMPACT: SettingsPanelStyle = {
  ...SETTINGS_PANEL,
  width: 308,
  padX: 14,
  header: { ...SETTINGS_PANEL.header, height: 30 },
  bodyTop: 6,
  bodyBottom: 8,
  row: { ...SETTINGS_PANEL.row, height: 22, gap: 4 },
};
export const settingsStyle = (ui: InterfaceWidth): SettingsPanelStyle =>
  isCompact(ui) ? SETTINGS_PANEL_COMPACT : SETTINGS_PANEL;

export type TeamPanelStyle = Style<typeof TEAM_PANEL>;
/** The team or the garden, whichever the cursor is on; both lists scroll. */
const TEAM_PANEL_COMPACT: TeamPanelStyle = {
  ...TEAM_PANEL,
  width: 308,
  padX: 14,
  columnGap: 0,
  headerHeight: 22,
  headHeight: 16,
  teamRows: 3,
  gardenRows: 3,
  bodyBottom: 2,
  footHeight: 34,
};
export const teamStyle = (ui: InterfaceWidth): TeamPanelStyle =>
  isCompact(ui) ? TEAM_PANEL_COMPACT : TEAM_PANEL;

export type PostsPanelStyle = Style<typeof POSTS_PANEL>;
const POSTS_PANEL_COMPACT: PostsPanelStyle = {
  ...POSTS_PANEL,
  width: 308,
  padX: 14,
  headerHeight: 20,
  card: { height: 60, gap: 5, nameTop: 1, iconTop: 14, icon: 32, whoTop: 46, line: 13 },
  name: { font: 'strong', size: 9.5 },
  noteTop: 1,
  noteHeight: 27,
  slots: 7,
  slot: { width: 37, height: 32, gap: 3, icon: 30 },
  buttonTop: 4,
  button: {
    width: 150,
    height: 18,
    text: { font: 'strong', size: 10.5 },
    moon: 14,
    gap: 2,
    line: 2,
  },
  bottom: 6,
  held: { icon: 40, from: 4 },
};
export const postsStyle = (ui: InterfaceWidth): PostsPanelStyle =>
  isCompact(ui) ? POSTS_PANEL_COMPACT : POSTS_PANEL;

export type TypePanelStyle = Style<typeof TYPE_PANEL>;
/** One circle at a time: the one of the chosen type. */
const TYPE_PANEL_COMPACT: TypePanelStyle = {
  ...TYPE_PANEL,
  width: 308,
  padX: 14,
  headerHeight: 22,
  bodyPad: 1,
  radius: { nature: 37, soul: 37 },
  middle: { nature: 0.5, soul: 0.5 },
  node: 18,
  ring: 1,
  kanji: { font: 'title', size: 11 },
  name: { ...TYPE_PANEL.name, height: 12, gap: 2 },
  arrow: { ...TYPE_PANEL.arrow, head: 6, gap: 2 },
  footHeight: 32,
};
export const typePanelStyle = (ui: InterfaceWidth): TypePanelStyle =>
  isCompact(ui) ? TYPE_PANEL_COMPACT : TYPE_PANEL;

export type TitleStyle = Style<typeof TITLE>;
const TITLE_COMPACT: TitleStyle = {
  ...TITLE,
  name: { ...TITLE.name, size: 17, top: 4, height: 26, margin: 10 },
  entry: { ...TITLE.entry, size: 14, x: 10, width: 128, height: 21, top: 42 },
  saved: { ...TITLE.saved, bottom: 8 },
};
/** Between the two, the picture is smaller and the texts are not: the list moves up. */
const TITLE_SMALL: TitleStyle = {
  ...TITLE,
  name: { ...TITLE.name, size: 25, top: 8, height: 36, margin: 20 },
  entry: { ...TITLE.entry, x: 20, height: 26, top: 72 },
  saved: { ...TITLE.saved, bottom: 14 },
};
/** Under this width, the interface is smaller than the one the screens are drawn for. */
const SMALL_BELOW = 560;
export const titleStyle = (ui: InterfaceWidth): TitleStyle =>
  isCompact(ui) ? TITLE_COMPACT : ui.width < SMALL_BELOW ? TITLE_SMALL : TITLE;

export type NotebooksStyle = Style<typeof NOTEBOOKS>;
const NOTEBOOKS_COMPACT: NotebooksStyle = {
  ...NOTEBOOKS,
  name: { ...NOTEBOOKS.name, size: 11, least: 5, height: 14 },
  title: { ...NOTEBOOKS.title, size: 15, x: 10, top: 0, height: 22 },
  message: { ...NOTEBOOKS.message, size: 10.5, height: 16 },
  bar: { ...NOTEBOOKS.bar, x: 4, bottom: 3, height: 26, pad: 4, gap: 4 },
};
const NOTEBOOKS_SMALL: NotebooksStyle = {
  ...NOTEBOOKS,
  title: { ...NOTEBOOKS.title, size: 17, x: 38, top: 5, height: 26 },
  name: { ...NOTEBOOKS.name, size: 11, height: 14 },
  bar: { ...NOTEBOOKS.bar, x: 38, bottom: 11, height: 34, pad: 6 },
};
export type SideMenuStyle = Style<typeof SIDE_MENU>;
const SIDE_MENU_SMALL: SideMenuStyle = {
  ...SIDE_MENU,
  width: 204,
  padX: 12,
  head: {
    ...SIDE_MENU.head,
    top: 5,
    height: 36,
    gap: 8,
    name: { ...SIDE_MENU.head.name, height: 20 },
    detail: { ...SIDE_MENU.head.detail, height: 15 },
  },
  wordsGap: 5,
  why: { ...SIDE_MENU.why, gap: 2, height: 13 },
  row: { ...SIDE_MENU.row, height: 20, least: 18, gap: 2 },
  bottom: 8,
};
const SIDE_MENU_COMPACT: SideMenuStyle = {
  ...SIDE_MENU,
  width: 186,
  padX: 8,
  head: {
    ...SIDE_MENU.head,
    top: 2,
    height: 18,
    bust: 0,
    gap: 0,
    name: { ...SIDE_MENU.head.name, size: 12, height: 18 },
  },
  wordsGap: 2,
  objective: { ...SIDE_MENU.objective, size: 10.5, height: 13 },
  why: { ...SIDE_MENU.why, size: 10, gap: 1, height: 13 },
  row: {
    ...SIDE_MENU.row,
    height: 16,
    least: 13,
    gap: 1,
    label: { ...SIDE_MENU.row.label, size: 10.5 },
  },
  bottom: 3,
};
export const sideMenuStyle = (ui: InterfaceWidth): SideMenuStyle =>
  isCompact(ui) ? SIDE_MENU_COMPACT : ui.width < SMALL_BELOW ? SIDE_MENU_SMALL : SIDE_MENU;

export type BookStyle = Style<typeof BOOK>;
const BOOK_SMALL: BookStyle = {
  ...BOOK,
  pad: { side: 9, top: 5, fold: 12, bottom: 4, body: 5 },
  title: { ...BOOK.title, size: 15, height: 22 },
  tab: { ...BOOK.tab, width: 54, top: 28, height: 26, gap: 4 },
};
/** One sheet of paper, no book: its tabs stand where the title was. */
const BOOK_COMPACT: BookStyle = {
  ...BOOK,
  pad: { side: 11, top: 1, fold: 11, bottom: 2, body: 3 },
  title: { ...BOOK.title, size: 14, height: 21 },
  tab: { ...BOOK.tab, width: 72, top: 3, height: 18, gap: 4 },
};
export const bookStyle = (ui: InterfaceWidth): BookStyle =>
  isCompact(ui) ? BOOK_COMPACT : ui.width < SMALL_BELOW ? BOOK_SMALL : BOOK;

export type StoryPageStyle = Style<typeof STORY_PAGE>;
const STORY_PAGE_SMALL: StoryPageStyle = {
  ...STORY_PAGE,
  objective: { ...STORY_PAGE.objective, size: 10.5, height: 14 },
  why: { ...STORY_PAGE.why, size: 10, height: 13, gap: 1 },
  years: {
    ...STORY_PAGE.years,
    height: 15,
    padX: 5,
    label: { ...STORY_PAGE.years.label, size: 10 },
    head: { ...STORY_PAGE.years.head, height: 15 },
  },
  detail: { ...STORY_PAGE.detail, height: 15 },
  told: { ...STORY_PAGE.told, size: 10, height: 13, gap: 0 },
};
/** Only the year told: the menu beside the map says what is asked. */
const STORY_PAGE_COMPACT: StoryPageStyle = {
  ...STORY_PAGE_SMALL,
  detail: { ...STORY_PAGE.detail, size: 12, height: 18 },
  told: { ...STORY_PAGE.told, size: 10.5, height: 13, gap: 0 },
};
export const storyPageStyle = (ui: InterfaceWidth): StoryPageStyle =>
  isCompact(ui) ? STORY_PAGE_COMPACT : ui.width < SMALL_BELOW ? STORY_PAGE_SMALL : STORY_PAGE;

export type KeysPageStyle = Style<typeof KEYS_PAGE>;
const KEYS_PAGE_SMALL: KeysPageStyle = {
  ...KEYS_PAGE,
  row: { ...KEYS_PAGE.row, height: 20, label: { ...KEYS_PAGE.row.label, size: 10 } },
  cap: { ...KEYS_PAGE.cap, size: 8.5, height: 14, padX: 4, gap: 2 },
  capWidth: 64,
  note: { ...KEYS_PAGE.note, size: 10 },
  fight: {
    name: { ...KEYS_PAGE.fight.name, size: 10.5, height: 13 },
    text: { ...KEYS_PAGE.fight.text, size: 10, height: 12 },
    gap: 4,
    beside: 0,
  },
};
const KEYS_PAGE_COMPACT: KeysPageStyle = {
  ...KEYS_PAGE_SMALL,
  row: { ...KEYS_PAGE.row, height: 17 },
  capWidth: 76,
  fight: {
    ...KEYS_PAGE.fight,
    name: { ...KEYS_PAGE.fight.name, height: 13 },
    text: { ...KEYS_PAGE.fight.text, height: 13 },
    gap: 4,
    beside: 84,
  },
};
export const keysPageStyle = (ui: InterfaceWidth): KeysPageStyle =>
  isCompact(ui) ? KEYS_PAGE_COMPACT : ui.width < SMALL_BELOW ? KEYS_PAGE_SMALL : KEYS_PAGE;

export type TeamPageStyle = Style<typeof TEAM_PAGE>;
/** A page too narrow for a type and how they came on one line (#594). */
const TEAM_PAGE_NARROW_BELOW = 620;
const TEAM_PAGE_NARROW: TeamPageStyle = {
  ...TEAM_PAGE,
  row: { ...TEAM_PAGE.row, name: { ...TEAM_PAGE.row.name, height: 20 }, howBelow: true },
};
const TEAM_PAGE_SMALL: TeamPageStyle = {
  ...TEAM_PAGE,
  picture: { ...TEAM_PAGE.picture, height: 84, pitch: 36, floor: 6 },
  name: { ...TEAM_PAGE.name, height: 20 },
  attack: { ...TEAM_PAGE.attack, height: 20, gap: 2, padX: 6 },
  row: {
    ...TEAM_PAGE.row,
    height: 45,
    gap: 3,
    icon: 32,
    padX: 2,
    textX: 36,
    name: { ...TEAM_PAGE.row.name, height: 19 },
  },
};
/** One sheet of paper, no book: the list, then what the one chosen can do. */
const TEAM_PAGE_COMPACT: TeamPageStyle = {
  ...TEAM_PAGE,
  attack: { height: 17, gap: 3, padX: 3, label: { font: 'strong', size: 10 } },
  row: {
    ...TEAM_PAGE.row,
    height: 30,
    gap: 1,
    icon: 32,
    padX: 3,
    textX: 40,
    name: { ...TEAM_PAGE.row.name, size: 12, height: 15 },
    how: { ...TEAM_PAGE.row.how, height: 14 },
  },
};
export const teamPageStyle = (ui: InterfaceWidth): TeamPageStyle => {
  if (isCompact(ui)) return TEAM_PAGE_COMPACT;
  if (ui.width < SMALL_BELOW) return TEAM_PAGE_SMALL;
  return ui.width < TEAM_PAGE_NARROW_BELOW ? TEAM_PAGE_NARROW : TEAM_PAGE;
};

export const notebooksStyle = (ui: InterfaceWidth): NotebooksStyle =>
  isCompact(ui) ? NOTEBOOKS_COMPACT : ui.width < SMALL_BELOW ? NOTEBOOKS_SMALL : NOTEBOOKS;

export type AvatarPanelStyle = Style<typeof AVATAR_PANEL>;
/** The letters take the character's place too. */
const AVATAR_PANEL_COMPACT: AvatarPanelStyle = {
  ...AVATAR_PANEL,
  width: 308,
  padX: 14,
  padY: 3,
  columnGap: 8,
  headerHeight: 25,
  bodyHeight: 113,
  footHeight: 36,
  figure: { width: 68, height: 107 },
  zoom: 2,
  row: { ...AVATAR_PANEL.row, height: 25, gap: 2, padX: 8, valueX: 66 },
  written: { ...AVATAR_PANEL.written, height: 20 },
  letter: { ...AVATAR_PANEL.letter, pitch: 17, gap: 2 },
};
export const avatarStyle = (ui: InterfaceWidth): AvatarPanelStyle =>
  isCompact(ui) ? AVATAR_PANEL_COMPACT : AVATAR_PANEL;

/** Beside what a compact screen shows, an arrow towards what it does not. */
export const PAGE_ARROW = { width: 5, height: 9, inset: 2 } as const;
