import { AUTO_FPS, FPS_LIMITS } from '../../../data/performance';

/** What the player picked: a limit of FPS_LIMITS, or `auto` (#89). */
export type FrameRate = number | 'auto';

/** Every choice, in the settings' order. */
export const FRAME_RATES: readonly FrameRate[] = [...FPS_LIMITS, 'auto'];

export function isFrameRate(value: unknown): value is FrameRate {
  return FRAME_RATES.some((rate) => rate === value);
}

/**
 * Watches the frames of the « automatic » choice, and says when the machine
 * cannot hold the high limit: too slow and uneven over a whole window.
 */
export class AutoRate {
  private gaps: number[] = [];
  private total = 0;
  private last: number | null = null;

  constructor(private readonly rules: typeof AUTO_FPS = AUTO_FPS) {}

  /** One step of the game at `nowMs`. True once the limit should fall. */
  tick(nowMs: number): boolean {
    if (this.last !== null) {
      const gap = Math.max(0, nowMs - this.last);
      this.gaps.push(gap);
      this.total += gap;
    }
    this.last = nowMs;
    if (this.total < this.rules.windowMs) return false;
    const falls = this.misses();
    this.gaps = [];
    this.total = 0;
    return falls;
  }

  /** The loop paused (tab hidden): that gap is not a slow frame. */
  reset(): void {
    this.gaps = [];
    this.total = 0;
    this.last = null;
  }

  private misses(): boolean {
    const { under, lateFactor, lateShare } = this.rules;
    const count = this.gaps.length;
    if ((count * 1000) / this.total >= under) return false;
    const sorted = [...this.gaps].sort((a, b) => a - b);
    const quick = sorted[Math.floor(count / 10)] ?? 0;
    const late = this.gaps.filter((gap) => gap > quick * lateFactor).length;
    return late / count >= lateShare;
  }
}
