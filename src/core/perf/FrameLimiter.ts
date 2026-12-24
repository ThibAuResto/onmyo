/**
 * Margin under the frame interval that still counts as "time to step" (ms).
 * Browser timestamps wobble: two 120 Hz frames last 16.66 ms, a hair under
 * 1000/60, and a strict test would wait for a third one (57 fps, #47).
 */
const TOLERANCE_MS = 1;

/**
 * Decides which browser frames the game steps on, to hold a frame rate limit
 * (GAME_DESIGN.md §10.3). Replaces Phaser's limiter: its strict threshold misses
 * frames (#47), and before 4.3 it counted the time it carried over twice.
 *
 * Every millisecond of game time handed out is counted once, so the game
 * runs at real speed under any limit.
 */
export class FrameLimiter {
  private interval = 0;
  /** Real time since the last step, plus the phase carried from it (ms). */
  private since = 0;
  /** Game time since the last step, handed out on the next one (ms). */
  private pending = 0;

  constructor(limit: number) {
    this.setLimit(limit);
  }

  /** Changes the limit; game time not yet handed out is kept. */
  setLimit(limit: number): void {
    if (!(limit > 0)) throw new RangeError(`Frame limit must be above 0, got ${limit}`);
    this.interval = 1000 / limit;
    this.since = 0;
  }

  /**
   * The loop restarted (tab shown again, limit changed): drop the carried
   * phase, keep the game time not yet handed out.
   */
  restart(): void {
    this.since = 0;
  }

  /**
   * One browser frame, `elapsedMs` after the previous one. `gameDeltaMs` is
   * the time the game should see for it (Phaser's smoothed delta); by default
   * the real time. Returns the game time to step by, or null to skip the frame.
   */
  frame(elapsedMs: number, gameDeltaMs = elapsedMs): number | null {
    this.since += elapsedMs;
    this.pending += gameDeltaMs;
    if (this.since < this.interval - TOLERANCE_MS) return null;

    // Carry the phase, so a 144 or 165 Hz screen holds 120 on average: the
    // overshoot, or the debt of a step taken up to TOLERANCE_MS early. A whole
    // interval late or more is a hitch: start afresh rather than catch up in a burst.
    const over = this.since - this.interval;
    this.since = over < this.interval ? over : 0;
    const delta = this.pending;
    this.pending = 0;
    return delta;
  }
}
