import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../../data/combat/creatures';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../../data/dialogues';
import {
  EXAM_IDS,
  EXAMS,
  examOf,
  examRequired,
  gapKey,
  notReadyDialogue,
  type ExamDef,
} from '../../../data/exams';
import { wordsOf } from '../../../data/dialogueLines';
import { TEXTS } from '../../../data/i18n/texts';
import { PARTY } from '../../../data/year1';
import { hasSpawn, ZONES } from '../../../data/maps/zones';
import { mayCapture } from '../combat/capture';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';
import { LAST_YEAR } from '../save/saveFormat';

describe('the exams', () => {
  it('ask year 1 for its capture lesson, its two wild species and its climax (docs/story.md)', () => {
    expect(examRequired(1)).toEqual({
      lessons: ['captureYear1'],
      species: ['hayute', 'iwabe'],
      climaxes: ['year1'],
    });
  });

  it('never ask to catch the lost yokai, a story creature of rank 5', () => {
    expect(examRequired(5).species).not.toContain('kuromoya');
  });

  it('set creatures loose or have the examiner fight, never both (#428)', () => {
    for (const id of EXAM_IDS) {
      const { creatures, duel, care, knockedOut }: ExamDef = EXAMS[id];
      expect(creatures.length > 0, id).toBe(duel === undefined);
      // Nobody strikes a creature cared for (#423): it cannot be knocked out.
      expect(knockedOut !== undefined, id).toBe(duel === undefined && care === undefined);
    }
  });

  it('set loose a wild creature the school lets the player capture that year', () => {
    for (const id of EXAM_IDS) {
      const { creatures, year } = EXAMS[id];
      for (const creature of creatures) {
        const { origin } = SPECIES[creature];
        expect(origin.kind, id).toBe('wild');
        if (origin.kind === 'wild') expect(mayCapture(origin.rank, year), id).toBe(true);
      }
    }
  });

  it('close a year that has a next one, each year once', () => {
    const years = EXAM_IDS.map((id) => EXAMS[id].year);
    expect(new Set(years).size).toBe(years.length);
    for (const year of years) expect(year).toBeLessThan(LAST_YEAR);
  });

  it('end the warning on to start or not, and which creature if several, and talk after it with none', () => {
    for (const id of EXAM_IDS) {
      const exam: ExamDef = EXAMS[id];
      const answers = (dialogue: DialogueId): readonly string[] => {
        const def: DialogueDef = DIALOGUES[dialogue];
        return def.choices ?? [];
      };
      expect(answers(exam.ready), id).toHaveLength(2);
      const picks = exam.pick === undefined ? [] : answers(exam.pick);
      expect(picks, id).toHaveLength(exam.creatures.length > 1 ? exam.creatures.length : 0);
      for (const after of [exam.declined, exam.failed, exam.knockedOut, exam.passed]) {
        if (after === undefined) continue;
        expect('choices' in DIALOGUES[after], after).toBe(false);
      }
    }
  });

  it('are followed by a party outdoors: only the day cycle has a night', () => {
    expect(ZONES[PARTY.zone].outdoors).toBe(true);
  });

  it('lead to a real spawn point for the next year', () => {
    for (const id of EXAM_IDS) {
      const { zone, spawn } = EXAMS[id].arrival;
      expect(hasSpawn(zone, spawn), `${zone}/${spawn}`).toBe(true);
    }
  });

  it('are found by their examiner’s zone and name, and only there', () => {
    for (const id of EXAM_IDS) {
      const { zone, npc, year, step }: ExamDef = EXAMS[id];
      expect(examOf(zone, npc, year, step)).toBe(id);
      expect(examOf(zone, `${npc}-not`, year, step)).toBeNull();
      // One tied to a step is not given at any other time, nor the reverse.
      expect(examOf(zone, npc, year, step === undefined ? 'exam' : undefined)).toBeNull();
    }
  });

  it.each(LOCALES)('%s says what is missing, the year’s end and the time going by', (locale) => {
    const t = new Translator(TEXTS, locale);
    for (const id of EXAM_IDS) {
      const exam = EXAMS[id];
      const { lessons, species, climaxes } = examRequired(exam.year);
      const gaps = [
        ...lessons.map((lesson) => ({ kind: 'lesson' as const, lesson })),
        ...species.map((s) => ({ kind: 'species' as const, species: s })),
        ...climaxes.map((climax) => ({ kind: 'climax' as const, climax })),
      ];
      const def = notReadyDialogue(id, gaps, () => 'story.place.woods');
      expect(def.lines).toHaveLength(gaps.length + 1);
      expect(new Set(gaps.map(gapKey)).size).toBe(gaps.length);
      for (const key of [
        def.speaker,
        ...def.lines,
        ...exam.interlude.before,
        ...exam.interlude.after,
      ]) {
        const said = t.t(key, wordsOf(t, def));
        expect(said, key).not.toBe(key);
        // Each creature with where it lives (#599).
        if (key.includes('.species.')) expect(said).toContain(t.t('story.place.woods'));
        expect(said, key).not.toContain('{{');
      }
    }
  });
});
