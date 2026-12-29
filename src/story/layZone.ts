import atlasJson from '../../data/maps/scenery.json';
import { TYPE_CHART } from '../../data/combat/types';
import { HOUSE_IDS, HOUSE_TYPES } from '../../data/houses';
import { HOUSE_LANTERNS, LANTERN_DEFAULTS } from '../../data/lighting';
import { PLANS } from '../../data/maps/plans';
import { PROPS, type FireLook, type PropDef } from '../../data/maps/props';
import type { ZoneKey } from '../../data/maps/zones';
import { wornIn } from '../../data/seasons';
import { rivalHouse } from '../core/ceremony/ceremony';
import { layOut, propId, type AtlasFrame, type Plan, type Scenery } from '../core/world/scenery';
import type { Progress } from '../progress/installProgress';
import { decorIn, hasTurned, putAwayIn, seasonNow } from './storyNow';

/** Every drawing of the scenery's atlas, by name. */
export const ATLAS: Readonly<Record<string, AtlasFrame>> = atlasJson;

function propsNow(zone: ZoneKey, progress: Progress): Plan['props'] {
  const away = putAwayIn(zone, progress);
  const own = PLANS[zone].props.filter(([key]) => !away.includes(key));
  return [...own, ...decorIn(zone, progress)];
}

/** How the fires of the zone burn at this moment: what has to be loaded for them. */
export function firesIn(zone: ZoneKey, progress: Progress): readonly FireLook[] {
  const looks = propsNow(zone, progress).flatMap(([key]) => {
    const { fire }: PropDef = PROPS[key];
    return fire === undefined ? [] : [fire.look ?? 'fire'];
  });
  return [...new Set(looks)];
}

/**
 * The lanterns gone out for good, by `propId`: those of the rival's house. The school's
 * three houses keep its stone lanterns in turn, in the order they stand.
 */
export function lanternsOut(zone: ZoneKey, progress: Progress): ReadonlySet<string> {
  const { house } = progress;
  if (!hasTurned(progress) || house === null || !HOUSE_LANTERNS.zones.includes(zone)) {
    return new Set();
  }
  const dead = HOUSE_IDS.indexOf(rivalHouse(house, HOUSE_TYPES, TYPE_CHART));
  return new Set(
    PLANS[zone].props
      .filter(([key]) => key === HOUSE_LANTERNS.prop)
      .filter((_, i) => i % HOUSE_IDS.length === dead)
      .map((prop) => propId(...prop)),
  );
}

/** The zone's plan, dressed for this moment of the story. */
export function layZone(zone: ZoneKey, progress: Progress): Scenery {
  return layOut(
    { ...PLANS[zone], props: propsNow(zone, progress) },
    ATLAS,
    LANTERN_DEFAULTS,
    wornIn(zone, seasonNow(progress)),
    lanternsOut(zone, progress),
  );
}
