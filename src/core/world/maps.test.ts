import { describe, expect, it } from 'vitest';
import { isZoneKey, START, ZONES, type ZoneKey } from '../../../data/maps/zones';
import { BATTLE_ONLY_SHEETS, isSheetKey } from '../../../data/characters';
import { isDialogueId } from '../../../data/dialogues';
import { LANTERN_DEFAULTS } from '../../../data/lighting';
import { parseGlows } from '../lighting/glows';
import { MAX_LIGHTS, parseLanterns } from '../lighting/lanterns';
import { isSpeciesId, SPECIES } from '../../../data/combat/creatures';
import { CODE_TILESET, OUTDOOR_PATCH } from '../../../data/maps/codePatch';
import { ART_SCALE, COLLIDING, LANTERN_WINDOW, LAYOUT, placePatch, TILE_COUNT } from '../art/tiles';
import { TILE } from '../scale';
import { CEREMONY } from '../../../data/ceremony';
import { CLIMAX_IDS, CLIMAXES } from '../../../data/climax';
import { DUEL_IDS, DUELS } from '../../../data/duels';
import { BED, CAST, SPOTS } from '../../../data/story';
import { LESSON_IDS, LESSONS } from '../../../data/lessons';
import { EXAM_IDS, EXAMS } from '../../../data/exams';
import { HOUSE_IDS, shikiOf } from '../../../data/houses';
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
} from './zone';

/** Tiled stores flip flags in the top bits of a gid. */
const GID_MASK = 0x1fffffff;

interface TiledMap {
  width: number;
  height: number;
  tilesets: {
    name: string;
    firstgid: number;
    tilecount?: number;
    tiles?: { id: number; properties?: { name: string; value: unknown }[] }[];
  }[];
  layers: { name: string; type: string; data?: number[]; objects?: unknown[] }[];
}

