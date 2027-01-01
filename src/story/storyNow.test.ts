import { describe, expect, it } from 'vitest';
import {
  CAST,
  LINES,
  SCENES,
  SKIPS,
  SOUGHT,
  SPOTS,
  STORY_DUELS,
  STORY,
  type BeatId,
  type YearDef,
} from '../../data/story';
import { CLUES, PARTY, PARTY_BEATS, PARTY_FRIENDS, YEAR_1 } from '../../data/year1';
import { CLIMAXES, type ClimaxDef } from '../../data/climax';
import { DUELS } from '../../data/duels';
import { DIALOGUES, type DialogueDef, type DialogueId } from '../../data/dialogues';
import { EXAMS, type ExamDef } from '../../data/exams';
import { HOUSE_IDS } from '../../data/houses';
import { wantedTexts } from '../core/ui/wantedTexts';
import { TEXTS } from '../../data/i18n/texts';
import { LESSONS, type LessonDef } from '../../data/lessons';
import { OBJECTIVE_NOTE } from '../../data/ui/washi';
import type { SpeciesId } from '../../data/combat/creatures';
import type { StoryEnding } from '../core/combat/model';
import { LAST_YEAR } from '../core/save/saveFormat';
import { LOCALES } from '../core/i18n/locale';
import { Translator } from '../core/i18n/Translator';
import { metricsOf } from '../core/text/fontMetrics';
import { wrapText } from '../core/text/textLayout';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import { castIn, lineOf, objectiveOf, sceneIn, spotAt, spotsIn, stepOf, toldNow } from './storyNow';
import { yearRecap } from './yearRecap';

const catchOne = (progress: Progress, species: SpeciesId): void => {
  progress.record({ species, method: 'tame', morale: 10, loyalty: 1, mayTurnDark: false });
};

/** Every story point, wherever: these tests look at who is there, the map tests at where. */
const PLACES = new Map(
  [...CAST.map((c) => c.point), ...SPOTS.map((s) => s.area)].map((name, i) => [
    name,
    { x: i, y: 0, width: 1, height: 1 },
  ]),
);

describe('year 1, from the port to the exam (docs/story.md)', () => {
  for (const house of HOUSE_IDS)
    for (const ending of ['soothed', 'repelled'] as const satisfies readonly StoryEnding[])
      for (const won of [true, false])
        it(`goes in order for ${house}, ${ending}, duel ${won ? 'won' : 'lost'}`, () => {
          const progress = new Progress();
          const seen: (string | null)[] = [stepOf(progress)];
          const then = (act: () => void): void => {
            act();
            seen.push(stepOf(progress));
          };
          progress.live('landed');
          then(() => progress.live('metRen'));
          then(() => progress.join(house));
          then(() => progress.learn(['tame', 'bind']));
          then(() => catchOne(progress, 'hayute'));
          then(() => progress.live('firstMoon'));
          then(() => CLUES.forEach((clue) => progress.live(clue)));
          then(() => {
            if (won) progress.winDuel('rivalYear1');
            // The night goes on until Ren has had his say.
            expect(stepOf(progress)).toBe('rival');
            progress.live('rivalFaced');
          });
          then(() => progress.live('secondMoon'));
          then(() => progress.endClimax('year1', ending));
          then(() => progress.live('fragment'));
          then(() => catchOne(progress, 'iwabe'));
          then(() => progress.live('examPassed'));
          then(() => PARTY_BEATS.forEach((beat) => progress.live(beat)));
          expect(seen).toEqual(YEAR_1.map((step) => step.id));
          progress.nextYear();
          expect(stepOf(progress)).toBe(STORY[2]?.steps[0]?.id);
          expect(objectiveOf(progress)).not.toBeNull();
          // Every year has its story, to the last.
          while (progress.year < LAST_YEAR) {
            progress.nextYear();
            expect(objectiveOf(progress)).not.toBeNull();
          }
        });

  it('never has someone walk in who already stands where they go (#483)', () => {
    const twice = SCENES.filter(({ zone, steps, beat, enters }) =>
      CAST.some(
        (cast) =>
          cast.npc === enters?.npc &&
          cast.zone === zone &&
          cast.steps?.some((step) => steps.includes(step)) === true &&
          cast.after !== beat,
      ),
    );
    expect(twice.map(({ beat }) => beat)).toEqual([]);
  });

  it('has a way out of every step nothing else ends: a spot, or the duel', () => {
    const beats = [
      ...SPOTS.map((s) => s.beat),
      ...STORY_DUELS.map((d) => d.beat),
      ...SCENES.map((s) => s.beat),
    ];
    for (const beat of [
      'metRen',
      'firstMoon',
      ...CLUES,
      'rivalFaced',
      'secondMoon',
      'fragment',
    ] as const) {
      expect(beats, beat).toContain(beat);
    }
  });

  it('keeps the story through a save', () => {
    const progress = new Progress();
    progress.join('ardemont');
    progress.live('firstMoon');
    progress.live('firstMoon');
    const save = snapshotGame(progress, { zone: 'house', spawn: 'bed' }, new Date());
    expect(save.beats).toEqual(['firstMoon']);
    expect(Progress.restore(parseGameSave(save)).has('firstMoon')).toBe(true);
    expect(() => parseGameSave({ ...save, beats: ['nope'] })).toThrow('beats');
    expect(() => parseGameSave({ ...save, beats: ['woken', 'woken'] })).toThrow('once');
  });

  it('never sends a game saved before the nights (version 8) back to them once the climax is over', () => {
    const progress = new Progress();
    progress.join('sagemer');
    progress.learn(['tame', 'bind']);
    catchOne(progress, 'hayute');
    progress.endClimax('year1', 'soothed');
    const save = snapshotGame(progress, { zone: 'shrine', spawn: 'player' }, new Date());
    const v8: Record<string, unknown> = { ...save, version: 8 };
    delete v8['beats'];
    expect(stepOf(Progress.restore(parseGameSave(v8)))).toBe('fragment');
  });
});

