import type { GridMove } from '../menu/grid';
import { mayWatch, POST_IDS, watching, type PostId, type Vigil } from './vigil';

/** A place on the panel of the posts: a post's card, a creature of the tray, the button. */
export type Spot =
  | { readonly on: 'post'; readonly post: PostId }
  | { readonly on: 'bond'; readonly bond: number }
  | { readonly on: 'night' };

/** The panel of the posts (#533): where the cursor is, and what is half done. */
export interface Board {
  readonly cursor: Spot;
  /** The post a creature is being chosen for, card first. */
  readonly post: PostId | null;
  /** The creature a post is being chosen for, creature first. */
  readonly hand: number | null;
}

/** What a gesture asks for. */
export type Asks =
  | { readonly does: 'place'; readonly post: PostId; readonly bond: number | null }
  | { readonly does: 'night' }
  /** That creature rests today. */
  | { readonly does: 'refuse'; readonly bond: number };

/** The board after a gesture, and what it asks for, if anything. */
export interface Next {
  readonly board: Board;
  readonly asks: Asks | null;
}

const onPost = (post: PostId): Board => ({ cursor: { on: 'post', post }, post: null, hand: null });
const NIGHT: Board = { cursor: { on: 'night' }, post: null, hand: null };

export const FIRST_BOARD: Board = onPost(POST_IDS[0]);

/** The arrows: along the cards or the tray, down to the button and back up. */
export function moved(board: Board, move: GridMove, bonds: number): Board {
  const { cursor } = board;
  const by = move === 'left' ? -1 : move === 'right' ? 1 : 0;
  // The keys put back down what the mouse had picked.
  const idle = { ...board, hand: null };
  if (cursor.on === 'bond') {
    if (move === 'up') return onPost(board.post ?? POST_IDS[0]);
    if (move === 'down') return board.post === null ? NIGHT : idle;
    return { ...idle, cursor: { on: 'bond', bond: (cursor.bond + by + bonds) % bonds } };
  }
  if (cursor.on === 'night') return move === 'up' ? onPost(POST_IDS[1]) : idle;
  if (move === 'down') return NIGHT;
  const at = POST_IDS.indexOf(cursor.post) + by + POST_IDS.length;
  return onPost(POST_IDS[at % POST_IDS.length] ?? cursor.post);
}

/** Back one step; null when there is none left: the panel closes. */
export function back({ post, hand, cursor }: Board): Board | null {
  if (post !== null) return onPost(post);
  return hand === null ? null : { cursor, post, hand: null };
}

/** The first creature free to watch, for a post held by the school. */
function firstFree(vigil: Vigil, bonds: number): number {
  const away = watching(vigil);
  for (let i = 0; i < bonds; i++) if (mayWatch(vigil, i) && !away.includes(i)) return i;
  return 0;
}

/** A creature for a post, or off it when it is already there; then on to the next one. */
function put(vigil: Vigil, board: Board, post: PostId, bond: number): Next {
  if (!mayWatch(vigil, bond)) return { board, asks: { does: 'refuse', bond } };
  const leaves = vigil.posts[post] === bond;
  const next = POST_IDS[POST_IDS.indexOf(post) + 1];
  return {
    board: leaves ? onPost(post) : next === undefined ? NIGHT : onPost(next),
    asks: { does: 'place', post, bond: leaves ? null : bond },
  };
}

/** Confirm on the spot under the cursor, or a click on any of them. */
export function chosen(vigil: Vigil, board: Board, spot: Spot, bonds: number): Next {
  if (spot.on === 'night') return { board: NIGHT, asks: { does: 'night' } };
  if (spot.on === 'bond') {
    const at = { ...board, cursor: spot };
    if (board.post !== null) return put(vigil, at, board.post, spot.bond);
    if (!mayWatch(vigil, spot.bond))
      return { board: at, asks: { does: 'refuse', bond: spot.bond } };
    return { board: { ...at, hand: board.hand === spot.bond ? null : spot.bond }, asks: null };
  }
  if (board.hand !== null) return put(vigil, onPost(spot.post), spot.post, board.hand);
  // A second click on the post puts it back down.
  if (board.post === spot.post || bonds === 0) return { board: onPost(spot.post), asks: null };
  const bond = vigil.posts[spot.post] ?? firstFree(vigil, bonds);
  return { board: { cursor: { on: 'bond', bond }, post: spot.post, hand: null }, asks: null };
}

/** A creature let go over a post, or over nothing: one taken off its card then leaves it. */
export function dropped(
  vigil: Vigil,
  bond: number,
  from: PostId | null,
  over: PostId | null,
): Asks | null {
  if (over === from) return null;
  if (!mayWatch(vigil, bond)) return { does: 'refuse', bond };
  if (over !== null) return { does: 'place', post: over, bond };
  return from === null ? null : { does: 'place', post: from, bond: null };
}
