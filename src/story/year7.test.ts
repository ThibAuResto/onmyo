import { GAME_END_IDS, THE_EVE, type GameEndId } from '../../data/gameEnd';
import { gameRecap } from './yearRecap';
import { titleLook } from './files';
import { STAYED } from '../../data/endings';
import { WITHIN } from '../../data/within';
import { FREED } from '../../data/endings';
import { AFTERWARDS } from '../../data/afterwards';
import { QUESTIONS, truthOf } from '../../data/machiyoi';
import { describe, expect, it } from 'vitest';
import en from '../../data/i18n/en.json';
import fr from '../../data/i18n/fr.json';
import type { HouseId } from '../../data/houses';
import type { SpellId, StoryEnding } from '../core/combat/model';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5_BEATS } from '../../data/year5';
import { YEAR_6_BEATS } from '../../data/year6';
import { DIALOGUES, type DialogueDef } from '../../data/dialogues';
import { firstExamWay } from '../../data/exams';
import { FIRST_COURSE } from '../../data/firstCourse';
import { ROPE } from '../../data/rings';
import { TWO_KNOTS } from '../../data/twoKnots';
import { CAST, SCENES, SKIPS, type BeatId, type SceneDef, type TimeSkip } from '../../data/story';
import { YEAR_7, YEAR_7_BEATS } from '../../data/year7';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  castIn,
  crowdIn,
  decorIn,
  eveningAt,
  endingNow,
  hasTurned,
  isAway,
  heldBack,
  objectiveOf,
  sceneAsked,
  sceneIn,
  seasonNow,
  gardenNow,
  gardenZone,
  toldNow,
  stepOf,
  tracesIn,
  trackNow,
  type StoryNpc,
} from './storyNow';

const reload = (progress: Progress): Progress =>
  Progress.restore(
    parseGameSave(
      JSON.parse(
        JSON.stringify(snapshotGame(progress, { zone: 'outdoor', spawn: 'player' }, new Date(0))),
      ) as unknown,
    ),
  );

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** The first years of a game, whole: every spell, a creature each, how each climax went. */
function finished(years: number, ending: StoryEnding, house: HouseId = 'sagemer'): Progress {
  const progress = new Progress();
  progress.join(house);
  const lived: readonly (readonly [readonly SpellId[], string, readonly string[]])[] = [
    [['tame', 'bind'], 'iwabe', YEAR_1_BEATS],
    [['heal', 'reveal'], 'tadoro', YEAR_2_BEATS],
    [['light'], 'isabi', YEAR_3_BEATS],
    [['shield'], 'obiko', YEAR_4_BEATS],
    [['untie'], 'madeka', YEAR_5_BEATS],
    [[], 'ikunagi', YEAR_6_BEATS],
  ];
  for (const [i, [spells, species, beats]] of lived.slice(0, years).entries()) {
    progress.learn(spells);
    progress.record({ species: species as 'iwabe', ...BOND });
    for (const beat of beats) progress.live(beat as (typeof YEAR_1_BEATS)[number]);
    progress.endClimax(`year${i + 1}` as 'year1', ending);
    if (progress.year < years) progress.nextYear();
  }
  return progress;
}

describe('year 7 (#547)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 6, %s', (ending) => {
    const before = finished(6, ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(7);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    expect(YEAR_7.some((step) => step.id === stepOf(progress))).toBe(true);
    expect(objectiveOf(progress)).not.toBeNull();
    // And kept so by a save of the seventh year.
    expect(reload(progress)).toEqual(progress);
  });

  it.each([1, 2, 3, 4, 5, 6])('leaves a game of year %i where it was', (year) => {
    const progress = finished(year, 'soothed');
    const back = reload(progress);
    expect(back).toEqual(progress);
    expect(back.year).toBe(year);
    expect(stepOf(back)).toBe(stepOf(progress));
  });

  it('says what to do at each step, and why, in both languages', () => {
    for (const { id } of YEAR_7)
      for (const texts of [fr, en]) {
        expect(texts.objective, id).toHaveProperty(id);
        expect(texts.why, id).toHaveProperty(id);
      }
  });
});

/** At the start of the seventh year, after these moments of it. */
function seventh(...beats: readonly (typeof YEAR_7_BEATS)[number][]): Progress {
  const progress = finished(6, 'soothed');
  progress.nextYear();
  for (const beat of beats) progress.live(beat);
  return progress;
}

