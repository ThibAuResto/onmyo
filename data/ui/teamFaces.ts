import type { SheetKey } from '../characters';

/** The middle of what a team cell shows of a creature, in the first frame of its sheet. */
export interface TeamFace {
  readonly x: number;
  readonly y: number;
  /** For the giants: their drawing in battle, this many times smaller, in place of their map sheet. */
  readonly shrunk?: number;
}

/**
 * How a team cell looks at a creature (#606), pixel for pixel. The small ones show whole, from the
 * middle of their frame; the larger ones, close up, by the head; the giants whole, shrunk.
 */
export const TEAM_FACES: Readonly<Partial<Record<SheetKey, TeamFace>>> = {
  kuromoya: { x: 32, y: 20 },
  okuro: { x: 32, y: 21 },
  taruhi: { x: 32, y: 21 },
  yudaki: { x: 32, y: 48 },
  shinro: { x: 64, y: 66, shrunk: 4 },
  yurazu: { x: 64, y: 72, shrunk: 4 },
  oboroga: { x: 32, y: 29 },
  madeka: { x: 32, y: 21 },
  sagibi: { x: 32, y: 29 },
  ikunagi: { x: 32, y: 33 },
  kiriami: { x: 32, y: 23 },
  shojime: { x: 34, y: 17 },
  usukemu: { x: 34, y: 15 },
};

/** The middle of a small one: its feet are at the bottom of its frame. */
export const SMALL_FACE: TeamFace = { x: 16, y: 17 };
