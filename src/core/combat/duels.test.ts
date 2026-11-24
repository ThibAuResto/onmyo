import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../../data/combat/creatures';
import { TYPE_CHART } from '../../../data/combat/types';
import { DIALOGUES } from '../../../data/dialogues';
import { DUEL_IDS, DUELS, duelOf, duelTeam } from '../../../data/duels';
import { HOUSE_IDS, shikiOf } from '../../../data/houses';
import { TEXTS } from '../../../data/i18n/texts';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';

describe('the duels', () => {
  it('open on the rival’s shiki: never the player’s, always one the player’s type beats', () => {
    for (const house of HOUSE_IDS) {
      const [first] = duelTeam('rivalYear1', house);
      const player = SPECIES[shikiOf(house)];
      expect(first).toBeDefined();
      if (first === undefined) return;
      expect(first).not.toBe(shikiOf(house));
      expect(TYPE_CHART[player.type]).toContain(SPECIES[first].type);
    }
  });

  it('field only wild creatures behind the shiki, within the year’s rank', () => {
    for (const id of DUEL_IDS) {
      for (const species of DUELS[id].team) {
        const { origin } = SPECIES[species];
        expect(origin.kind, species).toBe('wild');
        if (origin.kind === 'wild') expect(origin.rank).toBeLessThanOrEqual(1);
      }
    }
  });

  it('challenge with answers, `accept` among them, and talk after it with no answer', () => {
    for (const id of DUEL_IDS) {
      const duel = DUELS[id];
      const choices = DIALOGUES[duel.challenge].choices;
      expect(choices?.[duel.accept], id).toBeDefined();
      for (const after of [duel.declined, duel.won, duel.lost, duel.done]) {
        expect('choices' in DIALOGUES[after], after).toBe(false);
      }
    }
  });

  it('are found by their challenger’s zone and name, and only there', () => {
    for (const id of DUEL_IDS) {
      const { zone, npc } = DUELS[id];
      expect(duelOf(zone, npc)).toBe(id);
      expect(duelOf(zone, `${npc}-not`)).toBeNull();
    }
  });

  it('name their challenger in every language', () => {
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      for (const id of DUEL_IDS) expect(t.t(DUELS[id].name)).not.toBe(DUELS[id].name);
    }
  });
});
