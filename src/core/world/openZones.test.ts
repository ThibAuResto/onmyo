import { describe, expect, it } from 'vitest';
import { CLIMAXES, climaxesOf } from '../../../data/climax';
import { sheetSince } from '../../../data/characters';
import { SPECIES, type SpeciesId } from '../../../data/combat/creatures';
import { examRequired, YEAR_ENDS } from '../../../data/exams';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import { PLANS } from '../../../data/maps/plans';
import atlas from '../../../data/maps/scenery.json';
import { wornIn, type Look } from '../../../data/seasons';
import { START, ZONES, zoneSince, type ZoneKey } from '../../../data/maps/zones';
import {
  beatSince,
  DECOR,
  HELD_WAYS,
  isBeatId,
  STORY,
  type StepId,
  type TimeSkip,
} from '../../../data/story';
import { YEAR_1_BEATS, YEAR_1_SKIPS } from '../../../data/year1';
import { YEAR_2_BEATS, YEAR_2_SKIPS } from '../../../data/year2';
import { YEAR_3_BEATS, YEAR_3_SKIPS } from '../../../data/year3';
import { YEAR_4_BEATS, YEAR_4_SKIPS } from '../../../data/year4';
import { YEAR_5_BEATS, YEAR_5_SKIPS } from '../../../data/year5';
import { YEAR_6_BEATS, YEAR_6_SKIPS } from '../../../data/year6';
import { YEAR_7_BEATS, YEAR_7_SKIPS } from '../../../data/year7';
import { Progress } from '../../progress/installProgress';
import { seasonNow } from '../../story/storyNow';
import { homeOf } from '../../story/whereabouts';
import { TILE } from '../scale';
import { layOut } from './scenery';
import { inArea, parseDoors, parseMarks, parseSpawns, parseWilds } from './zone';

interface TiledMap {
  layers: { name: string; objects?: unknown[] }[];
}

const files: Record<string, string> = import.meta.glob('../../../data/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const zones = Object.keys(ZONES) as ZoneKey[];
const MAPS = new Map(
  zones.map((zone) => {
    const map = JSON.parse(files[`../../../data/maps/${zone}.tmj`] ?? '') as TiledMap;
    const objects = (name: string): unknown[] =>
      map.layers.find((layer) => layer.name === name)?.objects ?? [];
    return [
      zone,
      {
        doors: parseDoors(objects('doors'), TILE),
        spawns: parseSpawns(objects('spawns'), TILE),
        story: parseMarks(objects('story'), TILE),
        wilds: parseWilds(objects('wilds'), TILE),
      },
    ] as const;
  }),
);

const SKIPS: readonly Readonly<Record<string, TimeSkip>>[] = [
  YEAR_1_SKIPS,
  YEAR_2_SKIPS,
  YEAR_3_SKIPS,
  YEAR_4_SKIPS,
  YEAR_5_SKIPS,
  YEAR_6_SKIPS,
  YEAR_7_SKIPS,
];

const LIVED = [
  YEAR_1_BEATS,
  YEAR_2_BEATS,
  YEAR_3_BEATS,
  YEAR_4_BEATS,
  YEAR_5_BEATS,
  YEAR_6_BEATS,
  YEAR_7_BEATS,
] as const;

/** Where the story itself puts the player in that year: « zone spawn ». */
function landings(year: number): string[] {
  const before = Object.values(YEAR_ENDS).find((end) => end.year === year - 1);
  const start = before?.arrival ?? START;
  const skips = Object.values(SKIPS[year - 1] ?? {}).flatMap(({ to }) => (to ? [to] : []));
  return [start, { zone: 'house', spawn: 'bed' }, ...skips].map((to) => `${to.zone} ${to.spawn}`);
}

/** The doors within reach from a spawn point at that step: what may be lifted during it counts as open. */
const walks = new Map<string, string[]>();
function onwards(at: string, step: StepId, look: Look = 'spring'): string[] {
  const [zone, spawn] = at.split(' ') as [ZoneKey, string];
  const map = MAPS.get(zone);
  const start = map?.spawns.get(spawn)?.tile;
  if (map === undefined || start === undefined) throw new Error(at);
  const held = HELD_WAYS.filter(
    (way) => way.zone === zone && way.until === undefined && way.steps.includes(step),
  ).map(({ to }) => to);
  const shut = held.flatMap((to) => (typeof to === 'object' ? [map.story.get(to.area)] : []));
  // A fallen tree or a gate shuts a road, unless something may take it away meanwhile.
  const fences = DECOR.filter(
    (d) =>
      d.zone === zone &&
      d.steps.includes(step) &&
      [d.until, d.after, d.ending, d.rivalOf, d.unlessCaught].every((when) => when === undefined),
  ).flatMap((d) => d.props);
  const key = JSON.stringify([at, held, fences, look]);
  const known = walks.get(key);
  if (known !== undefined) return known;
  const { blocks } = layOut(
    { ...PLANS[zone], props: [...PLANS[zone].props, ...fences] },
    atlas,
    LANTERN_DEFAULTS,
    wornIn(zone, look),
  );
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [start];
  const out = new Set<string>();
  for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
    const { x, y } = tile;
    const door = map.doors.find(({ area }) => inArea(area, { x, y }));
    if (door !== undefined) {
      if (!held.includes(door.to as ZoneKey)) out.add(`${door.to} ${door.spawn}`);
      continue;
    }
    for (const next of [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ]) {
      const id = `${next.x},${next.y}`;
      if (seen.has(id) || blocks(next.x, next.y)) continue;
      if (shut.some((area) => area !== undefined && inArea(area, next))) continue;
      seen.add(id);
      queue.push(next);
    }
  }
  walks.set(key, [...out]);
  return [...out];
}

