import { describe, expect, it } from 'vitest';
import { CLIMAXES } from '../../data/climax';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import type { ZoneKey } from '../../data/maps/zones';
import { REVEAL_HINTS, SCENES } from '../../data/story';
import { examOf } from '../../data/exams';
import type { StoryEnding } from '../core/combat/model';
import { Progress } from '../progress/installProgress';
import { firesIn, layZone } from './layZone';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import {
  castIn,
  companionOf,
  decorIn,
  filedBehind,
  endingNow,
  heldBack,
  objectiveOf,
  sceneIn,
  sceneOn,
  spotsIn,
  stepOf,
  storyDuelOf,
  tellingOf,
  toldNow,
} from './storyNow';

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** Three years behind, whole: every spell, a creature each, how each climax went. */
function finished(ending: StoryEnding): Progress {
  const progress = new Progress();
  progress.join('ardemont');
  const years = [
    [['tame', 'bind'], 'iwabe', YEAR_1_BEATS, 'year1'],
    [['heal', 'reveal'], 'tadoro', YEAR_2_BEATS, 'year2'],
    [['light'], 'isabi', YEAR_3_BEATS, 'year3'],
  ] as const;
  for (const [spells, species, beats, climax] of years) {
    progress.learn(spells);
    progress.record({ species, ...BOND });
    for (const beat of beats) progress.live(beat);
    progress.endClimax(climax, ending);
    if (climax !== 'year3') progress.nextYear();
  }
  return progress;
}

const reload = (progress: Progress): Progress => {
  const place = { zone: 'port', spawn: 'pier' } as const;
  const save = parseGameSave(
    JSON.parse(JSON.stringify(snapshotGame(progress, place, new Date(0)))) as unknown,
  );
  return Progress.restore(save);
};

