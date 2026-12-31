import type { SheetKey } from '../../data/characters';
import { SPECIES, type SpeciesId } from '../../data/combat/creatures';
import type { ZoneKey } from '../../data/maps/zones';
import { POSTS } from '../../data/vigil';
import { VIGIL_STEPS } from '../../data/year6';
import type { CaptureMethod } from '../core/combat/model';
import { mayWatch, POST_IDS, type PostId } from '../core/vigil/vigil';
import type { Progress } from '../progress/installProgress';
import type { TileArea } from '../core/world/zone';
import { keptNow, stepOf, type StoryNpc } from './storyNow';

/** Who stands at a post now, and the creature that fights there beside the team. */
export interface Watch {
  /** The player's own, by its place in the bonds; null for someone of the school, with theirs. */
  readonly bond: number | null;
  readonly sheet: SheetKey;
  readonly species: SpeciesId;
  readonly method: CaptureMethod;
}

/** Someone of the school holds the post when none of the player's does, or once it has done its part. */
export function watchAt(post: PostId, progress: Progress): Watch {
  const bond = progress.vigil.posts[post];
  const own = bond === null ? undefined : progress.bonds[bond];
  if (bond !== null && own !== undefined && mayWatch(progress.vigil, bond)) {
    const { species, method } = own;
    return { bond, sheet: SPECIES[species].sheet, species, method };
  }
  const { sheet, species, method } = POSTS[post].holder;
  return {
    bond: null,
    sheet: keptNow(sheet, progress),
    species,
    method: keptNow(method, progress),
  };
}

/** Who holds the posts of the zone tonight (data/vigil.ts): a creature of the player's, or someone of the school. */
export function watchIn(
  zone: ZoneKey,
  places: ReadonlyMap<string, TileArea>,
  progress: Progress,
): StoryNpc[] {
  const step = stepOf(progress);
  if (step === null || !VIGIL_STEPS.has(step)) return [];
  return POST_IDS.flatMap((id) => {
    const { zone: at, npc: name, point, facing } = POSTS[id];
    const place = places.get(point);
    if (at !== zone || place === undefined) return [];
    const { sheet } = watchAt(id, progress);
    return [{ name, tile: { x: place.x, y: place.y }, facing, sheet, dialogue: 'y6Watches' }];
  });
}
