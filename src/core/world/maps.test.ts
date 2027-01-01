import { ASSAULTS, NIGHTS, POSTS, type NightDef } from '../../../data/vigil';
import { VIGIL_STEPS } from '../../../data/year6';
import { POST_IDS, type PostId } from '../vigil/vigil';
import { describe, expect, it } from 'vitest';
import { isZoneKey, START, ZONES, type ZoneKey } from '../../../data/maps/zones';
import { NAMED_PARTS } from '../../../data/places';
import { BATTLE_ONLY_SHEETS, isSheetKey } from '../../../data/characters';
import { isDialogueId } from '../../../data/dialogues';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import { MAX_LIGHTS } from '../lighting/lanterns';
import { isSpeciesId, SPECIES } from '../../../data/combat/creatures';
import type { Season } from '../../../data/seasons';
import { PLANS } from '../../../data/maps/plans';
import { PROPS } from '../../../data/maps/props';
import atlas from '../../../data/maps/scenery.json';
import { layOut } from './scenery';
import { TILE } from '../scale';
import { CEREMONY } from '../../../data/ceremony';
import { climaxFoe, CLIMAX_IDS, CLIMAXES } from '../../../data/climax';
import { DUEL_IDS, DUELS, duelOf, type DuelDef } from '../../../data/duels';
import { YEAR_7 } from '../../../data/year7';
import {
  BED,
  CAST,
  FIRST_CROSSING,
  isBeatId,
  PORT_GATE,
  SCENES,
  SKIPS,
  SPOTS,
  STORY,
  STORY_DUELS,
  CROWDS,
  DECOR,
  HELD_WAYS,
} from '../../../data/story';
import { PARTY } from '../../../data/year1';
import { LESSON_IDS, LESSONS } from '../../../data/lessons';
import { EXAM_IDS, EXAMS, type ExamDef } from '../../../data/exams';
import { HOUSE_IDS, HOUSE_TYPES } from '../../../data/houses';
import { TYPE_CHART } from '../../../data/combat/types';
import { rivalHouse } from '../ceremony/ceremony';
import {
  doorAt,
  inArea,
  npcAt,
  parseDoors,
  parseHideouts,
  parseMarks,
  parseNpcs,
  parseSpawns,
  parseWilds,
  tilesOf,
  tileInFront,
} from './zone';

interface TiledMap {
  width: number;
  height: number;
  layers: { name: string; type: string; data?: number[]; objects?: unknown[] }[];
}