describe('year 4 (#387)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 3, %s', (ending) => {
    const before = finished(ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(4);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    for (const spell of ['tame', 'bind', 'heal', 'reveal', 'light'] as const)
      expect(progress.knows(spell)).toBe(true);
    for (const beat of [...YEAR_1_BEATS, ...YEAR_2_BEATS, ...YEAR_3_BEATS])
      expect(progress.has(beat)).toBe(true);
    // And kept so by a save of the fourth year.
    expect(reload(progress)).toEqual(progress);
  });

  const started = (ending: StoryEnding = 'soothed'): Progress => {
    const progress = finished(ending);
    progress.nextYear();
    return progress;
  };

  it('opens on the last boat, then brings the school together (#388)', () => {
    const progress = started();
    expect(stepOf(progress)).toBe('y4Quay');
    // A save may have left the port, that has no way in.
    expect(sceneIn('outdoor', progress)?.skip).toBe('y4ToQuay');
    expect(sceneIn('port', progress)?.beat).toBe('y4Landed');
    progress.live('y4Landed');
    expect(sceneIn('port', progress, 'step')?.act).toBe('firstTremor');
    progress.live('y4MetRen');
    expect(stepOf(progress)).toBe('y4Reunion');
    for (const [zone, npc, beat] of [
      ['outdoor', 'sensei', 'y4SeenSensei'],
      ['outdoor', 'mio', 'y4SeenMio'],
      ['hall', 'sora', 'y4SeenSora'],
    ] as const) {
      expect(tellingOf(zone, npc, progress)?.beat).toBe(beat);
      progress.live(beat);
    }
    expect(stepOf(progress)).not.toBe('y4Reunion');
  });

  it('dreams the first dream as the shiki, and may always wake and go back (#389)', () => {
    const progress = started();
    for (const beat of ['y4MetRen', 'y4SeenSensei', 'y4SeenMio', 'y4SeenSora'] as const)
      progress.live(beat);
    expect(stepOf(progress)).toBe('y4Tired');
    const bed = (): string | undefined => {
      const places = new Map([['bed', { x: 0, y: 0, width: 1, height: 1 }]]);
      return spotsIn('house', places, progress)[0]?.spot.skip;
    };
    expect(bed()).toBe('y4FirstDream');
    progress.live('y4FirstSleep');
    expect(stepOf(progress)).toBe('y4Hill');
    // Awake before the end: the bed still leads back to it, and nobody goes out at that hour.
    expect(bed()).toBe('y4FirstDream');
    expect(heldBack('house', 'outdoor', progress)).toBe('y4NoOut');
    progress.live('y4DreamIn');
    expect(sceneIn('dream', progress, 'step')?.act).toBe('dreamHill');
    progress.live('y4DreamHill');
    expect(sceneIn('house', progress)?.beat).toBe('y4SnowPaws');
    expect(heldBack('house', 'outdoor', progress)).toBeNull();
  });

  it('loses the rice field, not the creatures of the plain, then learns to stand guard (#390)', () => {
    const progress = started();
    // The one to the west: the other shuts the road to the valley until year 5.
    const fieldsShut = (): boolean =>
      decorIn('outdoor', progress).some(([prop, x]) => prop === 'fieldGate' && x < 20);
    const before = YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4FieldSplit'));
    for (const beat of before) progress.live(beat);
    expect(stepOf(progress)).toBe('y4Fields');
    expect(fieldsShut()).toBe(false);
    // Nobody has drawn the old path under the snow.
    expect(heldBack('fields', 'oldPath', progress)).toBe('y4OldPathSnow');
    const scene = sceneIn('fields', progress, 'step');
    expect(scene?.act).toBe('fieldSplits');
    expect(scene?.skip).toBe('y4FieldsShut');
    progress.live('y4FieldSplit');
    expect(stepOf(progress)).toBe('y4Lesson');
    expect(fieldsShut()).toBe(true);
    progress.learn(['shield']);
    expect(stepOf(progress)).not.toBe('y4Lesson');
    expect(reload(progress).knows('shield')).toBe(true);
  });

  it.each(['soothed', 'repelled'] as const)(
    'empties Asanagi, the fire carried as the third year left it, %s (#391)',
    (ending) => {
      const progress = started(ending);
      for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4SetOff')))
        progress.live(beat);
      progress.learn(['shield']);
      expect(stepOf(progress)).toBe('y4Gathering');
      expect(sceneIn('outdoor', progress, 'step')?.beat).toBe('y4SetOff');
      progress.live('y4SetOff');
      expect(companionOf(progress)?.npc).toBe('rival');
      // Nobody is left behind.
      expect(heldBack('village', 'coast', progress)).toBe('y4VillageHeld');
      expect(tellingOf('village', 'toki', progress)?.dialogue).toEqual({
        soothed: 'y4TokiHalf',
        repelled: 'y4TokiLights',
      });
      for (const beat of ['y4SeenElder', 'y4SeenFisher', 'y4TokiComes'] as const)
        progress.live(beat);
      expect(stepOf(progress)).toBe('y4Road');
      expect(heldBack('village', 'coast', progress)).toBeNull();
      expect(companionOf(progress)?.carries).toBe('embers');
      expect(filedBehind(progress).map(({ npc }) => npc)).toEqual([
        'elder',
        'fisher',
        'mio',
        'rival',
      ]);
      // One fall after the other: the next waits for the one before to be held.
      for (const beat of ['y4StonesHeld', 'y4SnowHeld', 'y4CliffHeld'] as const) {
        expect(sceneIn('coast', progress, 'step')?.beat).toBe(beat);
        progress.live(beat);
      }
      expect(sceneIn('woods', progress, 'step')?.act).toBe('yearOneEcho');
      expect(sceneIn('outdoor', progress)?.skip).toBe('y4Futons');
      progress.live('y4Echo');
      progress.live('y4Sheltered');
      expect(stepOf(progress)).not.toBe('y4Road');
      expect(heldBack('coast', 'village', progress)).toBe('y4NoWayBack');
    },
  );

  const sheltered = (): Progress => {
    const progress = started();
    for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4HallIn'))) {
      if (beat !== 'y4SecondSleep' && !beat.startsWith('y4Dream')) progress.live(beat);
    }
    progress.live('y4DreamIn');
    progress.live('y4DreamHill');
    progress.learn(['shield']);
    return progress;
  };

  it('puts the tables away for the futons, and leaves everyone within reach (#392)', () => {
    const progress = started();
    const before = layZone('hall', progress);
    expect(before.placed.filter(({ id }) => id.startsWith('mealTable'))).toHaveLength(4);
    const hall = layZone('hall', sheltered());
    const standing = (key: string): number =>
      hall.placed.filter(({ id }) => id.startsWith(key)).length;
    expect(standing('mealTable')).toBe(1);
    expect(standing('futon')).toBe(6);
    expect(firesIn('hall', sheltered())).toEqual(['fire']);
    const people = [
      { x: 15, y: 4 },
      { x: 7, y: 5 },
      { x: 11, y: 6 },
      { x: 8, y: 7 },
      { x: 12, y: 8 },
    ];
    const taken = new Set(people.map(({ x, y }) => `${x},${y}`));
    const around = (x: number, y: number) =>
      [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ] as const;
    const seen = new Set(['9,11']);
    const queue: (readonly [number, number])[] = [[9, 11]];
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      for (const next of around(...at)) {
        const key = next.join(',');
        if (seen.has(key) || taken.has(key) || hall.blocks(...next)) continue;
        seen.add(key);
        queue.push(next);
      }
    }
    // Each of them, the door nobody opens, and the screen.
    for (const { x, y } of [...people, { x: 9, y: 4 }, { x: 13, y: 4 }])
      expect(
        around(x, y).some((next) => seen.has(next.join(','))),
        `${x},${y}`,
      ).toBe(true);
  });

  it('goes from the hall to the second dream, then to the duel, won or lost (#392)', () => {
    const progress = sheltered();
    expect(stepOf(progress)).toBe('y4Hall');
    for (const [zone, npc, beat] of [
      ['house', 'nao', 'y4SeenNao'],
      ['hall', 'ume', 'y4SeenUme'],
      ['hall', 'toki', 'y4SeenToki'],
    ] as const) {
      expect(tellingOf(zone, npc, progress)?.beat).toBe(beat);
      progress.live(beat);
    }
    expect(stepOf(progress)).toBe('y4Crowded');
    progress.live('y4SecondSleep');
    expect(sceneIn('dream', progress)?.beat).toBe('y4DreamAgain');
    expect(sceneIn('dream', progress, 'step')?.act).toBe('dreamVisitors');
    // Awake before the end, one goes back to it, and not out.
    expect(heldBack('house', 'outdoor', progress)).toBe('y4NoOut');
    progress.live('y4DreamVisitors');
    expect(stepOf(progress)).toBe('y4Duel');
    expect(storyDuelOf('rivalYear4', progress)?.then).toBe('y4RenGuardian');
    progress.live('y4RenFaced');
    expect(storyDuelOf('rivalYear4', progress)).toBeNull();
    expect(tellingOf('outdoor', 'rival', progress)?.dialogue).toBe('y4RenShowDone');
  });

  it('opens the pass after the duel, and there a creature is caught (#394)', () => {
    const progress = started('repelled');
    expect(heldBack('outdoor', 'pass', progress)).toBe('y4PassLater');
    progress.learn(['shield']);
    for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4PassIn'))) progress.live(beat);
    expect(stepOf(progress)).toBe('y4Climb');
    expect(heldBack('outdoor', 'pass', progress)).toBeNull();
    expect(sceneIn('pass', progress)?.beat).toBe('y4PassIn');
    progress.live('y4PassIn');
    expect(stepOf(progress)).toBe('y4Catch');
    expect(sceneIn('pass', progress, 'step')?.act).toBe('wolfAgain');
    // The wolf himself is a creature of the mountain.
    const withWolf = reload(progress);
    withWolf.record({ species: 'okuro', ...BOND });
    progress.record({ species: 'taruhi', ...BOND });
    for (const now of [progress, withWolf]) expect(stepOf(now)).not.toBe('y4Catch');
    // Caught or not, he is met once, and the pass stays open.
    const cedars = { x: 34, y: 21 };
    const places = new Map([['wolf-wood', { x: 34, y: 20, width: 1, height: 3 }]]);
    expect(sceneOn('pass', places, cedars, progress)?.act).toBe('wolfAgain');
    progress.live('y4OkuroSeen');
    expect(sceneOn('pass', places, cedars, progress)).toBeNull();
    expect(heldBack('outdoor', 'pass', progress)).toBeNull();
  });

  it('keeps the mountain shut in the years before (#394)', () => {
    const progress = finished('soothed');
    expect(heldBack('outdoor', 'pass', progress)).toBe('passShut');
    expect(heldBack('outdoor', 'pass', new Progress())).toBe('passShut');
  });

  it.each(['soothed', 'repelled'] as const)(
    'dreams on the lake before the choice, then keeps it: %s (#395)',
    (ending) => {
      const progress = started();
      progress.learn(['shield']);
      for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4LakeIn')))
        if (beat !== 'y4DreamPromise') progress.live(beat);
      progress.record({ species: 'taruhi', ...BOND });
      expect(stepOf(progress)).toBe('y4Lake');
      const everywhere = { x: 0, y: 0, width: 9, height: 9 };
      const on = (area: string) =>
        sceneOn('pass', new Map([[area, everywhere]]), { x: 1, y: 1 }, progress);
      // Whoever never went to the wolf's cedars is not kept from the lake.
      expect(on('lake-shore')?.beat).toBe('y4LakeIn');
      const places = new Map(['shore-ren', 'yurazu'].map((name) => [name, everywhere]));
      const there = (npc: string, now = progress) =>
        castIn('pass', [], places, now).some(({ name }) => name === npc);
      progress.live('y4LakeIn');
      // Nobody meets him before the dream.
      expect(there('yurazu')).toBe(false);
      expect(on('lake-heart')?.act).toBe('dreamPromise');
      progress.live('y4DreamPromise');
      expect(stepOf(progress)).toBe(CLIMAXES.year4.step);
      expect(there('yurazu')).toBe(true);
      expect(there('rival')).toBe(true);

      const before = progress.morale.value;
      progress.endClimax('year4', ending);
      expect(Math.sign(progress.morale.value - before)).toBe(ending === 'soothed' ? 1 : -1);
      const kept = reload(progress);
      expect(kept.endingOf('year4')).toBe(ending);
      expect(stepOf(kept)).toBe('y4Eye');
      expect(sceneIn('pass', kept)?.skip).toBe('y4DownAgain');
      expect(there('yurazu', kept)).toBe(false);
      // What Toki's fire became stays year 3's, whatever comes after.
      const fire = decorIn('village', kept).map(([prop]) => prop);
      expect(fire).toContain('coastFire');
      const left = decorIn('pass', kept).map(([prop]) => prop);
      expect(left).toEqual(ending === 'soothed' ? ['splitStone', 'yurazuDeep'] : ['nailStone']);
    },
  );

  it.each(['soothed', 'repelled'] as const)(
    'finds the eye under the moon, then hears what each makes of the lake: %s (#396)',
    (ending) => {
      // Year 3 went the other way: it is of this lake that they talk.
      const progress = started(ending === 'soothed' ? 'repelled' : 'soothed');
      progress.learn(['shield']);
      for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4EyeSeen')))
        progress.live(beat);
      progress.record({ species: 'taruhi', ...BOND });
      progress.endClimax('year4', ending);
      expect(stepOf(progress)).toBe('y4Eye');
      expect(REVEAL_HINTS.has('y4Eye')).toBe(true);
      expect(sceneIn('hall', progress, 'reveal')?.act).toBe('screenMoon');
      progress.live('y4EyeSeen');
      expect(stepOf(progress)).toBe('y4Return');
      const told = (zone: ZoneKey, npc: string) => {
        const said = tellingOf(zone, npc, progress)?.dialogue;
        return said === undefined ? null : toldNow(said, progress);
      };
      const how = ending === 'soothed' ? 'Soothed' : 'Repelled';
      expect(told('outdoor', 'sensei')).toBe(`y4HoshiLake${how}`);
      expect(told('outdoor', 'rival')).toBe(`y4RenLake${how}`);
      expect(told('hall', 'elder')).toBe(`y4Elder${how}`);
      expect(told('hall', 'toki')).toBe('y4TokiCold');
      for (const beat of ['y4KikuAgain', 'y4HoshiAgain', 'y4RenAgain'] as const)
        progress.live(beat);
      // It is from Ume that one hears Kiku has left the council.
      expect(told('hall', 'ume')).toBe('y4UmeKiku');
    },
  );

  it('has Mio and two children brought in, then a creature chosen, then the bell (#397)', () => {
    const progress = started();
    progress.learn(['shield']);
    for (const beat of YEAR_4_BEATS.slice(0, YEAR_4_BEATS.indexOf('y4ExamBegun')))
      progress.live(beat);
    progress.endClimax('year4', 'soothed');
    progress.record({ species: 'okuro', ...BOND });
    // The wolf opened the way to the lake; the exam still asks for the three of the mountain.
    expect(stepOf(progress)).toBe('y4Species');
    for (const species of ['taruhi', 'obiko', 'yudaki'] as const)
      progress.record({ species, ...BOND });
    expect(stepOf(progress)).toBe('y4Exam');
    const asked = tellingOf('outdoor', 'kiku', progress)?.chat?.[0]?.replies[0];
    expect(asked?.beat).toBe('y4ExamBegun');
    progress.live('y4ExamBegun');
    expect(stepOf(progress)).toBe('y4Guard');
    expect(companionOf(progress)?.npc).toBe('mio');
    expect(filedBehind(progress).map(({ npc }) => npc)).toEqual(['kidBlue', 'kidRose']);
    progress.live('y4Guarded');
    expect(stepOf(progress)).toBe('y4Trial');
    expect(examOf('outdoor', 'sensei', 4, 'y4Trial')).toBe('year4');
    progress.live('y4ExamPassed');
    expect(stepOf(progress)).toBe('y4Bells');
    expect(decorIn('outdoor', progress).map(([key]) => key)).toContain('newYearBell');
  });

  it('ends on one stroke too many, then opens year 5, that stops there and says so', () => {
    const progress = started();
    for (const beat of YEAR_4_BEATS) progress.live(beat);
    const last = SCENES.filter((scene) => scene.endsYear === 'year4');
    expect(last.map(({ beat, before }) => [beat, before])).toEqual([['y4Counted', 'hundredEight']]);
    progress.nextYear();
    const next = reload(progress);
    expect(next.year).toBe(5);
    expect(stepOf(next)).toBe('y5Quay');
    expect(objectiveOf(next)?.key).toBe('objective.y5Quay');
  });
});