/** Who is there, by name, among those the story places and those who live there. */
const inVillage = (progress: Progress): readonly string[] => {
  const points = new Map(
    CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }] as const),
  );
  const locals = ['toki', 'elder', 'fisher'].map((name) => ({ name }) as StoryNpc);
  return castIn('village', locals, points, progress).map(({ name }) => name);
};

describe('those who go across (#548)', () => {
  it('empties the village a little at each step, and never says so', () => {
    const steps = [
      seventh(),
      seventh('y7TracksSeen'),
      seventh('y7TracksSeen', 'y7NoteRead'),
      seventh('y7TracksSeen', 'y7NoteRead', 'y7CoatFound'),
    ];
    expect(steps.map(stepOf)).toEqual(['y7Tracks', 'y7Bowls', 'y7Lamp', 'y7Home']);
    const [first, bowls, lamp, after] = steps.map(inVillage);
    expect(first).toEqual(expect.arrayContaining(['fisher', 'ume', 'director', 'nao', 'toki']));
    for (const gone of ['fisher', 'ume']) expect(bowls).not.toContain(gone);
    expect(bowls).toContain('director');
    for (const there of [lamp, after]) expect(there).not.toContain('director');
    expect(after).toEqual(expect.arrayContaining(['nao', 'kiku', 'mio', 'toki']));
  });

  it('leaves more full bowls each time, a clean stove, and a folded coat', () => {
    const props = (progress: Progress): readonly string[] =>
      decorIn('village', progress).map(([prop]) => prop);
    expect(props(seventh())).toEqual(expect.arrayContaining(['bowlsFew', 'directorCrate']));
    expect(props(seventh())).not.toContain('cleanStove');
    expect(props(seventh('y7TracksSeen'))).toEqual(
      expect.arrayContaining(['bowlsSome', 'cleanStove', 'directorCrate']),
    );
    const after = props(seventh('y7TracksSeen', 'y7NoteRead'));
    expect(after).toEqual(expect.arrayContaining(['bowlsMany', 'leftCoat']));
    expect(after).not.toContain('directorCrate');
  });

  it('is told by those who stay: Toki, then Nao', () => {
    expect(sceneAsked('village', 'toki', seventh('y7TracksSeen'))?.then).toBe('y7UmeNote');
    const lamp = seventh('y7TracksSeen', 'y7NoteRead');
    expect(sceneAsked('village', 'nao', lamp)?.then).toBe('y7NobodyLaughs');
    expect([hasTurned(lamp), trackNow('coast', lamp)]).toEqual([false, 'coastLast']);
    lamp.live('y7CoatFound');
    expect([hasTurned(lamp), trackNow('coast', lamp)]).toEqual([true, 'coastBare']);
  });
});