/** Raw text of every map file, by path. */
const files: Record<string, string> = import.meta.glob('../../../data/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Checks the real map files, so a broken door shows up here, not mid-game. */
function load(
  zone: ZoneKey,
  evening = false,
  season?: Season,
  more: (typeof PLANS)[ZoneKey]['props'] = [],
) {
  const text = files[`../../../data/maps/${zone}.tmj`];
  if (text === undefined) throw new Error(`No map file for zone "${zone}"`);
  const map = JSON.parse(text) as TiledMap;
  const objects = (name: string): unknown[] =>
    map.layers.find((l) => l.type === 'objectgroup' && l.name === name)?.objects ?? [];

  // The year's end party lays more out in the courtyard (#278).
  const putAway = DECOR.filter(
    (d) => d.zone === zone && d.props.every((prop) => more.includes(prop)),
  );
  const own = PLANS[zone].props.filter(([key]) => !putAway.some(({ without }) => without === key));
  const props = [...own, ...(evening ? PARTY.props : []), ...more];
  const scenery = layOut({ ...PLANS[zone], props }, atlas, LANTERN_DEFAULTS, season);

  return {
    doors: parseDoors(objects('doors'), TILE),
    spawns: parseSpawns(objects('spawns'), TILE),
    npcs: parseNpcs(objects('npcs'), TILE, { isSheet: isSheetKey, isDialogue: isDialogueId }),
    wilds: parseWilds(objects('wilds'), TILE),
    hideouts: parseHideouts(objects('hideouts'), TILE),
    scenery,
    lanterns: scenery.lights,
    story: parseMarks(objects('story'), TILE),
    size: { width: map.width * TILE, height: map.height * TILE },
    isBlocked: scenery.blocks,
  };
}

const zones = Object.keys(ZONES) as ZoneKey[];

/** Of what rank are the wild creatures of a zone, if not the first. */
const RANKS: Readonly<Partial<Record<ZoneKey, number>>> = {
  fields: 2,
  coast: 3,
  pass: 4,
  strand: 5,
  valley: 5,
  seabed: 6,
};

/**
 * The ways the story opens late: on foot to the bottom of the sea and back, once it has gone
 * (docs/year-6.md), and down behind the sealed door, once it is open (docs/year-7.md).
 */
const DRY_WAYS: ReadonlySet<string> = new Set([
  'aground',
  'seabed',
  'shore',
  'stairs',
  'threshold',
]);

/** What opens the way in this zone, if something of its own plan shut it. */
const openedIn = (zone: ZoneKey) =>
  DECOR.filter((d) => d.zone === zone && d.without === 'sealedDoor').flatMap(({ props }) => props);

/** The steps the sea is gone at. */
const DRY_STEPS: ReadonlySet<string> = new Set(
  [6, 7].flatMap((year) => STORY[year]?.steps.map(({ id }) => id) ?? []),
);
const seasonAt = (steps: readonly string[] = []): Season | undefined =>
  steps.length > 0 && steps.every((step) => DRY_STEPS.has(step)) ? 'drought' : undefined;

/** Students who look at their desk: the player comes from the side. */
const AT_A_DESK: ReadonlySet<string> = new Set(['yuki']);

describe('zone maps', () => {
  it('loads the sheet of every house species, any of which may follow the player', () => {
    for (const species of Object.values(SPECIES)) {
      if (species.origin.kind === 'house')
        expect(BATTLE_ONLY_SHEETS.has(species.sheet)).toBe(false);
    }
  });

  it('start on a spawn point that exists', () => {
    expect(load(START.zone).spawns.has(START.spawn)).toBe(true);
  });

  it.each(zones)('%s declares exactly the spawn points its map has', (zone) => {
    expect([...load(zone).spawns.keys()].sort()).toEqual([...ZONES[zone].spawns].sort());
  });

  it.each(zones)('%s has doors that lead to a real spawn, off any door', (zone) => {
    for (const door of load(zone).doors) {
      expect(isZoneKey(door.to), `door to "${door.to}"`).toBe(true);
      if (!isZoneKey(door.to)) continue;
      const target = load(door.to);
      const spawn = target.spawns.get(door.spawn);
      expect(spawn, `spawn "${door.spawn}" in "${door.to}"`).toBeDefined();
      // Arriving on a door would bounce the player straight back.
      if (spawn !== undefined) expect(doorAt(target.doors, spawn.tile)).toBeNull();
    }
  });

  it.each(zones)('%s has its doors and spawn points on walkable tiles', (zone) => {
    const { doors, spawns, isBlocked } = load(zone);
    const dry = load(zone, false, 'drought', openedIn(zone)).isBlocked;
    for (const door of doors) {
      const isShut = DRY_WAYS.has(door.to) ? dry : isBlocked;
      for (const t of tilesOf(door.area)) {
        expect(isShut(t.x, t.y), `door to "${door.to}" at ${t.x},${t.y}`).toBe(false);
      }
    }
    for (const [name, { tile }] of spawns) {
      const shut = DRY_WAYS.has(name) ? dry : isBlocked;
      expect(shut(tile.x, tile.y), `spawn "${name}"`).toBe(false);
    }
  });

  it.each(zones)('%s has NPCs that look and talk, out of the way', (zone) => {
    const { doors, spawns, npcs, isBlocked } = load(zone);
    const spawnTiles = [...spawns.values()].map(({ tile }) => `${tile.x},${tile.y}`);
    // Their sheets and dialogues exist: `parseNpcs` throws otherwise.
    for (const { name, tile, sheet } of npcs) {
      expect(BATTLE_ONLY_SHEETS.has(sheet), `NPC "${name}"`).toBe(false);
      // An NPC blocks its tile: on a door or a spawn, it would wall the player in.
      expect(isBlocked(tile.x, tile.y), `NPC "${name}" on a blocked tile`).toBe(false);
      expect(doorAt(doors, tile), `NPC "${name}" on a door`).toBeNull();
      expect(spawnTiles, `NPC "${name}" on a spawn`).not.toContain(`${tile.x},${tile.y}`);
    }
  });

  it.each(zones)('%s has wild creatures of a known species, out of the way', (zone) => {
    const { doors, spawns, npcs, wilds, isBlocked } = load(zone);
    const spawnTiles = [...spawns.values()].map(({ tile }) => `${tile.x},${tile.y}`);
    for (const { name, tile, species, since } of wilds) {
      if (since !== null) expect(isBeatId(since), `wild "${name}" since "${since}"`).toBe(true);
      expect(isSpeciesId(species), `wild "${name}" species "${species}"`).toBe(true);
      // A house species is never wild; the fields open in year 2, the coast in year 3, the pass in year 4, the bottom of the sea in year 6, the rest in year 1 (GAME_DESIGN.md §3.2).
      if (isSpeciesId(species)) {
        const { sheet } = SPECIES[species];
        expect(BATTLE_ONLY_SHEETS.has(sheet), `wild "${name}" sheet not loaded`).toBe(false);
        expect(SPECIES[species].origin, `wild "${name}" of its year`).toEqual({
          kind: 'wild',
          // Those that fled the rice fields come with their rank (docs/year-4.md, step 3).
          // Those of the empty school came once it was (docs/year-7.md, step 3).
          rank: since?.startsWith('y7')
            ? 7
            : zone !== 'strand' && since !== null
              ? RANKS.fields
              : (RANKS[zone] ?? 1),
        });
      }
      expect(isBlocked(tile.x, tile.y), `wild "${name}" on a blocked tile`).toBe(false);
      expect(doorAt(doors, tile), `wild "${name}" on a door`).toBeNull();
      expect(npcAt(npcs, tile), `wild "${name}" on an NPC`).toBeNull();
      expect(spawnTiles, `wild "${name}" on a spawn`).not.toContain(`${tile.x},${tile.y}`);
    }
  });

  it.each(zones)(
    '%s gives every wild creature somewhere else to flee, out of the way (#115)',
    (zone) => {
      const { doors, spawns, npcs, wilds, hideouts, isBlocked } = load(zone);
      const taken = [
        ...[...spawns.values()].map(({ tile }) => tile),
        ...npcs.map(({ tile }) => tile),
        ...wilds.map(({ tile }) => tile),
      ].map(({ x, y }) => `${x},${y}`);
      for (const { name, tile, wild } of hideouts) {
        expect(
          wilds.map((w) => w.name),
          `hideout "${name}" for a wild of the map`,
        ).toContain(wild);
        expect(isBlocked(tile.x, tile.y), `hideout "${name}" on a blocked tile`).toBe(false);
        expect(doorAt(doors, tile), `hideout "${name}" on a door`).toBeNull();
        expect(taken, `hideout "${name}" on a spawn, an NPC or a wild`).not.toContain(
          `${tile.x},${tile.y}`,
        );
      }
      const places = hideouts.map(({ tile }) => `${tile.x},${tile.y}`);
      expect(new Set(places).size, 'two hideouts on one tile').toBe(places.length);
      for (const { name } of wilds) {
        expect(
          hideouts.some((h) => h.wild === name),
          `wild "${name}" has a hideout`,
        ).toBe(true);
      }
    },
  );

  it.each(zones)('%s lets the player reach every door, creature and hideout', (zone) => {
    const { doors, spawns, npcs, wilds, hideouts, isBlocked: wet, size } = load(zone);
    const dry = load(zone, false, 'drought', openedIn(zone)).isBlocked;
    const key = ({ x, y }: { x: number; y: number }) => `${x},${y}`;
    // Those an act sends away do not stay in the way.
    const leaving = new Set<string>(
      CEREMONY.acts.flatMap((act) => ('clears' in act ? [act.clears] : [])),
    );
    const standing = [...npcs.filter((n) => !leaving.has(n.name)), ...wilds];
    const taken = new Set(standing.map(({ tile }) => key(tile)));
    const around = ({ x, y }: { x: number; y: number }) => [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ];
    for (const [name, { tile: start }] of spawns) {
      const isBlocked = DRY_WAYS.has(name) ? dry : wet;
      const seen = new Set([key(start)]);
      const queue = [start];
      for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
        for (const next of around(tile)) {
          const outside =
            next.x < 0 || next.y < 0 || next.x * TILE >= size.width || next.y * TILE >= size.height;
          if (outside || seen.has(key(next)) || taken.has(key(next))) continue;
          if (isBlocked(next.x, next.y)) continue;
          seen.add(key(next));
          queue.push(next);
        }
      }
      for (const door of doors) {
        if (DRY_WAYS.has(door.to) && !DRY_WAYS.has(name)) continue;
        expect(
          tilesOf(door.area).some((t) => seen.has(key(t))),
          `door to "${door.to}" from "${name}"`,
        ).toBe(true);
      }
      for (const { name: who, tile } of [...npcs, ...wilds, ...hideouts]) {
        expect(
          around(tile).some((t) => seen.has(key(t))),
          `"${who}" from "${name}"`,
        ).toBe(true);
      }
    }
  });

  it.each(zones)('%s has every NPC facing a tile the player can stand on (#248)', (zone) => {
    const { npcs, isBlocked } = load(zone);
    for (const { name, tile, facing } of npcs) {
      if (AT_A_DESK.has(name)) continue;
      // Reached by where they look, not by a detour behind a pillar.
      const front = tileInFront(tile, facing);
      expect(isBlocked(front.x, front.y), `in front of "${name}"`).toBe(false);
      expect(npcAt(npcs, front), `in front of "${name}"`).toBeNull();
    }
  });

  it.each(zones)('%s has its lanterns on the map, within the light budget', (zone) => {
    const { lanterns, size } = load(zone);
    // Indoors stays lit: lanterns there would never show.
    if (!ZONES[zone].outdoors) expect(lanterns).toEqual([]);
    expect(lanterns.length).toBeLessThanOrEqual(MAX_LIGHTS);
    for (const { x, y } of lanterns) {
      const inside = x >= 0 && x <= size.width && y >= 0 && y <= size.height;
      expect(inside, `lantern at ${x},${y}`).toBe(true);
    }
  });
});

