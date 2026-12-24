/**
 * The player's own character (GAME_DESIGN.md §4): a name, one of a few
 * silhouettes, one of a few outfits. No answer here changes the story.
 */
export const LOOKS = ['short', 'long', 'curly'] as const;
export const OUTFITS = ['sea', 'moss', 'gold'] as const;

export type Look = (typeof LOOKS)[number];
export type Outfit = (typeof OUTFITS)[number];

export interface Avatar {
  readonly name: string;
  readonly look: Look;
  readonly outfit: Outfit;
}

/** Longest name: it must fit the dialogues, in every language. */
export const NAME_MAX = 10;

/** Who plays when nobody chose: the games saved before the choice existed (#220). */
export const DEFAULT_AVATAR: Avatar = { name: 'Haru', look: 'short', outfit: 'sea' };

/** What a name is written with, as laid out on screen. A capital comes by itself, where one goes. */
export const NAME_LETTERS = ['abcdefghij', 'klmnopqrst', 'uvwxyzéèëï', 'àâçêîôûüñ-'] as const;

export type PlayerSheet = `player-${Look}-${Outfit}`;

export function playerSheet({ look, outfit }: Pick<Avatar, 'look' | 'outfit'>): PlayerSheet {
  return `player-${look}-${outfit}`;
}

/** Every sheet the player may wear, drawn by `bun run creatures:gen`. */
export const PLAYER_SHEETS = Object.fromEntries(
  LOOKS.flatMap((look) =>
    OUTFITS.map((outfit) => [
      playerSheet({ look, outfit }),
      `assets/gen/player/${look}-${outfit}.png`,
    ]),
  ),
) as Readonly<Record<PlayerSheet, string>>;

/**
 * The hand that carries the lantern (#251), in px from the top left of its
 * frame, one per step of the walk, and which way the lantern hangs from it.
 * The arms swing in src/core/art/people.ts: a test holds these to the sheets.
 */
export const LANTERN_HANDS = {
  down: {
    side: -1,
    steps: [
      [20, 52],
      [20, 54],
      [20, 52],
      [20, 51],
    ],
  },
  up: {
    side: 1,
    steps: [
      [43, 52],
      [43, 51],
      [43, 52],
      [43, 54],
    ],
  },
  left: {
    side: -1,
    steps: [
      [33, 52],
      [38, 52],
      [33, 52],
      [27, 52],
    ],
  },
  right: {
    side: 1,
    steps: [
      [31, 52],
      [25, 52],
      [31, 52],
      [37, 52],
    ],
  },
} as const satisfies Record<
  string,
  { side: 1 | -1; steps: readonly (readonly [number, number])[] }
>;