describe('the empty school (#549)', () => {
  const home = ['y7TracksSeen', 'y7NoteRead', 'y7CoatFound'] as const;

  it('is a way there and back, by the bottom of the sea, that opens once the coat is found', () => {
    for (const [progress, held] of [
      [seventh('y7TracksSeen', 'y7NoteRead'), true],
      [seventh(...home), false],
      [seventh(...home, 'y7SchoolIn'), false],
    ] as const) {
      expect(heldBack('village', 'seabed', progress)).toBe(held ? 'y7SeaNotYet' : null);
      for (const [from, to] of [
        ['seabed', 'village'],
        ['seabed', 'port'],
        ['port', 'seabed'],
        ['port', 'outdoor'],
        ['outdoor', 'port'],
        ['outdoor', 'shrine'],
        ['house', 'kitchen'],
        ['kitchen', 'house'],
        ['classroom', 'library'],
        ['library', 'classroom'],
      ] as const)
        expect(heldBack(from, to, progress), `${from} to ${to}`).toBeNull();
    }
    // Not the great hall: he is there.
    expect(heldBack('outdoor', 'hall', seventh(...home))).toBe('y7HallNotYet');
  });

  it('keeps the two new rooms shut in every year before', () => {
    for (let year = 1; year <= 6; year++) {
      const progress = new Progress();
      for (let at = 1; at < year; at++) progress.nextYear();
      expect(heldBack('house', 'kitchen', progress), `year ${year}`).not.toBeNull();
      expect(heldBack('classroom', 'library', progress), `year ${year}`).not.toBeNull();
    }
  });

  it('has people among the creatures, and the wings to go round', () => {
    const progress = seventh(...home, 'y7SchoolIn');
    expect(stepOf(progress)).toBe('y7Wings');
    for (const zone of ['outdoor', 'port', 'house', 'kitchen', 'classroom', 'library'] as const)
      expect(crowdIn(zone, progress)?.folk, zone).toBe(true);
    for (const beat of ['y7DormSeen', 'y7KitchenSeen', 'y7LibrarySeen'] as const)
      progress.live(beat);
    expect(stepOf(progress)).not.toBe('y7Wings');
  });

  it('meets on the way whatever became of five climaxes, and nothing for one never lived', () => {
    const echoes = (progress: Progress): number =>
      CAST.filter(({ point }) => point.startsWith('echo-')).filter(({ zone, npc }) => {
        const points = new Map(
          CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }] as const),
        );
        return castIn(zone, [], points, progress).some(({ name }) => name === npc);
      }).length;
    const stones = (progress: Progress): number =>
      (['shrine', 'port', 'seabed', 'outdoor'] as const).flatMap((zone) =>
        decorIn(zone, progress).filter(([prop]) => prop === 'ropedRock'),
      ).length;
    for (const [ending, loose, held] of [
      ['soothed', 5, 0],
      ['repelled', 0, 5],
    ] as const) {
      const progress = finished(6, ending);
      progress.nextYear();
      for (const beat of home) progress.live(beat);
      expect([echoes(progress), stones(progress)], ending).toEqual([loose, held]);
    }
    const none = new Progress();
    for (let at = 1; at < 7; at++) none.nextYear();
    for (const beat of home) none.live(beat);
    expect([echoes(none), stones(none)]).toEqual([0, 0]);
    // There is one of each: caught, it is nowhere else; still loose, it left where it used to stand.
    for (const ending of ['soothed', 'repelled'] as const) {
      const progress = finished(6, ending);
      progress.nextYear();
      expect(isAway('okuro', progress)).toBe(false);
      for (const beat of home) progress.live(beat);
      for (const species of ['okuro', 'shinro', 'yurazu'] as const) {
        expect(isAway(species, progress), species).toBe(true);
        progress.record({ species, ...BOND });
      }
      expect(isAway('hayute', progress)).toBe(false);
      expect(echoes(progress) + stones(progress), ending).toBe(2);
    }
  });

  it('finds the caretaker at the foot of the beds, then by the sea, the water hot', () => {
    const progress = seventh(...home, 'y7SchoolIn');
    const still = CAST.filter(({ npc, steps }) => {
      const step = stepOf(progress);
      return npc === 'caretaker' && step !== null && steps.includes(step);
    });
    expect(still).toMatchObject([{ zone: 'house', sheet: 'caretakerBound' }]);
    expect(CAST.filter(({ dialogue }) => dialogue === 'y7AfterCaretaker')).toMatchObject([
      { zone: 'village', sheet: 'caretaker' },
    ]);
  });
});

describe('the book Yuki left, then the creatures of the empty school (#550, #551)', () => {
  const wings = [
    'y7TracksSeen',
    'y7NoteRead',
    'y7CoatFound',
    'y7SchoolIn',
    'y7DormSeen',
    'y7KitchenSeen',
    'y7LibrarySeen',
  ] as const;

  it('opens for Arawa only, then it is night, and the two of the school are left to catch', () => {
    const progress = seventh(...wings);
    expect(stepOf(progress)).toBe('y7Register');
    const scene = SCENES.find(({ beat }) => beat === 'y7RegisterRead');
    expect(scene).toMatchObject({ zone: 'library', revealed: 'register', act: 'registerRead' });
    expect(tracesIn('library', progress).map(({ name }) => name)).toEqual(['register']);
    progress.live('y7RegisterRead');
    expect(stepOf(progress)).toBe('y7Species');
    expect(objectiveOf(progress)?.wanted).toEqual([
      { name: 'Shojime', place: 'story.place.library' },
      { name: 'Usukemu', place: 'story.place.kitchen' },
    ]);
    progress.record({ species: 'usukemu', ...BOND });
    expect(stepOf(progress)).toBe('y7Species');
    progress.record({ species: 'shojime', ...BOND });
    // Miagero is for whoever finds it: nobody asks for it.
    expect(stepOf(reload(progress))).not.toBe('y7Species');
  });

  it('finds the shadow of year 5 very small, once nobody looks up at it', () => {
    for (const [ending, before, after] of [
      ['soothed', [], []],
      ['repelled', ['ropedRock'], ['splitStone']],
    ] as const) {
      const progress = finished(6, ending);
      progress.nextYear();
      const stones = () =>
        decorIn('outdoor', progress)
          // Not the one of year 1, by the way down to the port.
          .filter(([, x]) => x > 20)
          .map(([prop]) => prop)
          .filter((prop) => prop === 'ropedRock' || prop === 'splitStone');
      for (const beat of wings) progress.live(beat);
      expect(stones(), ending).toEqual(before);
      progress.live('y7RegisterRead');
      expect(stones(), ending).toEqual(after);
    }
  });
});