describe('zones drawn from a plan (#235)', () => {
  it.each(zones)('%s has a plan the size of its map', (zone) => {
    const { scenery, size } = load(zone);
    expect([scenery.width, scenery.height]).toEqual([size.width / TILE, size.height / TILE]);
  });

  it.each(zones)('%s stands nothing on another thing, nor outside', (zone) => {
    const { scenery } = load(zone);
    const taken = new Map<string, string>();
    for (const [key, x, y] of PLANS[zone].props) {
      const foot: readonly string[] = PROPS[key].foot;
      foot.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const at = `${x + i},${y - foot.length + 1 + j}`;
          // A tree may grow in a wood's own cell; nothing else shares a tile.
          expect(taken.get(at), `${key} at ${at}`).toBeUndefined();
          taken.set(at, key);
          expect(x + i < scenery.width && y < scenery.height, key).toBe(true);
        }
      });
    }
  });

  it.each(zones)('%s hides nobody one must find', (zone) => {
    const { scenery, npcs, wilds, spawns } = load(zone);
    for (const [name, { x, y }] of [
      ...[...npcs, ...wilds].map((n) => [n.name, n.tile] as const),
      ...[...spawns].map(([name, { tile }]) => [name, tile] as const),
    ]) {
      expect(scenery.hides(x, y), `${name} at ${x},${y}`).toBe(false);
    }
  });
});