/** Every zone a game of that year may be saved in. */
function zonesOf(year: number): Set<ZoneKey> {
  const reached = new Set(landings(year));
  for (const { id } of STORY[year]?.steps ?? []) {
    for (const at of reached) for (const next of onwards(at, id)) reached.add(next);
  }
  return new Set([...reached].map((at) => at.split(' ')[0] as ZoneKey));
}

describe('the year each zone opens (#590)', () => {
  it.each(Object.keys(STORY).map(Number))(
    'refuses no save of a real game of year %i for where it stands',
    (year) => {
      const reached = [...zonesOf(year)];
      expect(reached).toContain('outdoor');
      expect(reached.filter((zone) => zoneSince(zone) > year)).toEqual([]);
      for (const climax of climaxesOf(year)) {
        expect(zoneSince(CLIMAXES[climax].zone)).toBeLessThanOrEqual(year);
      }
    },
  );

  it.each(Object.keys(STORY).map(Number))(
    'leads to every creature the exam of year %i asks for, when it asks (#599)',
    (year) => {
      const step = STORY[year]?.steps.find(({ id }) => /species$/i.test(id))?.id;
      if (step === undefined) throw new Error(`No species in year ${year}`);
      const progress = new Progress();
      while (progress.year < year) progress.nextYear();
      for (const beat of LIVED.slice(0, year).flat()) progress.live(beat);
      // The sea gone, there is a way over its bed.
      const look = seasonNow(progress);
      const reached = new Set(['house bed']);
      for (const at of reached) for (const next of onwards(at, step, look)) reached.add(next);
      const { species } = examRequired(year);
      expect(species.length).toBeGreaterThan(0);
      for (const id of species) {
        const home = homeOf(id, progress);
        expect(
          [...reached].map((at) => at.split(' ')[0]),
          id,
        ).toContain(home);
      }
    },
  );

  it('opens none before its wild creatures can be drawn', () => {
    for (const [zone, { wilds }] of MAPS) {
      for (const { name, species, since } of wilds) {
        const from = since !== null && isBeatId(since) ? beatSince(since) : zoneSince(zone);
        expect(from, name).toBeGreaterThanOrEqual(sheetSince(SPECIES[species as SpeciesId].sheet));
      }
    }
  });
});