describe('who is where, and what there is to see', () => {
  const at = (...beats: Parameters<Progress['live']>[0][]): Progress => {
    const progress = new Progress();
    progress.join('ardemont');
    progress.learn(['tame', 'bind']);
    catchOne(progress, 'hayute');
    beats.forEach((beat) => progress.live(beat));
    return progress;
  };
  const RIVAL = {
    name: 'rival',
    tile: { x: 9, y: 9 },
    facing: 'down',
    sheet: 'student',
    dialogue: 'rivalChallenge',
  } as const;

  it('puts one Ren on the grounds at most, at the torii for the duel, at the shrine for the climax', () => {
    const where = (progress: Progress, zone: 'outdoor' | 'shrine') =>
      castIn(zone, zone === 'outdoor' ? [RIVAL] : [], PLACES, progress)
        .filter((npc) => npc.name === 'rival')
        .map((npc) => npc.dialogue);
    expect(where(at(), 'outdoor')).toEqual(['rivalChallenge']);
    expect(where(at('firstMoon'), 'outdoor')).toEqual(['rivalGate']);
    expect(where(at('firstMoon', 'gathered'), 'outdoor')).toEqual([]);
    const night = at('firstMoon', ...CLUES);
    expect(where(night, 'outdoor')).toEqual(['rivalNight']);
    night.live('rivalFaced');
    expect(where(night, 'outdoor')).toEqual(['rivalChallenge']);
    night.live('secondMoon');
    expect(where(night, 'outdoor')).toEqual([]);
    expect(where(night, 'shrine')).toEqual(['rivalShrine']);
  });

  it('shows a clue until it is read, and the first spot that holds on a place', () => {
    const progress = at('firstMoon');
    expect(spotsIn('woods', PLACES, progress)).toHaveLength(3);
    progress.live('clueTracks');
    expect(spotsIn('woods', PLACES, progress).map((s) => s.spot.beat)).not.toContain('clueTracks');
    const bed = (p: Progress) => spotsIn('house', PLACES, p)[0]?.spot.dialogue;
    expect([bed(at()), bed(progress), bed(at('firstMoon', ...CLUES, 'rivalFaced'))]).toEqual([
      'bedFirstMoon',
      'bed',
      'bedSecondMoon',
    ]);
    const spots = spotsIn('hall', PLACES, progress);
    const area = PLACES.get('sealed-door');
    expect(spotAt(spots, [{ x: 99, y: 9 }, area ?? { x: 0, y: 0 }])?.dialogue).toBe('doorNight');
    expect(spotAt(spots, [{ x: 99, y: 9 }])).toBeNull();
  });

  it('plays a scene once, in its zone and step', () => {
    const progress = at('firstMoon');
    expect(sceneIn('house', progress)?.dialogue).toBe('naoWakes');
    progress.live('woken');
    expect(sceneIn('house', progress)).toBeNull();
    expect(sceneIn('outdoor', at())).toBeNull();
  });

  it('gives lines over someone’s usual business only during their steps', () => {
    expect(lineOf('outdoor', 'sensei', at())).toBeNull();
    expect(lineOf('outdoor', 'sensei', at('firstMoon', ...CLUES, 'rivalFaced', 'secondMoon'))).toBe(
      'senseiNight',
    );
    const over = new Progress();
    over.nextYear();
    expect(lineOf('outdoor', 'sensei', over)).not.toBe('senseiNight');
    // The exam and the lesson are never talked over.
    for (const step of ['lesson', 'species', 'exam'] as const) {
      expect(LINES.some((l) => l.npc === 'sensei' && l.steps.some((s) => s === step))).toBe(false);
    }
  });

  it('keeps Ren on where to search once his scene has played (#282)', () => {
    const progress = at('firstMoon', 'gathered');
    expect(stepOf(progress)).toBe('investigate');
    expect(lineOf('outdoor', 'rival', progress)).toBe('rivalGate');
  });

  describe.each(['soothed', 'repelled'] as const)('once Kuromoya is %s (#278)', (ending) => {
    const after = (...beats: Parameters<Progress['live']>[0][]): Progress => {
      const progress = at('fragment', ...beats);
      progress.endClimax('year1', ending);
      return progress;
    };
    const word = ending === 'soothed' ? 'Soothed' : 'Repelled';

    it('Ren waits by the dormitory with his word on it, then is back at his usual place', () => {
      const ren = (progress: Progress) => castIn('outdoor', [RIVAL], PLACES, progress);
      expect(ren(after()).map((npc) => npc.dialogue)).toEqual([`renAfter${word}`]);
      const scene = sceneIn('outdoor', after());
      expect(toldNow(scene?.dialogue ?? 'bed', after())).toBe(`renAfter${word}`);
      expect(ren(after('renAfter'))).toEqual([RIVAL]);
      expect(lineOf('outdoor', 'rival', after('renAfter'))).toBeNull();
    });

    it('the party gathers everyone once, and the call comes after the three friends', () => {
      const progress = after('renAfter');
      catchOne(progress, 'iwabe');
      progress.live('examPassed');
      expect(stepOf(progress)).toBe('party');
      const guests = castIn('outdoor', [RIVAL], PLACES, progress).map((npc) => npc.name);
      expect(new Set(guests).size).toBe(guests.length);
      for (const friend of Object.keys(PARTY_FRIENDS)) expect(guests).toContain(friend);
      expect(castIn('house', [{ ...RIVAL, name: 'nao' }], PLACES, progress)).toEqual([]);
      expect(lineOf('outdoor', 'sensei', progress)).toBe(`senseiParty${word}`);
      expect(objectiveOf(progress)?.params).toMatchObject({ found: 0, total: 3 });
      PARTY_BEATS.forEach((beat) => progress.live(beat));
      expect(sceneIn(PARTY.zone, progress)?.beat).toBe('veiled');
      const door = spotsIn('hall', PLACES, progress)[0]?.spot;
      expect(door?.endsYear).toBe('year1');
      expect(toldNow(door?.dialogue ?? 'bed', progress)).toBe(`doorCall${word}`);
    });

    it('tells the year in a few lines, every text there', () => {
      const progress = after();
      const recap = yearRecap(progress);
      expect(recap.map((line) => line.key)).toContain(`exam.recap.${ending}`);
      expect(recap.find((line) => line.key === 'exam.recap.tamed')?.params).toEqual({ count: 1 });
      for (const locale of LOCALES) {
        const texts = new Translator(TEXTS, locale);
        for (const { key, params } of recap) {
          const text = texts.t(key, params);
          expect(text).not.toBe(key);
          expect(text).not.toContain('{{');
        }
      }
    });
  });

  it('challenges with the duel’s own answers', () => {
    for (const { duel, challenge } of STORY_DUELS) {
      const choices = (id: DialogueId) => (DIALOGUES[id] as DialogueDef).choices;
      expect(choices(challenge), duel).toEqual(choices(DUELS[duel].challenge));
    }
  });
});