describe('the duels on the maps', () => {
  it('place each challenger in their zone once, with their sheet, on a walkable tile', () => {
    for (const id of DUEL_IDS) {
      const { zone, npc, sheet, exam, byAct }: DuelDef = DUELS[id];
      if (byAct === true) {
        // Played by an act, over an area of the map (checked with the scenes).
        expect(duelOf(zone, npc, DUELS[id].year), id).toBeNull();
        continue;
      }
      const { npcs, isBlocked } = load(zone);
      const found = npcs.filter((n) => n.name === npc);
      if (found.length === 0) {
        // One the story brings there, for the duel only.
        const cast = CAST.find((c) => c.zone === zone && c.npc === npc);
        expect(cast?.sheet, id).toBe(sheet);
        expect(cast?.dialogue, id).toBe(DUELS[id].challenge);
        continue;
      }
      expect(found, id).toHaveLength(1);
      const [challenger] = found;
      if (challenger === undefined) return;
      expect(challenger.sheet).toBe(sheet);
      // The scene plays the duel's challenge, not the NPC's own dialogue: keep them the same,
      // but for whoever the story calls to it.
      const told = STORY_DUELS.find(({ duel }) => duel === id)?.challenge;
      if (exam !== true) expect([challenger.dialogue, told], id).toContain(DUELS[id].challenge);
      expect(isBlocked(challenger.tile.x, challenger.tile.y)).toBe(false);
    }
  });
});

describe('the climaxes on the maps', () => {
  it('place each creature in its zone once, with its species’ sheet and its meeting', () => {
    for (const id of CLIMAX_IDS) {
      const { zone, npc, meet } = CLIMAXES[id];
      const { npcs, story } = load(zone);
      // Always on the map, or only there for its step, by the story's cast.
      const cast = CAST.filter((c) => c.zone === zone && c.npc === npc);
      for (const c of cast) {
        expect(c.steps, id).toEqual([CLIMAXES[id].step]);
        expect(story.has(c.point), id).toBe(true);
      }
      const found = [...npcs.filter((n) => n.name === npc), ...cast];
      for (const house of HOUSE_IDS) {
        // One a house, when it is the player's own guardian.
        const rival = rivalHouse(house, HOUSE_TYPES, TYPE_CHART);
        const [creature, ...others] = found.filter(
          (c) => !('rivalOf' in c) || c.rivalOf === undefined || c.rivalOf === rival,
        );
        expect(others, id).toEqual([]);
        expect(creature?.sheet, id).toBe(climaxFoe(id, house).sheet);
        // The scene plays the climax's meeting, not the NPC's own dialogue: keep them the same.
        expect(creature?.dialogue, id).toBe(meet);
      }
    }
  });

  it('can be reached from the start: a door leads to each climax zone', () => {
    for (const id of CLIMAX_IDS) {
      const { zone } = CLIMAXES[id];
      const leading = zones.filter((z) => z !== zone && load(z).doors.some((d) => d.to === zone));
      expect(leading, id).not.toEqual([]);
    }
  });
});

