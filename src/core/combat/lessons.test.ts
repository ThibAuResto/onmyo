import { describe, expect, it } from 'vitest';
import { SPELLS } from '../../../data/combat/capture';
import { DIALOGUES } from '../../../data/dialogues';
import { TEXTS } from '../../../data/i18n/texts';
import {
  learnedDialogue,
  LESSON_IDS,
  LESSONS,
  lessonOf,
  type LessonDef,
} from '../../../data/lessons';
import { LOCALES } from '../i18n/locale';
import { Translator } from '../i18n/Translator';

describe('the lessons', () => {
  it('teach both capture spells at the first lesson of year 1 (GAME_DESIGN.md §6)', () => {
    expect([...LESSONS.captureYear1.teaches].sort()).toEqual(['bind', 'tame']);
  });

  it('teach every spell of the battle menu', () => {
    const taught: readonly string[] = LESSON_IDS.flatMap((id) => LESSONS[id].teaches);
    for (const spell of Object.keys(SPELLS)) expect(taught).toContain(spell);
  });

  it('teach each spell once, and no spell twice across lessons', () => {
    const taught = LESSON_IDS.flatMap((id) => LESSONS[id].teaches);
    expect(new Set(taught).size).toBe(taught.length);
  });

  it('end the lesson on answers, and talk after it with none', () => {
    for (const id of LESSON_IDS) {
      const lesson = LESSONS[id];
      expect(DIALOGUES[lesson.lesson].choices?.length, id).toBeGreaterThan(0);
      for (const after of [lesson.after, lesson.done]) {
        expect('choices' in DIALOGUES[after], after).toBe(false);
      }
    }
  });

  it('are found by their teacher’s zone and name, and only there', () => {
    for (const id of LESSON_IDS) {
      const { zone, npc, year, step }: LessonDef = LESSONS[id];
      expect(lessonOf(zone, npc, year, step ?? null)).toBe(id);
      expect(lessonOf(zone, `${npc}-not`, year, step ?? null)).toBeNull();
      // One given at a step waits for it: until then its teacher only talks.
      if (step !== undefined) expect(lessonOf(zone, npc, year, null)).toBeNull();
    }
  });

  it('say what was learned in every language, one line per spell', () => {
    for (const locale of LOCALES) {
      const t = new Translator(TEXTS, locale);
      for (const id of LESSON_IDS) {
        const def = learnedDialogue(LESSONS[id].teaches);
        expect(def.lines).toHaveLength(LESSONS[id].teaches.length);
        for (const key of [def.speaker, ...def.lines]) expect(t.t(key), key).not.toBe(key);
      }
    }
  });
});
