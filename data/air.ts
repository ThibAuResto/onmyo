import type { ZoneKey } from './maps/zones';
import { ART_PALETTE as P } from './palette';
import type { Season } from './seasons';

/** What drifts over the maps with the wind (#326): cherry petals, autumn leaves. */
export interface DriftDef {
  /** How many over the view, how fast they fall and are carried aside, in px per second. */
  readonly count: number;
  readonly fall: readonly [slowest: number, fastest: number];
  readonly wind: number;
  /** How far each swings, in px, and in how long. */
  readonly sway: number;
  readonly swayMs: number;
  /** It turns over by one drawing in that long. */
  readonly turnMs: number;
  /** Its drawings as it tumbles: a letter a pixel, a dot for none. */
  readonly turns: readonly (readonly string[])[];
  /** The letters' colours: a set each, by turns. */
  readonly colors: readonly Readonly<Record<string, string>>[];
}

const PETALS: DriftDef = {
  count: 26,
  fall: [14, 26],
  wind: 12,
  sway: 14,
  swayMs: 3600,
  turnMs: 260,
  turns: [
    ['..aa.', '.abbb', 'abbbc', '.bcc.'],
    ['.aab.', 'abbbc', '..cc.'],
    ['..a', '.ab', 'abb', 'bbc', '.c.'],
    ['.aa..', 'abbb.', '.cbbc'],
  ],
  colors: [
    { a: P.blossom[4], b: P.blossom[3], c: P.blossom[1] },
    { a: P.blossom[3], b: P.blossom[2], c: P.blossom[1] },
  ],
};

/** The last ones, brown and heavy with rain. */
const WITHERED: DriftDef = {
  ...PETALS,
  count: 9,
  fall: [26, 40],
  wind: 5,
  sway: 7,
  colors: [
    { a: P.withered[4], b: P.withered[3], c: P.withered[1] },
    { a: P.withered[3], b: P.withered[2], c: P.withered[0] },
  ],
};

const LEAVES: DriftDef = {
  count: 22,
  fall: [16, 30],
  wind: 16,
  sway: 20,
  swayMs: 3000,
  turnMs: 220,
  turns: [
    ['...a...', '.a.b.a.', '.bbbbb.', 'abbcbba', '..bcb..', '.b.c.b.', '...c...'],
    ['...a..', '.a.ba.', '.bbbb.', 'abcbba', '..cb..', '..c...'],
    ['..a..', '.ab..', '.bba.', 'abcb.', '.bc..', '..c..'],
    ['....a.', '.a.bba', '.bbcb.', 'abcbb.', '.cb...', 'c.....'],
  ],
  colors: [
    { a: P.autumn[3], b: P.autumn[2], c: P.autumn[0] },
    { a: P.autumn[2], b: P.autumn[1], c: P.autumn[0] },
    { a: P.ginkgo[4], b: P.ginkgo[2], c: P.ginkgo[0] },
  ],
};

export const DRIFTS: Readonly<Partial<Record<Season, DriftDef>>> = {
  spring: PETALS,
  lateSpring: WITHERED,
  autumn: LEAVES,
};

/** Fireflies, on the nights of the first year and of the summer: points, far smaller than a Teruga. */
export const FIREFLIES = {
  seasons: ['spring', 'summer'] as readonly Season[],
  zones: ['outdoor', 'woods', 'shrine'] as readonly ZoneKey[],
  count: 22,
  /** How far each wanders round its spot, in px, and in how long. */
  roam: 34,
  roamMs: 11_000,
  /** One light every so long: it comes up fast, and dies slowly. */
  everyMs: 4200,
  core: P.white,
  glow: P.green[4],
} as const;
