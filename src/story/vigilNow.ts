import type { StepId } from '../../data/story';
import type { SheetKey } from '../../data/characters';
import { SPECIES, type SpeciesId } from '../../data/combat/creatures';
import type { ZoneKey } from '../../data/maps/zones';
import { ECHOES, NIGHTS, POSTS, type EchoDef, type NightDef } from '../../data/vigil';
import { VIGIL_NIGHTS, VIGIL_STEPS } from '../../data/year6';
import type { CaptureMethod } from '../core/combat/model';
import { mayWatch, POST_IDS, type PostId } from '../core/vigil/vigil';
import type { Progress } from '../progress/installProgress';
import type { TileArea } from '../core/world/zone';
import { hasCaught, keptNow, stepOf, type StoryNpc } from './storyNow';

/** Who stands at a post now, and the creature that fights there beside the team. */
export interface Watch {
  /** The player's own, by its place in the bonds; null for someone of the school, with theirs. */
  readonly bond: number | null;
  readonly sheet: SheetKey;
  readonly species: SpeciesId;
  readonly method: CaptureMethod;
  readonly dark?: true;
}

/** Which night the story is at, the first being 0, or null by day. */
export function nightNow(progress: Progress): number | null {
  const step = stepOf(progress);
  const night = VIGIL_NIGHTS.findIndex((steps) => Object.values(steps).some((id) => id === step));
  return night < 0 ? null : night;
}

/** The step when that post is walked to tonight. */
const stepAt = (post: PostId, progress: Progress): StepId | undefined =>
  VIGIL_NIGHTS[nightNow(progress) ?? -1]?.[post];

/** What comes at that post tonight, or null if nothing does. */
export function assaultAt(post: PostId, progress: Progress): NightDef | null {
  const night: Readonly<Partial<Record<PostId, NightDef>>> = NIGHTS[nightNow(progress) ?? -1] ?? {};
  return night[post] ?? null;
}

/** A year past answers at a post, if its climax ever ended. */
export function echoOf({ echo }: NightDef, progress: Progress): EchoDef | null {
  const ending = echo === undefined ? null : progress.endingOf(echo);
  if (echo === undefined || ending === null) return null;
  const answer: EchoDef = ECHOES[echo][ending];
  const { one, yours = answer.says } = answer;
  return one !== undefined && hasCaught(one, progress) ? { ...answer, says: yours } : answer;
}

/** The post is the last of its night: it is morning after it. */
export function endsNight(post: PostId, progress: Progress): boolean {
  const night = VIGIL_NIGHTS[nightNow(progress) ?? -1];
  return night !== undefined && Object.keys(night).at(-1) === post;
}

/** Someone of the school holds the post when none of the player's does, or once it has done its part. */
export function watchAt(post: PostId, progress: Progress): Watch {
  const bond = progress.vigil.posts[post];
  const own = bond === null ? undefined : progress.bonds[bond];
  if (bond !== null && own !== undefined && mayWatch(progress.vigil, bond)) {
    const { species, method, dark } = own;
    return {
      bond,
      sheet: SPECIES[species].sheet,
      species,
      method,
      ...(dark === true ? { dark } : {}),
    };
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
    // Its hour has come, and nothing does: the post is given up.
    if (stepAt(id, progress) === step && assaultAt(id, progress) === null) return [];
    const { sheet, dark } = watchAt(id, progress);
    const tile = { x: place.x, y: place.y };
    return [
      { name, tile, facing, sheet, dialogue: 'y6Watches', ...(dark === true ? { dark } : {}) },
    ];
  });
}