describe('the exam: the first lesson, given by the player (#552)', () => {
  const done = [
    'y7TracksSeen',
    'y7NoteRead',
    'y7CoatFound',
    'y7SchoolIn',
    'y7DormSeen',
    'y7KitchenSeen',
    'y7LibrarySeen',
    'y7RegisterRead',
  ] as const;

  it('takes them home, then waits for the seventh rank to be given', () => {
    const progress = seventh(...done);
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    expect(stepOf(progress)).toBe('y7Back');
    expect(sceneIn('port', progress)?.skip).toBe('y7ToTheFires');
    progress.live('y7WentBack');
    expect(stepOf(progress)).toBe('y7Exam');
    expect(sceneAsked('village', 'kiku', progress)?.beat).toBe('y7CourseOpens');
    progress.live('y7CourseOpens');
    expect(stepOf(progress)).toBe('y7Course');
    const lesson = sceneIn('village', progress);
    expect(lesson).toMatchObject({ beat: 'y7ExamPassed', act: 'firstCourse' });
    // Nothing of what follows opens before.
    expect(stepOf(reload(progress))).toBe('y7Course');
    progress.live('y7ExamPassed');
    expect(stepOf(progress)).not.toBe('y7Course');
  });

  it('keeps what the player answered, whatever it is, and weighs none of it', () => {
    for (const { ask, answers } of FIRST_COURSE.asks) {
      expect(answers).toHaveLength((DIALOGUES[ask] as DialogueDef).choices?.length ?? 0);
      for (const { beat } of answers) {
        const progress = seventh(...done);
        const weighed = progress.morale.value;
        progress.live(beat);
        const kept = reload(progress);
        expect(kept.has(beat), beat).toBe(true);
        expect(kept.morale.value, beat).toBe(weighed);
      }
    }
  });
});

describe('the ceremony on the sand (#553)', () => {
  it('teaches both gestures, and shows Ren at the other one, by the gauge', () => {
    const progress = seventh('y7ExamPassed');
    expect(TWO_KNOTS.best[progress.morale.side].ren).toBe('y7RenTies');
    progress.morale.shift(-200);
    expect(TWO_KNOTS.best[progress.morale.side].ren).toBe('y7RenUnties');
    // Never captured anything, nor chosen: neither side is pushed on them.
    progress.morale.shift(100);
    expect(progress.morale.value).toBe(0);
    expect(progress.morale.side).toBe('light');
  });

  it('never rushes the rope', () => {
    expect(ROPE.def.maxMs).toBeGreaterThanOrEqual(600_000);
    expect(ROPE.def.timeoutMs).toBeGreaterThanOrEqual(600_000);
  });
});

