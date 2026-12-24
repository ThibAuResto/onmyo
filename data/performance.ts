/**
 * Frame rate limits, the first one by default (GAME_DESIGN.md §10.3); 0 = no
 * limit, the screen's own rate. A limit is a ceiling: 120 on a 60 Hz screen
 * gives 60. The `debugFps` action steps through them.
 */
export const FPS_LIMITS: readonly number[] = [120, 60, 30, 0];

/**
 * The « automatic » choice (#89): it starts at `from`, and falls to `to` once
 * the machine has missed `from` over a whole window, unevenly. A steady rate
 * under `from` is the screen's own (60, 75, 100 Hz): nothing to fix.
 */
export const AUTO_FPS = {
  from: 120,
  to: 60,
  windowMs: 4000,
  /** Under this average, `from` is missed. */
  under: 110,
  /** A frame this many times longer than the quick ones is late… */
  lateFactor: 1.5,
  /** …and this share of late frames makes the picture uneven. */
  lateShare: 0.1,
} as const;
