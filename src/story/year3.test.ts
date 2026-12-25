import { describe, expect, it } from 'vitest';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { duelOf } from '../../data/duels';
import { examOf } from '../../data/exams';
import { CAST } from '../../data/story';
import { YEAR_3_BEATS } from '../../data/year3';
import type { StoryEnding } from '../core/combat/model';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  companionOf,
  decorIn,
  endingNow,
  filedBehind,
  heldAt,
  heldBack,
  mistIn,
  objectiveOf,
  sceneIn,
  stepOf,
  storyDuelOf,
  tellingOf,
  toldNow,
} from './storyNow';
import { firesIn } from './layZone';

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** Years 1 and 2 behind, whole: every spell, every bond, how each climax went. */
function finished(ending: StoryEnding): Progress {
  const progress = new Progress();
  progress.join('sylvegarde');
  progress.learn(['tame', 'bind']);
  progress.record({ species: 'iwabe', ...BOND });
  for (const beat of YEAR_1_BEATS) progress.live(beat);
  progress.endClimax('year1', ending);
  progress.nextYear();
  progress.learn(['heal', 'reveal']);
  progress.record({ species: 'tadoro', ...BOND });
  for (const beat of YEAR_2_BEATS) progress.live(beat);
  progress.endClimax('year2', ending);
  return progress;
}

const reload = (progress: Progress): Progress => {
  const place = { zone: 'port', spawn: 'pier' } as const;
  const save = parseGameSave(
    JSON.parse(JSON.stringify(snapshotGame(progress, place, new Date(0)))) as unknown,
  );
  return Progress.restore(save);
};