describe('the eve (#554)', () => {
  /** Everything before the eve lived, and both creatures of the year caught. */
  const eve = () => {
    const before = YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf('y7Knotted') + 1);
    const progress = seventh(...before);
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    return progress;
  };

  it('lasts until the player asks Toki to sleep, and everyone has something to say', () => {
    const progress = eve();
    expect(stepOf(progress)).toBe('y7Eve');
    const sleep = sceneAsked('village', 'toki', progress);
    expect(sleep).toMatchObject({ sure: 'y7EveToki', beat: 'y7EveOver', skip: 'y7BeforeDawn' });
    expect((DIALOGUES.y7EveToki as DialogueDef).choices).toHaveLength(2);
    const said = CAST.filter(
      ({ zone, steps }) => zone === 'village' && steps.includes('y7Eve'),
    ).map(({ npc, dialogue }) => [npc, toldNow(dialogue, progress)]);
    expect(said.length).toBeGreaterThanOrEqual(12);
    for (const [npc, dialogue] of said) expect(dialogue, npc).toMatch(/^y7Eve/);
    progress.live('y7EveOver');
    expect(stepOf(progress)).not.toBe('y7Eve');
  });

  it('has all of them round their keeper, and his team to choose from until then', () => {
    const progress = seventh();
    expect(gardenZone(progress)).toBe('village');
    for (const beat of ['y7TracksSeen', 'y7NoteRead', 'y7CoatFound'] as const) {
      progress.live(beat);
      expect(gardenZone(progress), beat).toBe('village');
    }
    expect(gardenNow(eve()).all).toBe(true);
  });
});

describe('the last way up (#555)', () => {
  it('goes through the seven years in order, and ends under his lamp', () => {
    const before = YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf('y7EveOver') + 1);
    const progress = seventh(...before);
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    const ways: string[] = [];
    for (const zone of ['port', 'woods', 'fields', 'valley', 'outdoor'] as const) {
      expect(stepOf(progress)).toBe('y7Walk');
      expect(crowdIn(zone, progress)?.mood, zone).toBe('parts');
      const end = SCENES.find(
        (s) => s.zone === zone && s.steps.some((id) => id === 'y7Walk') && s.area,
      );
      if (end?.skip === undefined) throw new Error(zone);
      const skip: TimeSkip = SKIPS[end.skip];
      ways.push(skip.to?.zone ?? '');
      progress.live(end.beat);
    }
    expect(ways).toEqual(['woods', 'fields', 'valley', 'outdoor', 'office']);
    expect(stepOf(progress)).toBe('y7Office');
    expect(sceneAsked('office', 'director', progress)?.beat).toBe('y7OfficeSeen');
  });
});

describe('Sensei Hoshi (#556)', () => {
  const hall = () => {
    const before = YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf('y7OfficeSeen') + 1);
    const progress = seventh(...before);
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    return progress;
  };

  it('shows the door first, then waits for the player to say they want to go down', () => {
    const progress = hall();
    expect(stepOf(progress)).toBe('y7Hoshi');
    expect(sceneAsked('hall', 'sensei', progress)?.act).toBe('hoshiShowsDoor');
    progress.live('y7HoshiMet');
    expect(stepOf(progress)).toBe('y7Hoshi');
    expect(sceneAsked('hall', 'sensei', progress)?.act).toBe('hoshiCallsFifth');
  });

  it('leaves him sitting by his oldest, untying, the whole school still there', () => {
    const progress = hall();
    const at = { x: 1, y: 1, width: 1, height: 1 };
    const points = new Map(CAST.map(({ point }) => [point, at]));
    const who = () => castIn('hall', [], points, progress).find(({ name }) => name === 'sensei');
    expect(who()?.sheet).toBe('senseiBroom');
    for (const beat of ['y7HoshiMet', 'y7HoshiOver'] as const) progress.live(beat);
    expect(who()?.sheet).toBe('senseiSeated');
    expect(crowdIn('hall', progress)?.mood).toBe('ranks');
    expect(sceneAsked('hall', 'sensei', progress)).toBeNull();
  });

  it('knows how the creature of the first exam was taken, or says nothing of it', () => {
    const way = (...beats: BeatId[]) => firstExamWay((beat) => beats.includes(beat));
    expect(way('examPassed')).toBeNull();
    expect(way('examPassed', 'examTamed')).toBe('tame');
    expect(way('examPassed', 'examBound')).toBe('bind');
    const progress = hall();
    progress.live('examTamed');
    expect(reload(progress).has('examTamed')).toBe(true);
  });
});

