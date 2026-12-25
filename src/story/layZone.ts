import atlasJson from '../../data/maps/scenery.json';
import { LANTERN_DEFAULTS } from '../../data/lighting';
import { PLANS } from '../../data/maps/plans';
import type { ZoneKey } from '../../data/maps/zones';
import { wornIn } from '../../data/seasons';
import { layOut, type AtlasFrame, type Scenery } from '../core/world/scenery';
import type { Progress } from '../progress/installProgress';
import { decorIn, seasonNow } from './storyNow';

/** Every drawing of the scenery's atlas, by name. */
export const ATLAS: Readonly<Record<string, AtlasFrame>> = atlasJson;

/** The zone's plan, dressed for this moment of the story. */
export function layZone(zone: ZoneKey, progress: Progress): Scenery {
  const plan = PLANS[zone];
  return layOut(
    { ...plan, props: [...plan.props, ...decorIn(zone, progress)] },
    ATLAS,
    LANTERN_DEFAULTS,
    wornIn(zone, seasonNow(progress)),
  );
}
