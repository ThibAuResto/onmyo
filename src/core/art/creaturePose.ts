/**
 * What the drawings of the creatures share: how each row of their sheet
 * (data/gait.ts) holds the body. 0 to 3 walk; the rest is at rest.
 */
import { CREATURE_REST, CREATURE_RISE } from '../../../data/gait';
import { ART_PALETTE as P } from '../../../data/palette';
import { parseHex } from './pixels';
import type { Sculpt } from './sculpt';

export type View = 'down' | 'up' | 'side';
/** Draws one frame. `step` is the row of the sheet; `s` is a blank frame. */
export type Painter = (s: Sculpt, view: View, step: number) => void;

export const INK = parseHex(P.ink);
export const BLINK = CREATURE_REST.blink;

export const at = (list: readonly number[], step: number): number => list[step] ?? 0;
/** What goes round as it walks and goes on at rest. */
export const loop = (list: readonly number[], step: number): number => at(list, step % list.length);

/** Which foot is forward: none at rest. */
export const FOOT = [0, 1, 0, -1] as const;
/** At rest, what moves on its own, one way then the other: a tail, leaves, a flame. */
export const swayOf = (step: number): number => (step < CREATURE_REST.first ? 0 : loop(FOOT, step));
/** How high the body is; at rest only, for those whose walk does not hop. */
export const riseOf = (step: number): number => at(CREATURE_RISE, step);
export const breathOf = (step: number): number => (step < CREATURE_REST.first ? 0 : riseOf(step));