describe('the last duel (#557)', () => {
  it('waits for Ren to be asked, then he steps aside for good', () => {
    const progress = seventh(...YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf('y7HoshiOver') + 1));
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    const points = new Map(
      CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }] as const),
    );
    const ren = () =>
      castIn('threshold', [], points, progress).find(({ name }) => name === 'rival');
    expect(stepOf(progress)).toBe('y7Duel');
    expect(sceneIn('threshold', progress)?.beat).toBe('y7ThresholdSeen');
    progress.live('y7ThresholdSeen');
    expect(stepOf(progress)).toBe('y7Duel');
    expect(sceneAsked('threshold', 'rival', progress)?.act).toBe('lastDuel');
    expect(ren()?.dialogue).toBe('y7RenLast');
    progress.live('y7RenDuelled');
    expect(stepOf(progress)).not.toBe('y7Duel');
    expect(sceneAsked('threshold', 'rival', progress)).toBeNull();
    expect(ren()?.dialogue).toBe('y7RenStays');
  });
});

describe('behind the door (#558)', () => {
  const upTo = (beat: BeatId) => {
    const progress = seventh(...YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf(beat as never) + 1));
    for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
    return progress;
  };

  it('has her sitting until somebody reads her name, then lying down', () => {
    const progress = upTo('y7RenDuelled');
    const points = new Map(
      CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }] as const),
    );
    const her = () => castIn('whiteHill', [], points, progress)[0];
    expect(stepOf(progress)).toBe('y7Hill');
    expect(sceneIn('whiteHill', progress, 'step')?.act).toBe('machiyoiPlays');
    expect(her()).toMatchObject({ sheet: 'machiyoi', facing: 'down' });
    progress.live('y7Present');
    expect(stepOf(progress)).not.toBe('y7Hill');
    expect(her()).toMatchObject({ sheet: 'machiyoi', facing: 'left' });
  });

  it('asks about what the player lived: the guardian untied, tied tighter, or not known', () => {
    const little = QUESTIONS.find(({ truth }) => typeof truth !== 'string');
    if (little === undefined) throw new Error('no question about the guardian');
    expect(truthOf(little, 'soothed')).toBe('machiyoi.little.untied');
    expect(truthOf(little, 'repelled')).toBe('machiyoi.little.tied');
    expect(truthOf(little, null)).toBe('machiyoi.little.unknown');
  });
});

/** Up to the rope in their hands, leaning one way. */
function atTheRope(morale: number): Progress {
  const progress = seventh(...YEAR_7_BEATS.slice(0, YEAR_7_BEATS.indexOf('y7Present') + 1));
  for (const species of ['shojime', 'usukemu'] as const) progress.record({ species, ...BOND });
  progress.morale.shift(morale - progress.morale.value);
  return progress;
}

describe('the rope let go of (#559)', () => {
  it('comes undone for whoever leans to light, or to neither', () => {
    for (const morale of [0, 60]) {
      const progress = atTheRope(morale);
      expect(stepOf(progress)).toBe('y7Rest');
      expect(sceneAsked('whiteHill', 'machiyoi', progress)?.act).toBe('machiyoiFreed');
    }
    expect(sceneAsked('whiteHill', 'machiyoi', atTheRope(-1))?.act).not.toBe('machiyoiFreed');
  });

  it('is a loop for each of the six, one question, and one answer', () => {
    expect(new Set(FREED.voices).size).toBe(6);
    const asked: DialogueDef = DIALOGUES[FREED.asks];
    expect(asked.choices).toHaveLength(1);
    expect(fr.answer.y7WillYouComeBack).toEqual({ '1': '« Non. »' });
  });

  it('tells of the guardian for each house, whether he died free or stands there', () => {
    const told = Object.values(FREED.him).flatMap((of) => Object.values(of));
    expect(new Set(told).size).toBe(6);
  });

  it('leads to the beach, the sea back: the roll, then the boat', () => {
    const progress = atTheRope(20);
    progress.live('y7Released');
    expect(stepOf(progress)).toBe('y7Call');
    expect(seasonNow(progress)).toBe('autumn');
    expect(eveningAt(stepOf(progress))?.music).toBe('released');
    const points = new Map(
      CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }] as const),
    );
    const there = castIn('village', [], points, progress).map(({ name }) => name);
    expect(new Set(there).size).toBe(there.length);
    for (const { npc } of AFTERWARDS.roll) expect(there).toContain(npc);
    expect(sceneIn('village', progress, 'enter')?.act).toBe('lastRoll');
    progress.live('y7Rolled');
    expect(stepOf(progress)).toBe('y7Quay');
    expect(sceneAsked('village', 'rival', progress)?.act).toBe('renLeaves');
    progress.live('y7Called');
    expect(castIn('village', [], points, progress).map(({ name }) => name)).not.toContain('rival');
  });
});

