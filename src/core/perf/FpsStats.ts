/**
 * Frame rate over a sliding window of real time: the average, and the
 * minimum as the slowest single frame (what a player feels as a hitch).
 */
export class FpsStats {
  private deltas: number[] = [];
  private total = 0;
  /** Timestamp of the previous `tick`, null until one comes after a reset. */
  private lastTime: number | null = null;

  constructor(private readonly windowMs: number) {}

  /**
   * One frame the game stepped, at `nowMs` (the browser timestamp). Records
   * the real gap since the previous tick: unlike Phaser's smoothed delta, it
   * keeps hitches, and it measures the game's steps even when a frame limit
   * skips browser frames (#67). The first tick only sets the baseline.
   */
  tick(nowMs: number): void {
    if (this.lastTime !== null) this.record(Math.max(0, nowMs - this.lastTime));
    this.lastTime = nowMs;
  }

  /** Records one frame that took `deltaMs`. Private: callers give timestamps (`tick`). */
  private record(deltaMs: number): void {
    this.deltas.push(deltaMs);
    this.total += deltaMs;
    // Drop the oldest frames while the rest still fill the window.
    let oldest = this.deltas[0];
    while (this.deltas.length > 1 && oldest !== undefined && this.total - oldest >= this.windowMs) {
      this.total -= oldest;
      this.deltas.shift();
      oldest = this.deltas[0];
    }
  }

  /** Frames per second over the window, 0 before any frame. */
  get average(): number {
    return this.total > 0 ? (this.deltas.length * 1000) / this.total : 0;
  }

  /** The rate of the slowest frame in the window, 0 before any frame. */
  get min(): number {
    const slowest = Math.max(0, ...this.deltas);
    return slowest > 0 ? 1000 / slowest : 0;
  }

  reset(): void {
    this.deltas = [];
    this.total = 0;
    this.lastTime = null;
  }
}