/** Whether only talking to someone gets the step done: a beat they keep, a lesson, a duel, a test. */
function waitsForTalk({ id, done }: YearDef['steps'][number]): boolean {
  const needs = (...beats: readonly (BeatId | undefined)[]): boolean =>
    !done({
      joined: true,
      taught: true,
      caught: [],
      wanted: [],
      climaxOver: true,
      knows: () => true,
      has: (beat) => !beats.includes(beat),
    });
  const asked = SCENES.some(
    (scene) => scene.asked !== undefined && scene.steps.includes(id) && needs(scene.beat),
  );
  const told = LINES.some(({ steps, beat, chat = [] }) => {
    const kept = [beat, ...chat.flatMap(({ replies }) => replies.map((reply) => reply.beat))];
    return steps.includes(id) && kept.some((one) => one !== undefined) && needs(...kept);
  });
  return (
    asked ||
    told ||
    STORY_DUELS.some(({ step }) => step === id) ||
    Object.values<LessonDef>(LESSONS).some(({ step }) => step === id) ||
    Object.values<ExamDef>(EXAMS).some(({ step }) => step === id) ||
    Object.values<ClimaxDef>(CLIMAXES).some(({ step, reach }) => step === id && reach === undefined)
  );
}

describe('the story’s texts', () => {
  const { font, size, maxWidth, maxLines, why } = OBJECTIVE_NOTE;
  for (const locale of LOCALES) {
    const texts = new Translator(TEXTS, locale);
    it(`tell where to capture what the exam still asks for, ${locale}`, () => {
      const all = wantedTexts(texts);
      expect(all).toHaveLength(Object.keys(STORY).length);
      for (const text of all) {
        expect(text).toMatch(/\(.+\)/);
        const lines = wrapText(text, metricsOf(font), size, maxWidth);
        expect(lines.length, text).toBeLessThanOrEqual(maxLines);
      }
    });
    it(`tell every objective on a small paper, ${locale}`, () => {
      const params = { found: 3, total: 3, names: 'Hayute, Iwabe' };
      const ids: string[] = Object.values(STORY)
        .flatMap((year) => year?.steps ?? [])
        // Looked for in order, each has its own.
        .flatMap(({ id }): readonly string[] => {
          const sought = SOUGHT[id];
          return sought?.inOrder === true ? sought.beats : [id];
        });
      for (const id of ids) {
        const text = texts.t(`objective.${id}`, params);
        expect(text).not.toBe(`objective.${id}`);
        const lines = wrapText(text, metricsOf(font), size, maxWidth);
        expect(lines.length, id).toBeLessThanOrEqual(maxLines);
      }
    });
    it(`say to talk where the step waits for someone to be talked to, ${locale} (#532)`, () => {
      const says = locale === 'fr' ? /\bparle/i : /\btalk/i;
      const silent = Object.values(STORY)
        .flatMap((year) => year?.steps ?? [])
        .filter((step) => waitsForTalk(step))
        .map(({ id }) => ({ id, text: texts.t(`objective.${id}`, { found: 0, total: 3 }) }))
        .filter(({ text }) => !says.test(text));
      expect(silent).toEqual([]);
    });
    it(`say why under every objective, ${locale} (#431)`, () => {
      for (const { id } of Object.values(STORY).flatMap((year) => year?.steps ?? [])) {
        const text = texts.t(`why.${id}`);
        expect(text).not.toBe(`why.${id}`);
        const lines = wrapText(text, metricsOf(why.font), size, maxWidth);
        expect(lines.length, id).toBeLessThanOrEqual(why.maxLines);
      }
    });
    it(`say the time going by and what confirm does, ${locale}`, () => {
      const keys = [
        ...Object.values(SKIPS).flatMap((skip) => [...skip.lines]),
        ...SPOTS.map((spot) => spot.prompt ?? 'prompt.look'),
      ];
      for (const key of keys) expect(texts.t(key)).not.toBe(key);
    });
  }
});
