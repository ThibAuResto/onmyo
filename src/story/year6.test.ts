import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../data/combat/creatures';
import { TYPE_CHART } from '../../data/combat/types';
import { HOUSE_IDS, HOUSE_TYPES, type HouseId } from '../../data/houses';
import { UNSEEN } from '../../data/morning';
import { rivalHouse, thirdHouse } from '../core/ceremony/ceremony';
import { leaningOf } from '../../data/duels';
import { COUNTING, LITTLE_ONES } from '../../data/examNight';
import { SLIP_WAYS } from '../../data/slip';
import { FAR_ROOM } from '../../data/farRoom';
import { TRACES } from '../../data/traces';
import { DIALOGUES } from '../../data/dialogues';
import { OFFER } from '../../data/offer';
import { ownSpecies } from '../../data/combat/darkness';
import { assailant, NIGHTS, POSTS, type NightDef } from '../../data/vigil';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5_BEATS } from '../../data/year5';
import { YEAR_6, YEAR_6_BEATS } from '../../data/year6';
import { lessonOf } from '../../data/lessons';
import { YEAR_ENDS } from '../../data/exams';
import { ANSWER } from '../../data/tomorrow';
import { CEREMONY } from '../../data/ceremony';
import { climaxFoe } from '../../data/climax';
import type { ZoneKey } from '../../data/maps/zones';
import { CAST, CROWDS, DECOR, SCENES, SPOTS, type StepId } from '../../data/story';
import type { StoryEnding } from '../core/combat/model';
import { NO_VIGIL, placed, POST_IDS, spent, type PostId } from '../core/vigil/vigil';
import { Progress } from '../progress/installProgress';
import { parseGameSave, snapshotGame } from '../save/gameSave';
import { trialGame, trialIn, trialSaves } from '../save/trial';
import {
  castIn,
  companionOf,
  crowdIn,
  decorIn,
  endingNow,
  eveningAt,
  heldBack,
  lagsNow,
  objectiveOf,
  rainsSince,
  seasonNow,
  trackNow,
  sceneAsked,
  sceneIn,
  spotsIn,
  stepOf,
  sceneLit,
  filedBehind,
  hasStrayed,
} from './storyNow';
import { lanternsOut, layZone } from './layZone';
import { assaultAt, echoOf, endsNight, nightNow, watchAt, watchIn } from './vigilNow';

const reload = (progress: Progress): Progress =>
  Progress.restore(
    parseGameSave(
      JSON.parse(
        JSON.stringify(snapshotGame(progress, { zone: 'port', spawn: 'quay' }, new Date(0))),
      ) as unknown,
    ),
  );

const BOND = { method: 'bind', morale: -4, loyalty: 1, mayTurnDark: false } as const;

/** The first years of a game, whole: every spell, a creature each, how each climax went. */
function finished(years: number, ending: StoryEnding, house: HouseId = 'sagemer'): Progress {
  const progress = new Progress();
  progress.join(house);
  const lived = [
    [['tame', 'bind'], 'iwabe', YEAR_1_BEATS, 'year1'],
    [['heal', 'reveal'], 'tadoro', YEAR_2_BEATS, 'year2'],
    [['light'], 'isabi', YEAR_3_BEATS, 'year3'],
    [['shield'], 'obiko', YEAR_4_BEATS, 'year4'],
    [['untie'], 'madeka', YEAR_5_BEATS, 'year5'],
  ] as const;
  for (const [spells, species, beats, climax] of lived.slice(0, years)) {
    progress.learn(spells);
    progress.record({ species, ...BOND });
    for (const beat of beats) progress.live(beat);
    progress.endClimax(climax, ending);
    if (progress.year < years) progress.nextYear();
  }
  return progress;
}

/** The days of the siege, in the order of the story. */
const DAYS = [
  'y6Ranks',
  'y6Chalk',
  'y6Lesson',
  'y6Slip',
  'y6Seabed',
  'y6Catch',
  'y6Wishes',
  'y6Write',
  'y6Bed',
  'y6Priest',
  'y6Morning',
  'y6Posts',
] as const satisfies readonly StepId[];

describe('year 6 (#497)', () => {
  it.each(['soothed', 'repelled'] as const)('goes on from a finished year 5, %s', (ending) => {
    const before = finished(5, ending);
    const progress = reload(before);
    progress.nextYear();
    expect(progress.year).toBe(6);
    expect(progress.house).toBe(before.house);
    expect(progress.bonds).toEqual(before.bonds);
    expect(endingNow(progress)).toBe(ending);
    for (const beat of YEAR_5_BEATS) expect(progress.has(beat)).toBe(true);
    expect(YEAR_6.some((step) => step.id === stepOf(progress))).toBe(true);
    expect(objectiveOf(progress)).not.toBeNull();
    // And kept so by a save of the sixth year.
    expect(reload(progress)).toEqual(progress);
  });

  it.each([1, 2, 3, 4, 5])('leaves a game of year %i where it was', (year) => {
    const progress = finished(year, 'soothed');
    const back = reload(progress);
    expect(back).toEqual(progress);
    expect(back.year).toBe(year);
    expect(stepOf(back)).toBe(stepOf(progress));
    expect(objectiveOf(back)).not.toBeNull();
  });
});

