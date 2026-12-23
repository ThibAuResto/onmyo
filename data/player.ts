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
