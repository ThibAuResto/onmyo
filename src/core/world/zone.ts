import { STEP, type Direction, type TilePoint } from '../movement/Walker';

/** Where a walker appears in a zone, and the way it looks. */
export interface Spawn {
  readonly tile: TilePoint;
  readonly facing: Direction;
}

/** A rectangle of whole tiles. */
export interface TileArea {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Tiles that lead to a spawn point in another zone. */
export interface Door {
  readonly area: TileArea;
  /** Key of the zone it leads to. */
  readonly to: string;
  /** Name of the spawn point to arrive on, in that zone. */
  readonly spawn: string;
}

/** A Tiled object, as much as we read of it. */
interface TiledObject {
  name?: unknown;
  x?: unknown;
  y?: unknown;
  width?: unknown;
  height?: unknown;
  /** Set on tile objects, whose origin is their bottom-left corner. */
  gid?: unknown;
  properties?: unknown;
}

/**
 * Doors from a Tiled object layer: rectangles (or tile objects) with `to` and
 * `spawn` string properties. Every tile the rectangle covers is a door.
 */
export function parseDoors(objects: readonly unknown[], tileSize: number): Door[] {
  return objects.map((raw, i) => {
    const object = raw as TiledObject;
    const to = stringProperty(object, 'to');
    const spawn = stringProperty(object, 'spawn');
    if (to === null || spawn === null) {
      throw new Error(`Door #${i} needs "to" and "spawn" string properties`);
    }
    return { area: areaOf(object, tileSize), to, spawn };
  });
}

/** Spawn points from a Tiled object layer, by name; optional `facing` property, down by default. */
export function parseSpawns(objects: readonly unknown[], tileSize: number): Map<string, Spawn> {
  const spawns = new Map<string, Spawn>();
  for (const raw of objects) {
    const object = raw as TiledObject;
    const name = typeof object.name === 'string' ? object.name : '';
    if (name === '') throw new Error('A spawn point has no name');
    if (spawns.has(name)) throw new Error(`Two spawn points are named "${name}"`);
    const facing = stringProperty(object, 'facing') ?? 'down';
    if (!isDirection(facing)) {
      throw new Error(`Spawn "${name}" has facing "${facing}", not a direction`);
    }
    spawns.set(name, { tile: tileOf(object, tileSize), facing });
  }
  return spawns;
}

/** Someone standing on a tile, who talks when the player faces them and confirms. */
export interface Npc<Sheet extends string = string, Dialogue extends string = string> {
  readonly name: string;
  readonly tile: TilePoint;
  readonly facing: Direction;
  /** Texture key of their character sheet. */
  readonly sheet: Sheet;
  /** Id of the dialogue they say. */
  readonly dialogue: Dialogue;
  /** A creature gone over to darkness: drawn darker. */
  readonly dark?: true;
}

/** What an NPC may look like and say: the game's data, passed in. */
export interface NpcCatalog<Sheet extends string, Dialogue extends string> {
  isSheet(value: string): value is Sheet;
  isDialogue(value: string): value is Dialogue;
}

/**
 * NPCs from a Tiled object layer: named points with `sheet` and `dialogue`
 * string properties, both known to the catalog, and an optional `facing`
 * (down by default).
 */
export function parseNpcs<Sheet extends string, Dialogue extends string>(
  objects: readonly unknown[],
  tileSize: number,
  catalog: NpcCatalog<Sheet, Dialogue>,
): Npc<Sheet, Dialogue>[] {
  const names = new Set<string>();
  return objects.map((raw) => {
    const object = raw as TiledObject;
    const name = typeof object.name === 'string' ? object.name : '';
    if (name === '') throw new Error('An NPC has no name');
    if (names.has(name)) throw new Error(`Two NPCs are named "${name}"`);
    names.add(name);
    const sheet = stringProperty(object, 'sheet');
    const dialogue = stringProperty(object, 'dialogue');
    if (sheet === null || dialogue === null) {
      throw new Error(`NPC "${name}" needs "sheet" and "dialogue" string properties`);
    }
    if (!catalog.isSheet(sheet)) throw new Error(`NPC "${name}" has unknown sheet "${sheet}"`);
    if (!catalog.isDialogue(dialogue)) {
      throw new Error(`NPC "${name}" has unknown dialogue "${dialogue}"`);
    }
    const facing = stringProperty(object, 'facing') ?? 'down';
    if (!isDirection(facing)) {
      throw new Error(`NPC "${name}" has facing "${facing}", not a direction`);
    }
    return { name, tile: tileOf(object, tileSize), facing, sheet, dialogue };
  });
}

/** The NPC standing on a tile, or null. */
export function npcAt<T extends Npc>(npcs: readonly T[], tile: TilePoint): T | null {
  return npcs.find((npc) => npc.tile.x === tile.x && npc.tile.y === tile.y) ?? null;
}

/** A wild creature waiting on a tile: confirm while facing it starts a fight. */
export interface WildSpot {
  readonly name: string;
  readonly tile: TilePoint;
  readonly facing: Direction;
  /** Id of its species. */
  readonly species: string;
  /** The beat of the story that brought it here, or null if it always lived here. */
  readonly since: string | null;
}

/**
 * Wild creatures from a Tiled object layer: named points with a `species`
 * string property, and an optional `facing` (down by default) and `since`.
 */
export function parseWilds(objects: readonly unknown[], tileSize: number): WildSpot[] {
  const names = new Set<string>();
  return objects.map((raw) => {
    const object = raw as TiledObject;
    const name = typeof object.name === 'string' ? object.name : '';
    if (name === '') throw new Error('A wild creature has no name');
    if (names.has(name)) throw new Error(`Two wild creatures are named "${name}"`);
    names.add(name);
    const species = stringProperty(object, 'species');
    if (species === null) throw new Error(`Wild creature "${name}" needs a "species" property`);
    const facing = stringProperty(object, 'facing') ?? 'down';
    if (!isDirection(facing)) {
      throw new Error(`Wild creature "${name}" has facing "${facing}", not a direction`);
    }
    const since = stringProperty(object, 'since');
    return { name, tile: tileOf(object, tileSize), facing, species, since };
  });
}

/** The wild creature standing on a tile, or null. */
export function wildAt(wilds: readonly WildSpot[], tile: TilePoint): WildSpot | null {
  return wilds.find((w) => w.tile.x === tile.x && w.tile.y === tile.y) ?? null;
}

/** Where a wild creature may go once it has fled (#115): a point of the zone's `hideouts` layer. */
export interface Hideout {
  readonly name: string;
  readonly tile: TilePoint;
  /** Name of the wild creature, in the `wilds` layer, that hides there. */
  readonly wild: string;
}

/** Hideouts from a Tiled object layer: named points with a `wild` string property. */
export function parseHideouts(objects: readonly unknown[], tileSize: number): Hideout[] {
  const names = new Set<string>();
  return objects.map((raw) => {
    const object = raw as TiledObject;
    const name = typeof object.name === 'string' ? object.name : '';
    if (name === '') throw new Error('A hideout has no name');
    if (names.has(name)) throw new Error(`Two hideouts are named "${name}"`);
    names.add(name);
    const wild = stringProperty(object, 'wild');
    if (wild === null) throw new Error(`Hideout "${name}" needs a "wild" property`);
    return { name, tile: tileOf(object, tileSize), wild };
  });
}

/** The tile right in front of someone on `tile` looking `facing`. */
export function tileInFront(tile: TilePoint, facing: Direction): TilePoint {
  const step = STEP[facing];
  return { x: tile.x + step.x, y: tile.y + step.y };
}

/** The way to look to face someone who looks `facing` at you. */
export function opposite(facing: Direction): Direction {
  return OPPOSITE[facing];
}

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function isDirection(value: string): value is Direction {
  return Object.hasOwn(STEP, value);
}

/** Where the player and the shiki stand after walking through a door. */
export interface Arrival {
  readonly player: TilePoint;
  readonly shiki: TilePoint;
}

/**
 * The player stands on the spawn; the shiki one tile behind, as if it
 * came through the door just after. If that tile is blocked, under the player.
 */
export function arrival(spawn: Spawn, isBlocked: (x: number, y: number) => boolean): Arrival {
  const { tile, facing } = spawn;
  const step = STEP[facing];
  const behind = { x: tile.x - step.x, y: tile.y - step.y };
  return {
    player: { ...tile },
    shiki: isBlocked(behind.x, behind.y) ? { ...tile } : behind,
  };
}

/** The door on a tile, or null. */
export function doorAt(doors: readonly Door[], tile: TilePoint): Door | null {
  return doors.find((door) => inArea(door.area, tile)) ?? null;
}

/**
 * Named places of a Tiled object layer (the ceremony's acts, the rival's
 * path): a point covers its tile, a rectangle every tile under it.
 */
export function parseMarks(objects: readonly unknown[], tileSize: number): Map<string, TileArea> {
  const marks = new Map<string, TileArea>();
  for (const raw of objects) {
    const object = raw as TiledObject;
    const name = typeof object.name === 'string' ? object.name : '';
    if (name === '') throw new Error('A mark has no name');
    if (marks.has(name)) throw new Error(`Two marks are named "${name}"`);
    marks.set(name, areaOf(object, tileSize));
  }
  return marks;
}

/** True if the tile lies inside the area. */
export function inArea(area: TileArea, tile: TilePoint): boolean {
  return (
    tile.x >= area.x &&
    tile.x < area.x + area.width &&
    tile.y >= area.y &&
    tile.y < area.y + area.height
  );
}

/** Every tile of an area, row by row. */
export function tilesOf(area: TileArea): TilePoint[] {
  return Array.from({ length: area.width * area.height }, (_, i) => ({
    x: area.x + (i % area.width),
    y: area.y + Math.floor(i / area.width),
  }));
}

/** The tiles a Tiled rectangle or tile object covers; at least one. */
function areaOf(object: TiledObject, tileSize: number): TileArea {
  const { x, y } = positionOf(object);
  const width = typeof object.width === 'number' ? object.width : 0;
  const height = typeof object.height === 'number' ? object.height : 0;
  const top = object.gid === undefined ? y : y - height;
  const left = Math.floor(x / tileSize);
  const up = Math.floor(top / tileSize);
  return {
    x: left,
    y: up,
    width: Math.max(1, Math.ceil((x + width) / tileSize) - left),
    height: Math.max(1, Math.ceil((top + height) / tileSize) - up),
  };
}

function positionOf(object: TiledObject): TilePoint {
  if (typeof object.x !== 'number' || typeof object.y !== 'number') {
    throw new Error(`Tiled object "${String(object.name)}" has no position`);
  }
  return { x: object.x, y: object.y };
}

function tileOf(object: TiledObject, tileSize: number): TilePoint {
  const { x, y } = positionOf(object);
  return { x: Math.floor(x / tileSize), y: Math.floor(y / tileSize) };
}

/** A custom property, as Tiled exports them: `[{ name, type, value }]`. */
function stringProperty(object: TiledObject, name: string): string | null {
  if (!Array.isArray(object.properties)) return null;
  const property: unknown = object.properties.find(
    (p: unknown) => (p as { name?: unknown }).name === name,
  );
  const value = (property as { value?: unknown } | undefined)?.value;
  return typeof value === 'string' ? value : null;
}