describe('the sea that does not move, and those who do (#498)', () => {
  const start = (): Progress => {
    const progress = finished(5, 'soothed');
    progress.nextYear();
    return progress;
  };

  it('starts on foot, before the quay, then goes up to the school', () => {
    const progress = start();
    expect(YEAR_ENDS.year5.arrival).toEqual({ zone: 'port', spawn: 'aground' });
    expect(stepOf(progress)).toBe('y6Quay');
    expect(sceneIn('port', progress, 'enter')?.beat).toBe('y6Landed');
    progress.live('y6Landed');
    // The headmaster counts as one steps on the quay, not before.
    expect(sceneIn('port', progress, 'enter')).toBeNull();
    expect(sceneIn('outdoor', progress, 'enter')?.beat).toBe('y6Back');
  });

  it('leaves the boat aground, with the last of the sea behind it until one reaches the school', () => {
    const progress = start();
    const water = (): boolean => layZone('port', progress).blocks(14, 28);
    expect(layZone('port', progress).blocks(15, 25)).toBe(false);
    expect(water()).toBe(true);
    progress.live('y6Landed');
    progress.live('y6Back');
    // By then one walks out that way, to the bottom of the sea.
    expect(water()).toBe(false);
  });

  it('has the shiki drag behind, this year only', () => {
    expect(lagsNow(finished(5, 'soothed'))).toBeNull();
    expect(lagsNow(start())?.gap).toBeGreaterThan(0);
  });

  it('brings the ranks nearer each time the story moves on, and never says so', () => {
    const fronts = YEAR_6.slice(1).flatMap(({ id }) => {
      const ranks = CROWDS.filter(({ zone, steps }) => zone === 'outdoor' && steps.includes(id));
      return ranks.flatMap(({ areas }) =>
        areas.filter((area) => area.startsWith('ranks-')).map((area) => Number(area.slice(6))),
      );
    });
    expect(new Set(fronts).size).toBeGreaterThan(5);
    const days = [...DAYS].map((id) => {
      const def = CROWDS.find(({ zone, steps }) => zone === 'outdoor' && steps.includes(id));
      return Number(def?.areas[0]?.slice(6));
    });
    for (const [i, front] of days.entries()) {
      if (i > 0) expect(front, DAYS[i]).toBeLessThanOrEqual(days[i - 1] ?? 0);
    }
  });

  it('chalks the wall the morning after, one stroke more each day', () => {
    const progress = start();
    const strokes = (): number =>
      decorIn('outdoor', progress).filter(([prop]) => prop === 'roadWallChalk').length;
    progress.live('y6Back');
    expect(stepOf(progress)).toBe('y6Ranks');
    expect(strokes()).toBe(0);
    progress.live('y6FirstRank');
    expect(strokes()).toBe(1);
    expect(sceneAsked('outdoor', 'mio', progress)?.beat).toBe('y6ChalkSeen');
    progress.live('y6ChalkSeen');
    expect(strokes()).toBeGreaterThan(1);
  });
});

describe('to make it last (#499)', () => {
  it('opens the path to the port, shut in the years before', () => {
    const gates = (progress: Progress): string[] =>
      decorIn('outdoor', progress).flatMap(([prop]) => (prop.startsWith('portGate') ? [prop] : []));
    for (const year of [1, 2, 3, 4, 5])
      expect(gates(finished(year, 'soothed')), `year ${year}`).toEqual(['portGate']);
    expect(gates(new Progress())).toEqual(['portGate']);
    const progress = finished(5, 'soothed');
    progress.nextYear();
    expect(gates(progress)).toEqual(['portGateOpen']);
  });

  it('has the headmaster teach, then ranks across the way down to the port', () => {
    const progress = finished(5, 'soothed');
    progress.nextYear();
    for (const beat of ['y6Back', 'y6FirstRank', 'y6ChalkSeen'] as const) progress.live(beat);
    expect(stepOf(progress)).toBe('y6Lesson');
    expect(lessonOf('classroom', 'director', 6, 'y6Lesson')).toBe('slowYear6');
    expect(crowdIn('outdoor', progress)?.areas).toHaveLength(1);
    progress.learn(['slow']);
    expect(reload(progress).knows('slow')).toBe(true);
    expect(stepOf(progress)).toBe('y6Slip');
    expect(crowdIn('outdoor', progress)?.areas.length).toBeGreaterThan(1);
    expect(sceneIn('port', progress, 'enter')?.beat).toBe('y6Slipped');
    progress.live('y6Slipped');
    expect(crowdIn('outdoor', progress)?.areas).toHaveLength(1);
  });
});

