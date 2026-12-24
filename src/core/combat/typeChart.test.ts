import { describe, expect, it } from 'vitest';
import { COMBAT_RULES, SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART, TYPES, type TypeId } from '../../../data/combat/types';
import { matchupOf, type Matchup } from './damage';

/**
 * Checks the rules of the type chart (docs/types.md, #21), not a copy of it:
 * the table can change as long as these hold.
 */
const ALL = Object.keys(TYPES) as TypeId[];
const inCircle = (circle: 'nature' | 'soul'): TypeId[] =>
  ALL.filter((type) => TYPES[type].circle === circle);
const beats = (a: TypeId, b: TypeId): boolean => TYPE_CHART[a]?.includes(b) ?? false;
const wins = (type: TypeId): number => ALL.filter((other) => beats(type, other)).length;
const losses = (type: TypeId): number => ALL.filter((other) => beats(other, type)).length;

const typesOf = (kind: 'house' | 'wild'): TypeId[] =>
  Object.values(SPECIES)
    .filter((s) => s.origin.kind === kind)
    .map((s) => s.type);
/** The house species' types, so the three shiki types (GAME_DESIGN.md §4.1). */
const SHIKI_TYPES = typesOf('house');
/**
 * What a shiki faces in year 1 (docs/bestiary.md): Hayute, Iwabe, and the lost yōkai.
 * Every wild species in the data is from year 1 for now; filter by year once later ones land.
 */
const YEAR_ONE_FOES = typesOf('wild');

describe('type chart', () => {
  it('splits the 8 types into a nature circle of 5 and a soul circle of 3', () => {
    expect(inCircle('nature')).toHaveLength(5);
    expect(inCircle('soul')).toHaveLength(3);
  });

  it('keeps the house species triangle: fire > forest > water > fire', () => {
    expect(beats('fire', 'forest')).toBe(true);
    expect(beats('forest', 'water')).toBe(true);
    expect(beats('water', 'fire')).toBe(true);
  });

  it('never makes a type beat itself, nor two types beat each other', () => {
    for (const a of ALL) {
      expect(beats(a, a)).toBe(false);
      for (const b of ALL) if (beats(a, b)) expect(beats(b, a)).toBe(false);
    }
  });

  it('leaves every pair across the two circles neutral', () => {
    for (const a of inCircle('nature'))
      for (const b of inCircle('soul')) {
        expect(beats(a, b)).toBe(false);
        expect(beats(b, a)).toBe(false);
      }
  });

  it('draws the nature circle as a pentagram: every pair decided, 2 wins and 2 losses each', () => {
    const nature = inCircle('nature');
    for (const a of nature) {
      for (const b of nature) if (a !== b) expect(beats(a, b) || beats(b, a)).toBe(true);
      expect(wins(a)).toBe(2);
      expect(losses(a)).toBe(2);
    }
  });

  it('turns the soul circle as a cycle: 1 win and 1 loss each', () => {
    for (const type of inCircle('soul')) {
      expect(wins(type)).toBe(1);
      expect(losses(type)).toBe(1);
    }
  });

  it('gives no shiki type an edge over another against the year 1 foes', () => {
    const record = (shiki: TypeId): Matchup[] =>
      YEAR_ONE_FOES.map((foe) => matchupOf(shiki, foe, TYPE_CHART)).sort();
    const [first, ...others] = SHIKI_TYPES.map(record);
    for (const other of others) expect(other).toEqual(first);
  });

  it('makes a strong hit and a weak one cancel out', () => {
    expect(COMBAT_RULES.strong).toBeGreaterThan(1);
    expect(COMBAT_RULES.strong * COMBAT_RULES.weak).toBeCloseTo(1);
  });
});
