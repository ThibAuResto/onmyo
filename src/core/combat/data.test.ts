import { describe, expect, it } from 'vitest';
import { isSheetKey } from '../../../data/characters';
import { CAPTURE_RULES, SPELLS } from '../../../data/combat/capture';
import { ATTACKS, COMBAT_RULES, FAMILIAR, SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART, TYPES } from '../../../data/combat/types';
import { TEXTS } from '../../../data/i18n/texts';
import { Translator } from '../i18n/Translator';
import { ATTACK_SLOTS } from '../ui/battleMenu';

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

  it('names both capture spells in both languages, with one incantation for all', () => {
    for (const locale of ['fr', 'en'] as const) {
      const t = new Translator(TEXTS, locale);
      for (const spell of Object.values(SPELLS)) {
        expect(t.t(spell.name)).not.toBe(spell.name);
        // Plain letters: the pixel font has no macron (ū).
        expect(spell.incantation).toMatch(/^[A-Za-z]+$/);
      }
    }
  });

  it('makes taming slower than binding, and their morale pull opposite', () => {
    const { tame, bind, outcome } = CAPTURE_RULES;
    // Binding takes one cast; taming takes several, even at its fastest.
    expect(Math.ceil(tame.goal / tame.healthyGain)).toBeGreaterThan(1);
    expect(tame.gain).toBeLessThanOrEqual(tame.healthyGain);
    // Binding needs the creature weakened first.
    expect(bind.maxHpShare).toBeLessThan(1);
    expect(outcome.tame.morale).toBeGreaterThan(0);
    expect(outcome.bind.morale).toBeLessThan(0);
    expect(outcome.tame.loyalty).toBeGreaterThan(outcome.bind.loyalty);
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
      // The battle menu's grid holds 4 (GAME_DESIGN.md §9.1).
      expect(species.attacks.length).toBeLessThanOrEqual(ATTACK_SLOTS);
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