describe('the rope on the wrist (#560)', () => {
  it('is for whoever leans to dark, and leads under the door, never to the beach', () => {
    const progress = atTheRope(-1);
    const scene = sceneAsked('whiteHill', 'machiyoi', progress);
    expect([scene?.act, scene?.beat]).toEqual(['machiyoiStayed', 'y7Stayed']);
    progress.live('y7Stayed');
    expect(stepOf(progress)).toBe('y7Inside');
    expect(sceneIn('within', progress, 'enter')?.before).toBe('yearsWithin');
    progress.live('y7Heard');
    expect(stepOf(progress)).not.toBe('y7Inside');
  });

  it('never asks the one who let go to listen from there', () => {
    const progress = atTheRope(0);
    for (const beat of ['y7Released', 'y7Rolled', 'y7Called'] as const) progress.live(beat);
    expect(stepOf(progress)).not.toBe('y7Inside');
  });

  it('tells of the guardian for each house, then ends on the words of the player', () => {
    const told = Object.values(STAYED.him).flatMap((of) => Object.values(of));
    expect(new Set(told).size).toBe(6);
    const last: DialogueDef = DIALOGUES[WITHIN.asks];
    expect(last.choices).toHaveLength(1);
    expect(fr.answer.y7AnyoneThere).toEqual({ '1': '« Je suis là. »' });
  });
});

describe('the end of the game (#561)', () => {
  /** The eve waited out, both duels won, and one of the two ends lived. */
  const ended = (end: GameEndId): Progress => {
    const progress = atTheRope(end === 'freed' ? 0 : -1);
    for (const beat of THE_EVE.undone) progress.live(beat);
    for (const duel of THE_EVE.duels) if (!progress.duels.includes(duel)) progress.winDuel(duel);
    return progress;
  };

  it('is at the last scene of each ending, and nowhere else', () => {
    const last = (SCENES as readonly SceneDef[]).filter(({ endsGame }) => endsGame !== undefined);
    expect(last.map(({ beat, endsGame }) => [beat, endsGame])).toEqual(
      expect.arrayContaining([
        ['y7Called', 'freed'],
        ['y7Heard', 'stayed'],
      ]),
    );
    expect(last).toHaveLength(2);
  });

  it.each(GAME_END_IDS)('%s: takes the game up again on the evening before', (end) => {
    const progress = ended(end);
    const { bonds, house, shiki, morale } = progress;
    progress.endStory(end);
    expect(stepOf(progress)).toBe('y7Eve');
    expect(progress.lastEnd).toBe(end);
    expect([progress.bonds, progress.house, progress.shiki]).toEqual([bonds, house, shiki]);
    expect(progress.morale.value).toBe(morale.value);
    // Both duels are to be won again, without a fault.
    for (const duel of THE_EVE.duels) expect(() => progress.winDuel(duel)).not.toThrow();
  });

  it('remembers the last end seen, when both were', () => {
    const progress = ended('freed');
    progress.endStory('freed');
    for (const beat of THE_EVE.undone) progress.live(beat);
    progress.endStory('stayed');
    expect(progress.lastEnd).toBe('stayed');
    progress.endStory('freed');
    expect(progress.lastEnd).toBe('freed');
  });

  it('the title loses its moon with the story, then shows the end seen', () => {
    expect(titleLook(new Progress())).toBe('first');
    const progress = ended('freed');
    expect(titleLook(progress)).toBe('moonless');
    progress.endStory('freed');
    expect(titleLook(progress)).toBe('freed');
  });

  it('tells the seven years, and never the morale', () => {
    const progress = ended('stayed');
    const pages = gameRecap(progress, 'stayed');
    expect(pages).toHaveLength(2);
    expect(pages.flat().map(({ key }) => key)).not.toContain('exam.recap.morale');
    expect(pages.at(-1)?.at(-1)?.key).toBe('exam.recap.stayed');
  });
});
