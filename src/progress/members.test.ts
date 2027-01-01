import { describe, expect, it } from 'vitest';
import type { Bond } from '../core/combat/model';
import { Progress } from './installProgress';
import { howOf, membersOf } from './members';

const TAMED: Bond = {
  species: 'takoro',
  method: 'tame',
  morale: 10,
  loyalty: 1,
  mayTurnDark: false,
};

describe('who is with the player', () => {
  it('is nobody before the ceremony', () => {
    expect(membersOf(new Progress())).toEqual({ team: [], garden: [] });
  });

  it('is the shiki first, then the creatures of the team; the others stay in the garden', () => {
    const progress = new Progress();
    progress.join('ardemont');
    for (let i = 0; i < 4; i++) progress.record(TAMED);
    progress.toggleTeam(0);
    const { team, garden } = membersOf(progress);
    expect(team.map(({ species, bond }) => [species, bond])).toEqual([
      ['aobi', null],
      ['takoro', 1],
      ['takoro', 2],
    ]);
    expect(garden.map(({ bond }) => bond)).toEqual([0, 3]);
  });

  it('says how each came, and the darkness before anything else', () => {
    const member = { species: 'takoro', bond: 0, dark: false } as const;
    expect(howOf({ ...member, bond: null, method: null })).toBe('team.how.shiki');
    expect(howOf({ ...member, method: 'bind' })).toBe('team.how.bind');
    expect(howOf({ ...member, method: 'bind', dark: true })).toBe('team.how.dark');
  });
});
