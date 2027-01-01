/**
 * The hidden morale gauge (GAME_DESIGN.md §6): above 0 leans to light, below
 * to darkness. Captures move it; it decides the ending in year 7.
 */
export class Morale {
  private current: number;

  constructor(
    private readonly limit: number,
    start = 0,
  ) {
    this.current = this.clamp(start);
  }

  get value(): number {
    return this.current;
  }

  /** Which of the two endings it leads to: light, unless it went below. */
  get side(): 'light' | 'dark' {
    return this.current < 0 ? 'dark' : 'light';
  }

  shift(delta: number): void {
    this.current = this.clamp(this.current + delta);
  }

  private clamp(value: number): number {
    return Math.max(-this.limit, Math.min(this.limit, value));
  }
}
