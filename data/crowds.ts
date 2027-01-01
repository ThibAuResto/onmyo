import type { Direction } from '../src/core/movement/Walker';
import type { ZoneKey } from './maps/zones';
import type { StoryEnding } from '../src/core/combat/model';
import type { BeatId, StepId } from './story';

/**
 * The creatures one sees by the hundred (docs/year-5.md, ADR 0016): never
 * characters, only still images out of a single one, drawn by
 * `bun run creatures:gen` (src/core/art/crowd.ts). A row each, in this order.
 */
export const CROWD_KINDS = [
  'hayute',
  'iwabe',
  'tadoro',
  'teruga',
  'tsuzumo',
  'okuro',
  'isabi',
  'tsuyuma',
  'hamatsu',
  'taruhi',
  'obiko',
  'yudaki',
] as const;
export type CrowdKind = (typeof CROWD_KINDS)[number];

/** People stand among them from year 7 on (docs/year-7.md, step 3): their rows come after the creatures', as in `FOLK` (data/people.ts). */
export const CROWD_FOLK = 8;

/** Its image: a row for each kind, and in it, for each way they face, the four rows of a walk then two of the bound. */
export const CROWD_SHEET = {
  url: 'assets/gen/crowd.png',
  size: 64,
  ways: ['down', 'left', 'right', 'up'],
  walk: 4,
  /** Brown petals on their back, or so long there that moss has grown. */
  bound: ['petals', 'moss'],
} as const satisfies { ways: readonly Direction[]; [key: string]: unknown };

/** Hundreds of creatures over a zone during some steps. */
export interface CrowdDef {
  readonly zone: ZoneKey;
  readonly steps: readonly StepId[];
  /** Only if the last climax ended so. */
  readonly ending?: StoryEnding;
  /** Only until this is past. */
  readonly until?: BeatId;
  /** Where they are: rectangles of the map's `story` layer. */
  readonly areas: readonly string[];
  /** Which way they all look. */
  readonly facing: Direction;
  /**
   * `ranks`: one on every free tile, bound, still, and in the way.
   * `parts`: the same, but they step aside for whoever walks among them, and turn to them.
   * `march`: that many, at a slow step, over and over from one end of the area to the other.
   */
  readonly mood: 'ranks' | 'parts' | { readonly march: number };
  /** People too, about one in two. */
  readonly folk?: true;
  /** Those who stand by themselves, on a tile named in the `story` layer: a scene can untie them. */
  readonly apart?: readonly { readonly area: string; readonly kind: CrowdKind }[];
}

/** The step of those who march: all on the same foot, without a sound. */
export const MARCH = {
  /** In px per second. */
  speed: 26,
  /** How long each of the four rows of the walk lasts. */
  rowMs: 220,
  /** Px between a rank and the next, and between two shoulders. */
  rank: 24,
  lane: 22,
} as const;

/** How they step aside (docs/year-7.md, step 8): one goes slowly, brushing past their shoulders. */
export const PARTS = {
  /** From how near, and how far aside at most, in px. */
  reach: 62,
  aside: 30,
  /** How fast they get there, and back: a share of the way each second. */
  ease: 5,
  /** Whoever walks among them goes at this share of their pace, and never runs. */
  pace: 0.72,
} as const;
