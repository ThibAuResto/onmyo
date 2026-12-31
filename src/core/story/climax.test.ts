import { describe, expect, it } from 'vitest';
import {
  CHOSEN,
  climaxFoe,
  CLIMAX_IDS,
  CLIMAXES,
  climaxesOf,
  climaxOf,
  climaxSpecies,
} from '../../../data/climax';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { SPECIES } from '../../../data/combat/creatures';
import { DIALOGUES, type DialogueDef } from '../../../data/dialogues';
import { ROUSED_SIZE } from '../art/fighters';
import { fighterArt } from '../../../data/characters';
import { HOUSE_IDS, shikiOf } from '../../../data/houses';
import { TEXTS } from '../../../data/i18n/texts';
import { mayCapture } from '../combat/capture';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';

describe('the climaxes (docs/story.md, #188)', () => {
  it('give year 1 its one climax, the lost yokai', () => {
    expect(climaxesOf(1)).toEqual(['year1']);
    expect(CLIMAXES.year1.species).toBe('kuromoya');
  });

  it('face a wild creature the school would never let the player capture that year', () => {
    for (const id of CLIMAX_IDS) {
      const { year } = CLIMAXES[id];
      for (const house of HOUSE_IDS) {
        const { origin } = SPECIES[climaxSpecies(id, house)];
        // The last one is nobody's to catch: the guardian of the player's own house.
        expect(origin.kind, id).toBe(id === 'year6' ? 'house' : 'wild');
        if (origin.kind === 'wild') expect(mayCapture(origin.rank, year), id).toBe(false);
      }
    }
  });

  it('give the last one its own look and name, by the player’s house (docs/year-6.md, step 10)', () => {
    for (const house of HOUSE_IDS) {
      const foe = climaxFoe('year6', house);
      expect(climaxSpecies('year6', house)).toBe(shikiOf(house));
      expect(foe.name).not.toBe(SPECIES[shikiOf(house)].name);
      expect(foe.name).toMatch(/^[A-Z][a-z]+$/);
      expect(fighterArt(foe.sheet).size).toBe(ROUSED_SIZE);
    }
  });

  it('ask, once the creature gives in, for one answer an ending', () => {
    for (const id of CLIMAX_IDS) {
      expect(DIALOGUES[CLIMAXES[id].choose].choices, id).toHaveLength(CHOSEN.length);
    }
    expect([...CHOSEN].sort()).toEqual(['repelled', 'soothed']);
  });

  it('move the morale more than a capture, light for soothing, darkness for repelling', () => {
    for (const id of CLIMAX_IDS) {
      const { soothed, repelled } = CLIMAXES[id].morale;
      expect(soothed, id).toBeGreaterThan(CAPTURE_RULES.outcome.tame.morale);
      expect(repelled, id).toBeLessThan(CAPTURE_RULES.outcome.bind.morale);
    }
  });

  it('are found by their creature’s zone and name, and only there', () => {
    for (const id of CLIMAX_IDS) {
      const { zone, npc } = CLIMAXES[id];
      expect(climaxOf(zone, npc)).toBe(id);
      expect(climaxOf(zone, `${npc}-not`)).toBeNull();
    }
  });

  it('end the meeting on answers, the accepted one among them, and talk after it with none', () => {
    for (const id of CLIMAX_IDS) {
      const climax = CLIMAXES[id];
      const choices = DIALOGUES[climax.meet].choices ?? [];
      expect(climax.accept, id).toBeLessThan(choices.length);
      for (const after of [climax.declined, climax.lost, ...Object.values(climax.ended)]) {
        expect('choices' in DIALOGUES[after], after).toBe(false);
      }
    }
  });

  it.each(LOCALES)('%s says every line of the climax', (locale) => {
    const t = new Translator(TEXTS, locale);
    for (const id of CLIMAX_IDS) {
      const climax = CLIMAXES[id];
      const ids = [
        climax.meet,
        climax.choose,
        climax.declined,
        climax.lost,
        ...Object.values(climax.ended),
      ];
      for (const def of ids.map((d): DialogueDef => DIALOGUES[d])) {
        for (const key of [def.speaker, ...def.lines, ...(def.choices ?? [])]) {
          expect(t.t(key), key).not.toBe(key);
        }
      }
    }
  });
});
