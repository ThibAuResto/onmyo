import { describe, expect, it } from 'vitest';
import { isSheetKey } from '../../../data/characters';
import { ATTACKS, COMBAT_RULES, FAMILIAR, SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART, TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { Translator } from '../i18n/Translator';

const isType = (id: string): boolean => Object.hasOwn(TYPES, id);

/** Checks the real combat data, so a typo shows up here, not mid-fight. */
describe('combat data', () => {
  it('has the 8 types, each with a kanji and a name in both languages', () => {
    expect(Object.keys(TYPES)).toHaveLength(8);
    for (const locale of ['fr', 'en'] as const) {
      const t = new Translator(TEXTS, locale);
      for (const type of Object.values(TYPES)) {
        expect(type.kanji).toHaveLength(1);
        expect(t.t(type.name)).not.toBe(type.name);
      }
      for (const attack of Object.values(ATTACKS)) expect(t.t(attack.name)).not.toBe(attack.name);
    }
  });

  it('only names known types in the chart', () => {
    for (const [type, beats] of Object.entries(TYPE_CHART)) {
      expect(isType(type)).toBe(true);
      for (const other of beats) expect(isType(other)).toBe(true);
    }
  });

  it('gives every species a sheet, a type and at least one known attack', () => {
    for (const species of Object.values(SPECIES)) {
      expect(isSheetKey(species.sheet)).toBe(true);
      expect(isType(species.type)).toBe(true);
      expect(species.attacks.length).toBeGreaterThan(0);
    }
  });

  it('gives the familiar two attacks with two different gestures', () => {
    const kinds = SPECIES[FAMILIAR].attacks.map((id) => ATTACKS[id].gesture.kind);
    expect(new Set(kinds).size).toBe(2);
  });

  it('puts every timing target inside its gesture', () => {
    const taps = [
      COMBAT_RULES.parryGesture,
      ...Object.values(ATTACKS).map((a) => a.gesture),
    ].flatMap((g) => (g.kind === 'tap' ? [g] : []));
    for (const g of taps) expect(g.targetMs + g.toleranceMs).toBeLessThan(g.durationMs);
  });
});
