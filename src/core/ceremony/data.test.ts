import { describe, expect, it } from 'vitest';
import { CEREMONY } from '../../../data/ceremony';
import { SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { DIALOGUES, type DialogueDef } from '../../../data/dialogues';
import { HOUSE_IDS, HOUSE_TYPES, HOUSES, shikiOf } from '../../../data/houses';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { rivalHouse } from './ceremony';

const choicesOf = (def: DialogueDef): readonly string[] => def.choices ?? [];

describe('the houses', () => {
  it('give each house species to exactly one house', () => {
    const house = Object.values(SPECIES).filter((s) => s.origin.kind === 'house');
    const given = HOUSE_IDS.map((id) => SPECIES[shikiOf(id)]);
    expect(new Set(given).size).toBe(HOUSE_IDS.length);
    expect([...given].sort((a, b) => a.name.localeCompare(b.name))).toEqual(
      [...house].sort((a, b) => a.name.localeCompare(b.name)),
    );
  });

  it('match GAME_DESIGN.md §4.1: Ardemont fire, Sagemer water, Sylvegarde forest', () => {
    expect(HOUSE_TYPES).toEqual({ ardemont: 'fire', sagemer: 'water', sylvegarde: 'forest' });
    expect(HOUSES.sagemer.name).toBe('Sagemer');
  });

  it('give the rival another house for every choice of the player', () => {
    for (const house of HOUSE_IDS) {
      expect(rivalHouse(house, HOUSE_TYPES, TYPE_CHART)).not.toBe(house);
    }
  });
});

describe('the ceremony data', () => {
  it('has three acts, each giving one point to each house', () => {
    expect(CEREMONY.acts).toHaveLength(3);
    for (const act of CEREMONY.acts) {
      expect([...act.answers.map((a) => a.house)].sort()).toEqual([...HOUSE_IDS].sort());
    }
  });

  it('never shows a house in the same place twice, so no place gives it away', () => {
    for (let place = 0; place < HOUSE_IDS.length; place++) {
      const houses = CEREMONY.acts.map((act) => act.answers[place]?.house);
      expect(new Set(houses).size, `place ${place}`).toBe(CEREMONY.acts.length);
    }
  });

  it('offers as many answers on screen as the act has houses', () => {
    for (const act of CEREMONY.acts) {
      expect(choicesOf(DIALOGUES[act.dialogue])).toHaveLength(act.answers.length);
      // The shown answer and its house are written under the same house's key.
      act.answers.forEach((answer, i) => {
        expect(choicesOf(DIALOGUES[act.dialogue])[i]).toMatch(new RegExp(`\\.${answer.house}$`));
      });
    }
  });

  it('lets each guardian be joined, or not yet', () => {
    for (const house of HOUSE_IDS) {
      const choices = choicesOf(DIALOGUES[CEREMONY.guardians[house].join]);
      expect(choices).toHaveLength(2);
      expect(choices[CEREMONY.joinChoice]).toBe(`ceremony.join.${house}`);
    }
  });

  it.each(LOCALES)('has every verse and answer written in %s', (locale) => {
    const texts = new Translator(TEXTS, locale);
    for (const act of CEREMONY.acts) {
      for (const answer of act.answers) expect(texts.t(answer.verse)).not.toBe(answer.verse);
    }
    for (const house of HOUSE_IDS) {
      expect(texts.t(`ceremony.paper.${house}`)).toContain(HOUSES[house].name);
    }
  });
});
