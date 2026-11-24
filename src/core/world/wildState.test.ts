import { describe, expect, it } from 'vitest';
import { fledHp, pickHideout, recovered, WildRoster, type WildRules } from './wildState';

const RULES: WildRules = { fledHpShare: 0.1, recoverHpPerMinute: 2 };
/** Full HP by species. */
const MAX_HP = (species: string): number => (species === 'fox' ? 25 : 10);

describe('fledHp', () => {
  it('keeps a fled creature low, at a share of its HP rounded up', () => {
    expect(fledHp(25, RULES)).toBe(3);
  });

  it('never brings it back at 0 HP', () => {
    expect(fledHp(5, { ...RULES, fledHpShare: 0 })).toBe(1);
  });
});

describe('recovered', () => {
  it('heals slowly with time, at the rate of the data', () => {
    expect(recovered(3, 25, 90, RULES)).toBe(6);
  });

  it('stops at full HP', () => {
    expect(recovered(24, 25, 600, RULES)).toBe(25);
  });
});

describe('pickHideout', () => {
  const home = { x: 1, y: 1 };
  const hideouts = [
    { name: 'reeds', tile: { x: 5, y: 5 }, wild: 'a' },
    { name: 'rocks', tile: { x: 9, y: 2 }, wild: 'a' },
  ];
  const free = (): boolean => true;

  it('picks somewhere else in the zone, with the injected random', () => {
    expect(pickHideout(home, hideouts, home, free, () => 0)).toEqual({
      hideout: 'reeds',
      tile: { x: 5, y: 5 },
    });
    expect(pickHideout(home, hideouts, home, free, () => 0.99)?.hideout).toBe('rocks');
  });

  it('may go back to its usual place, never to where it stands', () => {
    const from = { x: 5, y: 5 };
    expect(pickHideout(home, hideouts, from, free, () => 0)).toEqual({ hideout: null, tile: home });
    expect(pickHideout(home, hideouts, from, free, () => 0.99)?.hideout).toBe('rocks');
  });

  it('skips a place someone stands on', () => {
    const taken = (tile: { x: number; y: number }): boolean => tile.x !== 5;
    expect(pickHideout(home, hideouts, home, taken, () => 0)?.hideout).toBe('rocks');
  });

  it('stays put when there is nowhere else to go', () => {
    expect(pickHideout(home, [], home, free, () => 0)).toBeNull();
  });
});

describe('WildRoster', () => {
  it('remembers a hurt creature by zone and name', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 3, hideout: 'reeds' });
    expect(roster.of('outdoor', 'a')).toEqual({ species: 'fox', hp: 3, hideout: 'reeds' });
    expect(roster.of('outdoor', 'b')).toBeNull();
    expect(roster.of('house', 'a')).toBeNull();
  });

  it('forgets a creature back to full HP: it is as the map has it', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 25, hideout: 'reeds' });
    expect(roster.of('outdoor', 'a')).toBeNull();
  });

  it('heals every creature as time passes, and forgets the healed ones', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 3, hideout: 'reeds' });
    roster.set('outdoor', 'b', { species: 'owl', hp: 9, hideout: null });
    roster.update(60);
    expect(roster.of('outdoor', 'a')?.hp).toBe(5);
    expect(roster.of('outdoor', 'b')).toBeNull();
  });

  it('forgets a creature on demand', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 3, hideout: null });
    roster.forget('outdoor', 'a');
    expect(roster.entries).toEqual([]);
  });

  it('lists what a save keeps, and starts again from it', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 3, hideout: 'reeds' });
    const entries = roster.entries;
    expect(entries).toEqual([
      { zone: 'outdoor', name: 'a', species: 'fox', hp: 3, hideout: 'reeds' },
    ]);
    expect(new WildRoster(RULES, MAX_HP, entries).of('outdoor', 'a')?.hp).toBe(3);
  });

  it('hands out copies: the roster changes only through its methods', () => {
    const roster = new WildRoster(RULES, MAX_HP);
    roster.set('outdoor', 'a', { species: 'fox', hp: 3, hideout: null });
    const state = roster.of('outdoor', 'a');
    if (state !== null) state.hp = 0;
    expect(roster.of('outdoor', 'a')?.hp).toBe(3);
  });
});
