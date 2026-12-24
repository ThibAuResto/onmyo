import { describe, expect, it } from 'vitest';
import { CLIMAX_IDS, CLIMAXES, climaxesOf, climaxOf } from '../../../data/climax';
import { CAPTURE_RULES } from '../../../data/combat/capture';
import { SPECIES } from '../../../data/combat/creatures';
import { DIALOGUES, type DialogueDef } from '../../../data/dialogues';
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
      const { species, year } = CLIMAXES[id];
      const { origin } = SPECIES[species];
      expect(origin.kind, id).toBe('wild');
      if (origin.kind === 'wild') expect(mayCapture(origin.rank, year), id).toBe(false);
    }
  });

  it('tune both spells harder than a capture at rank 1', () => {
    for (const id of CLIMAX_IDS) {
      const { tame, bind } = CLIMAXES[id].rules;
      expect(tame.goal, id).toBeGreaterThan(CAPTURE_RULES.tame.goal);
      expect(tame.gain, id).toBeLessThanOrEqual(CAPTURE_RULES.tame.gain);
      expect(tame.healthyGain, id).toBeLessThanOrEqual(CAPTURE_RULES.tame.healthyGain);
      expect(bind.maxHpShare, id).toBeLessThan(CAPTURE_RULES.bind.maxHpShare);
      expect(bind.gestureHpShare, id).toBeLessThan(CAPTURE_RULES.bind.gestureHpShare);
      // A landed gesture still helps, as for a capture.
      expect(bind.gestureHpShare, id).toBeGreaterThan(bind.maxHpShare);
    }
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
      const ids = [climax.meet, climax.declined, climax.lost, ...Object.values(climax.ended)];
      for (const def of ids.map((d): DialogueDef => DIALOGUES[d])) {
        for (const key of [def.speaker, ...def.lines, ...(def.choices ?? [])]) {
          expect(t.t(key), key).not.toBe(key);
        }
      }
    }
  });
});
