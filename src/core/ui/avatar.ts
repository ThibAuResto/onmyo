import {
  LOOKS,
  NAME_LETTERS,
  NAME_MAX,
  OUTFITS,
  type Avatar,
  type Look,
  type Outfit,
} from '../../../data/player';
import type { GridMove } from '../menu/grid';

const LETTERS = NAME_LETTERS.join('');

/** The letter as it goes after `name`: a capital first, and after a hyphen. */
export function letterAfter(name: string, letter: string): string {
  return name === '' || name.endsWith('-') ? letter.toLocaleUpperCase('fr') : letter;
}

/** The name with one more letter; the same one when it is full, or starts or doubles on a hyphen. */
export function typed(name: string, letter: string): string {
  if (name.length >= NAME_MAX) return name;
  if (letter === '-' && (name === '' || name.endsWith('-'))) return name;
  return name + letterAfter(name, letter);
}

/** A name the game takes: what `typed` can write, with no hyphen left at its end. */
export function isName(name: string): boolean {
  if (name.endsWith('-')) return false;
  let written = '';
  for (const char of name) {
    const letter = char.toLocaleLowerCase('fr');
    if (!LETTERS.includes(letter)) return false;
    written = typed(written, letter);
  }
  return name !== '' && written === name;
}

/** An avatar read from a save, or null if the game does not know it. */
export function avatarOf(saved: {
  readonly name: string;
  readonly look: string;
  readonly outfit: string;
}): Avatar | null {
  const { name } = saved;
  const look = LOOKS.find((id): id is Look => id === saved.look);
  const outfit = OUTFITS.find((id): id is Outfit => id === saved.outfit);
  return isName(name) && look !== undefined && outfit !== undefined ? { name, look, outfit } : null;
}

/** Below the letters: what erases the last one, and what ends the name. */
export const NAME_ACTIONS = ['erase', 'done'] as const;

/** A place on the letter board: its rows of letters, then the row of actions. */
export interface BoardCursor {
  readonly row: number;
  readonly col: number;
}

export const DONE: BoardCursor = { row: NAME_LETTERS.length, col: 1 };

/** The cursor after one move; it goes round the board. */
export function moveOnBoard({ row, col }: BoardCursor, move: GridMove): BoardCursor {
  const columns = NAME_LETTERS[0].length;
  const actions = NAME_LETTERS.length;
  const width = row === actions ? NAME_ACTIONS.length : columns;
  if (move === 'left' || move === 'right') {
    return { row, col: (col + (move === 'right' ? 1 : -1) + width) % width };
  }
  const to = (row + (move === 'down' ? 1 : -1) + actions + 1) % (actions + 1);
  // The two actions share the board's width: each one sits under half the letters.
  const half = columns / NAME_ACTIONS.length;
  if (to === actions) return { row: to, col: Math.floor(col / half) };
  if (row === actions) return { row: to, col: col * half + Math.floor(half / 2) };
  return { row: to, col };
}
