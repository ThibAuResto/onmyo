import { describe, expect, it } from 'vitest';
import { isSheetKey } from '../../data/characters';
import { climaxesOf } from '../../data/climax';
import { isDialogueId } from '../../data/dialogues';
import { examRequired, YEAR_ENDS } from '../../data/exams';
import { LESSON_IDS, LESSONS } from '../../data/lessons';
import { START, type ZoneKey } from '../../data/maps/zones';
import {
  SCENES,
  SKIPS,
  SOUGHT,
  SPOTS,
  STORY,
  STORY_DUELS,
  type BeatId,
  type StoryState,
  type TimeSkip,
} from '../../data/story';
import { YEAR_1_BEATS } from '../../data/year1';
import { YEAR_2_BEATS } from '../../data/year2';
import { YEAR_3_BEATS } from '../../data/year3';
import { YEAR_4_BEATS } from '../../data/year4';
import { YEAR_5_BEATS } from '../../data/year5';
import { YEAR_6_BEATS } from '../../data/year6';
import { YEAR_7_BEATS } from '../../data/year7';
import type { TilePoint } from '../core/movement/Walker';
import { TILE } from '../core/scale';
import { currentStep } from '../core/story/steps';
import {
  doorAt,
  npcAt,
  parseDoors,
  parseMarks,
  parseNpcs,
  parseSpawns,
  parseWilds,
} from '../core/world/zone';
import type { Scenery } from '../core/world/scenery';
import { Progress } from '../progress/installProgress';
import { goalsNow, SOUGHT_ALONE } from './goal';
import { layZone } from './layZone';
import { castIn, decorIn, putAwayIn, sceneIn, seasonNow, stepOf, storyState } from './storyNow';
import { watchIn } from './vigilNow';
import { wayNow } from './wayNow';

const files: Record<string, string> = import.meta.glob('../../data/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const BEATS: readonly (readonly BeatId[])[] = [
  YEAR_1_BEATS,
  YEAR_2_BEATS,
  YEAR_3_BEATS,
  YEAR_4_BEATS,
  YEAR_5_BEATS,
  YEAR_6_BEATS,
  YEAR_7_BEATS,
];

/** The layers of a zone's map, read once. */
const layers = new Map<ZoneKey, ReturnType<typeof readZone>>();
function readZone(zone: ZoneKey) {
  const map = JSON.parse(files[`../../data/maps/${zone}.tmj`] ?? '') as {
    layers: { name: string; objects?: unknown[] }[];
  };
  const of = (name: string) => map.layers.find((layer) => layer.name === name)?.objects ?? [];
  return {
    doors: parseDoors(of('doors'), TILE),
    spawns: parseSpawns(of('spawns'), TILE),
    places: parseMarks(of('story'), TILE),
    npcs: parseNpcs(of('npcs'), TILE, { isSheet: isSheetKey, isDialogue: isDialogueId }),
    wilds: parseWilds(of('wilds'), TILE),
  };
}
const zoneOf = (zone: ZoneKey) => {
  const read = layers.get(zone) ?? readZone(zone);
  layers.set(zone, read);
  return read;
};

interface Spot {
  readonly zone: ZoneKey;
  readonly at: TilePoint;
}
const spawnAt = (to: { readonly zone: ZoneKey; readonly spawn: string }): Spot => {
  const spawn = zoneOf(to.zone).spawns.get(to.spawn);
  if (spawn === undefined) throw new Error(`${to.zone} ${to.spawn}`);
  return { zone: to.zone, at: spawn.tile };
};

/** Laid out once for all the steps that leave it the same. */
const grounds = new Map<string, Pick<Scenery, 'blocks' | 'hides'>>();
function groundOf(zone: ZoneKey, progress: Progress): Pick<Scenery, 'blocks' | 'hides'> {
  const look = [zone, seasonNow(progress), putAwayIn(zone, progress), decorIn(zone, progress)];
  const key = JSON.stringify(look);
  const ground = grounds.get(key) ?? layZone(zone, progress);
  grounds.set(key, ground);
  return ground;
}

