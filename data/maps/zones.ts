import houseUrl from './house.tmj?url';
import outdoorUrl from './outdoor.tmj?url';

/** A zone of the world: one Tiled map and the tilesets it draws with. */
export interface ZoneDef {
  /** URL of the Tiled map; the file is `data/maps/<zone key>.tmj`. */
  readonly map: string;
  /** Tileset names in the map; each is `public/assets/ninja/<name>.png`. */
  readonly tilesets: readonly string[];
  /** Outdoors, the day cycle lights the zone and lanterns burn at night; indoors stays lit. */
  readonly outdoors: boolean;
}

export const ZONES = {
  outdoor: {
    map: outdoorUrl,
    tilesets: ['tileset-floor', 'tileset-nature', 'tileset-house', 'tileset-camp'],
    outdoors: true,
  },
  house: {
    map: houseUrl,
    tilesets: ['interior-floor', 'interior-wall', 'tileset-house'],
    outdoors: false,
  },
} as const satisfies Record<string, ZoneDef>;

export type ZoneKey = keyof typeof ZONES;

export function isZoneKey(value: string): value is ZoneKey {
  return Object.hasOwn(ZONES, value);
}

/** Where a new game starts: zone and spawn point name. */
export const START = { zone: 'outdoor', spawn: 'player' } as const satisfies {
  zone: ZoneKey;
  spawn: string;
};
