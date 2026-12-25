import atlasJson from '../../data/maps/scenery.json';
import { LANTERN_DEFAULTS } from '../../data/lighting';
import { PLANS } from '../../data/maps/plans';
import { PROPS, type FireLook, type PropDef } from '../../data/maps/props';
import type { ZoneKey } from '../../data/maps/zones';
import { wornIn } from '../../data/seasons';
import { layOut, type AtlasFrame, type Plan, type Scenery } from '../core/world/scenery';
import type { Progress } from '../progress/installProgress';
import { decorIn, putAwayIn, seasonNow } from './storyNow';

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

/** The zone's plan, dressed for this moment of the story. */
export function layZone(zone: ZoneKey, progress: Progress): Scenery {
  return layOut(
    { ...PLANS[zone], props: propsNow(zone, progress) },
    ATLAS,
    LANTERN_DEFAULTS,
    wornIn(zone, seasonNow(progress)),
  );
}
