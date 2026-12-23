import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR, LOOKS, NAME_LETTERS, NAME_MAX, OUTFITS } from '../../../data/player';
import { avatarOf, DONE, isName, letterAfter, moveOnBoard, typed } from './avatar';

const write = (letters: string): string => [...letters].reduce(typed, '');

describe('the player’s name (#220)', () => {
  it('puts the capitals by itself', () => {
    expect(write('haru')).toBe('Haru');
    expect(write('élo-anne')).toBe('Élo-Anne');
    expect(letterAfter('', 'é')).toBe('É');
  });

  it('stops at its longest, and refuses a lone or double hyphen', () => {
    expect(write('abcdefghijklm')).toHaveLength(NAME_MAX);
    expect(write('-a--b')).toBe('A-B');
  });

  it('takes any name it can write, and nothing else', () => {
    for (const name of ['Haru', 'A', 'Élo-Anne', DEFAULT_AVATAR.name])
      expect(isName(name)).toBe(true);
    for (const name of ['', 'haru', 'Anne-', 'HARU', 'Ha ru', 'Abcdefghijk', '{{x}}']) {
      expect(isName(name), name).toBe(false);
    }
  });
});

describe('avatarOf', () => {
  it('knows every look in every outfit, and refuses the others', () => {
    for (const look of LOOKS) {
      for (const outfit of OUTFITS) {
        expect(avatarOf({ name: 'Haru', look, outfit })).toEqual({ name: 'Haru', look, outfit });
      }
    }
    expect(avatarOf({ ...DEFAULT_AVATAR, look: 'giant' })).toBeNull();
    expect(avatarOf({ ...DEFAULT_AVATAR, outfit: 'none' })).toBeNull();
    expect(avatarOf({ ...DEFAULT_AVATAR, name: '' })).toBeNull();
  });
});

describe('moveOnBoard', () => {
  it('has rows of the same length', () => {
    for (const row of NAME_LETTERS) expect(row).toHaveLength(NAME_LETTERS[0].length);
  });

  it('goes round, and reaches the actions under the letters', () => {
    expect(moveOnBoard({ row: 0, col: 0 }, 'left')).toEqual({ row: 0, col: 9 });
    expect(moveOnBoard({ row: 0, col: 2 }, 'down')).toEqual({ row: 1, col: 2 });
    expect(moveOnBoard({ row: 3, col: 8 }, 'down')).toEqual(DONE);
    expect(moveOnBoard({ row: 0, col: 8 }, 'up')).toEqual(DONE);
    expect(moveOnBoard(DONE, 'left')).toEqual({ row: DONE.row, col: 0 });
    expect(moveOnBoard(DONE, 'up')).toEqual({ row: 3, col: 7 });
  });
});