/** Follows the ink from there, door after door: where it ends, or why it does not. */
function follow(from: Spot, progress: Progress): Spot | string {
  let here = from;
  const through: string[] = [];
  for (let doors = 0; doors < 9; doors++) {
    const { zone, at } = here;
    const map = zoneOf(zone);
    const { blocks, hides } = groundOf(zone, progress);
    const npcs = [
      ...castIn(zone, map.npcs, map.places, progress),
      ...watchIn(zone, map.places, progress),
    ];
    const taken = (x: number, y: number) => blocks(x, y) || npcAt(npcs, { x, y }) !== null;
    const way = wayNow({ ...map, zone, at, npcs, hides, blocks: taken }, progress);
    const end = way?.at(-1);
    const arrived = goalsNow(progress)
      .flat()
      .some((goal) => goal.zone === zone && (goal.npc ?? goal.area ?? goal.wild) === undefined);
    if (end === undefined)
      return arrived ? here : `nothing in ${[...through, zone].join(' > ')} (${at.x},${at.y})`;
    // Someone may bar a door: then they are the end of the way.
    const met = goalsNow(progress)
      .flat()
      .some((goal) => goal.zone === zone);
    const door = met ? null : doorAt(map.doors, end);
    if (door === null) return { zone, at: way?.at(-2) ?? end };
    through.push(zone);
    here = spawnAt({ zone: door.to as ZoneKey, spawn: door.spawn });
    // What waits for them as they come in.
    const scene = sceneIn(here.zone, progress, 'enter');
    if (scene === null) continue;
    progress.live(scene.beat);
    return after(scene.beat, here);
  }
  return `round and round: ${through.join(' > ')}`;
}

/** Where time going by after that moment leaves the player. */
function after(beat: BeatId, here: Spot): Spot {
  const skip = [...SCENES, ...SPOTS, ...STORY_DUELS].find(
    (s) => s.beat === beat && 'skip' in s,
  )?.skip;
  if (skip === undefined) return here;
  const { to }: TimeSkip = SKIPS[skip];
  return spawnAt(to ?? { zone: 'house', spawn: 'bed' });
}

describe('the way Arawa shows (#592)', () => {
  it('leads to what each objective asks for, through the seven years', () => {
    const lost: string[] = [];
    const asked = new Set<string>();
    const progress = new Progress();
    let here = spawnAt(START);
    for (const [i, beats] of BEATS.entries()) {
      const year = i + 1;
      const steps = STORY[year]?.steps ?? [];
      for (let turn = 0; turn < 300; turn++) {
        const step = stepOf(progress);
        if (step === null) break;
        // The last step is never done: it asked for something, and then the year is over.
        if (step === steps.at(-1)?.id && goalsNow(progress).length === 0) break;
        asked.add(step);
        const state = storyState(progress);
        const moves = (change: Partial<StoryState>) =>
          currentStep(steps, { ...state, ...change }) !== step;
        const end = follow(here, progress);
        if (typeof end === 'string') lost.push(step);
        else here = end;
        // Coming in was all it took.
        if (stepOf(progress) !== step) continue;
        const live = (beat: BeatId) => {
          progress.live(beat);
          here = after(beat, here);
        };
        const missing = examRequired(year).species.find((s) => !state.caught.includes(s));
        const sought = SOUGHT[step]?.beats.find((beat) => !progress.has(beat));
        const onwards = beats.find((b) => moves({ has: (o) => o === b || progress.has(o) }));
        const scene = SCENES.find(
          (s) => s.steps.includes(step) && s.leaning === undefined && !progress.has(s.beat),
        );
        const beat = scene?.beat ?? onwards ?? sought;
        if (moves({ joined: true })) progress.join('sagemer');
        else if (moves({ taught: true, knows: () => true }))
          for (const id of LESSON_IDS) {
            if (LESSONS[id].year === year) progress.learn(LESSONS[id].teaches);
          }
        else if (beat !== undefined) live(beat);
        else if (missing !== undefined && moves({ caught: state.wanted }))
          progress.record({
            species: missing,
            method: 'tame',
            morale: 1,
            loyalty: 1,
            mayTurnDark: false,
          });
        else if (moves({ climaxOver: true }))
          for (const id of climaxesOf(year)) progress.endClimax(id, 'soothed');
        else break;
      }
      for (const beat of beats) if (!progress.has(beat)) progress.live(beat);
      const end = Object.values(YEAR_ENDS).find((e) => e.year === year);
      if (end === undefined) break;
      progress.nextYear();
      here = spawnAt(end.arrival);
    }
    // The last of year 7 is one of its two endings.
    for (const { year } of Object.values(YEAR_ENDS))
      expect(asked).toContain(STORY[year]?.steps.at(-1)?.id);
    expect(new Set(lost)).toEqual(SOUGHT_ALONE);
  });
});
