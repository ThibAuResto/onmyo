import { describe, expect, it } from 'vitest';
import { HUGE_UI, UI_REFERENCE } from '../scale';
import { battleLayout } from './battleLayout';
import { byFamily, familyOf, stepInMenu, trustBoxes, type SideItem } from './battleMenu';

const SPELLS = (...methods: ('tame' | 'bind' | 'heal' | 'shield' | 'slow')[]): SideItem[] =>
  methods.map((method) => ({ kind: 'spell', method }));
const ALL: SideItem[] = [
  { kind: 'order' },
  ...SPELLS('tame', 'bind', 'heal', 'shield', 'slow'),
  { kind: 'switch' },
];

/** A menu as the game lays it out, and the way around it. */
function menuOf(attacks: number, side: readonly SideItem[], ui = UI_REFERENCE) {
  const layout = battleLayout(ui, {
    trust: false,
    creatureSize: 96,
    attacks,
    side: side.map((item) => ({ family: familyOf(item), name: 40 })),
  });
  const boxes = [...layout.attacks, ...layout.side.buttons];
  const pages = layout.paged ? boxes.map((_, i) => (i < attacks ? 0 : 1)) : undefined;
  const go = (at: number, ...moves: Parameters<typeof stepInMenu>[1][]): number =>
    moves.reduce((from, move) => stepInMenu(from, move, boxes, pages), at);
  return { boxes, go };
}

describe('the buttons of the battle menu (#602)', () => {
  it('go by family: what captures, what helps, then the team', () => {
    expect(byFamily(ALL).map((item) => (item.kind === 'spell' ? item.method : item.kind))).toEqual([
      'tame',
      'bind',
      'heal',
      'shield',
      'slow',
      'order',
      'switch',
    ]);
  });
});

describe('the way around the battle menu (#602)', () => {
  const side = [...SPELLS('tame', 'bind', 'heal', 'shield', 'slow'), { kind: 'switch' }] as const;

  it('goes along the attacks and along the buttons, and wraps', () => {
    const { go } = menuOf(2, side);
    expect(go(0, 'right')).toBe(1);
    expect(go(1, 'right')).toBe(0);
    expect(go(0, 'left')).toBe(1);
    expect(go(2, 'right')).toBe(3);
    expect(go(7, 'right')).toBe(2);
    expect(go(2, 'left')).toBe(7);
  });

  it('goes from an attack to the buttons under it, and back', () => {
    const { go } = menuOf(2, side);
    expect([2, 3, 4]).toContain(go(0, 'down'));
    expect([5, 6, 7]).toContain(go(1, 'down'));
    expect(go(2, 'up')).toBe(0);
    expect(go(7, 'up')).toBe(1);
    // Two rows: up and down lead to the same other one.
    expect(go(7, 'down')).toBe(1);
  });

  it('goes around a single attack, or a single button', () => {
    const { go } = menuOf(1, SPELLS('heal'));
    expect(go(0, 'right')).toBe(0);
    expect(go(0, 'down')).toBe(1);
    expect(go(1, 'up')).toBe(0);
  });

  it('wraps a duel menu, with no button, from an attack to the other (#107)', () => {
    const { go } = menuOf(2, []);
    expect(go(0, 'down')).toBe(1);
    expect(go(1, 'down')).toBe(0);
    expect(go(0, 'up')).toBe(1);
  });

  it('stays put when there is nowhere to go', () => {
    const { go } = menuOf(1, []);
    for (const move of ['up', 'down', 'left', 'right'] as const) expect(go(0, move)).toBe(0);
  });

  it('turns the page past the end of a row, when only one shows', () => {
    const { go } = menuOf(2, side, HUGE_UI);
    expect(go(0, 'down')).toBe(1);
    expect(go(1, 'down')).toBe(0);
    expect(go(1, 'right')).toBe(2);
    expect(go(2, 'left')).toBe(0);
    expect(go(2, 'right')).toBe(3);
    expect(go(3, 'right')).toBe(0);
    expect(go(2, 'down')).toBe(4);
    expect(go(4, 'down')).toBe(7);
    expect(go(7, 'down')).toBe(2);
  });

  it.each([UI_REFERENCE, { width: 480, height: 270 }, HUGE_UI])(
    'reaches every entry on $width×$height, and never nothing (#62)',
    (ui) => {
      for (const attacks of [1, 2])
        for (let count = 0; count <= side.length; count++) {
          const { boxes, go } = menuOf(attacks, side.slice(0, count), ui);
          const seen = new Set([0]);
          for (const at of seen)
            for (const move of ['up', 'down', 'left', 'right'] as const) seen.add(go(at, move));
          expect([...seen].sort((a, b) => a - b)).toEqual(boxes.map((_, i) => i));
        }
    },
  );

  it('reaches each of the team, two by two', () => {
    const { mates } = battleLayout(UI_REFERENCE, {
      trust: false,
      creatureSize: 96,
      attacks: 2,
      side: [],
    });
    const go = (at: number, move: Parameters<typeof stepInMenu>[1], team = 4): number =>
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