describe('the bottom of the sea (#501)', () => {
  const atPort = (): Progress => {
    const progress = finished(5, 'soothed');
    progress.nextYear();
    for (const beat of ['y6Back', 'y6FirstRank', 'y6ChalkSeen'] as const) progress.live(beat);
    progress.learn(['slow']);
    return progress;
  };

  it('is reached by the port, once the ranks are passed', () => {
    const progress = atPort();
    expect(heldBack('port', 'seabed', progress)).not.toBeNull();
    progress.live('y6Slipped');
    expect(stepOf(progress)).toBe('y6Seabed');
    expect(heldBack('port', 'seabed', progress)).toBeNull();
    expect(sceneIn('seabed', progress, 'enter')?.beat).toBe('y6SeabedIn');
    progress.live('y6SeabedIn');
    expect(sceneIn('seabed', progress, 'step')?.beat).toBe('y6CrackSeen');
    progress.live('y6CrackSeen');
    expect(stepOf(progress)).toBe('y6Catch');
    progress.record({ species: 'sagibi', ...BOND });
    expect(stepOf(progress)).toBe('y6Wishes');
  });

  /** Where one can walk to from a spawn, over the crack or not, by what the step lays there. */
  const reached = (progress: Progress, from: { x: number; y: number }): Set<string> => {
    const { blocks } = layZone('seabed', progress);
    const seen = new Set([`${from.x},${from.y}`]);
    const queue = [from];
    for (let at = queue.pop(); at !== undefined; at = queue.pop())
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const next = { x: at.x + dx, y: at.y + dy };
        if (seen.has(`${next.x},${next.y}`) || blocks(next.x, next.y)) continue;
        seen.add(`${next.x},${next.y}`);
        queue.push(next);
      }
    return seen;
  };

  it('keeps the islet out of reach until something is laid over the crack', () => {
    const progress = atPort();
    progress.live('y6Slipped');
    const [port, islet] = [
      { x: 25, y: 2 },
      { x: 25, y: 43 },
    ];
    expect(reached(progress, port).has('25,36')).toBe(true);
    expect(reached(progress, port).has('25,43')).toBe(false);
    expect(
      DECOR.some(
        ({ zone, steps, props }) =>
          zone === 'seabed' &&
          steps.includes('y6Islet') &&
          props.some(([key]) => key === 'mastBridge'),
      ),
    ).toBe(true);
    const across = new Progress();
    expect(reached(across, islet).has('25,2')).toBe(true);
  });
});

describe('the evening of the wishes (#502)', () => {
  const evening = (): Progress => {
    const progress = finished(5, 'soothed');
    progress.nextYear();
    for (const beat of ['y6Back', 'y6FirstRank', 'y6ChalkSeen'] as const) progress.live(beat);
    progress.learn(['slow']);
    for (const beat of ['y6Slipped', 'y6CrackSeen'] as const) progress.live(beat);
    progress.record({ species: 'kiriami', ...BOND });
    return progress;
  };
  const COURT = new Map(
    SPOTS.filter(({ zone }) => zone === 'outdoor').map(({ area }) => [
      area,
      { x: 0, y: 0, width: 1, height: 1 },
    ]),
  );
  const strips = (progress: Progress) =>
    spotsIn('outdoor', COURT, progress).filter(({ spot }) => spot.area.startsWith('wish-'));

  it("has everyone's wish read, one by one, before one's own", () => {
    const progress = evening();
    expect(stepOf(progress)).toBe('y6Wishes');
    expect(strips(progress)).toHaveLength(6);
    for (const { spot } of strips(progress)) {
      expect(sceneAsked('outdoor', 'nao', progress)).toBeNull();
      if (spot.beat !== undefined) progress.live(spot.beat);
    }
    expect(stepOf(progress)).toBe('y6Write');
    // Still there to read again.
    expect(strips(progress)).toHaveLength(6);
  });

  it("keeps the player's own, in a save too, and weighs none of the three", () => {
    const scene = SCENES.find(({ beat }) => beat === 'y6Wished');
    const replies = scene?.chat?.flatMap((exchange) => exchange.replies) ?? [];
    expect(replies.map(({ beat }) => beat)).toEqual([
      'y6WishRice',
      'y6WishTogether',
      'y6WishBlank',
    ]);
    for (const { beat, morale } of replies) {
      expect(morale).toBeUndefined();
      const progress = evening();
      if (beat !== undefined) progress.live(beat);
      expect(reload(progress).has(beat ?? 'y6Wished')).toBe(true);
    }
  });

  it('leaves the bamboo by the water all summer, and Sora gone', () => {
    const steps = YEAR_6.map(({ id }) => id);
    const down = DECOR.filter(
      ({ zone, props }) => zone === 'port' && props.some(([key]) => key === 'wishBambooDown'),
    ).flatMap((def) => def.steps.filter((id) => steps.some((step) => step === id)));
    expect(down).toEqual(steps.slice(steps.indexOf('y6Bed')));
    const progress = evening();
    for (const beat of YEAR_6_BEATS.filter((b) => b.startsWith('y6Read'))) progress.live(beat);
    progress.live('y6Wished');
    expect(stepOf(progress)).toBe('y6Bed');
    const sora = {
      name: 'sora',
      tile: { x: 8, y: 6 },
      facing: 'down',
      sheet: 'sora',
      dialogue: 'y6Sora',
    } as const;
    expect(castIn('hall', [sora], new Map(), progress)).toEqual([]);
    progress.live('y6BedMade');
    expect(stepOf(progress)).toBe('y6Priest');
  });
});