describe('year 3 (#350)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 2, %s', (ending) => {
    const before = finished(ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(3);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    for (const spell of ['tame', 'bind', 'heal', 'reveal'] as const)
      expect(progress.knows(spell)).toBe(true);
    for (const beat of [...YEAR_1_BEATS, ...YEAR_2_BEATS]) expect(progress.has(beat)).toBe(true);
    // And kept so by a save of the third year.
    expect(reload(progress)).toEqual(progress);
  });

  it('comes back in the mist, and out of it where one went in (#352)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    expect(stepOf(progress)).toBe('y3Quay');
    expect(mistIn('port', progress)).not.toBeNull();
    // An older save may have left the port, that has no way in.
    expect(sceneIn('outdoor', progress)?.skip).toBe('y3ToQuay');
    progress.live('y3MetRen');
    expect(stepOf(progress)).toBe('y3Reunion');
    expect(mistIn('port', progress)).toBeNull();
    // Sensei Hoshi's line: the school is out of it, the way to the woods is not.
    expect(mistIn('outdoor', progress)?.below).toBeGreaterThan(24);
    expect(heldBack('outdoor', 'woods', progress)).toBe('y3Mist');
    for (const beat of ['y3SeenSensei', 'y3SeenMio', 'y3SeenSora'] as const) progress.live(beat);
    expect(stepOf(progress)).toBe('y3Edge');
    expect(companionOf(progress)?.npc).toBe('rival');
    expect(sceneIn('outdoor', progress, 'step')?.act).toBe('mistTurns');
    progress.live('y3Back');
    progress.live('y3Turned');
    expect(stepOf(progress)).toBe('y3Reveal');
    expect(sceneIn('outdoor', progress, 'reveal')?.revealed).toBe('mist');
    progress.live('y3Called');
    expect(companionOf(progress)).toBeNull();
    expect(heldBack('outdoor', 'woods', progress)).toBe('y3Mist');
  });

  it('crosses the woods behind the light, and misses no mirage (#353)', () => {
    for (const ending of ['soothed', 'repelled'] as const) {
      const progress = finished(ending);
      progress.nextYear();
      for (const beat of YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3SetOff')))
        progress.live(beat);
      progress.learn(['light']);
      expect(stepOf(progress)).toBe('y3Gathering');
      expect(filedBehind(progress)).toEqual([]);
      progress.live('y3SetOff');
      expect(heldBack('outdoor', 'woods', progress)).toBeNull();
      expect(companionOf(progress)?.npc).toBe('rival');
      expect(filedBehind(progress).map(({ npc }) => npc)).toEqual(['kiku', 'yuki', 'nao']);
      expect(mistIn('woods', progress)?.holds).toBe(true);
      const places = new Map([['coast-road', { x: 18, y: 27, width: 2, height: 3 }]]);
      const road = { x: 18, y: 27 };
      expect(heldAt('woods', places, road, progress)).toBe('y3HoldWoods');
      expect(heldAt('woods', places, { x: 18, y: 26 }, progress)).toBeNull();
      expect(sceneIn('woods', progress, 'dark')?.dark).toBe('mirage');
      progress.live('y3MirageWoods');
      expect(heldAt('woods', places, road, progress)).toBeNull();
      expect(sceneIn('woods', progress, 'dark')).toBeNull();
      progress.live('y3Crossed');
      expect(stepOf(progress)).toBe('y3Coast');
    }
  });

  it('shows the bare hill before the village, by day or by night (#355)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    for (const beat of YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3MirageCoast')))
      progress.live(beat);
    progress.live('y3Crossed');
    progress.learn(['light']);
    expect(stepOf(progress)).toBe('y3Coast');
    expect(mistIn('coast', progress)?.holds).toBeUndefined();
    expect(filedBehind(progress).map(({ npc }) => npc)).toEqual(['kiku', 'yuki', 'nao']);
    const places = new Map([['village-road', { x: 41, y: 8, width: 3, height: 2 }]]);
    const road = { x: 41, y: 8 };
    expect(heldAt('coast', places, road, progress)).toBe('y3HoldCoast');
    expect(sceneIn('coast', progress, 'dark')?.before).toBe('mirageCoast');
    progress.live('y3MirageCoast');
    expect(heldAt('coast', places, road, progress)).toBeNull();
    progress.live('y3Arrived');
    expect(stepOf(progress)).toBe('y3Toki');
  });

  it('meets Toki by her fire, then hears of the great clam at her house (#356)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['light']);
    for (const beat of YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3VillageIn')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y3Toki');
    // They still walk together, whatever way one comes back by.
    expect(filedBehind(progress).map(({ npc }) => npc)).toEqual(['kiku', 'yuki', 'nao']);
    expect(firesIn('village', progress)).toEqual(['coastFire']);
    progress.live('y3VillageIn');
    expect(sceneIn('village', progress, 'step')?.skip).toBe('y3Meal');
    progress.live('y3MetToki');
    expect(stepOf(progress)).toBe('y3Village');
    expect(companionOf(progress)).toBeNull();
    for (const [npc, beat] of [
      ['fisher', 'y3SeenFisher'],
      ['elder', 'y3SeenElder'],
      ['nao', 'y3SeenNao'],
    ] as const) {
      expect(tellingOf('village', npc, progress)?.beat).toBe(beat);
      expect(sceneIn('tokiHouse', progress)).toBeNull();
      progress.live(beat);
    }
    expect(sceneIn('tokiHouse', progress)?.dialogue).toBe('y3TokiTale');
    progress.live('y3TokiTold');
    expect(stepOf(progress)).toBe('y3Catch');
  });

  it('has Ren ask for a duel, for nothing, then say what he will be (#357)', () => {
    const progress = finished('repelled');
    progress.nextYear();
    progress.learn(['light']);
    for (const beat of YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3Feast'))) progress.live(beat);
    expect(stepOf(progress)).toBe('y3Catch');
    progress.record({ species: 'tsuyuma', ...BOND });
    expect(stepOf(progress)).toBe('y3Eve');
    progress.live('y3Feast');
    expect(stepOf(progress)).toBe('y3Duel');
    expect(storyDuelOf(duelOf('village', 'rival', 3), progress)?.beat).toBe('y3RenFaced');
    // Won or lost, the beat alone moves the year on.
    progress.live('y3RenFaced');
    expect(stepOf(progress)).toBe('y3Fire');
    expect(sceneIn('village', progress)?.beat).toBe('y3RenWillGuard');
    progress.live('y3RenWillGuard');
    expect(sceneIn('village', progress)).toBeNull();
  });

  it('leads through the great tide to Shinro, and lets nobody on the sand but that night (#359)', () => {
    const progress = finished('soothed');
    progress.nextYear();
    progress.learn(['light']);
    for (const beat of YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3TideOut')))
      progress.live(beat);
    progress.record({ species: 'tsuyuma', ...BOND });
    expect(stepOf(progress)).toBe('y3Fire');
    expect(heldBack('coast', 'strand', progress)).toBe('y3NoStrand');
    progress.live('y3TideOut');
    expect(stepOf(progress)).toBe('y3Tide');
    expect(sceneIn('village', progress, 'step')?.act).toBe('renTakesFire');
    progress.live('y3RenStays');
    expect(stepOf(progress)).toBe('y3Crossing');
    expect(heldBack('coast', 'strand', progress)).toBeNull();
    expect(heldBack('strand', 'strand', progress)).toBeNull();
    progress.live('y3SandCrossed');
    expect(stepOf(progress)).toBe('y3Mirage');
    expect(heldBack('strand', 'strand', progress)).toBe('y3OnlySea');
    // The great mirage is always seen before the choice.
    progress.live('y3MirageStrand');
    expect(stepOf(progress)).toBe('y3Shinro');
    progress.endClimax('year3', 'repelled');
    expect(stepOf(progress)).toBe('y3Stone');
    expect(decorIn('strand', progress).map(([prop]) => prop)).toEqual(['shinroShut']);
    expect(mistIn('village', progress)).toBeNull();
  });

  it('has the fire kept or put out, then keeps what Sensei Hoshi was told (#360)', () => {
    const after = (ending: StoryEnding): Progress => {
      const progress = finished('soothed');
      progress.nextYear();
      progress.learn(['light']);
      const seen = YEAR_3_BEATS.slice(0, YEAR_3_BEATS.indexOf('y3TokiAgain'));
      for (const beat of seen) progress.live(beat);
      progress.record({ species: 'tsuyuma', ...BOND });
      progress.endClimax('year3', ending);
      return progress;
    };
    const kept = after('soothed');
    expect(stepOf(kept)).toBe('y3Farewell');
    expect(firesIn('village', kept)).toEqual(['coastFire']);
    const out = after('repelled');
    expect(firesIn('village', out)).toEqual([]);
    expect(decorIn('village', out).map(([prop]) => prop)).toEqual(['coastHearth']);
    const told = (progress: Progress) => {
      const telling = tellingOf('village', 'toki', progress);
      return telling === null ? null : toldNow(telling.dialogue, progress);
    };
    expect(told(kept)).toBe('y3TokiKeeps');
    expect(told(out)).toBe('y3TokiPutOut');

    kept.live('y3TokiAgain');
    kept.live('y3RenAgain');
    expect(stepOf(kept)).toBe('y3Home');
    expect(mistIn('woods', kept)).toBeNull();
    expect(filedBehind(kept).map(({ npc }) => npc)).toEqual(['kiku', 'yuki', 'nao']);
    kept.live('y3HomeAgain');
    kept.live('y3KikuAgain');
    const { morale } = kept;
    const place = { zone: 'outdoor', spawn: 'house-door' } as const;
    kept.live('y3ToldHoshi');
    kept.live('y3HoshiAsked');
    expect(kept.morale).toBe(morale);
    expect(parseGameSave(snapshotGame(kept, place, new Date(0)))?.beats).toContain('y3ToldHoshi');
  });

  it('has Mio led through what is left of the mist, before Sensei Hoshi examines', () => {
    const progress = finished('soothed');
    progress.nextYear();
    for (const beat of YEAR_3_BEATS)
      if (!['y3ExamBegun', 'y3MioLed', 'y3ExamPassed'].includes(beat)) progress.live(beat);
    progress.learn(['light']);
    for (const species of ['isabi', 'tsuyuma', 'hamatsu'] as const)
      progress.record({ species, ...BOND });
    progress.endClimax('year3', 'soothed');
    expect(stepOf(progress)).toBe('y3Exam');
    expect(mistIn('woods', progress)).toBeNull();
    expect(companionOf(progress)).toBeNull();

    progress.live('y3ExamBegun');
    expect(stepOf(progress)).toBe('y3Lead');
    expect(companionOf(progress)?.npc).toBe('mio');
    expect(mistIn('woods', progress)?.holds).toBe(true);
    // She stands nowhere else meanwhile.
    expect(CAST.some((c) => c.npc === 'mio' && c.steps.includes('y3Lead'))).toBe(false);

    progress.live('y3MioLed');
    expect(mistIn('woods', progress)).toBeNull();
    expect(companionOf(progress)).toBeNull();
    expect(examOf('outdoor', 'sensei', 3, stepOf(progress) ?? undefined)).toBe('year3');
  });

  it('ends on the lanterns, then opens year 4, which says that its story is to come', () => {
    const progress = finished('soothed');
    progress.nextYear();
    for (const beat of YEAR_3_BEATS)
      if (beat !== 'y3ToPort' && beat !== 'y3Lanterns' && beat !== 'y3Asleep') progress.live(beat);
    // The spell of the year is the priest's to give (#45).
    expect(stepOf(progress)).toBe('y3Lesson');
    progress.learn(['light']);
    expect(stepOf(progress)).toBe('y3Catch');
    // Her tale told, she no longer sends the player to the others.
    expect(tellingOf('tokiHouse', 'toki', progress)?.dialogue).toBe('y3TokiFire');
    progress.record({ species: 'isabi', ...BOND });
    expect(stepOf(progress)).toBe('y3Shinro');
    progress.endClimax('year3', 'soothed');
    // The exam asks for every creature of the year.
    expect(stepOf(progress)).toBe('y3Species');
    progress.record({ species: 'tsuyuma', ...BOND });
    progress.record({ species: 'hamatsu', ...BOND });
    expect(stepOf(progress)).toBe('y3Lanterns');
    // The port has no way in: a game taken up at the school is led back to it.
    expect(sceneIn('outdoor', progress)?.skip).toBe('y3ToPort');
    expect(heldBack('port', 'shrine', progress)).toBe('y3StayLanterns');
    expect(sceneIn('port', progress)?.beat).toBe('y3Lanterns');
    progress.live('y3Lanterns');
    const last = sceneIn('port', progress, 'step');
    expect(last?.beat).toBe('y3Asleep');
    expect(last?.endsYear).toBe('year3');

    progress.live('y3Asleep');
    progress.nextYear();
    const next = reload(progress);
    expect(next.year).toBe(4);
    expect(stepOf(next)).toBe('y4Soon');
    expect(objectiveOf(next)?.key).toBe('objective.y4Soon');
    expect(sceneIn('port', next)).toBeNull();
    // What year 3 left on the coast stays.
    expect(heldBack('coast', 'strand', next)).toBe('y3NoStrand');
    expect(firesIn('village', next)).toEqual(['coastFire']);
    const toki = tellingOf('village', 'toki', next);
    expect(toki === null ? null : toldNow(toki.dialogue, next)).toBe('y3TokiOil');
  });
});
