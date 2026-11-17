import { CODE_TILESET } from './codePatch';
import houseUrl from './house.tmj?url';
import outdoorUrl from './outdoor.tmj?url';

/** A zone of the world: one Tiled map and the tilesets it draws with. */
export interface ZoneDef {
  /** URL of the Tiled map; the file is `data/maps/<zone key>.tmj`. */
  readonly map: string;
  /** Tileset names in the map; each is served from `tilesetUrl(name)`. */
  readonly tilesets: readonly string[];
  /** Outdoors, the day cycle lights the zone and lanterns burn at night; indoors stays lit. */
  readonly outdoors: boolean;
  /**
   * Names in the map's `spawns` layer: a save may only name one of these.
   * Checked against the map file by the tests.
   */
  readonly spawns: readonly string[];
}

export const ZONES = {
  outdoor: {
    map: outdoorUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-house', 'tileset-camp', 'tileset-code'],
    outdoors: true,
    spawns: ['player', 'familiar', 'house-door'],
  },
  house: {
    map: houseUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house'],
    outdoors: false,
    spawns: ['entrance'],
  },
} as const satisfies Record<string, ZoneDef>;

/** Tilesets drawn in code (`bun run tiles:gen`, src/core/art/tiles.ts); the rest are Ninja Adventure. */
const CODE_TILESETS: ReadonlySet<string> = new Set([CODE_TILESET]);

/** Where a tileset image is served, relative to the site root. */
export function tilesetUrl(name: string): string {
  return `assets/${CODE_TILESETS.has(name) ? 'gen' : 'ninja'}/${name}.png`;
}

/** True if `spawn` is a spawn point of `zone`'s map. */
export function hasSpawn(zone: ZoneKey, spawn: string): boolean {
  return (ZONES[zone].spawns as readonly string[]).includes(spawn);
}

export type ZoneKey = keyof typeof ZONES;

export function isZoneKey(value: string): value is ZoneKey {
  return Object.hasOwn(ZONES, value);
}

/** Where a new game starts: zone and spawn point name. */
export const START = { zone: 'outdoor', spawn: 'player' } as const satisfies {
  zone: ZoneKey;
  spawn: string;
};
