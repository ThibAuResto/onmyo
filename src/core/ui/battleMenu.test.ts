import { describe, expect, it } from 'vitest';
import { HUGE_UI, UI_REFERENCE, type Size } from '../scale';
import { battleLayout } from './battleLayout';
import type { UiRect } from './dialogueBand';
import { byFamily, stepInMenu, trustBoxes, type SideItem } from './battleMenu';

const SPELLS = (...methods: ('tame' | 'bind' | 'heal' | 'shield' | 'slow')[]): SideItem[] =>
  methods.map((method) => ({ kind: 'spell', method }));
const ALL: SideItem[] = [
  { kind: 'order' },
  ...SPELLS('tame', 'bind', 'heal', 'shield', 'slow'),
  { kind: 'switch' },
];

const SIDE = [...SPELLS('tame', 'bind', 'heal', 'shield', 'slow'), { kind: 'switch' }] as const;
const SCREENS = [UI_REFERENCE, { width: 480, height: 270 }, HUGE_UI];
type Move = Parameters<typeof stepInMenu>[1];
const MOVES: readonly Move[] = ['up', 'down', 'left', 'right'];

const layoutOf = (attacks: number, side: readonly SideItem[], ui: Size) =>
  battleLayout(ui, {
    trust: false,
    creatureSize: 96,
    attacks,
    families: byFamily(side).map(({ items }) => ({ name: 40, holds: items.length })),
  });
/** The way around a menu as the game lays it out: the attacks, or what a family holds; then the families. */
const wayIn =
  (boxes: readonly UiRect[]) =>
  (at: number, ...moves: Move[]): number =>
    moves.reduce((from, move) => stepInMenu(from, move, boxes), at);
const menuOf = (attacks: number, side: readonly SideItem[], ui: Size = UI_REFERENCE): UiRect[] => {
  const layout = layoutOf(attacks, side, ui);
  return [...layout.attacks, ...layout.families.map(({ rect }) => rect)];
};
const openOf = (family: number, side: readonly SideItem[], ui: Size = UI_REFERENCE): UiRect[] => {
  const { pages, families } = layoutOf(2, side, ui);
  return [...(pages[family] ?? []), ...families].map(({ rect }) => rect);
};

describe('the families of the battle menu (#604)', () => {
  const keys = (items: readonly SideItem[]) =>
    items.map((item) => (item.kind === 'spell' ? item.method : item.kind));

  it('are what captures, what helps, then the team', () => {
    expect(byFamily(ALL).map(({ family, items }) => [family, keys(items)])).toEqual([
      ['capture', ['tame', 'bind']],
      ['support', ['heal', 'shield', 'slow']],
      ['team', ['order', 'switch']],
    ]);
  });

  it('are only those that hold something', () => {
    expect(byFamily([])).toEqual([]);
    expect(byFamily(SPELLS('heal')).map(({ family }) => family)).toEqual(['support']);
  });
});

describe('the way around the battle menu (#604)', () => {
  it('goes along the attacks to the families, and wraps', () => {
    const go = wayIn(menuOf(2, SIDE));
    for (const at of [0, 1, 2, 3, 4]) {
      expect(go(at, 'right')).toBe((at + 1) % 5);
      // A single row: up and down lead nowhere.
      expect(go(at, 'down')).toBe(at);
    }
    expect(go(0, 'left')).toBe(4);
  });

  it('goes along what a family holds, then to the others', () => {
    const go = wayIn(openOf(1, SIDE));
    expect(go(0, 'right', 'right', 'right')).toBe(3);
    expect(go(0, 'left')).toBe(5);
    expect(go(5, 'right')).toBe(0);
  });

  it('wraps a duel menu, with no family, from an attack to the other (#107)', () => {
    const go = wayIn(menuOf(2, []));
    expect(go(1, 'right')).toBe(0);
    expect(go(0, 'left')).toBe(1);
  });

  it('stays put when there is nowhere to go', () => {
    for (const ui of SCREENS)
      for (const move of MOVES) expect(wayIn(menuOf(1, [], ui))(0, move)).toBe(0);
  });

  it('on a narrow screen, goes down the attacks, and down the families', () => {
    const go = wayIn(menuOf(2, SIDE, HUGE_UI));
    expect(go(0, 'down')).toBe(1);
    expect(go(1, 'down')).toBe(0);
    expect(go(0, 'right')).toBe(2);
    expect(go(2, 'down')).toBe(3);
    expect(go(3, 'down')).toBe(4);
    expect(go(4, 'down')).toBe(2);
    expect(go(2, 'left')).toBe(0);
    expect(go(4, 'left')).toBe(1);
  });

  it('on a narrow screen, goes down what a family holds', () => {
    const go = wayIn(openOf(1, SIDE, HUGE_UI));
    expect(go(0, 'down')).toBe(1);
    expect(go(2, 'down')).toBe(0);
    expect(go(1, 'right')).toBe(4);
    expect(go(4, 'left')).toBe(1);
  });

  it.each(SCREENS)('reaches every entry on $width×$height, and never nothing (#62)', (ui) => {
    const menus = [1, 2].flatMap((attacks) =>
      [[], SPELLS('heal'), SIDE, ALL].map((side) => menuOf(attacks, side, ui)),
    );
    const opened = [0, 1, 2].map((family) => openOf(family, ALL, ui));
    for (const boxes of [...menus, ...opened]) {
      const go = wayIn(boxes);
      const seen = new Set([0]);
      for (const at of seen) for (const move of MOVES) seen.add(go(at, move));
      expect([...seen].sort((a, b) => a - b)).toEqual(boxes.map((_, i) => i));
    }
  });

  it('reaches each of the team, two by two', () => {
    const { mates } = layoutOf(2, [], UI_REFERENCE);
    const go = (at: number, move: Move, team = 4): number =>
      stepInMenu(at, move, mates.slice(0, team));
    expect(go(0, 'down')).toBe(2);
    expect(go(1, 'down')).toBe(3);
    expect(go(2, 'right')).toBe(3);
    expect(go(3, 'up')).toBe(1);
    // Three of them: under the second there is nobody, the third is the nearest.
    expect(go(1, 'down', 3)).toBe(2);
    expect(go(2, 'right', 3)).toBe(2);
  });
});

describe('trustBoxes', () => {
  it('shows nothing before taming starts', () => {
    expect(trustBoxes(0, 100, 3)).toBe(0);
  });

  it('fills one box as soon as there is some trust', () => {
    expect(trustBoxes(1, 100, 3)).toBe(1);
    expect(trustBoxes(30, 100, 3)).toBe(1);
  });

  it('follows the share of the goal in between', () => {
    expect(trustBoxes(50, 100, 3)).toBe(1);
    expect(trustBoxes(70, 100, 3)).toBe(2);
  });

  it('keeps the last box for the capture itself', () => {
    expect(trustBoxes(99, 100, 3)).toBe(2);
    expect(trustBoxes(100, 100, 3)).toBe(3);
  });
});
