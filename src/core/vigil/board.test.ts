import { describe, expect, it } from 'vitest';
import { back, chosen, dropped, FIRST_BOARD, moved, type Board, type Spot } from './board';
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

  it('takes a creature off its post when it is chosen there again', () => {
    const vigil = placed(NO_VIGIL, 'gate', 2);
    const open = chosen(vigil, FIRST_BOARD, gate, BONDS).board;
    expect(open.cursor).toEqual(bond(2));
    const { asks, board } = chosen(vigil, open, bond(2), BONDS);
    expect(asks).toEqual({ does: 'place', post: 'gate', bond: null });
    expect(board.cursor).toEqual(gate);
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
    expect(dropped(vigil, 0, null, 'wall')).toEqual(refuse);
  });

  it('dragged: onto a post, from one to another, or off it', () => {
    const vigil = placed(NO_VIGIL, 'gate', 1);
    expect(dropped(vigil, 2, null, 'wall')).toEqual({ does: 'place', post: 'wall', bond: 2 });
    expect(dropped(vigil, 1, 'gate', 'wall')).toEqual({ does: 'place', post: 'wall', bond: 1 });
    expect(dropped(vigil, 1, 'gate', null)).toEqual({ does: 'place', post: 'gate', bond: null });
    expect(dropped(vigil, 1, 'gate', 'gate')).toBeNull();
    expect(dropped(vigil, 2, null, null)).toBeNull();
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
