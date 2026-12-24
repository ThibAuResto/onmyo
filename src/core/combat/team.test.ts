import { describe, expect, it } from 'vitest';
import { firstOf, teamOf, toggled } from './team';

const bond = (species: string) => ({ species });

describe('teamOf', () => {
  it('is the shiki alone with no bond', () => {
    expect(teamOf('aobi', [], 4)).toEqual(['aobi']);
  });

  it('puts the shiki first, then the bonds in capture order', () => {
    expect(teamOf('aobi', [bond('hayute'), bond('iwabe')], 4)).toEqual(['aobi', 'hayute', 'iwabe']);
  });

  it('keeps no more than the team size, shiki included', () => {
    const bonds = ['a', 'b', 'c', 'd', 'e'].map(bond);
    expect(teamOf('aobi', bonds, 4)).toEqual(['aobi', 'a', 'b', 'c']);
  });

  it('refuses a team with no room for the shiki', () => {
    expect(() => teamOf('aobi', [], 0)).toThrow(RangeError);
  });
});

describe('the team the player picks (#219)', () => {
  it('starts with the first three bonds', () => {
    expect(firstOf(2, 4)).toEqual([0, 1]);
    expect(firstOf(9, 4)).toEqual([0, 1, 2]);
  });

  it('lets one leave, one join at the end, and none past the size', () => {
    expect(toggled([0, 1, 2], 1, 4)).toEqual([0, 2]);
    expect(toggled([0, 2], 4, 4)).toEqual([0, 2, 4]);
    expect(toggled([0, 1, 2], 4, 4)).toBeNull();
  });
});
