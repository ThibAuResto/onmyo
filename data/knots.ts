import type { SfxId } from './audio/sfx';

/** Hodoki (docs/spells.md): a knot comes loose loop after loop, in its own order. How it shows over the knot. */
export const KNOT = {
  /** How many loops an ordinary knot has. */
  loops: 4,
  /** The paper it is drawn on: each loop in a square, in px. */
  cell: 22,
  gap: 3,
  pad: 5,
  /** Between the paper and the knot under it. */
  above: 50,
  /** Pulled the wrong way, it tightens: the paper shakes. */
  shakeMs: 320,
  shakePx: 4,
  /** Nothing is read meanwhile. */
  tightMs: 380,
  /** The last loop is seen to come loose. */
  openMs: 420,
  sounds: { loosens: 'page', tightens: 'bindFails', opens: 'light' },
} as const satisfies {
  readonly sounds: Readonly<Record<'loosens' | 'tightens' | 'opens', SfxId>>;
  readonly [key: string]: unknown;
};