describe('the morning nobody saw him go (#503)', () => {
  const morning = (house: HouseId): Progress => {
    const progress = finished(5, 'soothed', house);
    progress.nextYear();
    progress.learn(['slow']);
    progress.record({ species: 'kiriami', ...BOND });
    for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6Unseen'))) progress.live(beat);
    return progress;
  };
  const third = (house: HouseId): HouseId => thirdHouse(house, HOUSE_TYPES, TYPE_CHART);
  const shown = (progress: Progress): string[] => decorIn('shrine', progress).map(([prop]) => prop);

  it.each(HOUSE_IDS)(
    'is the guardian of the house that is neither theirs nor Ren’s, %s',
    (house) => {
      const dead = third(house);
      expect(dead).not.toBe(house);
      expect(dead).not.toBe(rivalHouse(house, HOUSE_TYPES, TYPE_CHART));
      const progress = morning(house);
      expect(stepOf(progress)).toBe('y6Priest');
      expect(sceneAsked('hall', 'priest', progress)?.beat).toBe('y6Unseen');
      expect(shown(progress)).toContain(UNSEEN.left[dead].still);
      progress.live('y6Unseen');
      expect(stepOf(progress)).toBe('y6Morning');
      expect(sceneIn('shrine', progress, 'step')?.before).toBe('takesTheirPart');
      progress.live('y6RenKnows');
      expect(shown(progress)).toContain(UNSEEN.left[dead].trace);
      expect(shown(progress)).not.toContain(UNSEEN.left[dead].still);
      expect(reload(progress)).toEqual(progress);
    },
  );

  it('tells three different mornings', () => {
    const { left } = UNSEEN;
    for (const what of ['still', 'trace', 'found', 'later'] as const)
      expect(new Set(HOUSE_IDS.map((house) => left[house][what])).size).toBe(3);
  });

  it('brings the theme to its second level, puts more lanterns out, and no rain', () => {
    const progress = morning('sagemer');
    const out = lanternsOut('shrine', progress).size;
    expect(out).toBeGreaterThan(0);
    const before = trackNow('theme', progress);
    progress.live('y6Unseen');
    expect(before).not.toBe('themeBare');
    expect(trackNow('theme', progress)).toBe('themeBare');
    expect(lanternsOut('shrine', progress).size).toBeGreaterThan(out);
    expect(rainsSince(progress)).toBe(false);
    expect(seasonNow(progress)).toBe('drought');
  });
});

const PLACES = new Map(
  POST_IDS.map((id) => [POSTS[id].point, { x: 1, y: 2, width: 1, height: 1 }]),
);

/** Whoever the story puts there, wherever the map has them. */
const cast = (zone: ZoneKey, progress: Progress) =>
  castIn(
    zone,
    [],
    new Map(CAST.map(({ point }) => [point, { x: 1, y: 1, width: 1, height: 1 }])),
    progress,
  );

