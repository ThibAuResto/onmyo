import { describe, expect, it } from 'vitest';
import { back, chosen, dropped, FIRST_BOARD, heldAt, moved, type Board, type Spot } from './board';
import { NO_VIGIL, placed, spent } from './vigil';

const BONDS = 4;
const gate: Spot = { on: 'post', post: 'gate' };
const wall: Spot = { on: 'post', post: 'wall' };
const bond = (n: number): Spot => ({ on: 'bond', bond: n });

describe('the board of the posts (#533)', () => {
  it('with the keys: a post, a creature, on to the next post, then the night', () => {
    let vigil = NO_VIGIL;
    let board: Board = FIRST_BOARD;
    for (const post of ['gate', 'wall', 'strand'] as const) {
      expect(board.cursor).toEqual({ on: 'post', post });
      const open = chosen(vigil, board, board.cursor, BONDS);
      expect(open.asks).toBeNull();
      expect(open.board.post).toBe(post);
      // On the first creature that is free.
      const free = Object.values(vigil.posts).filter((one) => one !== null).length;
      expect(open.board.cursor).toEqual(bond(free));
      const put = chosen(vigil, open.board, open.board.cursor, BONDS);
      expect(put.asks).toEqual({ does: 'place', post, bond: free });
      vigil = placed(vigil, post, free);
      board = put.board;
    }
    expect(board.cursor).toEqual({ on: 'night' });
    expect(chosen(vigil, board, board.cursor, BONDS).asks).toEqual({ does: 'night' });
  });

  it('gives the post back to whoever waits in the place of its creature (#537)', () => {
    const vigil = placed(NO_VIGIL, 'gate', 2);
    const open = chosen(vigil, FIRST_BOARD, gate, BONDS).board;
    expect(open.cursor).toEqual(bond(2));
    // Whichever post is being filled, or none.
    for (const board of [open, chosen(vigil, FIRST_BOARD, wall, BONDS).board, FIRST_BOARD]) {
      expect(chosen(vigil, board, bond(2), BONDS)).toEqual({
        board: FIRST_BOARD,
        asks: { does: 'place', post: 'gate', bond: null },
      });
    }
  });

  it('with clicks: a creature first, then its post', () => {
    const held = chosen(NO_VIGIL, FIRST_BOARD, bond(3), BONDS);
    expect(held).toMatchObject({ asks: null, board: { hand: 3 } });
    expect(chosen(NO_VIGIL, held.board, wall, BONDS).asks).toEqual({
      does: 'place',
      post: 'wall',
      bond: 3,
    });
    // Clicked again, either is put back down.
    expect(chosen(NO_VIGIL, held.board, bond(3), BONDS).board.hand).toBeNull();
    const open = chosen(NO_VIGIL, FIRST_BOARD, wall, BONDS).board;
    expect(chosen(NO_VIGIL, open, wall, BONDS).board.post).toBeNull();
  });

  it('never sends one that rests', () => {
    const vigil = spent(NO_VIGIL, 0);
    const refuse = { does: 'refuse', bond: 0 };
    expect(chosen(vigil, FIRST_BOARD, bond(0), BONDS)).toMatchObject({
      asks: refuse,
      board: { hand: null },
    });
    const open = chosen(vigil, FIRST_BOARD, gate, BONDS).board;
    expect(open.cursor).toEqual(bond(1));
    expect(chosen(vigil, open, bond(0), BONDS)).toMatchObject({
      asks: refuse,
      board: { post: 'gate' },
    });
    expect(dropped(vigil, { who: 'bond', bond: 0, from: null }, wall)).toEqual(refuse);
  });

  it('dragged: onto a post, from one to another, or off it', () => {
    const vigil = placed(NO_VIGIL, 'gate', 1);
    const free = heldAt(vigil, bond(2));
    const posted = heldAt(vigil, gate);
    if (free === null || posted === null) throw new Error('nobody there');
    expect(dropped(vigil, free, wall)).toEqual({ does: 'place', post: 'wall', bond: 2 });
    expect(dropped(vigil, free, null)).toBeNull();
    expect(dropped(vigil, free, bond(3))).toBeNull();
    expect(dropped(vigil, posted, wall)).toEqual({ does: 'place', post: 'wall', bond: 1 });
    expect(dropped(vigil, posted, gate)).toBeNull();
    // Off its post, or for another of the tray.
    for (const over of [null, bond(1)]) {
      expect(dropped(vigil, posted, over)).toEqual({ does: 'place', post: 'gate', bond: null });
    }
    expect(dropped(vigil, posted, bond(3))).toEqual({ does: 'place', post: 'gate', bond: 3 });
  });

  it('dragged: whoever of the school holds a post, there and nowhere else (#537)', () => {
    const vigil = placed(NO_VIGIL, 'gate', 1);
    const waits = heldAt(vigil, bond(1));
    expect(waits).toEqual({ who: 'school', post: 'gate' });
    const stands = heldAt(vigil, wall);
    expect(stands).toEqual({ who: 'school', post: 'wall' });
    if (waits === null || stands === null) throw new Error('nobody there');
    expect(dropped(vigil, waits, gate)).toEqual({ does: 'place', post: 'gate', bond: null });
    expect(dropped(vigil, waits, wall)).toEqual({ does: 'keeps', post: 'gate' });
    expect(dropped(vigil, waits, null)).toBeNull();
    expect(dropped(vigil, stands, bond(3))).toEqual({ does: 'place', post: 'wall', bond: 3 });
    expect(dropped(vigil, stands, bond(1))).toBeNull();
    expect(dropped(vigil, stands, null)).toBeNull();
    expect(dropped(spent(vigil, 3), stands, bond(3))).toEqual({ does: 'refuse', bond: 3 });
  });

  it('moves along the cards, the tray and down to the button', () => {
    expect(moved(FIRST_BOARD, 'right', BONDS).cursor).toEqual(wall);
    expect(moved(FIRST_BOARD, 'left', BONDS).cursor).toEqual({ on: 'post', post: 'strand' });
    const night = moved(FIRST_BOARD, 'down', BONDS);
    expect(night.cursor).toEqual({ on: 'night' });
    expect(moved(night, 'left', BONDS).cursor).toEqual({ on: 'night' });
    expect(moved(night, 'up', BONDS).cursor.on).toBe('post');
    const open = chosen(NO_VIGIL, FIRST_BOARD, wall, BONDS).board;
    expect(moved(open, 'left', BONDS).cursor).toEqual(bond(BONDS - 1));
    expect(moved(open, 'up', BONDS).cursor).toEqual(wall);
    // Clicked with no post in mind, a creature leaves both ways open.
    const held = chosen(NO_VIGIL, FIRST_BOARD, bond(2), BONDS).board;
    expect(moved(held, 'up', BONDS)).toEqual(FIRST_BOARD);
    expect(moved(held, 'down', BONDS)).toEqual(night);
  });

  it('goes back a step at a time, then closes', () => {
    const open = chosen(NO_VIGIL, FIRST_BOARD, wall, BONDS).board;
    const cards = back(open);
    expect(cards?.cursor).toEqual(wall);
    expect(back(cards ?? open)).toBeNull();
    expect(back({ ...FIRST_BOARD, hand: 1 })?.hand).toBeNull();
  });

  it('with no creature, leaves every post to the school', () => {
    expect(chosen(NO_VIGIL, FIRST_BOARD, gate, 0)).toEqual({ board: FIRST_BOARD, asks: null });
  });
});
