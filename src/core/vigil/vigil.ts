import type { CaptureMethod } from '../combat/model';

/** The posts, side by side: whoever stands at one may run to the next. */
export const POST_IDS = ['gate', 'wall', 'strand'] as const;
export type PostId = (typeof POST_IDS)[number];

/** The nights of year 6 (docs/year-6.md): who watches where, by their place in the bonds. */
export interface Vigil {
  /** The bond that stands there, or null: someone of the school does. */
  readonly posts: Readonly<Record<PostId, number | null>>;
  /** Those who acted last night, or have tonight: they rest the day after. */
  readonly tired: readonly number[];
  /** How many posts gave, all nights together: the ranks are that much closer. */
  readonly lost: number;
}

export const NO_VIGIL: Vigil = {
  posts: { gate: null, wall: null, strand: null },
  tired: [],
  lost: 0,
};

/** Every bond at a post tonight. */
export const watching = ({ posts }: Vigil): number[] => POST_IDS.flatMap((id) => posts[id] ?? []);

export const mayWatch = ({ tired }: Vigil, bond: number): boolean => !tired.includes(bond);

/**
 * Sends a bond to a post; null leaves it to the school. From another post, the two
 * change places (#537): whoever stood there goes to the one it leaves.
 */
export function placed(vigil: Vigil, post: PostId, bond: number | null): Vigil {
  if (bond !== null && !mayWatch(vigil, bond)) throw new Error(`Bond ${bond} rests`);
  const kept = (id: PostId): number | null => {
    const own = vigil.posts[id];
    return own !== null && own === bond ? vigil.posts[post] : own;
  };
  const posts = { gate: kept('gate'), wall: kept('wall'), strand: kept('strand'), [post]: bond };
  return { ...vigil, posts };
}

/** Night falls: those who rested are fresh again. */
export const dusk = (vigil: Vigil): Vigil => ({ ...vigil, tired: [] });

/** Morning: nobody stands at a post any more. */
export const dawn = (vigil: Vigil): Vigil => ({ ...vigil, posts: NO_VIGIL.posts });

/** That one has done its part, until tomorrow night. */
export const spent = (vigil: Vigil, bond: number): Vigil =>
  vigil.tired.includes(bond) ? vigil : { ...vigil, tired: [...vigil.tired, bond] };

/**
 * What becomes of a post when its fight is lost. Bound, its own does not move: it `stays`.
 * Tamed, one from a post next to it `comes`. Else it `gives`.
 */
export type Fall =
  { readonly how: 'stays' | 'comes'; readonly who: number } | { readonly how: 'gives' };

export function falls(
  vigil: Vigil,
  post: PostId,
  methodOf: (bond: number) => CaptureMethod | undefined,
): Fall {
  const at = POST_IDS.indexOf(post);
  const fresh = (id: PostId | undefined, method: CaptureMethod): number | null => {
    const bond = id === undefined ? null : vigil.posts[id];
    return bond !== null && mayWatch(vigil, bond) && methodOf(bond) === method ? bond : null;
  };
  const own = fresh(post, 'bind');
  if (own !== null) return { how: 'stays', who: own };
  const friend = fresh(POST_IDS[at - 1], 'tame') ?? fresh(POST_IDS[at + 1], 'tame');
  return friend === null ? { how: 'gives' } : { how: 'comes', who: friend };
}

/** The nights after it: whoever held it is tired, or the ranks are closer. */
export const fallen = (vigil: Vigil, fall: Fall): Vigil =>
  fall.how === 'gives' ? { ...vigil, lost: vigil.lost + 1 } : spent(vigil, fall.who);
