import { describe, expect, it } from 'vitest';
import { ActionState } from '../input/ActionState';
import { gridMoves } from './gridMoves';

/** A short tap: down then up, both before the next frame. */
function tap(state: ActionState, action: 'up' | 'down' | 'left' | 'right', atMs: number): void {
  state.press(action, 'test', atMs);
  state.release(action, 'test', atMs + 20);
}

describe('gridMoves', () => {
  it('gives nothing when no arrow was pressed', () => {
    const state = new ActionState();
    state.update();
    expect(gridMoves(state)).toEqual([]);
  });

  it('keeps every tap of one frame, not just one (#107)', () => {
    const state = new ActionState();
    // A slow frame: two taps land before the game steps.
    tap(state, 'right', 0);
    tap(state, 'right', 60);
    state.update();
    expect(gridMoves(state)).toEqual(['right', 'right']);
  });

  it('orders taps of different arrows by when they happened', () => {
    const state = new ActionState();
    tap(state, 'down', 50);
    tap(state, 'right', 0);
    tap(state, 'up', 90);
    state.update();
    expect(gridMoves(state)).toEqual(['right', 'down', 'up']);
  });

  it('counts a press, not a release', () => {
    const state = new ActionState();
    state.press('left', 'test', 0);
    state.update();
    state.release('left', 'test', 100);
    state.update();
    expect(gridMoves(state)).toEqual([]);
  });
});
