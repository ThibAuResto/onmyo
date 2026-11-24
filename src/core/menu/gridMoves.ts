import type { ActionReader } from '../input/actions';
import type { GridMove } from './grid';

const MOVES: readonly GridMove[] = ['up', 'down', 'left', 'right'];

/**
 * Every arrow pressed this frame, in the order the player pressed them.
 * A slow frame can hold several taps: each one is a move, none is lost (#107).
 */
export function gridMoves(actions: ActionReader): GridMove[] {
  const presses: { move: GridMove; atMs: number }[] = [];
  for (const move of MOVES) {
    for (const edge of actions.edges(move)) {
      if (edge.kind === 'press') presses.push({ move, atMs: edge.atMs });
    }
  }
  return presses.sort((a, b) => a.atMs - b.atMs).map((press) => press.move);
}
