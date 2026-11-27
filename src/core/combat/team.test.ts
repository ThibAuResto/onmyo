import { describe, expect, it } from 'vitest';
import { teamOf } from './team';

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
