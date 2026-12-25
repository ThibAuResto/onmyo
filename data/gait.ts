/** How people move (#329): the rows of their sheets, drawn by src/core/art/people.ts. */
export const POSE = {
  stand: 0,
  /** The first of the walk's rows, one after the other. */
  walk: 1,
  breath: 9,
  blink: 10,
} as const;
const WALK_POSES = 8;
export const PERSON_POSES = 11;

export interface WalkCycle {
  /** The rows of the sheet, in order. */
  readonly rows: readonly number[];
  readonly fps: number;
}

/** Two steps each, over two tiles at a walk: a foot lands as each tile is reached. */
export const PERSON_WALK: WalkCycle = {
  rows: Array.from({ length: WALK_POSES }, (_, i) => POSE.walk + i),
  fps: 16,
};
/** A creature's sheet is its walk: its first row stands. */
export const CREATURE_WALK: WalkCycle = { rows: [0, 1, 2, 3], fps: 8 };

/** How far into the two steps a row of the walk is, as an angle; null for one who stands. */
export function walkPhase(row: number): number | null {
  const step = row - POSE.walk;
  return step < 0 || step >= WALK_POSES ? null : (step / WALK_POSES) * 2 * Math.PI;
}

/**
 * Who stands breathes, and blinks every other breath. In ms. The blink is drawn
 * breathing in: it must fall in the first half of a breath, or the head jumps.
 */
export const IDLE = { breathMs: 2400, blinkEveryMs: 4800, blinkAtMs: 700, blinkMs: 130 } as const;

/** The row of one who stands, at that time. */
export function idleRow(ms: number): number {
  const sinceBlink = (ms % IDLE.blinkEveryMs) - IDLE.blinkAtMs;
  if (sinceBlink >= 0 && sinceBlink < IDLE.blinkMs) return POSE.blink;
  return ms % IDLE.breathMs < IDLE.breathMs / 2 ? POSE.stand : POSE.breath;
}
