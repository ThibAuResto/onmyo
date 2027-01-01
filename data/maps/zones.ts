import classroomUrl from './classroom.tmj?url';
import coastUrl from './coast.tmj?url';
import dreamUrl from './dream.tmj?url';
import fieldsUrl from './fields.tmj?url';
import hearthUrl from './hearth.tmj?url';
import hallUrl from './hall.tmj?url';
import houseUrl from './house.tmj?url';
import oldPathUrl from './oldPath.tmj?url';
import outdoorUrl from './outdoor.tmj?url';
import passUrl from './pass.tmj?url';
import portUrl from './port.tmj?url';
import shrineUrl from './shrine.tmj?url';
import farRoomUrl from './farRoom.tmj?url';
import kitchenUrl from './kitchen.tmj?url';
import libraryUrl from './library.tmj?url';
import officeUrl from './office.tmj?url';
import withinUrl from './within.tmj?url';
import whiteHillUrl from './whiteHill.tmj?url';
import thresholdUrl from './threshold.tmj?url';
import tokiHouseUrl from './tokiHouse.tmj?url';
import seabedUrl from './seabed.tmj?url';
import strandUrl from './strand.tmj?url';
import valleyUrl from './valley.tmj?url';
import villageUrl from './village.tmj?url';
import woodsUrl from './woods.tmj?url';
import { ART_PALETTE as P } from '../palette';
import type { TrackId } from '../music/tracks';

/** A zone of the world: what happens where is in its Tiled map; what it looks like, in plans.ts. */
export interface ZoneDef {
  /** The first school year one may stand there, if not the first: a save of an earlier year cannot (#590). */
  readonly since?: number;
  /** URL of the Tiled map; the file is `data/maps/<zone key>.tmj`. */
  readonly map: string;
  /** Outdoors, the day cycle lights the zone and lanterns burn at night; indoors stays lit. */
  readonly outdoors: boolean;
  /**
   * Names in the map's `spawns` layer: a save may only name one of these.
   * Checked against the map file by the tests.
   */
  readonly spawns: readonly string[];
  /** Outdoors, an hour the zone keeps whatever the clock says (the ceremony's night). */
  readonly fixedHour?: number;
  /** The player is their shiki there, alone (data/dream.ts): no spell, and nobody behind. */
  readonly asShiki?: true;
  /** Indoors, what is left of the light there, at any hour. */
  readonly dark?: string;
  /** Its track by day, if not the school's. */
  readonly music?: TrackId;
}