describe('the story on the maps (data/story.ts)', () => {
  it('has every part of a map with a name of its own (#338)', () => {
    for (const { zone, area } of NAMED_PARTS) expect(load(zone).story.has(area), area).toBe(true);
  });

  it('stands its cast on free tiles, apart from the others', () => {
    for (const { zone, point, npc, steps } of CAST) {
      const evening = zone === PARTY.zone && steps.some((s) => PARTY.steps.some((p) => p === s));
      const { story, npcs, wilds, isBlocked, scenery } = load(zone, evening, seasonAt(steps));
      const place = story.get(point);
      if (place === undefined) throw new Error(`${zone} has no story point ${point}`);
      // Up to the knees in a flooded field, or on dry ground; within reach either way.
      const wading = scenery.terrain(place.x, place.y) === 'paddy';
      expect(wading ? isBlocked(place.x, place.y - 1) : isBlocked(place.x, place.y), point).toBe(
        false,
      );
      const others = [...npcs, ...wilds].filter((other) => other.name !== npc);
      // Kuromoya and the cast of its night stand there together.
      expect(
        others.some((o) => o.tile.x === place.x && o.tile.y === place.y),
        point,
      ).toBe(false);
    }
  });

  // What the step waits for plays as the player walks over it: there is no way round.
  it.each([
    ['port', 'pier', 'quay', 'outdoor'],
    ['woods', 'academy', 'clearing', 'coast'],
  ] as const)('%s: nobody goes from %s round the %s to the %s', (zone, from, area, to) => {
    const { story, spawns, doors, isBlocked } = load(zone);
    const place = story.get(area);
    const start = spawns.get(from)?.tile;
    const out = doors.find((door) => door.to === to);
    if (place === undefined || start === undefined || out === undefined) throw new Error(zone);
    const seen = new Set([`${start.x},${start.y}`]);
    const queue = [start];
    const round: string[] = [];
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      if (inArea(out.area, at)) round.push(`${at.x},${at.y}`);
      for (const next of [
        { x: at.x + 1, y: at.y },
        { x: at.x - 1, y: at.y },
        { x: at.x, y: at.y + 1 },
        { x: at.x, y: at.y - 1 },
      ]) {
        const key = `${next.x},${next.y}`;
        if (seen.has(key) || inArea(place, next) || isBlocked(next.x, next.y)) continue;
        seen.add(key);
        queue.push(next);
      }
    }
    expect(round).toEqual([]);
  });

  it('lets the player reach whoever a scene waits to be talked to by, past the others (#483)', () => {
    for (const { zone, steps, asked } of SCENES) {
      if (asked === undefined) continue;
      const { story, spawns, npcs, isBlocked: wet } = load(zone);
      const dry = load(zone, false, 'drought', openedIn(zone)).isBlocked;
      const cast = CAST.filter(
        (c) => c.zone === zone && c.steps?.some((step) => steps.includes(step)) === true,
      ).map((c) => ({ name: c.npc, tile: story.get(c.point) }));
      const posts = POST_IDS.map((id) => POSTS[id])
        .filter((post) => post.zone === zone && steps.some((step) => VIGIL_STEPS.has(step)))
        .map((post) => ({ name: post.npc, tile: story.get(post.point) }));
      const usual = npcs.filter((n) => !cast.some((c) => c.name === n.name));
      const there = [...usual, ...cast, ...posts];
      const taken = new Set(there.map(({ tile }) => `${tile?.x},${tile?.y}`));
      const goal = there.find(({ name }) => name === asked)?.tile;
      for (const [name, spawn] of spawns) {
        const isBlocked = DRY_WAYS.has(name) ? dry : wet;
        const queue = [spawn.tile];
        const seen = new Set<string>();
        let reached = false;
        for (let at = queue.pop(); at !== undefined && !reached; at = queue.pop()) {
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const) {
            const next = { x: at.x + dx, y: at.y + dy };
            const key = `${next.x},${next.y}`;
            if (next.x === goal?.x && next.y === goal.y) reached = true;
            if (seen.has(key) || taken.has(key) || isBlocked(next.x, next.y)) continue;
            seen.add(key);
            queue.push(next);
          }
        }
        expect(reached, `${zone}: ${asked} from ${name}`).toBe(true);
      }
    }
  });

  it('has room where one of the bound lands at a post, comes to help, or goes in (#495)', () => {
    for (const id of POST_IDS) {
      const { zone, point } = POSTS[id];
      const { story, isBlocked } = load(zone);
      const { lands, joins } = ASSAULTS[id];
      const nights: readonly Readonly<Partial<Record<PostId, NightDef>>>[] = NIGHTS;
      for (const night of nights) {
        const assault = night[id];
        if (assault === undefined) continue;
        const places = [assault.area, ...assault.ranks].map((name) => story.get(name));
        expect(places, id).not.toContain(undefined);
        // The ranks leave free the tiles where one lands, and where one comes to help.
        for (const area of places) {
          for (const tile of [lands, joins])
            expect(area !== undefined && inArea(area, tile), id).toBe(false);
        }
      }
      for (const { x, y } of [lands, joins]) {
        expect(isBlocked(x, y), `${id} ${x},${y}`).toBe(false);
        // The player talks to whoever watches from a tile next to them: never on it.
        const at = story.get(point);
        expect(Math.abs(x - (at?.x ?? x)) + Math.abs(y - (at?.y ?? y)), id).toBeGreaterThan(1);
      }
    }
  });

  it('leaves what lies on the ground in sight: nothing stands before it (#489)', () => {
    const covered = SPOTS.flatMap(({ zone, area, look }) => {
      const { story, scenery } = load(zone);
      const mark = story.get(area);
      if (look === undefined || mark === undefined) return [];
      const [left, top] = [mark.x * TILE, mark.y * TILE];
      return scenery.placed
        .filter(
          (p) =>
            p.depth > top + TILE &&
            p.x < left + TILE &&
            p.x + p.width > left &&
            p.y < top + TILE &&
            p.y + p.height > top,
        )
        .map((p) => `${zone} ${area}: ${p.id}`);
    });
    expect(covered).toEqual([]);
  });

  // Year 7: the school is full of those who stand still, and one must get out again (docs/year-7.md, step 3).
  it('leaves a way from every door to every other among those who stand still (#549)', () => {
    const doorsOf = new Set<string>();
    for (const { id: step } of YEAR_7) {
      const during = ({ steps }: { readonly steps: readonly string[] }) => steps.includes(step);
      const shut = new Set(HELD_WAYS.filter(during).map(({ zone, to }) => `${zone}>${String(to)}`));
      for (const zone of zones) {
        // Those who step aside bar nothing (#555).
        const crowds = CROWDS.filter((c) => c.zone === zone && during(c) && c.mood !== 'parts');
        if (crowds.length === 0) continue;
        // Whatever became of each climax: the stones and the creatures are both in the way here.
        const more = DECOR.filter((d) => d.zone === zone && during(d)).flatMap((d) => d.props);
        const { story, spawns, doors, wilds, isBlocked } = load(zone, false, 'drought', more);
        const areas = [
          ...crowds.flatMap((c) => [...c.areas, ...(c.apart ?? []).map(({ area }) => area)]),
          ...CAST.filter((c) => c.zone === zone && during(c)).map(({ point }) => point),
        ].flatMap((name) => story.get(name) ?? []);
        const taken = (x: number, y: number): boolean =>
          isBlocked(x, y) ||
          wilds.some(({ tile }) => tile.x === x && tile.y === y) ||
          areas.some((area) => inArea(area, { x, y }));
        for (const door of doors) {
          if (shut.has(`${zone}>${door.to}`)) continue;
          const queue = tilesOf(door.area).filter(({ x, y }) => !isBlocked(x, y));
          const seen = new Set(queue.map(({ x, y }) => `${x},${y}`));
          for (let at = queue.pop(); at !== undefined; at = queue.pop())
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ] as const) {
              const [x, y] = [at.x + dx, at.y + dy];
              const out = x < 0 || y < 0 || x > 99 || y > 99;
              if (out || seen.has(`${x},${y}`) || taken(x, y)) continue;
              seen.add(`${x},${y}`);
              queue.push({ x, y });
            }
          for (const other of doors) {
            if (shut.has(`${zone}>${other.to}`)) continue;
            doorsOf.add(`${zone}>${other.to}`);
            expect(
              tilesOf(other.area).some(({ x, y }) => seen.has(`${x},${y}`)),
              `${step} ${zone}: from ${door.to} to ${other.to}`,
            ).toBe(true);
            const back = load(other.to as ZoneKey).doors.find((d) => d.to === zone);
            const lands = spawns.get(back?.spawn ?? '')?.tile;
            if (lands !== undefined)
              expect(taken(lands.x, lands.y), `${zone} ${back?.spawn ?? ''}`).toBe(false);
          }
        }
      }
    }
    expect(doorsOf).toContain('house>kitchen');
  });

  // The crossing (docs/year-6.md, step 12): one lane in the last rank, then the sand that opens.
  it.each(['last-rank-lane', 'sand-opens'])('nobody reaches Asanagi round the %s', (way) => {
    const { story, spawns, isBlocked } = load('seabed');
    const [from, over, shore] = [spawns.get('port')?.tile, story.get(way), story.get('to-asanagi')];
    if (!from || !over || !shore) throw new Error(way);
    const ranks = ['last-rank-west', 'last-rank-east'].map((name) => story.get(name));
    const walk = (shut: boolean): boolean => {
      const seen = new Set([`${from.x},${from.y}`]);
      const queue = [from];
      for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
        if (inArea(shore, at)) return true;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ] as const) {
          const next = { x: at.x + dx, y: at.y + dy };
          const key = `${next.x},${next.y}`;
          if (seen.has(key) || isBlocked(next.x, next.y) || (shut && inArea(over, next))) continue;
          if (ranks.some((rank) => rank !== undefined && inArea(rank, next))) continue;
          seen.add(key);
          queue.push(next);
        }
      }
      return false;
    };
    expect(walk(false)).toBe(true);
    expect(walk(true)).toBe(false);
  });

  it('lets the player reach every spot from every way in', () => {
    for (const { zone, area, steps } of SPOTS) {
      // On the bed of the sea, once it has dried.
      const { story, spawns, isBlocked, size } = load(zone, false, seasonAt(steps));
      const place = story.get(area);
      if (place === undefined) throw new Error(`${zone} has no story area ${area}`);
      for (const [name, spawn] of spawns) {
        const seen = new Set<string>();
        const queue = [spawn.tile];
        let reached = false;
        for (let at = queue.pop(); at !== undefined && !reached; at = queue.pop()) {
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const) {
            const next = { x: at.x + dx, y: at.y + dy };
            if (inArea(place, next)) reached = true;
            const key = `${next.x},${next.y}`;
            const inside =
              next.x >= 0 &&
              next.y >= 0 &&
              next.x < size.width / TILE &&
              next.y < size.height / TILE;
            if (!inside || seen.has(key) || isBlocked(next.x, next.y)) continue;
            seen.add(key);
            queue.push(next);
          }
        }
        expect(reached, `${zone}: ${area} from ${name}`).toBe(true);
      }
    }
  });

  it('keeps the party’s tables off the doors, the arrivals and the way between them', () => {
    const { doors, spawns, isBlocked, lanterns } = load(PARTY.zone, true);
    expect(lanterns.length + 1).toBeLessThanOrEqual(MAX_LIGHTS);
    for (const [name, { tile }] of spawns) expect(isBlocked(tile.x, tile.y), name).toBe(false);
    const from = spawns.get('player')?.tile ?? { x: 0, y: 0 };
    const seen = new Set([`${from.x},${from.y}`]);
    const queue = [from];
    for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const next = { x: at.x + dx, y: at.y + dy };
        const key = `${next.x},${next.y}`;
        if (seen.has(key) || next.x < 0 || next.y < 0 || next.x >= 40 || next.y >= 30) continue;
        if (isBlocked(next.x, next.y)) continue;
        seen.add(key);
        queue.push(next);
      }
    }
    for (const { tile } of spawns.values()) expect(seen).toContain(`${tile.x},${tile.y}`);
    expect(doors.length).toBeGreaterThan(0);
  });

  it('wakes the player on a real spawn point', () => {
    expect(ZONES[BED.zone].spawns).toContain(BED.spawn);
  });
});

