import type { Direction } from '../src/core/movement/Walker';
import { ART_PALETTE as P } from './palette';

/** Toki's fire, moved in a pot (docs/year-4.md, step 5): what is seen of it in her hands. */
export const EMBERS = {
  /** From the middle of whoever carries it, in px; behind them as they walk away. */
  held: {
    down: { x: 0, y: 10, over: true },
    up: { x: 0, y: 4, over: false },
    left: { x: -10, y: 9, over: true },
    right: { x: 10, y: 9, over: true },
  } satisfies Readonly<Record<Direction, { x: number; y: number; over: boolean }>>,
  pot: { width: 14, height: 9, dark: P.ink, clay: P.stone[1], lip: P.stone[2] },
  coals: [P.autumn[2], P.autumn[3], P.autumn[4]],
  /** Rings of warm light, from the widest: radius in px, alpha. */
  glow: {
    tone: P.autumn[3],
    rings: [
      [46, 0.07],
      [32, 0.09],
      [19, 0.13],
    ],
  },
  /** How often the coals change, in ms. */
  flickerMs: 160,
} as const;