/** Raw text of every map file, by path. */
const files: Record<string, string> = import.meta.glob('../../../data/maps/*.tmj', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** Checks the real map files, so a broken door shows up here, not mid-game. */
function load(zone: ZoneKey) {
  const text = files[`../../../data/maps/${zone}.tmj`];
  if (text === undefined) throw new Error(`No map file for zone "${zone}"`);
  const map = JSON.parse(text) as TiledMap;
  const objects = (name: string): unknown[] =>
    map.layers.find((l) => l.type === 'objectgroup' && l.name === name)?.objects ?? [];

  // Same rule as the scene: a tile collides when its tileset tile says `collides: true`.
  const colliding = new Set<number>();
  for (const ts of map.tilesets) {
    for (const tile of ts.tiles ?? []) {
      if (tile.properties?.some((p) => p.name === 'collides' && p.value === true)) {
        colliding.add(ts.firstgid + tile.id);
      }
    }
  }
  const isBlocked = (x: number, y: number): boolean =>
    map.layers.some((l) => colliding.has((l.data?.[y * map.width + x] ?? 0) & GID_MASK));

  return {
    tilesets: map.tilesets.map((t) => t.name),
    doors: parseDoors(objects('doors'), TILE),
    spawns: parseSpawns(objects('spawns'), TILE),
    npcs: parseNpcs(objects('npcs'), TILE, { isSheet: isSheetKey, isDialogue: isDialogueId }),
    wilds: parseWilds(objects('wilds'), TILE),
    hideouts: parseHideouts(objects('hideouts'), TILE),
    lanterns: parseLanterns(objects('lights'), LANTERN_DEFAULTS),
    glows: parseGlows(objects('windows')),
    story: parseMarks(objects('story'), TILE),
    size: { width: map.width * TILE, height: map.height * TILE },
    isBlocked,
  };
}

const zones = Object.keys(ZONES) as ZoneKey[];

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

  it.each(zones)('%s declares exactly the tilesets its map uses', (zone) => {
    expect([...load(zone).tilesets].sort()).toEqual([...ZONES[zone].tilesets].sort());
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
    for (const door of doors) {
      for (const t of tilesOf(door.area)) {
        expect(isBlocked(t.x, t.y), `door to "${door.to}" at ${t.x},${t.y}`).toBe(false);
      }
    }
    for (const [name, { tile }] of spawns) {
      expect(isBlocked(tile.x, tile.y), `spawn "${name}"`).toBe(false);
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
    for (const { name, tile, species } of wilds) {
      expect(isSpeciesId(species), `wild "${name}" species "${species}"`).toBe(true);
      // A house species is never wild; every zone is year 1 so far (GAME_DESIGN.md §3.2).
      if (isSpeciesId(species)) {
        const { sheet } = SPECIES[species];
        expect(BATTLE_ONLY_SHEETS.has(sheet), `wild "${name}" sheet not loaded`).toBe(false);
        expect(SPECIES[species].origin, `wild "${name}" of a rank 1 species`).toEqual({
          kind: 'wild',
          rank: 1,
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
    const { doors, spawns, npcs, wilds, hideouts, isBlocked, size } = load(zone);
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

  it.each(zones)('%s has its lanterns on the map, within the light budget', (zone) => {
    const { lanterns, glows, size } = load(zone);
    // Indoors stays lit: lanterns and lit windows there would never show.
    if (!ZONES[zone].outdoors) {
      expect(lanterns).toEqual([]);
      expect(glows).toEqual([]);
    }
    expect(lanterns.length).toBeLessThanOrEqual(MAX_LIGHTS);
    for (const { x, y } of lanterns) {
      const inside = x >= 0 && x <= size.width && y >= 0 && y <= size.height;
      expect(inside, `lantern at ${x},${y}`).toBe(true);
    }
  });
});

describe('the code-drawn tileset in every map that draws with it', () => {
  const users = zones.filter((zone) =>
    (ZONES[zone].tilesets as readonly string[]).includes(CODE_TILESET),
  );

  it.each(users)('%s has the tileset as it is drawn (run `bun run tiles:gen` if not)', (zone) => {
    const map = JSON.parse(files[`../../../data/maps/${zone}.tmj`] ?? '{}') as TiledMap;
    const tileset = map.tilesets.find((t) => t.name === CODE_TILESET);
    expect(tileset?.tilecount).toBe(TILE_COUNT);
    const colliding = (tileset?.tiles ?? []).map((t) => t.id).sort((a, b) => a - b);
    expect(colliding).toEqual([...COLLIDING].sort((a, b) => a - b));
  });
});

describe('code-drawn ground on the outdoor map', () => {
  const map = JSON.parse(files['../../../data/maps/outdoor.tmj'] ?? '{}') as TiledMap;
  const tileset = map.tilesets.find((t) => t.name === CODE_TILESET);
  const layer = (name: string): number[] => map.layers.find((l) => l.name === name)?.data ?? [];

  it('matches OUTDOOR_PATCH and the tileset layout (run `bun run tiles:gen` if not)', () => {
    expect(tileset?.tilecount).toBe(TILE_COUNT);
    const first = tileset?.firstgid ?? 0;
    const colliding = (tileset?.tiles ?? []).map((t) => t.id).sort((a, b) => a - b);
    expect(colliding).toEqual([...COLLIDING].sort((a, b) => a - b));
    for (const cell of placePatch(OUTDOOR_PATCH)) {
      const i = cell.y * map.width + cell.x;
      expect(layer('ground')[i], `ground at ${cell.x},${cell.y}`).toBe(first + cell.ground);
      expect(layer('deco')[i], `deco at ${cell.x},${cell.y}`).toBe(
        cell.deco === null ? 0 : first + cell.deco,
      );
    }
  });

  it('blocks the walls, and no bare ground', () => {
    const { isBlocked } = load('outdoor');
    const above = layer('above');
    for (const cell of placePatch(OUTDOOR_PATCH)) {
      // The garden's statue and tree, drawn over the patch, block on their own.
      if (above[cell.y * map.width + cell.x]) continue;
      const wall = COLLIDING.includes(cell.ground);
      expect(isBlocked(cell.x, cell.y), `cell ${cell.x},${cell.y}`).toBe(wall);
    }
  });
});

describe('the duels on the maps', () => {
  it('place each challenger in their zone once, with their sheet, on a walkable tile', () => {
    for (const id of DUEL_IDS) {
      const { zone, npc, sheet } = DUELS[id];
      const { npcs, isBlocked } = load(zone);
      const found = npcs.filter((n) => n.name === npc);
      expect(found, id).toHaveLength(1);
      const [challenger] = found;
      if (challenger === undefined) return;
      expect(challenger.sheet).toBe(sheet);
      // The scene plays the duel's challenge, not the NPC's own dialogue: keep them the same.
      expect(challenger.dialogue).toBe(DUELS[id].challenge);
      expect(isBlocked(challenger.tile.x, challenger.tile.y)).toBe(false);
    }
  });
});

describe('the climaxes on the maps', () => {
  it('place each creature in its zone once, with its species’ sheet and its meeting', () => {
    for (const id of CLIMAX_IDS) {
      const { zone, npc, species, meet } = CLIMAXES[id];
      const found = load(zone).npcs.filter((n) => n.name === npc);
      expect(found, id).toHaveLength(1);
      const [creature] = found;
      if (creature === undefined) return;
      expect(creature.sheet).toBe(SPECIES[species].sheet);
      // The scene plays the climax's meeting, not the NPC's own dialogue: keep them the same.
      expect(creature.dialogue).toBe(meet);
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
  it('stands its cast on free tiles, apart from the others', () => {
    for (const { zone, point, npc } of CAST) {
      const { story, npcs, wilds, isBlocked } = load(zone);
      const place = story.get(point);
      if (place === undefined) throw new Error(`${zone} has no story point ${point}`);
      expect(isBlocked(place.x, place.y), point).toBe(false);
      const others = [...npcs, ...wilds].filter((other) => other.name !== npc);
      // Kuromoya and the cast of its night stand there together.
      expect(
        others.some((o) => o.tile.x === place.x && o.tile.y === place.y),
        point,
      ).toBe(false);
    }
  });

  it('lets the player reach every spot from every way in', () => {
    for (const { zone, area } of SPOTS) {
      const { story, spawns, isBlocked, size } = load(zone);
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

  it('wakes the player on a real spawn point', () => {
    expect(ZONES[BED.zone].spawns).toContain(BED.spawn);
  });
});

describe('the lessons on the maps', () => {
  it('place each teacher in their zone once, on a walkable tile', () => {
    for (const id of LESSON_IDS) {
      const { zone, npc } = LESSONS[id];
      const { npcs, isBlocked } = load(zone);
      const found = npcs.filter((n) => n.name === npc);
      expect(found, id).toHaveLength(1);
      const [teacher] = found;
      if (teacher === undefined) return;
      expect(isBlocked(teacher.tile.x, teacher.tile.y)).toBe(false);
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
      // The examiner teaches first: talking to them gives the lesson, then the exam.
      const teaches = LESSON_IDS.some(
        (l) => LESSONS[l].zone === zone && LESSONS[l].npc === npc && LESSONS[l].year === year,
      );
      expect(teaches, id).toBe(true);
    }
  });

  it('lead the next year into a closed room until it exists', () => {
    for (const id of EXAM_IDS) {
      const { zone } = EXAMS[id].arrival;
      expect(load(zone).doors, zone).toEqual([]);
      expect(load(zone).wilds, zone).toEqual([]);
    }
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

  it('has the priest, a guardian for every house, and whoever an act clears', () => {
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

  it('lights each lantern at its window, and only lanterns', () => {
    const first = map.tilesets.find((t) => t.name === CODE_TILESET)?.firstgid ?? Number.NaN;
    const deco = map.layers.find((l) => l.name === 'deco')?.data ?? [];
    const { lanterns, glows } = load(CEREMONY.zone);
    expect(lanterns.length).toBeGreaterThan(0);
    for (const { x, y } of lanterns) {
      const tile = { x: Math.floor(x / TILE), y: Math.floor(y / TILE) };
      expect(deco[tile.y * map.width + tile.x], `light at ${x},${y}`).toBe(first + LAYOUT.lantern);
      const window = {
        x: tile.x * TILE + LANTERN_WINDOW.x * ART_SCALE,
        y: tile.y * TILE + LANTERN_WINDOW.y * ART_SCALE,
        width: LANTERN_WINDOW.width * ART_SCALE,
        height: LANTERN_WINDOW.height * ART_SCALE,
      };
      expect(glows, `window of the lantern at ${x},${y}`).toContainEqual(window);
    }
  });

  it('draws each guardian with its own species, the young it hands over', () => {
    for (const house of HOUSE_IDS) {
      const guardian = npcs.find((npc) => npc.name === CEREMONY.guardians[house].npc);
      expect(guardian?.sheet, house).toBe(SPECIES[shikiOf(house)].sheet);
      // Its young comes out one tile below it, where the player stands to talk.
      if (guardian !== undefined) {
        expect(isBlocked(guardian.tile.x, guardian.tile.y + 1), house).toBe(false);
      }
    }
  });
});