export const ZONES = {
  /** The academy's grounds. */
  outdoor: {
    map: outdoorUrl,
    outdoors: true,
    spawns: [
      'player',
      'shiki',
      'house-door',
      'hall-door',
      'classroom-door',
      'shrine-path',
      'woods-gate',
      'fields-path',
      'pass-path',
      'valley-path',
      'gate-down',
      'parade',
      'keeper-after',
      'port-path',
      'port-road',
    ],
  },
  /** The woods south of the academy: year 1's wild creatures live there, all of rank 1 (#113). */
  woods: {
    map: woodsUrl,
    outdoors: true,
    music: 'woods',
    spawns: ['academy', 'coast'],
  },
  /** The coast of Asanagi, past the woods: wild creatures of rank 3 (docs/year-3.md). */
  coast: {
    since: 3,
    map: coastUrl,
    outdoors: true,
    music: 'coast',
    spawns: ['woods', 'village', 'strand'],
  },
  /** What the great tide leaves bare off the coast: one night a year, and never by day. */
  strand: {
    since: 3,
    map: strandUrl,
    outdoors: true,
    music: 'night',
    spawns: ['coast', 'midway', 'shinro'],
    fixedHour: 23,
  },
  /** The bottom of the sea, south of the port: wild creatures of rank 6, and an islet past the crack (docs/year-6.md). */
  seabed: {
    since: 6,
    map: seabedUrl,
    outdoors: true,
    music: 'coast',
    spawns: ['port', 'crack', 'islet', 'asanagi'],
  },
  /** The house on the islet, where the one who said no lived to the end (docs/year-6.md, step 11). */
  farRoom: {
    since: 6,
    map: farRoomUrl,
    outdoors: false,
    spawns: ['entrance'],
  },
  /** The hill of the academy as the shiki dreams it, before the school (docs/year-4.md). */
  dream: {
    since: 4,
    map: dreamUrl,
    outdoors: true,
    asShiki: true,
    music: 'dream',
    spawns: ['foot'],
    fixedHour: 23,
  },
  /** The pass, north of the school, and its frozen lake: wild creatures of rank 4 (docs/year-4.md). */
  pass: {
    since: 4,
    map: passUrl,
    outdoors: true,
    music: 'pass',
    spawns: ['academy', 'shore', 'ice'],
  },
  /** The cherry valley, east of the school: wild creatures of rank 5 (docs/year-5.md). What is heard there: data/valley.ts. */
  valley: {
    since: 5,
    map: valleyUrl,
    outdoors: true,
    music: 'valley',
    spawns: ['academy', 'rope', 'glade'],
  },
  /** The village of Asanagi, where Ren is from, round the fire his grandmother keeps. */
  village: {
    since: 3,
    map: villageUrl,
    outdoors: true,
    music: 'coast',
    spawns: ['coast', 'square', 'toki-door', 'fire', 'course', 'circle', 'shore'],
  },
  /** Toki's house. */
  tokiHouse: {
    since: 3,
    map: tokiHouseUrl,
    outdoors: false,
    spawns: ['entrance', 'bed'],
  },
  /** The rice fields west of the academy, from year 2 on: wild creatures of rank 2 (docs/year-2.md). */
  fields: {
    since: 2,
    map: fieldsUrl,
    outdoors: true,
    music: 'fields',
    spawns: ['academy', 'old-path', 'dyke'],
  },
  /** The old path into the hills, past the fields: shut but for the nights of year 2 (docs/year-2.md). */
  oldPath: {
    since: 2,
    map: oldPathUrl,
    outdoors: true,
    music: 'woods',
    spawns: ['fields', 'hearth'],
  },
  /** The old hearth, at the top of it: a hamlet in ruins. */
  hearth: {
    since: 2,
    map: hearthUrl,
    outdoors: true,
    music: 'woods',
    spawns: ['path', 'wolf'],
  },
  /** The port, south of the island: a new game lands there, at dusk (docs/story.md, #220). */
  port: {
    map: portUrl,
    outdoors: true,
    spawns: ['pier', 'quay', 'aground', 'shrine-path', 'seabed'],
    fixedHour: 19,
  },
  /** The school's shrine, where the ceremony takes place (docs/ceremony.md). */
  shrine: {
    map: shrineUrl,
    outdoors: true,
    // The port's path came out there once: saves from then still do.
    spawns: ['player', 'port-path'],
    // The night of the arrival, under a rising moon.
    fixedHour: 21.5,
  },
  /** The dormitory. Its key stays from when it was the only house: saves name it. */
  house: {
    map: houseUrl,
    outdoors: false,
    spawns: ['entrance', 'bed', 'kitchen-door'],
  },
  /** The kitchen, past the dormitory, and the library, past the classroom: only in year 7 (docs/year-7.md). */
  kitchen: {
    since: 7,
    map: kitchenUrl,
    outdoors: false,
    spawns: ['entrance'],
  },
  library: {
    since: 7,
    map: libraryUrl,
    outdoors: false,
    spawns: ['entrance'],
  },
  /** The director's office: only on the last morning of year 7. */
  office: {
    since: 7,
    map: officeUrl,
    outdoors: false,
    spawns: ['entrance'],
  },
  /** The foot of the stairs, behind the door of the great hall: the moon comes in from the hill. */
  threshold: {
    since: 7,
    map: thresholdUrl,
    outdoors: false,
    spawns: ['stairs', 'hill'],
    dark: P.indigo[3],
  },
  /** Behind the door: the hill she and the three dreamt up, and the moon shut in with her. */
  whiteHill: {
    since: 7,
    map: whiteHillUrl,
    outdoors: false,
    spawns: ['gate'],
  },
  /** The same, once the door is shut again and somebody has stayed. */
  within: {
    since: 7,
    map: withinUrl,
    outdoors: false,
    spawns: ['beside'],
    dark: P.indigo[2],
  },
  /** The great hall: meals, the houses' banners and the sealed door (docs/story.md). */
  hall: {
    map: hallUrl,
    outdoors: false,
    spawns: ['entrance', 'stairs'],
  },
  classroom: {
    map: classroomUrl,
    outdoors: false,
    spawns: ['entrance', 'library-door'],
  },
} as const satisfies Record<string, ZoneDef>;

/** True if `spawn` is a spawn point of `zone`'s map. */
export function hasSpawn(zone: ZoneKey, spawn: string): boolean {
  return (ZONES[zone].spawns as readonly string[]).includes(spawn);
}

export type ZoneKey = keyof typeof ZONES;

/** The first school year one may stand in that zone. */
export function zoneSince(zone: ZoneKey): number {
  const { since = 1 }: ZoneDef = ZONES[zone];
  return since;
}

export function isZoneKey(value: string): value is ZoneKey {
  return Object.hasOwn(ZONES, value);
}

/** Where a new game starts: off the boat. The ceremony comes that same night. */
export const START = { zone: 'port', spawn: 'pier' } as const satisfies {
  zone: ZoneKey;
  spawn: string;
};