describe('the lessons on the maps', () => {
  it('place each teacher in their zone once, on a walkable tile', () => {
    for (const id of LESSON_IDS) {
      const { zone, npc, year } = LESSONS[id];
      const { npcs, story, isBlocked } = load(zone);
      // On the map, or brought there by the story (data/year2.ts).
      const found = npcs.filter((n) => n.name === npc).map((n) => n.tile);
      const cast = CAST.filter(
        (c) =>
          c.works === true &&
          c.zone === zone &&
          c.npc === npc &&
          c.steps.some((step) => step.startsWith(`y${year}`)),
      ).map((c) => story.get(c.point));
      const [teacher, ...others] = found.length > 0 ? found : cast;
      expect(teacher, id).toBeDefined();
      expect(others, id).toEqual([]);
      if (teacher === undefined) continue;
      expect(isBlocked(teacher.x, teacher.y)).toBe(false);
    }
  });
});

describe('the exams on the maps', () => {
  it('place each examiner in their zone once, as a teacher of the year', () => {
    for (const id of EXAM_IDS) {
      const { zone, npc, year } = EXAMS[id];
      expect(
        load(zone).npcs.filter((n) => n.name === npc),
        id,
      ).toHaveLength(1);
      // Someone who does not teach that year waits for a step of the story instead.
      const { step }: ExamDef = EXAMS[id];
      if (step !== undefined) continue;
      // The examiner teaches first: talking to them gives the lesson, then the exam.
      const teaches = LESSON_IDS.some(
        (l) => LESSONS[l].zone === zone && LESSONS[l].npc === npc && LESSONS[l].year === year,
      );
      expect(teaches, id).toBe(true);
    }
  });

  it('lead the next year off the boat, and the first night from it to the shrine, off any door', () => {
    for (const id of EXAM_IDS) expect(EXAMS[id].arrival).toEqual(START);
    const { from, to, skip } = FIRST_CROSSING;
    expect(load(from).doors.map((door) => door.to)).toContain(to);
    const then = SKIPS[skip].to;
    expect(then.zone).toBe(CEREMONY.zone);
    const { spawns, doors } = load(then.zone);
    const spawn = spawns.get(then.spawn);
    if (spawn === undefined) throw new Error(then.spawn);
    expect(doorAt(doors, spawn.tile)).toBeNull();
  });

  it('give the shrine no way but its own, and the port one from the courtyard', () => {
    expect(load('shrine').doors.map((door) => door.to)).toEqual(['outdoor']);
    expect(load('port').doors.map((door) => door.to)).toContain('outdoor');
    const { doors, spawns, story, isBlocked } = load('outdoor');
    expect(doors.map((door) => door.to)).toContain('port');
    // The gate closes it from one tree to the other: nobody goes round.
    const gate = story.get(PORT_GATE.area);
    const at = spawns.get('port-path')?.tile;
    if (gate === undefined || at === undefined) throw new Error('no gate');
    for (let x = at.x - 3; x <= at.x + 4; x++)
      expect(isBlocked(x, gate.y) || inArea(gate, { x, y: gate.y }), `column ${x}`).toBe(true);
    for (const [prop, x, y] of PORT_GATE.props)
      expect([prop, x, y]).toEqual([prop, gate.x, gate.y]);
  });
});

