import { CODE_TILESET } from './codePatch';
import classroomUrl from './classroom.tmj?url';
import hallUrl from './hall.tmj?url';
import houseUrl from './house.tmj?url';
import outdoorUrl from './outdoor.tmj?url';
import portUrl from './port.tmj?url';
import shrineUrl from './shrine.tmj?url';
import summerUrl from './summer.tmj?url';
import woodsUrl from './woods.tmj?url';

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
  /** Outdoors, an hour the zone keeps whatever the clock says (the ceremony's night). */
  readonly fixedHour?: number;
}

export const ZONES = {
  /** The academy's grounds. */
  outdoor: {
    map: outdoorUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-house', 'tileset-camp', 'tileset-code'],
    outdoors: true,
    spawns: [
      'player',
      'shiki',
      'house-door',
      'hall-door',
      'classroom-door',
      'shrine-path',
      'woods-gate',
    ],
  },
  /** The woods south of the academy: year 1's wild creatures live there, all of rank 1 (#113). */
  woods: {
    map: woodsUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-house', 'tileset-camp'],
    outdoors: true,
    spawns: ['academy'],
  },
  /** The port, south of the island: a new game lands there, at dusk (docs/story.md, #220). */
  port: {
    map: portUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-house', 'tileset-code'],
    outdoors: true,
    spawns: ['pier'],
    fixedHour: 19,
  },
  /** The school's shrine, where the ceremony takes place (docs/ceremony.md). */
  shrine: {
    map: shrineUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-code'],
    outdoors: true,
    spawns: ['player'],
    // The night of the arrival, under a rising moon.
    fixedHour: 21.5,
  },
  /** The dormitory. Its key stays from when it was the only house: saves name it. */
  house: {
    map: houseUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house', 'tileset-camp'],
    outdoors: false,
    spawns: ['entrance', 'bed'],
  },
  /** The great hall: meals, the houses' banners and the sealed door (docs/story.md). */
  hall: {
    map: hallUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house', 'tileset-camp'],
    outdoors: false,
    spawns: ['entrance'],
  },
  classroom: {
    map: classroomUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house', 'tileset-camp'],
    outdoors: false,
    spawns: ['entrance'],
  },
  /**
   * Provisional start of year 2, after year 1's exam (docs/story.md, #118): a
   * closed room, no way out, so year 1 can ship on its own.
   */
  summer: {
    map: summerUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house'],
    outdoors: false,
    spawns: ['arrival'],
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

/** Where a new game starts: off the boat. The ceremony comes that same night. */
export const START = { zone: 'port', spawn: 'pier' } as const satisfies {
  zone: ZoneKey;
  spawn: string;
};