describe('a night of vigil (#495)', () => {
  it('is prepared by day with Tomo, then goes from post to post', () => {
    const progress = trialGame();
    expect(progress.year).toBe(6);
    expect(stepOf(progress)).toBe('y6Posts');
    expect(sceneAsked('outdoor', 'keeper', progress)?.act).toBe('choosePosts');
    expect(watchIn('outdoor', PLACES, progress)).toEqual([]);
    for (const [step, beat, zone, npc, act] of [
      ['y6Gate', 'y6Posted1', 'outdoor', 'watchGate', 'gateHeld'],
      ['y6Wall', 'y6GateOver1', 'outdoor', 'watchWall', 'wallHeld'],
      ['y6Strand', 'y6WallOver1', 'port', 'watchStrand', 'strandHeld'],
    ] as const) {
      progress.live(beat);
      const back = reload(progress);
      expect(stepOf(back)).toBe(step);
      expect(sceneAsked(zone, npc, back)?.act).toBe(act);
      expect(watchIn(zone, PLACES, back).map(({ name }) => name)).toContain(npc);
      expect(crowdIn(zone, back)?.apart).toHaveLength(1);
      // Nothing plays by itself: the player walks to the post.
      expect(sceneIn(zone, back, 'enter')).toBeNull();
      expect(heldBack('outdoor', 'shrine', back)).toBe('y6NobodyOut');
      expect(decorIn('outdoor', back).map(([prop]) => prop)).toContain('barredGate');
    }
    progress.live('y6StrandOver1');
    expect(stepOf(progress)).toBe('y6Posts2');
    expect(watchIn('port', PLACES, progress)).toEqual([]);
    expect(decorIn('outdoor', progress).map(([prop]) => prop)).not.toContain('barredGate');
  });

  it('comes back twice, in another order, a little closer each time (#504)', () => {
    const progress = trialGame();
    for (const beat of ['y6Posted1', 'y6GateOver1', 'y6WallOver1', 'y6StrandOver1'] as const)
      progress.live(beat);
    const order: string[] = [];
    const nights: (number | null)[] = [];
    while (stepOf(progress) !== 'y6Hill') {
      const step = stepOf(progress);
      const scene = SCENES.find(
        ({ steps, beat }) => step !== null && steps.includes(step) && !progress.has(beat),
      );
      if (step === null || scene === undefined) throw new Error(`Stuck at ${step}`);
      if (scene.asked !== undefined) {
        order.push(scene.asked);
        nights.push(nightNow(progress));
        expect(sceneAsked(scene.zone, scene.asked, reload(progress))?.beat).toBe(scene.beat);
      }
      const post = POST_IDS.find((id) => POSTS[id].npc === scene.asked);
      if (post !== undefined) {
        const assault = assaultAt(post, progress);
        const crowd = crowdIn(scene.zone, progress);
        expect(crowd?.apart).toEqual([{ area: assault?.area, kind: assault?.kind }]);
        expect(watchIn(scene.zone, PLACES, progress).map(({ name }) => name)).toContain(
          scene.asked,
        );
        expect(endsNight(post, progress)).toBe(scene.beat === 'y6GateOver2');
      }
      progress.live(scene.beat);
    }
    expect(order).toEqual([
      'keeper',
      'watchWall',
      'watchStrand',
      'watchGate',
      'keeper',
      'watchStrand',
      'watchWall',
    ]);
    expect(nights).toEqual([null, 1, 1, 1, null, 2, 2]);
    expect(progress.has('y6BellRang')).toBe(true);
  });

  it.each(HOUSE_IDS)(
    'is over once the last guardian of %s is stopped, either way (#507)',
    (house) => {
      for (const ending of ['soothed', 'repelled'] as const) {
        const progress = trialGame(house);
        for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6OverTheWall')))
          progress.live(beat);
        expect(stepOf(progress)).toBe('y6Hill');
        expect(sceneIn('outdoor', progress, 'enter')?.act).toBe('overTheWall');
        expect(crowdIn('outdoor', progress)?.areas).toContain('over-wall');
        // Off the hill already: it is he who comes down.
        expect(cast('shrine', progress).map(({ name }) => name)).not.toContain(
          CEREMONY.guardians[house].npc,
        );
        progress.live('y6OverTheWall');
        expect(stepOf(progress)).toBe('y6Keeper');
        const his = cast('outdoor', progress).filter(({ name }) => name === 'lastGuardian');
        expect(his.map(({ sheet }) => sheet)).toEqual([climaxFoe('year6', house).sheet]);
        progress.endClimax('year6', ending);
        const after = reload(progress);
        expect(stepOf(after)).toBe('y6Shut');
        expect(sceneIn('outdoor', after, 'enter')?.act).toBe('lastMorning');
        const kept = () => cast('outdoor', after).filter(({ name }) => name === 'keptGuardian');
        expect(kept()).toHaveLength(1);
        after.live('y6KeeperOver');
        // Free, he is gone; bound again, he is there for good.
        expect(kept()).toHaveLength(ending === 'repelled' ? 1 : 0);
        const seen = (zone: 'hall' | 'outdoor') => decorIn(zone, after).map(([prop]) => prop);
        expect(seen('outdoor').includes('fallenWing')).toBe(ending === 'soothed');
        expect(seen('hall').includes('brokenFloor')).toBe(ending === 'soothed');
        expect(seen('hall').includes('asleepHayute')).toBe(ending === 'repelled');
        expect(sceneIn('hall', after, 'enter')?.beat).toBe('y6SchoolShut');
        after.live('y6SchoolShut');
        expect(stepOf(after)).toBe('y6Islet');
      }
    },
  );

  it('finds the house across the water with Ren, who takes the other way (#508)', () => {
    const progress = trialGame();
    for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6WayNeeded')))
      progress.live(beat);
    progress.endClimax('year6', 'soothed');
    expect(stepOf(progress)).toBe('y6Islet');
    expect(sceneIn('outdoor', progress, 'enter')?.beat).toBe('y6WayNeeded');
    expect(companionOf(progress)?.npc).toBe('rival');
    expect(cast('shrine', progress).map(({ name }) => name)).not.toContain('rival');
    // The mast is across the crack, and the sea is open to them.
    expect(decorIn('seabed', progress).map(([prop]) => prop)).toEqual(['mastBridge']);
    expect(heldBack('port', 'seabed', progress)).toBeNull();
    expect(sceneIn('farRoom', progress, 'enter')?.act).toBe('farWindow');
    progress.live('y6HouseIn');
    const back = reload(progress);
    expect(stepOf(back)).toBe('y6House');
    expect(companionOf(back)?.npc).toBe('rival');
    expect(SCENES.find(({ beat }) => beat === 'y6HouseRead')).toMatchObject({
      zone: 'farRoom',
      revealed: 'evenings',
      act: 'waysPart',
    });
    expect(TRACES.some(({ zone, name }) => zone === 'farRoom' && name === 'evenings')).toBe(true);
    expect(FAR_ROOM.keeps[leaningOf(10)]).toBe('y6SomeoneStays');
    expect(FAR_ROOM.keeps[leaningOf(-10)]).toBe('y6JustComeBack');
    back.live('y6HouseRead');
    // What she asks for one last time, then the exam.
    expect(stepOf(back)).toBe('y6Species');
    for (const species of ['sagibi', 'ikunagi', 'kiriami'] as const)
      back.record({ species, ...BOND });
    expect(stepOf(back)).toBe('y6Exam');
    expect(companionOf(back)).toBeNull();
  });

  /** The evening of the exam: everything before it lived. */
  const exam = (): Progress => {
    const progress = trialGame();
    for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6ExamBegun')))
      progress.live(beat);
    progress.endClimax('year6', 'soothed');
    for (const species of ['sagibi', 'ikunagi', 'kiriami'] as const)
      progress.record({ species, ...BOND });
    return progress;
  };

  it('has five little ones hide, whom Akari alone shows, in any order (#509)', () => {
    const progress = exam();
    expect(sceneAsked('outdoor', 'kiku', progress)?.beat).toBe('y6ExamBegun');
    progress.live('y6ExamBegun');
    expect(new Set(LITTLE_ONES.map(({ zone }) => zone)).size).toBe(5);
    for (const [i, { zone, area, at, beat, npc }] of [...LITTLE_ONES].reverse().entries()) {
      expect(stepOf(progress)).toBe('y6Hidden');
      const places = new Map([[area, { x: at.x, y: at.y, width: 1, height: 1 }]]);
      progress.lit = false;
      expect(sceneLit(zone, places, at, progress)).toBeNull();
      progress.lit = true;
      expect(sceneLit(zone, places, at, progress)?.beat).toBe(beat);
      expect(sceneLit(zone, places, { x: at.x + 1, y: at.y }, progress)).toBeNull();
      progress.live(beat);
      expect(sceneLit(zone, places, at, progress)).toBeNull();
      // They walk behind from then on, and a save keeps them.
      const file = filedBehind(reload(progress)).map((one) => one.npc);
      expect(file).toContain(npc);
      expect(file).toHaveLength(i + 1);
    }
    expect(stepOf(progress)).toBe('y6Crossing');
  });

  it('leads the file across, all but one, and counts to the end (#509)', () => {
    const progress = exam();
    progress.live('y6ExamBegun');
    for (const { beat } of LITTLE_ONES) progress.live(beat);
    expect(heldBack('port', 'seabed', progress)).toBeNull();
    expect(heldBack('outdoor', 'woods', progress)).toBe('y6RoadTaken');
    expect(hasStrayed(progress)).toBe(false);
    expect(cast('port', progress).map(({ name }) => name)).toEqual(['keeper', 'yuki', 'kiku']);
    progress.live('y6FileLeaves');
    expect(cast('port', progress)).toEqual([]);
    expect(filedBehind(progress).map(({ npc }) => npc)).toEqual([
      ...LITTLE_ONES.map(({ npc }) => npc),
      'keeper',
      'yuki',
      'kiku',
    ]);
    // Nobody says so: it is not behind them any more.
    expect(hasStrayed(progress)).toBe(true);
    expect(crowdIn('seabed', progress)?.mood).toBe('ranks');
    expect(SLIP_WAYS.some(({ zone, step }) => zone === 'seabed' && step === 'y6Crossing')).toBe(
      true,
    );
    progress.live('y6SandHeld');
    progress.live('y6Crossed');
    const there = reload(progress);
    expect(stepOf(there)).toBe('y6Count');
    expect(filedBehind(there)).toEqual([]);
    expect(crowdIn('seabed', there)).toBeNull();
    expect(sceneIn('village', there, 'enter')?.act).toBe('countAloud');
    const names = cast('village', there).map(({ name }) => name);
    for (const { npc } of COUNTING.turns) expect(names).toContain(npc);
    expect(names).not.toContain('sora');
    // Nobody is in two places.
    for (const zone of ['house', 'hall', 'classroom', 'shrine', 'outdoor'] as const)
      for (const { name } of cast(zone, there)) expect(names).not.toContain(name);
    there.live('y6ExamPassed');
    expect(stepOf(there)).toBe('y6Alone');
    expect(hasStrayed(there)).toBe(true);
  });

  it.each(['soothed', 'repelled'] as const)(
    'goes back alone, answers the only word there is, and opens year 7: %s (#510)',
    (ending) => {
      const progress = trialGame('sagemer');
      for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6GoesBack')))
        progress.live(beat);
      progress.endClimax('year6', ending);
      for (const species of ['sagibi', 'ikunagi', 'kiriami'] as const)
        progress.record({ species, ...BOND });
      expect(stepOf(progress)).toBe('y6Alone');
      expect(filedBehind(progress)).toEqual([]);
      const back = SCENES.find(({ beat }) => beat === 'y6GoesBack');
      expect(back).toMatchObject({ zone: 'village', area: 'back-alone', skip: 'y6SameWay' });
      progress.live('y6GoesBack');
      // The ranks are everywhere, whatever became of the last guardian.
      for (const zone of ['port', 'outdoor', 'hall'] as const)
        expect(crowdIn(zone, progress)?.areas[0]).toMatch(/^taken-/);
      expect(sceneIn('outdoor', progress, 'enter')?.before).toBe('ranksPart');
      progress.live('y6SchoolTaken');
      expect(stepOf(progress)).toBe('y6Answer');
      expect(heldBack('outdoor', 'hall', progress)).toBeNull();
      expect(heldBack('outdoor', 'house', progress)).toBe('y6NotThatDoor');
      // Not a sound, and no fire.
      expect(eveningAt('y6Answer')).toMatchObject({ level: 0, byAkari: true });
      const hall = cast('hall', progress);
      expect(hall.map(({ name }) => name)).toEqual(['sensei', 'ownShiki']);
      expect(hall[1]?.sheet).toBe('kawaroLies');
      expect(sceneIn('hall', progress, 'enter')?.act).toBe('hoshiPoints');
      progress.live('y6AtYourPlace');
      expect(sceneIn('hall', progress, 'enter')).toBeNull();
      expect(SCENES.filter(({ endsYear }) => endsYear === 'year6')).toMatchObject([
        { zone: 'hall', act: 'onlyAnswer', beat: 'y6Tomorrow' },
      ]);
      expect(DIALOGUES[ANSWER.looks]).toMatchObject({ choices: [{}] });
      const { shiki } = progress;
      progress.live('y6Tomorrow');
      expect(hasStrayed(progress)).toBe(false);
      progress.nextYear();
      const next = reload(progress);
      expect([next.year, stepOf(next)]).toEqual([7, 'y7Tracks']);
      // It is never taken from the player (GAME_DESIGN.md §5.4).
      expect(next.shiki).toBe(shiki);
      expect(cast(YEAR_ENDS.year6.arrival.zone, next).length).toBeGreaterThan(10);
    },
  );

  it('ends at an open gate that nobody holds, with an offer nobody can accept (#505)', () => {
    const progress = trialGame();
    for (const beat of YEAR_6_BEATS.slice(0, YEAR_6_BEATS.indexOf('y6GateOver3')))
      progress.live(beat);
    expect(stepOf(progress)).toBe('y6Gate3');
    const names = watchIn('outdoor', PLACES, progress).map(({ name }) => name);
    expect(names).toEqual(['watchWall']);
    expect(decorIn('outdoor', progress).map(([prop]) => prop)).not.toContain('barredGate');
    expect(heldBack('outdoor', 'port', progress)).toBe('y6NobodyOut');
    const scene = SCENES.find(({ beat }) => beat === 'y6Offered');
    expect(scene).toMatchObject({ zone: 'outdoor', area: 'open-gate', act: 'hoshiOffers' });
    // One reply for each answer, and neither says yes.
    expect(OFFER.hoshi.replies).toHaveLength(DIALOGUES[OFFER.hoshi.offers].choices.length);
    expect(OFFER.sora.answers).toHaveLength(DIALOGUES[OFFER.sora.calls].choices.length);
    progress.live('y6Offered');
    expect(stepOf(progress)).toBe('y6Duel');
    expect(watchIn('outdoor', PLACES, progress)).toEqual([]);
  });

  it('is answered once by every year whose climax ended, both ways, and by no other (#504)', () => {
    const nights: readonly Readonly<Partial<Record<PostId, NightDef>>>[] = NIGHTS;
    const all = nights.flatMap((night) => Object.values(night));
    const echoes = all.flatMap(({ echo }) => echo ?? []);
    expect([...echoes].sort()).toEqual(['year1', 'year2', 'year3', 'year4', 'year5']);
    const none = new Progress();
    expect(all.map((assault) => echoOf(assault, none))).toEqual(all.map(() => null));
    for (const ending of ['soothed', 'repelled'] as const) {
      const progress = new Progress();
      for (const id of echoes) progress.endClimax(id, ending);
      const said = all.flatMap((assault) => echoOf(assault, progress)?.says ?? []);
      expect(new Set(said).size).toBe(5);
    }
    // The player's own answers as theirs.
    const friend = new Progress();
    friend.endClimax('year2', 'soothed');
    const wolf = all.find(({ echo }) => echo === 'year2');
    if (wolf === undefined) throw new Error('No night for the wolf');
    expect(echoOf(wolf, friend)?.says).toBe('y6EchoWolf');
    friend.record({ species: 'okuro', ...BOND });
    expect(echoOf(wolf, friend)?.says).toBe('y6EchoWolfYours');
    // As much help both ways: a little less to beat.
    const [{ gate }] = NIGHTS;
    expect(assailant(gate, 4, 0, true).hp).toBeLessThan(assailant(gate, 4, 0).hp);
  });

  it('turns the first the player bound to darkness, for good, and in the team (#57)', () => {
    const progress = trialGame();
    const first = progress.bonds.findIndex(({ method }) => method === 'bind');
    const team = [...progress.team];
    expect(progress.turnDark()).toBe(first);
    // Played again, the bell changes nobody else.
    expect(progress.turnDark()).toBe(first);
    const back = reload(progress);
    expect(back.bonds.filter(({ dark }) => dark)).toEqual([back.bonds[first]]);
    expect(back.bonds[first]).toMatchObject({ dark: true, loyalty: 1, method: 'bind' });
    expect(back.team).toEqual(team);
    const bond = back.bonds[first];
    if (bond === undefined) throw new Error('No bond');
    expect(ownSpecies(bond)).toMatchObject({ type: 'darkness', name: SPECIES[bond.species].name });
    expect(ownSpecies({ species: bond.species })).toEqual(SPECIES[bond.species]);
    back.vigil = placed(NO_VIGIL, 'strand', first);
    expect(watchAt('strand', back).dark).toBe(true);
  });

  it('goes on with nobody bound: nothing changes (#504)', () => {
    const progress = new Progress();
    progress.record({
      species: 'hayute',
      method: 'tame',
      morale: 1,
      loyalty: 1,
      mayTurnDark: false,
    });
    expect(progress.turnDark()).toBeNull();
    expect(progress.bonds.some(({ dark }) => dark)).toBe(false);
  });

  it('has nobody twice: who may hold a post has left their usual place', () => {
    const progress = trialGame();
    progress.live('y6Posted1');
    const npc = (name: string) =>
      ({ name, tile: { x: 0, y: 0 }, facing: 'down', sheet: 'kiku', dialogue: 'kiku' }) as const;
    const places = new Map([...PLACES, ['burrow-lost', { x: 3, y: 3, width: 1, height: 1 }]]);
    const names = [
      ...castIn('outdoor', [npc('keeper')], places, progress),
      ...castIn('classroom', [npc('kiku')], places, progress),
    ].map(({ name }) => name);
    expect(names).toEqual(['lostOne']);
  });

  it('has the school at a post nobody of the player holds, or once theirs has done its part', () => {
    const progress = trialGame();
    expect(watchAt('gate', progress)).toMatchObject({ bond: null, sheet: 'mio', method: 'tame' });
    progress.live('y2MioBind');
    expect(watchAt('gate', progress).method).toBe('bind');
    progress.vigil = placed(NO_VIGIL, 'gate', 1);
    const [, second] = progress.bonds;
    expect(watchAt('gate', progress)).toEqual({
      bond: 1,
      species: second?.species,
      sheet: SPECIES[second?.species ?? 'hayute'].sheet,
      method: second?.method,
    });
    progress.vigil = spent(progress.vigil, 1);
    expect(watchAt('gate', progress).bond).toBeNull();
  });

  it('can be tried apart from the games of the player (?trial=vigil)', async () => {
    expect(trialIn('?trial=vigil')).toBe('vigil');
    expect(trialIn('?debug')).toBeNull();
    expect(trialIn('?trial=machiyoi')).toBe('machiyoi');
    expect(trialGame('sagemer', 'machiyoi').year).toBe(7);
    const saves = await trialSaves();
    expect(saves.locked).toBeNull();
    const { loaded } = saves;
    if (loaded === null) throw new Error('No trial');
    const progress = Progress.restore(loaded);
    expect(stepOf(progress)).toBe('y6Posts');
    expect(progress.bonds.map(({ method }) => method)).toEqual(
      expect.arrayContaining(['tame', 'bind']),
    );
  });
});
