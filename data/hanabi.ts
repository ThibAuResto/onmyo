import { ART_PALETTE as P } from './palette';
import type { Hanabi } from '../src/core/world/hanabi';

const hex = (color: string): number => Number.parseInt(color.slice(1), 16);

/** The fireworks of the year's end party (#278): one shell now and then, over the roofs. */
export const HANABI = {
  shell: { riseMs: 650, bloomMs: 1500, climb: 90, rings: [8, 16, 24, 32], radius: 72, fall: 18 },
  /** Between two shells, in ms: at least, and at most. */
  everyMs: [700, 2000],
  /** Side of a spark, in px. */
  spark: 3,
  /** Colours from the heart out: the moon's gold, then each house's. */
  colors: [
    [hex(P.white), hex(P.gold[0]), hex(P.gold[1]), hex(P.gold[1])],
    [hex(P.gold[0]), hex(P.vermilion[3]), hex(P.vermilion[2]), hex(P.vermilion[2])],
    [hex(P.white), hex(P.water[2]), hex(P.water[1]), hex(P.water[1])],
    [hex(P.gold[0]), hex(P.green[4]), hex(P.green[3]), hex(P.green[3])],
    [hex(P.white), hex(P.blossom[2]), hex(P.blossom[1]), hex(P.blossom[1])],
  ],
} as const satisfies {
  shell: Hanabi;
  everyMs: readonly [number, number];
  spark: number;
  colors: readonly (readonly number[])[];
};