describe('the shrine, where the ceremony takes place', () => {
  const map = JSON.parse(files[`../../../data/maps/${CEREMONY.zone}.tmj`] ?? '{}') as TiledMap;
  const marks = parseMarks(
    map.layers.find((l) => l.type === 'objectgroup' && l.name === 'ceremony')?.objects ?? [],
    TILE,
  );
  const { npcs, isBlocked } = load(CEREMONY.zone);
  const npcNames = npcs.map((npc) => npc.name);

  it('keeps a fixed night', () => {
    expect(ZONES[CEREMONY.zone]).toMatchObject({ outdoors: true });
    expect(ZONES[CEREMONY.zone].fixedHour).toBeDefined();
  });

  it('marks every act, the omikuji and the rival’s path, on walkable tiles', () => {
    const names = [
      ...CEREMONY.acts.map((act) => act.area),
      CEREMONY.omikuji,
      CEREMONY.rival.start,
      CEREMONY.rival.paper,
    ];
    for (const name of names) {
      const area = marks.get(name);
      expect(area, name).toBeDefined();
      for (const t of area === undefined ? [] : tilesOf(area)) {
        expect(isBlocked(t.x, t.y), `${name} at ${t.x},${t.y}`).toBe(false);
      }
    }
  });

  it('cannot be walked around: each act and the paper cover every walkable tile of their row', () => {
    for (const name of [...CEREMONY.acts.map((act) => act.area), CEREMONY.omikuji]) {
      const area = marks.get(name);
      if (area === undefined) continue;
      for (let x = 0; x < map.width; x++) {
        if (isBlocked(x, area.y)) continue;
        expect(inArea(area, { x, y: area.y }), `${name}: ${x},${area.y} walkable, outside`).toBe(
          true,
        );
      }
    }
  });

  it('meets the acts in order on the way up, then the paper', () => {
    const rows = [...CEREMONY.acts.map((act) => act.area), CEREMONY.omikuji].map(
      (name) => marks.get(name)?.y ?? Number.NaN,
    );
    expect(rows).toEqual([...rows].sort((a, b) => b - a));
  });

  it('has the director, the priest, a guardian for every house, and whoever an act clears', () => {
    expect(npcNames).toContain(CEREMONY.director.npc);
    expect(npcNames).toContain(CEREMONY.priest.npc);
    for (const house of HOUSE_IDS) expect(npcNames).toContain(CEREMONY.guardians[house].npc);
    for (const act of CEREMONY.acts) {
      if ('clears' in act) expect(npcNames).toContain(act.clears);
    }
  });

  it('names only its own NPCs for after the ceremony, and never the climax’s creature (#191)', () => {
    const { gone, says } = CEREMONY.afterwards;
    for (const name of [...gone, ...Object.keys(says)]) expect(npcNames).toContain(name);
    for (const id of CLIMAX_IDS) expect(gone).not.toContain(CLIMAXES[id].npc);
  });

  it('lights its lanterns', () => {
    expect(load(CEREMONY.zone).lanterns.length).toBeGreaterThan(0);
  });

  it('draws each guardian grown up, with room for the young it hands over', () => {
    for (const house of HOUSE_IDS) {
      const guardian = npcs.find((npc) => npc.name === CEREMONY.guardians[house].npc);
      expect(guardian?.sheet, house).toBe(CEREMONY.guardians[house].sheet);
      // Its young comes out one tile below it, where the player stands to talk.
      if (guardian !== undefined) {
        expect(isBlocked(guardian.tile.x, guardian.tile.y + 1), house).toBe(false);
      }
    }
  });
});
